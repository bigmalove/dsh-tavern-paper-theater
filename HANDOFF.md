# HANDOFF — P0 注册表实现（桥修复后干净起点）
<!-- wb-verified-handoff-v3 -->

## 1. 当前总目标与验收标准
按照 /mnt/E/vibecode/dsh-tavern-paper-theater/docs/interactive-cards.md 完成 P0（P0 注册表）：
- 归类现有模板和主题条目，统一字段、示例、提示词与纯文本输出。
- 旧素材包导入再导出兼容、旧标记解析与渲染兼容，不改写物理引擎。
- P0 只增加内部注册表，不改变 dsh.paper-theater/1 格式，不做 P1/P2/P3。

## 2. 工作区已知事实（之前桥工具路由故障，模型收到的常是历史混合输出，所有「已完成/测试全过」口头结论均不可直接信）
- 已存在新文件 src/shared/interactive-registry.js（约 14KB，18:58 写入）。
- src/shared/contract.js、src/shared/pack.js、lib/index.js 等已有未提交改动。
- 大量哈利波特素材 webp 与魔法道具改动属于并存工作，保留，不要 git reset/checkout 覆盖，不要 git commit。
- 验收：在宿主环境（非只读沙箱）npm test 与 npm run build:check 真实通过，并有覆盖 P0 兼容要求的测试。

## 3. 下一步直接执行（第 1~2 步快速拿到真实基线，然后立刻写代码）
1. 通过 ide_tools 一次性运行真实 npm test 和 npm run build:check，拿到当前真实失败/通过基线（不要再循环跑测试）。
2. 读 docs/interactive-cards.md 第 2、7 节和 src/shared/interactive-registry.js 全文、src/shared/contract.js 相关导出。
3. 直接补齐 P0 注册表代码、与 contract/pack 的派生接入，以及旧包导入导出和旧标记解析渲染兼容测试。
4. 只在完成新代码改动后运行测试验证；严禁只做状态审阅，严禁改写 HANDOFF.md。
