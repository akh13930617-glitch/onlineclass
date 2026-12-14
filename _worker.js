// Cloudflare Pages: رمز موقت سرور واسط (TURN) را می‌سازد و به‌صورت config.json می‌دهد.
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/config.json') return env.ASSETS.fetch(request);
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
    const site = request.headers.get('Sec-Fetch-Site');
    if (site && site !== 'same-origin') return new Response('{}', { status: 403, headers });
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: 21600 })
      });
      if (!r.ok) throw new Error(r.status);
      const ice = [].concat((await r.json()).iceServers)
        .map(s => ({ ...s, urls: [].concat(s.urls).filter(u => !/:53(\?|$)/.test(u)) }));
      return new Response(JSON.stringify({ ice }), { headers });
    } catch (e) {
      return new Response('{}', { status: 502, headers });
    }
  }
};
