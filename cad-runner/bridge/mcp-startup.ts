import type { Context } from '@deepseek-ai/cordis'
import * as McpClient from '@deepseek-ai/dsh-mcp-client'

const offlineCodes = new Set(['ECONNREFUSED', 'ECONNRESET', 'ENETUNREACH', 'EHOSTUNREACH',
  'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET'])

function offlineCode(config: McpClient.Config, error: unknown): string | undefined {
  if (config.transport !== 'streamable-http' || !(error instanceof Error)
      || error.message !== `mcp-client(${config.serverName}): initial connection or tool synchronization failed`) {
    return undefined
  }
  for (let cause = error.cause; cause instanceof Error; cause = cause.cause) {
    const code = (cause as NodeJS.ErrnoException).code
    if (typeof code === 'string' && offlineCodes.has(code)) return code
  }
  return undefined
}

export async function mountMcp(ctx: Context, config: McpClient.Config, diagnostic: (message: string) => void) {
  const registration = ctx.plugin(McpClient, config)
  try {
    await registration
  } catch (error) {
    const reason = offlineCode(config, error)
    if (!reason) throw error
    await registration.dispose()
    diagnostic(`MCP ${config.serverName} unavailable (${reason}); skipping this server for this run`)
  }
}
