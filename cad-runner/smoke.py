"""Run inside the CAD image as the normal runner user, with no network or mounts."""
import asyncio
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

from ezdxf.fonts import fonts
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


INSTALL = Path("/opt/cad-studio")
BIN = INSTALL / "bin"
SOURCE = INSTALL / "upstream"
EXAMPLE = SOURCE / "examples" / "part.cadstudio.json"
TEMPLATE = SOURCE / "subskills" / "autocad-automation" / "examples" / "dxf-checklist-a4.json"


async def invoke(client, name, **params):
    response = await client.call_tool("sw_call_tool", {"name": name, "arguments": {"params": params}})
    if response.isError:
        raise RuntimeError(f"{name}: {response.content}")
    return json.loads(response.content[0].text)


async def verify(root):
    title = "\u5b9a\u4f4d\u5b89\u88c5\u677f"
    part = json.loads(EXAMPLE.read_text())
    part["title"] = title
    part["metadata"]["drawing"] = {"sheet": "A3", "includeFrame": True, "drawingNumber": "CAD-SMOKE"}
    input_path = root / "fixture.cadstudio.json"
    input_path.write_text(json.dumps(part))
    default_font = fonts.font_manager.get_ttf_font(fonts.font_manager.fallback_font_name())
    assert all(ord(char) in default_font.getBestCmap() for char in title)
    environment = {**os.environ, "SW_MCP_OUTPUT_ROOT": str(root), "SW_MCP_QUEUE_DIR": str(root / "queue")}
    server = StdioServerParameters(command=str(BIN / "cad-studio-mcp"), env=environment)
    async with stdio_client(server) as (incoming, outgoing):
        async with ClientSession(incoming, outgoing) as client:
            init = await client.initialize()
            tools = sorted(tool.name for tool in (await client.list_tools()).tools)
            assert tools == ["sw_call_tool", "sw_describe_tool", "sw_search_tools"], tools
            written = await invoke(client, "cadstudio_write_open_format", input_path=str(input_path),
                                   output_dir=str(root), formats=["dxf"])
            assert written["status"] in {"pass", "pilot"}, written
            dxf = next(Path(item["path"]) for item in written["artifacts"] if item["kind"] == "dxf")
            digest = hashlib.sha256(dxf.read_bytes()).hexdigest()
            scene = root / "mcp.scene.json"
            preview = await invoke(client, "cadstudio_build_dxf_preview_scene", source_path=str(dxf),
                                   output_path=str(scene))
            assert preview["status"] == "pass" and preview["entityCount"] > 0, preview
            entities = json.loads(scene.read_text())["entities"]
            assert len(entities) == preview["entityCount"]
            assert any(title in entity.get("text", "") for entity in entities)
            native = await invoke(client, "solidworks_bounding_box")
            assert native["status"] in {"error", "failed", "blocked"}, native

    cli_scene = root / "cli.scene.json"
    subprocess.run([BIN / "cad-studio", "preview-dxf", "--input", dxf, "--output", cli_scene],
                   check=True, stdout=subprocess.DEVNULL)
    assert json.loads(cli_scene.read_text()) == json.loads(scene.read_text())
    image, report = root / "drawing.png", root / "checklist.json"
    inspect = subprocess.run([BIN / "cad-studio-inspect", dxf, "--template", TEMPLATE, "--json", report,
                              "--preview", image], stdout=subprocess.DEVNULL)
    # The A3 fixture must fail the unrelated upstream A4 template.
    checks = json.loads(report.read_text())
    checklist = checks["drawingChecklist"]
    assert inspect.returncode == 1 and checklist["machineStatus"] == "fail", checklist
    assert checklist["manualChecks"] and checklist["sourceSha256"] == digest
    assert hashlib.sha256(dxf.read_bytes()).hexdigest() == digest
    matching = root / "a3-profile.json"
    matching.write_text(json.dumps({"name": "Smoke A3", "sheet": {"size": "A3", "orientation": "landscape"},
                                    "frameLayers": ["FRAME"], "titleLayers": ["TITLE"], "titleFields": [title, "CAD-SMOKE"],
                                    "minDimensions": 2, "expectedDimensionValues": [60, 40]}))
    good_report = root / "a3-report.json"
    subprocess.run([BIN / "cad-studio-inspect", dxf, "--template", matching, "--json", good_report],
                   stdout=subprocess.DEVNULL, check=True)
    accepted = json.loads(good_report.read_text())["drawingChecklist"]
    assert accepted["machineStatus"] == "pass" and accepted["status"] == "review_required", accepted
    assert image.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n"
    assert checks["preview"]["pixelCheck"]["likelyBlank"] is False, checks["preview"]
    print(json.dumps({"server": init.serverInfo.name, "protocolVersion": init.protocolVersion,
                      "tools": tools, "dxfBytes": dxf.stat().st_size, "previewEntities": preview["entityCount"],
                      "previewLayers": preview["layerCount"], "pngBytes": image.stat().st_size,
                      "matchingTemplate": accepted["machineStatus"], "mismatchedTemplate": checklist["machineStatus"], "manualChecks": len(checklist["manualChecks"]),
                      "sourceHashVerified": True, "chineseGlyphs": True, "nativeOnLinux": native["status"]}, indent=2))


async def main():
    with tempfile.TemporaryDirectory(prefix="tianfu-cad-smoke-") as directory:
        async with asyncio.timeout(90):
            await verify(Path(directory))


if __name__ == "__main__":
    asyncio.run(main())
