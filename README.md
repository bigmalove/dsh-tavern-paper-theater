# dsh-tavern-paper-theater（纸上剧场 · 独立插件）

零第三方运行时依赖的独立 DSH Tavern 插件，全端通用（桌面端、Web 浏览器、CLI 与移动端/Android），通过酒馆「插件管理」自由安装、启用与卸载。

## 包含功能

- 右侧栏与顶栏「纸上剧场」工作台（插画 / 互动卡片 / 排版组件 / 排版风格）
- 内置雾港手记、哈利波特和现代都市三个组件包，含 14 款基础物理互动道具和全套 78 张韦特塔罗牌面
- 正文行内标记渲染（支持 `【触发词｜…】`，保留纯文本降级、代码块保护与流式安全）
- 前台故事/剧本/白手套写作参考提示词自动注入（每张人物卡总开关默认关闭）
- 插画、塔罗牌、道具图版与组件文件首次使用时自动下载并校验，另可一键下载 88 张无字预制底图
- `.dshpt` 素材包导入预览、绑定与导出（持久化于插件数据存储）
- [单文件 HTML 道具导入](docs/paper-theater.md#35-单文件-html-互动道具)，可直接试用[折笺示例](examples/folded-note.html)
- 全局自定义物理互动小组件设计工坊（`/paper-widget` Skill + `paper_theater_widget` 门控工具）

## 开发文档

- [互动卡片开发规范](docs/interactive-cards.md) 涵盖素材分类、人物卡绑定、事件接口、剧情推进与迁移验收。

## 互动卡片与人物卡节点

打开「纸上剧场 → 互动卡片与预设」，启用当前人物卡和所需素材。这里可以按功能、组件包和实现方式筛选，查看文字样例，调节使用频率、动画和回传。个人预设保存在当前浏览器，跨人物卡应用时保留目标卡的总开关、组件包开关、节点和回传设置。

试用「末班渡轮」时，先选中雾港的船票，再打开「人物卡节点 → 套用末班渡轮示例」。试演可切换正常、跳过、无效节点和纯文字，不会写入对话或阅读进度。保存后，新生成的正文可以使用以下两种标记。

- 普通船票用 `【船票｜雾港｜北岸｜23:30｜背面写着灯塔的地址】`。检票和收起都只改变本地进度。
- 等待决策用 `【船票｜雾港｜北岸｜23:30｜节点=last-ferry】`。标记须单独放在本轮最后一行，每轮最多一个等待节点。玩家可确认发送「登上渡轮」或「留在岸上」，也可直接在输入框自由发言。

节点也可设为「仅本地」或「填入输入框」。检票时可以提供出发地、目的地或时间作为草稿，玩家确认填写后仍可修改。遇到已有文字会先询问是否追加，遇到附件、引用或无法安全写入时会提供复制。节点和个人偏好都不会随 `.dshpt` 素材包导出。

## 塔罗抽牌

在「纸上剧场 → 哈利波特」中勾选占卜水晶球旁的「塔罗牌」，保持该包开启即可。其他魔法道具和藏书版排版可单独选择。模型可根据剧情选择一种写法，单独占一行。

- 故事中途直接展示指定牌面和解读用 `【塔罗｜星辰｜正位｜希望｜你终于看清了回家的路。】`。
- 故事结尾请玩家抽牌用 `【塔罗｜随机｜我该往哪里走？】`，也可简写为 `【塔罗｜随机】`。玩家点击或拖出顶牌时，浏览器从 78 张牌中等概率抽一张，正逆位各半。收回再翻仍是同一张。支持玩家行动的酒馆中，最新一轮结算完成后，点「抽牌并续写」或拖出顶牌会自动提交牌名和正逆位，触发下一轮剧情。预览和历史楼层只在本地抽牌。回传失败时可复制结果。

## 试读霍格沃茨藏书版

打开「纸上剧场 → 哈利波特 → 排版风格」，用「日间 / 夜读」试读《明天的借书卡》。正式阅读时，开启当前人物卡的纸上剧场总开关、哈利波特组件包和「霍格沃茨藏书版」，再在酒馆「正文样式」里选择「纸上剧场」。整楼书页跟随酒馆明暗主题，纯文字回复也能使用。

「排版组件」中的六枚[页间印记](docs/paper-theater.md#页间印记与霍格沃茨藏书版)可单独勾选。切换风格不会改变模型提示词。完整插件已内置哈利波特包，无需重复导入。

## 安装方式

### 1. 打包 ZIP 并通过酒馆「插件管理」上传安装（推荐）

```bash
node build.mjs --zip
```

安装包输出至 `output/dsh-tavern-paper-theater.zip`，在 DSH Tavern「插件管理 → 上传 ZIP 安装」即可启用。

安装包包含插件代码、素材索引和塔罗来源说明。首次使用某个内置素材时，酒馆服务端需要联网，依次尝试 jsDelivr 和 GitHub Raw。通过字节数和 SHA-256 校验后，文件会缓存到插件目录中的 `.media-cache/`。只读安装仍可在线使用。离线时，已缓存的素材可以继续读取。工作台里的预制底图单独管理，未下载时可现场绘制。

### 2. 直接同步到本机插件目录

```bash
node build.mjs --install
```

默认复制到 `~/.dsh-tavern/profile-data/tavern/data/plugins/dsh-tavern-paper-theater`，也可指定目标目录：

```bash
node build.mjs --install /path/to/plugins/dsh-tavern-paper-theater
```

## 发布内置素材

插件源码仓库保留 `assets/` 中的源文件。[自动发布工作流](.github/workflows/publish-media-assets.yml) 将分发文件逐个写到 [flizzywine/dsh-tavern 的 media-assets 分支](https://github.com/flizzywine/dsh-tavern/tree/media-assets/paper-theater)。ZIP、本机安装和 npm 包均排除这些图片和组件文件。玩家导入、导出的 `.dshpt` 和工坊作品不会上传。

| 内容 | 分支上的路径 |
| --- | --- |
| 雾港手记，含老照片、档案袋、报纸、卷轴、怀表、潮汐分隔和引文 | `paper-theater/packs/harbor/` |
| 哈利波特，含塔罗牌、78 张牌面和来源说明 | `paper-theater/packs/harry-potter/` |
| 现代都市，含手写便签、热敏小票、手机聊天和体征监护仪 | `paper-theater/packs/modern-urban/` |
| 预制无字底图 | `paper-theater/prints/` |

原基础包的组件沿用 `paper/…` 存储键，以保留人物卡编辑、互动节点、预设和阅读进度。组件跟随新包的开关。旧人物卡若曾暂停整个基础包，原包条目默认取消勾选，可在对应的新包内重新选择。旧版分支文件会保留，供旧插件继续读取。

1. 在插件仓库的 **Settings → Secrets and variables → Actions** 中配置 `MEDIA_ASSETS_TOKEN`。使用仅对目标仓库有 Contents 读写权限并获准推送 `media-assets` 的令牌。默认的工作流令牌仅用于读取插件仓库。令牌只存放在 GitHub Actions Secret 中。
2. 修改内置素材后运行 `npm run build`，连同源文件一起提交构建产物。插件仓库 `main` 收到相关变更后自动发布，也可在 Actions 中手动运行 **Publish paper theater media**。首次发布或新增素材时，等工作流成功后再分发新插件。
3. 每个组件包都有独立的 `manifest.json`。`components` 与工作台共用组件目录，包括没有独立文件的道具和排版组件。`styles` 列出排版风格，`entries` 列出分包素材，`prints` 按模板列出所用底图，图层文件名相对 `paper-theater/prints/`。各包共用底图目录，旧文件和旧链接保留。运行时以插件内的完整哈希为准。
4. 重复发布相同内容会跳过提交。若其他项目同时更新分支，工作流保留其提交，最多尝试推送三次。若 `paper-theater/` 也有并发更新，工作流会停止，请核对变更后重新运行。

### 新增内置互动组件包

以 `letters` 为例，在 `src/shared/letters.json` 写入组件清单，在 `assets/letters/` 放入每个条目对应的 `<组件 ID>.txt` 和配套 WebP 图版。清单可以直接使用[组件数组](src/shared/modern-urban.json)，也可以用对象的 `items` 字段存放该数组，用 `name` 和 `desc` 指定包名和说明。包 ID 和组件 ID 使用小写字母、数字、下划线或连字符，以字母或数字开头，最长 64 个字符。

构建时插件会把新包加入目录和试读，发布时自动生成 `paper-theater/packs/letters/manifest.json`。组件内容首次使用时按清单下载，在沙盒内运行。已登记包目录顶层的 WebP 会一起发布，请将未发布的草稿和预览图放在 `output/`。

### 维护预制底图

只有修改制版逻辑时才需要运行 `npm run media:prints`，然后重新构建。生成的 WebP 写到 `output/prints/`，清单更新到 `src/shared/prints/manifest.json`。工作流复用分支上已匹配的文件，缺图时调用 Chromium 重绘并严格比对哈希。若渲染环境不同导致摘要不一致，可把清单中缺失的原文件放到 `src/shared/prints/` 随修改提交。独立插件使用 `prints/plugin-manifest.json`，保留主程序的 `prints/manifest.json`。

本地演练可运行 `npm run media:sync -- /path/to/media-assets`。目标须为已检出 `media-assets` 的干净工作区。此命令只校验和写入文件，提交和推送由工作流完成。

## 开发与校验

```bash
npm install             # 安装构建与测试依赖
npx playwright install chromium  # 浏览器测试和重绘底图需要
node build.mjs          # 重新构建 lib/index.js 与 client.js
node build.mjs --check  # 校验产物与源码一致
npm test                # 运行独立插件测试套件
```
