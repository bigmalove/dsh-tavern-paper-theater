# dsh-tavern-paper-theater（纸上剧场 · 独立插件）

零第三方运行时依赖的独立 DSH Tavern 插件，全端通用（桌面端、Web 浏览器、CLI 与移动端/Android），通过酒馆「插件管理」自由安装、启用与卸载。

## 包含功能

- 右侧栏与顶栏「纸上剧场」工作台（插画 / 互动卡片 / 排版组件管理、自建、换皮、试写预览）
- 内置雾港手记与基础组件，含 14 款物理互动道具（含全套 78 张韦特塔罗牌面）
- 正文行内标记渲染（支持 `【触发词｜…】`，保留纯文本降级、代码块保护与流式安全）
- 前台故事/剧本/白手套写作参考提示词自动注入（每张人物卡总开关默认关闭）
- 91 张预制无字 WebP 底图按需下载、SHA-256 校验与浏览器本地缓存
- `.dshpt` 素材包导入预览、绑定与导出（持久化于插件数据存储）
- 全局自定义物理互动小组件设计工坊（`/paper-widget` Skill + `paper_theater_widget` 门控工具）

## 安装方式

### 1. 打包 ZIP 并通过酒馆「插件管理」上传安装（推荐）

```bash
node build.mjs --zip
```

安装包输出至 `output/dsh-tavern-paper-theater.zip`，在 DSH Tavern「插件管理 → 上传 ZIP 安装」即可启用。

### 2. 直接同步到本机插件目录

```bash
node build.mjs --install
```

默认复制到 `~/.dsh-tavern/profile-data/tavern/data/plugins/dsh-tavern-paper-theater`，也可指定目标目录：

```bash
node build.mjs --install /path/to/plugins/dsh-tavern-paper-theater
```

## 开发与校验

```bash
node build.mjs          # 重新构建 lib/index.js 与 client.js
node build.mjs --check  # 校验产物与源码一致
npm test                # 运行独立插件测试套件
```
