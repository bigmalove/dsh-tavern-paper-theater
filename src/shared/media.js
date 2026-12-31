// 图片魔数与结构尺寸校验（独立插件自包含实现，零外部依赖）。
import { inflateSync, crc32 } from 'node:zlib'
import { check } from './id.js'

export const MEDIA_PURPOSE_LIMITS = Object.freeze({
  icon: 512 * 1024,
  image: 12 * 1024 ** 2,
  avatar: 3 * 1024 ** 2,
  background: 8 * 1024 ** 2,
  audio: 96 * 1024 ** 2
})

export function imageKind(bytes) {
  if (bytes.length >= 16 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png'
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpeg'
  return ''
}

export function pngSize(bytes, structural = false) {
  let p = 8, size, depth, color, ended = false, data = [], palette = false
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }
  while (p + 12 <= bytes.length) {
    const n = bytes.readUInt32BE(p), type = bytes.toString('ascii', p + 4, p + 8), end = p + 12 + n
    check(end <= bytes.length && crc32(bytes.subarray(p + 4, end - 4)) === bytes.readUInt32BE(end - 4), '$.media', 'Invalid PNG CRC/length')
    const chunk = bytes.subarray(p + 8, end - 4)
    if (p === 8) {
      check(type === 'IHDR' && n === 13, '$.media', 'Invalid PNG header')
      size = [chunk.readUInt32BE(0), chunk.readUInt32BE(4)]
      depth = chunk[8]
      color = chunk[9]
      check(size.every(v => v > 0 && v <= 8192) && size[0] * size[1] <= 32 * 1024 ** 2, '$.media', 'Image dimensions exceed limit', 'LIMIT_EXCEEDED')
      check(Object.hasOwn(channels, color) && [1, 2, 4, 8, 16].includes(depth) && (color === 0 || color === 3 || depth >= 8) && (color !== 3 || depth <= 8) && chunk[10] === 0 && chunk[11] === 0 && (chunk[12] === 0 || structural && chunk[12] === 1), '$.media', 'Unsupported PNG encoding (non-interlaced required)')
    } else check(type !== 'IHDR', '$.media', 'Duplicate PNG header')
    check(!['acTL', 'fcTL', 'fdAT'].includes(type), '$.media', 'Animated PNG is not supported')
    if (type === 'PLTE') { check(n > 0 && n <= 768 && n % 3 === 0, '$.media'); palette = true }
    if (type === 'IDAT') data.push(chunk)
    if (type === 'IEND') { check(n === 0 && end === bytes.length, '$.media'); ended = true; break }
    p = end
  }
  check(ended && data.length && (color !== 3 || palette), '$.media', 'Incomplete PNG')
  if (structural) return { width: size[0], height: size[1] }
  const stride = Math.ceil(size[0] * channels[color] * depth / 8), length = (stride + 1) * size[1]
  const decoded = inflateSync(Buffer.concat(data), { maxOutputLength: length })
  check(decoded.length === length, '$.media', 'PNG decoded size mismatch')
  for (let i = 0; i < length; i += stride + 1) check(decoded[i] <= 4, '$.media', 'Invalid PNG filter')
  return { width: size[0], height: size[1] }
}

export function webpSize(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 20 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) throw new Error('Invalid WebP')
  let size, payload = false
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const kind = bytes.toString('ascii', offset, offset + 4), length = bytes.readUInt32LE(offset + 4), p = offset + 8
    if (p + length > bytes.length) throw new Error('Truncated WebP')
    if (kind === 'ANIM' || kind === 'ANMF') throw new Error('Animated WebP is not supported')
    if (kind === 'VP8X' && length >= 10) {
      if (bytes[p] & 2) throw new Error('Animated WebP is not supported')
      size = [1 + bytes.readUIntLE(p + 4, 3), 1 + bytes.readUIntLE(p + 7, 3)]
    }
    if (kind === 'VP8L' && length >= 5 && bytes[p] === 0x2f) {
      const bits = bytes.readUInt32LE(p + 1)
      const decoded = [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)]
      if (size && String(size) !== String(decoded)) throw new Error('WebP canvas mismatch')
      size = decoded
      payload = true
    }
    if (kind === 'VP8 ' && length >= 10 && bytes[p + 3] === 0x9d && bytes[p + 4] === 1 && bytes[p + 5] === 0x2a) {
      const decoded = [bytes.readUInt16LE(p + 6) & 0x3fff, bytes.readUInt16LE(p + 8) & 0x3fff]
      if (size && String(size) !== String(decoded)) throw new Error('WebP canvas mismatch')
      size = decoded
      payload = true
    }
    offset = p + length + (length & 1)
    if (offset === bytes.length) break
    if (offset > bytes.length - 8) throw new Error('Invalid WebP chunks')
  }
  if (!payload || !size || !size.every(n => n > 0 && n <= 8192)) throw new Error('Invalid WebP dimensions')
  return size
}

export function imageDimensions(bytes, ext) {
  if (ext === 'webp') return webpSize(bytes)
  if (ext === 'png') { check(bytes.length >= 33, '$.media', 'Truncated PNG'); return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)] }
  for (let p = 2; p < bytes.length;) {
    check(bytes[p++] === 0xff, '$.media', 'Invalid JPEG marker')
    while (bytes[p] === 0xff) p++
    const marker = bytes[p++]
    check(marker !== 0xda && marker !== 0xd9 && p + 2 <= bytes.length, '$.media', 'JPEG frame missing')
    const size = bytes.readUInt16BE(p)
    check(size >= 2 && p + size <= bytes.length, '$.media', 'Truncated JPEG segment')
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      check(size >= 8 && bytes[p + 2] === 8 && [1, 3, 4].includes(bytes[p + 7]) && size === 8 + 3 * bytes[p + 7], '$.media', 'Invalid JPEG frame')
      return [bytes.readUInt16BE(p + 5), bytes.readUInt16BE(p + 3)]
    }
    p += size
  }
  check(false, '$.media', 'Missing image dimensions')
}

export async function decodeMedia(input, descriptor) {
  const bytes = Buffer.from(input)
  const ext = imageKind(bytes)
  check(ext && ext === descriptor.ext && bytes.length === descriptor.size, '$.media', 'Media signature mismatch')
  check(bytes.length <= MEDIA_PURPOSE_LIMITS.image, '$.media', 'Media byte limit', 'LIMIT_EXCEEDED')
  const [width, height] = imageDimensions(bytes, ext)
  check(width > 0 && height > 0 && width <= 8192 && height <= 8192 && width * height <= 32 * 1024 ** 2, '$.media', 'Image dimension limit', 'LIMIT_EXCEEDED')
  if (ext === 'png') return pngSize(bytes, true)
  if (ext === 'jpeg') {
    check(bytes.readUInt16BE(bytes.length - 2) === 0xffd9, '$.media', 'Missing JPEG end')
    let p = 2, scan = false
    while (p + 4 <= bytes.length) {
      check(bytes[p++] === 255, '$.media', 'Invalid JPEG marker')
      while (bytes[p] === 255) p++
      const marker = bytes[p++]
      check(p + 2 <= bytes.length, '$.media', 'Truncated JPEG header')
      const size = bytes.readUInt16BE(p)
      check(size >= 2 && p + size <= bytes.length - 2, '$.media', 'Invalid JPEG segment')
      if (marker === 218) {
        check(size >= 6 && size === 6 + 2 * bytes[p + 2] && p + size < bytes.length - 2, '$.media', 'Invalid JPEG scan')
        scan = true
        break
      }
      p += size
    }
    check(scan, '$.media', 'Missing JPEG scan')
  }
  return { width, height }
}
