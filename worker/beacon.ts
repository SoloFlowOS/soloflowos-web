export async function withBeacon(response: Response, token?: string) {
  if (
    !token ||
    !/^[a-zA-Z0-9_-]+$/.test(token) ||
    !response.body ||
    !/^text\/html\b/i.test(response.headers.get('Content-Type') ?? '') ||
    (response.status !== 200 && response.status !== 404)
  )
    return response

  const html = await response.text()
  const script = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${token}"}'></script>`
  const body = html.includes('static.cloudflareinsights.com/beacon.min.js')
    ? html
    : html.replace(/<\/body>/i, script + '$&')
  const result = new Response(body, response)
  for (const name of ['Content-Length', 'Content-Encoding', 'ETag', 'Last-Modified', 'Accept-Ranges'])
    result.headers.delete(name)
  return result
}
