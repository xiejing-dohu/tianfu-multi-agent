"""Exercise the installed DSH profile and real MCP transports in a disposable offline container."""
from contextlib import closing
import http.server
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import threading
import time


OLD = "0.2.0-private.1"
NEW = "0.2.0-private.1-tianfu.2"
DSH = ["dsh", "--profile", "multica"]


class RejectAuth(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Bearer realm="smoke"')
        self.end_headers()

    def log_message(self, *args):
        pass


def run(home):
    env = dict(os.environ, HOME=str(home), DSH_HOME=str(home / ".dsh"))
    env.pop("DEEPSEEK_API_KEY", None)

    def command(args):
        return subprocess.check_output(args, env=env, text=True, timeout=45)

    def execute(servers):
        frame = {"v": 1, "type": "execute", "request_id": "transport-smoke", "cwd": str(home),
                 "prompt": "Reply ready.", "mcp_servers": servers}
        result = subprocess.run([*DSH, "--stdio"], input=json.dumps(frame) + "\n", env=env, text=True,
                                capture_output=True, timeout=45)
        frames = [json.loads(line) for line in result.stdout.splitlines()]
        assert frames[0]["plugin_version"] == NEW
        assert frames[-1]["type"] == "result" and result.returncode == 1, frames
        return frames, result.stderr

    def remote(name, port):
        return {"name": name, "transport": "streamable-http", "url": f"http://127.0.0.1:{port}/mcp"}

    command(["dsh", "plugin", "--profile", "multica", "add", f"/opt/multica-ai-dsh-runtime-{OLD}.tgz"])
    assert json.loads(command([*DSH, "--probe"]))["plugin_version"] == OLD
    command(["/usr/local/bin/runner-entrypoint", "true"])
    assert json.loads(command([*DSH, "--probe"]))["plugin_version"] == NEW

    with closing(socket.socket()) as blocked, closing(socket.socket()) as ephemeral:
        blocked.bind(("127.0.0.1", 0))  # reserve a refused port without listening
        ephemeral.bind(("127.0.0.1", 0))
        port = ephemeral.getsockname()[1]
        ephemeral.close()
        http_log = home / "http-mcp.log"
        with http_log.open("w") as log:
            native = subprocess.Popen([sys.executable, "/opt/cad-studio/upstream/mcp-server/server.py",
                                       "--transport", "streamable-http", "--port", str(port)],
                                      env=env, stdout=log, stderr=log)
            try:
                for _ in range(70):
                    try:
                        with socket.create_connection(("127.0.0.1", port), timeout=0.2):
                            break
                    except OSError:
                        if native.poll() is not None:
                            raise RuntimeError(http_log.read_text())
                        time.sleep(0.1)
                local = {"name": "cad_local", "transport": "stdio",
                         "command": "/opt/cad-studio/bin/cad-studio-mcp", "args": [], "env": {}}
                frames, diagnostics = execute([remote("offline", blocked.getsockname()[1]),
                                               remote("reachable", port), local])
                assert "MCP offline unavailable (ECONNREFUSED)" in diagnostics, diagnostics
                assert "skipping this server" not in diagnostics.replace(
                    "MCP offline unavailable (ECONNREFUSED); skipping this server", "")
                assert "ListToolsRequest" in diagnostics, diagnostics
                assert "ListToolsRequest" in http_log.read_text(), http_log.read_text()
                assert any(f["type"] == "session" for f in frames)
                assert frames[-1]["error"]["code"] == "MISSING_CREDENTIAL", frames[-1]
            finally:
                native.terminate()
                native.wait(timeout=10)

    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), RejectAuth) as denied:
        thread = threading.Thread(target=denied.serve_forever, daemon=True)
        thread.start()
        try:
            frames, diagnostics = execute([remote("restricted", denied.server_port)])
            assert "skipping this server" not in diagnostics
            result = frames[-1]
            assert result["error"]["code"] == "DSH_RUNTIME_ERROR" and "401" in result["error"]["message"], result
        finally:
            denied.shutdown()
            thread.join()
    print(json.dumps({"cachedVersion": OLD, "loadedVersion": NEW, "offlineRemote": "isolated",
                      "healthyRemote": "tools/list", "healthyStdio": "tools/list",
                      "modelError": "MISSING_CREDENTIAL", "mcpAuth": "HTTP 401 propagated"}))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="tianfu-dsh-smoke-") as folder:
        run(Path(folder))
