// The little room where two, three or four iPads meet. It passes messages on, keeps nothing, and closes when the visit ends.
import { DurableObject } from 'cloudflare:workers';
import { allowed, BIG, colour, END, FRIENDS, isCode, LONGEST, newCode, SMALL, VERSION, WAIT } from '../src/world/visit.ts';

interface Env { ROOM: DurableObjectNamespace<Room> }
/** The host also keeps how many friends may come, until when the door is open, and the next free number. */
interface Who { id: number; host: boolean; inside: boolean; gone?: boolean; max: number; open: number; next: number }
// A slow network can hold messages back and bring 20 seconds of them at once. That is not a flood.
const OPEN = 1, SPAN = 5000, MOST = 240;
const who = (ws: WebSocket) => ws.deserializeAttachment() as Who;
const random = (n: number) => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 2 ** 32 - (2 ** 32 % n)); return a[0] % n; };

export class Room extends DurableObject<Env> {
  private pace = new Map<WebSocket, { from: number; n: number }>();
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  private get all() { return this.ctx.getWebSockets().filter((w) => w.readyState === OPEN && who(w) && !who(w).gone); }
  private get host() { return this.all.find((w) => who(w).host); }
  private get guests() { return this.all.filter((w) => !who(w).host); }
  private note(ws: WebSocket, more: Partial<Who>) { ws.serializeAttachment({ ...who(ws), ...more }); }

  async fetch(req: Request) {
    const url = new URL(req.url), [, role, code] = url.pathname.split('/'), asHost = role === 'host', there = this.host, now = Date.now(), max = url.searchParams.get('n') === String(FRIENDS) ? FRIENDS : 1;
    if (asHost && there) return new Response('taken', { status: 409 });
    const [mine, ws] = Object.values(new WebSocketPair()), door = there && who(there), guests = this.guests;
    // A grown-up who allowed one friend only did not allow a town with four children.
    const why = asHost ? 0 : !door || door.open < now ? END.none : guests.length >= door.max ? END.full : max < door.max ? END.many : 0;
    if (why) { ws.accept(); ws.close(why); return new Response(null, { status: 101, webSocket: mine }); }
    this.ctx.acceptWebSocket(ws);
    if (asHost) {
      ws.serializeAttachment({ id: 0, host: true, inside: false, max, open: now + WAIT, next: 0 } satisfies Who);
      await this.ctx.storage.setAlarm(now + WAIT); ws.send(JSON.stringify({ k: 'code', code }));
    } else {
      let slot = 1; while (guests.some((g) => colour(who(g).id) === slot)) slot++;
      ws.serializeAttachment({ id: door!.next * (FRIENDS + 1) + slot, host: false, inside: false, max: 0, open: 0, next: 0 } satisfies Who); this.note(there!, { next: door!.next + 1 });
    }
    return new Response(null, { status: 101, webSocket: mine });
  }
  async webSocketMessage(ws: WebSocket, text: string | ArrayBuffer) {
    const now = Date.now(), p = this.pace.get(ws) ?? { from: now, n: 0 }, me = who(ws); if (me.gone) return;
    if (now - p.from > SPAN) { p.from = now; p.n = 0; } p.n++; this.pace.set(ws, p);
    if (p.n > MOST || typeof text !== 'string' || text.length > BIG) { ws.close(END.much); await this.gone(ws); return; }
    let m: Record<string, unknown>; try { m = JSON.parse(text) as Record<string, unknown>; } catch { return; }
    const kind = m?.k; if (!allowed(kind, me.host, me.inside) || (kind !== 'town' && kind !== 'home' && text.length > SMALL)) return;
    if (kind === 'door') { this.note(ws, { open: now + WAIT }); return; }
    if (kind === 'shut') { this.note(ws, { open: 0 }); return; }
    const { to, ...rest } = m, out = JSON.stringify({ ...rest, f: me.id }), inside = this.all.filter((w) => w !== ws && who(w).inside);
    if (!me.host) { if (me.inside) for (const w of inside) w.send(out); else this.host?.send(out); return; }
    const one = this.guests.find((w) => who(w).id === to), waits = !!one && !who(one).inside;
    if (kind === 'here') { if (waits) one.send(out); }
    else if (kind === 'no') { if (waits) { one.close(END.no); await this.gone(one); } }
    else if (kind === 'out') { if (one && !waits) { one.close(END.out); await this.gone(one); } }
    else if (kind === 'in') {
      if (!waits) return;
      if (!me.inside) await this.ctx.storage.setAlarm(now + LONGEST);
      this.note(one, { inside: true }); this.note(ws, { inside: true }); one.send(JSON.stringify({ k: 'in', you: who(one).id, f: me.id }));
    }
    else if (to !== undefined) { if (one && !waits) one.send(out); }
    else for (const w of inside) w.send(out);
  }
  async webSocketClose(ws: WebSocket) { await this.gone(ws); }
  async webSocketError(ws: WebSocket) { await this.gone(ws); }
  /** When the host leaves, the visit is over for all. A guest only says goodbye, and the last one ends the visit. */
  private async gone(ws: WebSocket) {
    const me = who(ws); if (!me || me.gone) return; this.pace.delete(ws); this.note(ws, { gone: true });
    if (me.host) { for (const w of this.guests) { this.note(w, { gone: true }); w.close(END.left); } await this.wipe(); return; }
    const host = this.host, left = this.guests, bye = JSON.stringify({ k: 'bye', f: me.id }); if (!host) return;
    host.send(bye); if (me.inside) for (const w of left) if (who(w).inside) w.send(bye);
    if (who(host).inside && !left.length) { this.note(host, { gone: true }); host.close(END.left); await this.wipe(); }
  }
  private async wipe() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() { for (const w of this.all) { this.note(w, { gone: true }); w.close(END.late); } await this.wipe(); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), code = /^\/room\/(new|[a-l]{3}\d{3})$/.exec(url.pathname)?.[1];
    if (!code) return new Response('Not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('This is a room for iPads.', { status: 426 });
    let from = ''; try { from = new URL(req.headers.get('Origin') ?? '').host; } catch { /* no origin */ }
    if (from !== url.host) return new Response('Only from the game', { status: 403 });
    if (url.searchParams.get('v') !== String(VERSION)) { const [mine, ws] = Object.values(new WebSocketPair()); ws.accept(); ws.close(END.old); return new Response(null, { status: 101, webSocket: mine }); }
    if (isCode(code)) return env.ROOM.getByName(code).fetch(new Request(`https://room/guest/${code}${url.search}`, req));
    for (let i = 0; i < 6; i++) { const c = newCode(random), r = await env.ROOM.getByName(c).fetch(new Request(`https://room/host/${c}${url.search}`, req)); if (r.status !== 409) return r; }
    return new Response('Try again', { status: 503 });
  },
} satisfies ExportedHandler<Env>;
