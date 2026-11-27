// Explicit status for old installer bookmarks, including streamed and HEAD requests.
export function GET() {
  return new Response("页面未找到 · 天覆科技", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
