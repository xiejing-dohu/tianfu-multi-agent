# 天覆科技多智能体工作台

本仓库包含天覆科技本地部署正在使用的 Web 工作台、Codex 和 DeepSeek 任务运行器、CAD Studio 任务插件及 Compose 配置。服务端使用 `runner.override.yml` 中按摘要固定的 Multica 后端镜像。后端对应的源码提交为 `9b1ab4f9eed9153a94719596eb8a728d2770f065`，可在 [Multica 上游](https://github.com/multica-ai/multica) 查阅。

| 路径 | 开发内容 |
| --- | --- |
| `web-tianfu/apps/web`、`web-tianfu/packages` | 工作台、任务派发、CAD 功能选择器以及插件宿主 |
| `cad-plugin/` | CAD Studio 面板、绘图委托、附件预览、校核及插件打包 |
| `cad-runner/` | 任务容器里的 CAD stdio 工具、运行入口和验收脚本 |
| `bridge-source/` | DeepSeek Harness 运行时桥接源码 |
| `multica-compose.yml`、`*.override.yml`、`multica.ps1` | 数据库、服务端、前端、邮件测试和运行器的本地编排 |

## 参与开发

获得仓库访问权限后，克隆仓库并从 `main` 新建自己的功能分支。例如，修改 CAD 工作流说明时可以这样开始：

```powershell
git clone https://github.com/xiejing-dohu/tianfu-multi-agent.git
cd tianfu-multi-agent
git switch -c feature/cad-workflow-help
```

改动完成后，运行相关测试，提交到自己的分支，再向 `main` 提交 Pull Request。在 PR 中说明改了哪个入口、如何验证；界面改动可以附一张脱敏截图。CAD 功能说明保存在 `web-tianfu/packages/core/issues/stores/cad-studio-workflows.json`，派单页和 CAD 插件共用这份数据。修改后可运行 `python cad-plugin/build.py` 验证打包。

## 本地配置

全新克隆后执行 `Copy-Item team.env.example .env`，在本机填写数据库密码、JWT 密钥、插件加密密钥和模型网关凭据。插件加密密钥使用 32 个随机字节的 Base64 编码。插件页面所在的独立主机名需要在浏览器所在电脑上解析到本机。已有部署继续使用原有的私有配置与 Docker 卷。

在 Windows Docker Desktop 的 Linux 容器模式下，先用 `./multica.ps1 check` 验证 Compose。新机器要先构建基础运行器，再构建前端与 CAD 运行器：

```powershell
docker build --build-arg NODE_SOURCE_IMAGE=node:22.19.0-bookworm-slim -f Dockerfile.runner -t multica-local-runner:20261105 .
docker compose -p multica-local --env-file .env -f multica-compose.yml -f mail.override.yml -f runner.override.yml build frontend runner
./multica.ps1 start
```

工作台默认使用 `http://localhost:3300`，本机测试收件箱使用 `http://localhost:3325`。全新安装还需要在自己的工作区完成账号登录、运行器注册和智能体分配。CAD 插件的构建、权限与安装步骤见 `cad-plugin/README.md`。工作区的历史任务、附件、数据库及运行密钥由部署管理员单独管理。

上游许可证与归属说明随对应源文件保留，见 `web-tianfu/LICENSE`、`web-tianfu/NOTICE` 和 `cad-plugin/CAD-Studio-LICENSE`。
