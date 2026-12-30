// The little room where two iPads meet. It passes messages on, keeps nothing, and closes when the visit ends.
import { DurableObject } from 'cloudflare:workers';
import { allowed, BIG, END, isCode, LONGEST, newCode, SMALL, VERSION, WAIT } from '../src/world/visit.ts';

interface Env { ROOM: DurableObjectNamespace<Room> }
interface Who { host: boolean; inside: boolean; since: number }
// A slow network can hold messages back and bring 20 seconds of them at once. That is not a flood.
const OPEN = 1, SPAN = 5000, MOST = 240;
const who = (ws: WebSocket) => ws.deserializeAttachment() as Who;
const random = (n: number) => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 2 ** 32 - (2 ** 32 % n)); return a[0] % n; };

export class Room extends DurableObject<Env> {
  private pace = new Map<WebSocket, { from: number; n: number }>();
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  private one(host: boolean) { return this.ctx.getWebSockets().find((w) => w.readyState === OPEN && who(w)?.host === host); }

  async fetch(req: Request) {
    const [, role, code] = new URL(req.url).pathname.split('/'), host = role === 'host', there = this.one(true);
    if (host && there) return new Response('taken', { status: 409 });
    const [mine, ws] = Object.values(new WebSocketPair());
    if (!host && (!there || this.one(false))) { ws.accept(); ws.close(there ? END.full : END.none); return new Response(null, { status: 101, webSocket: mine }); }
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ host, inside: false, since: Date.now() } satisfies Who);
    if (host) { await this.ctx.storage.setAlarm(Date.now() + WAIT); ws.send(JSON.stringify({ k: 'code', code })); }
    return new Response(null, { status: 101, webSocket: mine });
  }
  async webSocketMessage(ws: WebSocket, text: string | ArrayBuffer) {
    const now = Date.now(), p = this.pace.get(ws) ?? { from: now, n: 0 }, me = who(ws), other = this.one(!me.host);
    if (now - p.from > SPAN) { p.from = now; p.n = 0; } p.n++; this.pace.set(ws, p);
    if (p.n > MOST || typeof text !== 'string' || text.length > BIG) { ws.close(END.much); await this.gone(ws); return; }
    let kind: unknown; try { kind = (JSON.parse(text) as { k?: unknown } | null)?.k; } catch { return; }
    if (!other || !allowed(kind, me.host, me.inside) || (kind !== 'town' && text.length > SMALL)) return;
    if (kind === 'no') { other.close(END.no); return; }
    if (kind === 'in') { ws.serializeAttachment({ ...me, inside: true }); other.serializeAttachment({ ...who(other), inside: true }); await this.ctx.storage.setAlarm(now + LONGEST); }
    other.send(text);
  }
  async webSocketClose(ws: WebSocket) { await this.gone(ws); }
  async webSocketError(ws: WebSocket) { await this.gone(ws); }
  /** When one leaves, the visit is over for both. A guest who only knocked leaves the host waiting. */
  private async gone(ws: WebSocket) {
    const me = who(ws), other = this.one(!me.host); this.pace.delete(ws);
    if (!me.host && !me.inside) { if (!this.one(false)) other?.send(JSON.stringify({ k: 'bye' })); return; }
    other?.close(END.left); await this.wipe();
  }
  private async wipe() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() { for (const w of this.ctx.getWebSockets()) w.close(END.late); await this.wipe(); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), code = /^\/room\/(new|[a-l]{3}\d{3})$/.exec(url.pathname)?.[1];
    if (!code) return new Response('Not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('This is a room for two iPads.', { status: 426 });
    let from = ''; try { from = new URL(req.headers.get('Origin') ?? '').host; } catch { /* no origin */ }
    if (from !== url.host) return new Response('Only from the game', { status: 403 });
    if (url.searchParams.get('v') !== String(VERSION)) { const [mine, ws] = Object.values(new WebSocketPair()); ws.accept(); ws.close(END.old); return new Response(null, { status: 101, webSocket: mine }); }
    if (isCode(code)) return env.ROOM.getByName(code).fetch(new Request(`https://room/guest/${code}`, req));
    for (let i = 0; i < 6; i++) { const c = newCode(random), r = await env.ROOM.getByName(c).fetch(new Request(`https://room/host/${c}`, req)); if (r.status !== 409) return r; }
    return new Response('Try again', { status: 503 });
  },
} satisfies ExportedHandler<Env>;
