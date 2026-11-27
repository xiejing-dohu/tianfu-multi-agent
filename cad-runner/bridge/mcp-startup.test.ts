import type { Context } from '@deepseek-ai/cordis'
import type { Config } from '@deepseek-ai/dsh-mcp-client'
import { describe, expect, it, vi } from 'vitest'
import { mountMcp } from '../src/mcp-startup.js'

const defaults = { toolCallTimeoutMs: 60_000, failOnStartupError: true }
const remote: Config = { ...defaults, headers: {}, serverName: 'cad_remote', transport: 'streamable-http', url: 'http://localhost:8000' }
const local: Config = { ...defaults, args: [], env: {}, cwd: '/tmp', serverName: 'cad_local', transport: 'stdio', command: 'cad-studio-mcp' }
const refused = Object.assign(new Error('connection refused'), { code: 'ECONNREFUSED' })
function startup(cause: Error) {
  return new Error('mcp-client(cad_remote): initial connection or tool synchronization failed', { cause })
}
function registration(error?: Error) {
  return Object.assign(error ? Promise.reject(error) : Promise.resolve(), { dispose: vi.fn(async () => {}) })
}

describe('per-run MCP startup', () => {
  it('releases just the offline remote, registers the local server, and retries remote on a new run', async () => {
    const offline = registration(startup(new Error('Version negotiation probe failed', {
      cause: new TypeError('fetch failed', { cause: refused }),
    })))
    const ready = registration()
    const plugin = vi.fn().mockReturnValueOnce(offline).mockReturnValue(ready)
    const ctx = { plugin } as unknown as Context
    const log = vi.fn()
    await mountMcp(ctx, remote, log)
    await mountMcp(ctx, local, log)
    await mountMcp(ctx, remote, log)
    expect(offline.dispose).toHaveBeenCalledOnce()
    expect(ready.dispose).not.toHaveBeenCalled()
    expect(plugin.mock.calls.map(args => args[1])).toEqual([remote, local, remote])
    expect(log.mock.calls).toEqual([['MCP cad_remote unavailable (ECONNREFUSED); skipping this server for this run']])
  })
  it.each([
    [remote, startup(new Error('HTTP 401'))], [remote, startup(new Error('HTTP 403'))],
    [remote, startup(Object.assign(new Error('certificate invalid'), { code: 'CERT_HAS_EXPIRED' }))],
    [remote, new Error('model request failure', { cause: refused })],
    [remote, new Error('model authentication failed')], [local, startup(refused)],
    [remote, startup(new Error('bad tool schema'))],
  ] as const)('propagates errors outside the remote transport outage', async (config, error) => {
    const handle = registration(error)
    const log = vi.fn()
    await expect(mountMcp({ plugin: () => handle } as unknown as Context, config, log)).rejects.toBe(error)
    expect(log).not.toHaveBeenCalled()
  })
})
