# 天覆科技 CAD Studio 插件

安装包位于 `dist/tianfu-cad-studio-1.0.1.zip`。在工作区设置中的插件管理上传并启用。清单使用 Multica v0.8.0 的原生 v1 格式，插件键为 `com.tianfu.cad-studio`。授予 `issues:read`、`comments:read`、`comments:write`、`storage:workspace` 后，可使用任务面板 `cad-workbench`、任务弹窗 `cad-studio` 和静态技能 `cad-studio`。

任务创建器可以把绘图委托写入原始任务。面板能读取该委托，也支持从已有任务创建和修订委托。草稿与复核清单使用按任务划分的插件存储。发布会在同一任务中留下可审阅的委托评论。原任务的经办人通过现有调度机制执行，回件评论首行为 `CAD Studio 回件 · <委托编号>`，该评论中绑定的文件构成本版交付。

天覆科技 Web 宿主通过受授权的任务附件卡片桥加载已绑定文件。只有原任务的成员视图能够定位文件并执行原生预览或下载。普通 v0.8.0 宿主可从正文和评论中的平台附件引用建立索引，用户在原评论的文件卡片操作。敲定工程验收前，请核对实际文件及预览。DXF 本地快览可显示 ASCII DXF 模型空间中的线、圆弧、圆与直线多段线，并报告略过的实体。

`workflows.json` 取自 SolidWorks Automation Skill / CAD Studio v2.2.0 提交 `500c26a64f36` 的 `golden-workflows.yaml`，保留工作流名称、输入项和交付类别。上游 MIT 许可随 ZIP 和表面脚本一起分发。受支持的任务执行命令和工程检查见 `skills/cad-studio/SKILL.md`。

## 构建与验证

功能名称旁和选中项下方显示用途说明，派单页面与工单面板共用 `web-tianfu/packages/core/issues/stores/cad-studio-workflows.json`。从本目录运行 `python build.py`。构建只使用 Python 标准库，并固定文件顺序、权限和时间戳，同一输入生成相同 ZIP。使用 Node 和 Playwright 执行 `node test-ui.cjs` 可检测 Chromium 中的委托、成果和签收流程。测试可通过 `PLAYWRIGHT_MODULE`、`CHROMIUM_PATH`、`PYTHON` 指向已安装的模块和可执行程序。测试使用内存中的任务与授权回执，不连接部署实例。

