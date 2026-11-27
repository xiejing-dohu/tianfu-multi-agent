FROM multica-local-runner:20261105 AS cad_build
USER root
WORKDIR /opt/cad-studio/upstream
ADD --checksum=sha256:54ba7c5e860441b33a930db02200ad5652665ba4742199c199ea53e50c4b61a2 https://codeload.github.com/wzyn20051216/solidworks-automation-skill/tar.gz/500c26a64f36498f305079582e447c87417a7dca /tmp/cad-studio.tar.gz
RUN tar -xzf /tmp/cad-studio.tar.gz --strip-components=1 && \
    python -m pip install --no-cache-dir uv==0.12.0 && \
    UV_PROJECT_ENVIRONMENT=/opt/cad-studio/venv uv sync --locked --no-dev --no-install-project --no-cache --python /usr/local/bin/python

FROM multica-local-runner:20261105 AS bridge_build
USER root
WORKDIR /opt/dsh-multica-runtime
COPY bridge/mcp-startup.ts src/
COPY bridge/mcp-startup.test.ts tests/
COPY bridge/bridge.patch /tmp/bridge.patch
RUN git apply --recount /tmp/bridge.patch && pnpm check && npm pack --pack-destination /opt

FROM multica-local-runner:20261105
USER root
# ezdxf needs a system outline font to render drawing annotations, including Chinese.
RUN apt-get update && apt-get install -y --no-install-recommends fonts-wqy-zenhei && rm -rf /var/lib/apt/lists/*
# Map ezdxf's first Unicode fallback name to the installed WenQuanYi font.
RUN mkdir -p /usr/local/share/fonts/cad && ln -s /usr/share/fonts/truetype/wqy/wqy-zenhei.ttc /usr/local/share/fonts/cad/ArialUni.ttf
USER node
LABEL org.opencontainers.image.title="Tianfu Multica runner with CAD Studio" \
      io.tianfu.cad-studio.version="2.2.0" \
      io.tianfu.cad-studio.revision="500c26a64f36498f305079582e447c87417a7dca"
COPY --from=cad_build /opt/cad-studio/venv /opt/cad-studio/venv
COPY --from=cad_build /opt/cad-studio/upstream/mcp-server /opt/cad-studio/upstream/mcp-server
COPY --from=cad_build /opt/cad-studio/upstream/scripts /opt/cad-studio/upstream/scripts
COPY --from=cad_build /opt/cad-studio/upstream/apps/desktop/cad_workbench /opt/cad-studio/upstream/apps/desktop/cad_workbench
COPY --from=cad_build /opt/cad-studio/upstream/subskills/autocad-automation /opt/cad-studio/upstream/subskills/autocad-automation
COPY --from=cad_build /opt/cad-studio/upstream/config /opt/cad-studio/upstream/config
COPY --from=cad_build /opt/cad-studio/upstream/profiles /opt/cad-studio/upstream/profiles
COPY --from=cad_build /opt/cad-studio/upstream/examples /opt/cad-studio/upstream/examples
COPY --from=cad_build /opt/cad-studio/upstream/LICENSE /opt/cad-studio/upstream/capabilities.yaml /opt/cad-studio/upstream/
COPY --chmod=755 bin/ /opt/cad-studio/bin/
COPY --from=bridge_build /opt/multica-ai-dsh-runtime-0.2.0-private.1-tianfu.2.tgz /opt/
COPY --chmod=755 runner-entrypoint /usr/local/bin/runner-entrypoint
