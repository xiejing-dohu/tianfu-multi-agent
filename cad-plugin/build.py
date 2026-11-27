"""Build Tianfu's native CAD Studio package without third-party dependencies."""
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parent
manifest_path = ROOT / "multica.plugin.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
workflows = json.loads((ROOT / "workflows.json").read_text(encoding="utf-8"))
catalog_path = ROOT.parent / "web-tianfu/packages/core/issues/stores/cad-studio-workflows.json"
catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
descriptions = {item["id"]: item["description"] for item in catalog}
workflow_ids = {"draft_2d", "inspect_cad"} | {item["id"] for item in workflows}
if workflow_ids != descriptions.keys() or not all(descriptions.values()):
    raise ValueError("Every CAD workflow must have a matching description")
license_text = (ROOT / "CAD-Studio-LICENSE").read_text(encoding="utf-8")
styles = (ROOT / "src/style.css").read_text(encoding="utf-8")
sources = "\n".join((ROOT / "src" / name).read_text(encoding="utf-8") for name in
                    ("model.js", "dxf.js", "bridge.js", "view.js"))
entries = {"multica.plugin.json": manifest_path.read_bytes(),
           "CAD-Studio-LICENSE": license_text.encode("utf-8")}
for name, modal in (("ui/panel.js", False), ("ui/modal.js", True)):
    source = ("/* CAD Studio golden-workflows.yaml, v2.2.0 (500c26a64f36)\n" + license_text + "*/\n"
              + "(function () {\n'use strict';\nconst IS_MODAL = " + json.dumps(modal)
              + ";\nconst UPSTREAM_WORKFLOWS = " + json.dumps(workflows, ensure_ascii=False)
              + ";\nconst WORKFLOW_HELP = " + json.dumps(descriptions, ensure_ascii=False)
              + ";\nconst STYLES = " + json.dumps(styles, ensure_ascii=False)
              + ";\n" + sources + "\n})();\n")
    entries[name] = source.encode("utf-8")
for resource in manifest["contributes"]["resources"]:
    entries[resource["entry"]] = (ROOT / resource["entry"]).read_bytes()
out = ROOT / "dist" / ("tianfu-cad-studio-" + manifest["version"] + ".zip")
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, "w") as archive:
    for name in sorted(entries):
        info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, entries[name])
print(out, hashlib.sha256(out.read_bytes()).hexdigest())

