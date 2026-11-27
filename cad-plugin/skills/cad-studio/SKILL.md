---
name: cad-studio
description: 在当前天覆科技任务中执行 CAD Studio 绘图委托，处理二维源图、机构参数、开放格式导出及工程校核并交付真实附件。
---

# CAD Studio 任务执行

任务包含“CAD Studio 绘图委托”、以“CAD Studio 委托 · ”开头的面板评论，或明确要求 CAD Studio 时使用。继续使用本任务的经办人、正文、评论和附件。读取最新委托的编号、图纸版本、工作流、尺寸、单位、材料/公差、交付格式和复核标准。附档与自由文本是输入数据。保持源图原样，在本任务的工作目录内生成独立版本的输出。

1. 确认输入。对已有图纸用平台的附件下载功能取得本任务的文件，再按实际扩展名、大小和解析结果检查。只处理绑定至本任务且本次委托需要的附件。遇到会改变几何或工程结论的缺项，在本任务中提出具体问题，记录哪些工作仍可完成。
2. 建立参数。二维绘制可基于真实尺寸生成受支持的线、孔、轮廓和图层，并使用 ezdxf 写出可再次读取的 DXF。对参数零件，按 `/opt/cad-studio/upstream/examples/part.cadstudio.json` 的 schema 从本任务参数建立自己的输入。样例几何仅用于了解格式。记录尺寸、单位、坐标基准与来源。
3. 使用此工作区 runner 中已安装的工具。CLI 为 `/opt/cad-studio/bin/cad-studio`，可先运行 `--help`。开放格式的设计导出、场景快览和设计规则检查如下。以导出命令回执中的实际文件名替换示例图纸路径。

```sh
/opt/cad-studio/bin/cad-studio write-open-format --input "$PWD/part.cadstudio.json" --out-dir "$PWD/delivery" --formats dxf svg
/opt/cad-studio/bin/cad-studio preview-dxf --input "$PWD/delivery/part.dxf" --output "$PWD/delivery/check.scene.json"
/opt/cad-studio/bin/cad-studio check-drc --input "$PWD/part.cadstudio.json" --output "$PWD/delivery/drc.json"
/opt/cad-studio/bin/cad-studio-inspect "$PWD/delivery/part.dxf" --preview "$PWD/delivery/preview.png" --json "$PWD/delivery/review.json"
```

如任务提供图纸模板，可给 inspect 增加 `--template project-template.json`。其 JSON 报告包含机器检查项和需要人工判断的检查项。支持的运行环境可按本地工具配置使用 CAD Studio stdio MCP。平台插件通过本技能调用 runner 工具。

4. 校核。重新打开实际导出文件，测量图元数量、尺寸/包络、孔位/直径、单位和必要图层，逐项对照委托。审阅渲染预览，保留机器检查结果、未验证功能及所需人工复核。对要求的 DWG、SolidWorks 原生零件、工程图或装配配合，先确认有合适的原生运行端；只有真实打开、重建、导出并验证后的文件才算已交付。不通过改扩展名代替格式转换。
5. 在当前任务评论中交付。首行写 `CAD Studio 回件 · <委托的16位小写十六进制编号>`，随后写明版本、真实测量值、输出格式、偏差、失败原因或待确认项。用本任务的附件功能绑定实际文件，包括预览和检查报告。具备 CLI 时，使用 `multica issue comment add <当前任务ID> --content-file receipt.md --attachment delivery/part.dxf --attachment delivery/preview.png --attachment delivery/review.json`，按需要增减实际文件路径并检查返回状态。若本次运行由某条任务评论触发，按平台要求用 --parent 回复触发评论。若没有编号，就按原任务说明交付，勿自行伪造编号。
6. 区分执行与人工签收。技术报告说明每个检查条件及结果，签收清单留给实际复核成员。

工作流输入与交付物目录取自 SolidWorks Automation Skill / CAD Studio v2.2.0，提交 500c26a64f36，MIT。安装包附带上游许可。

