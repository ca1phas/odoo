// The live channel of HAP (engine.io 3 at /mds2/) over plain requests, for a browser whose web sockets are refused on the way: same packets, same session, long polling instead of a socket.
(() => {
  const Real = window.WebSocket; if (!Real || Real.__poll) return;
  class Poll extends EventTarget {
    constructor(url) { super(); this.url = url; this.readyState = 0; this.protocol = ''; this.extensions = ''; this.bufferedAmount = 0; this.binaryType = 'blob'; this.base = url.replace(/^ws/, 'http').replace(/transport=websocket/, 'transport=polling').replace(/&sid=[^&]*/, ''); this.queue = Promise.resolve(); this.start(); }
    fire(type, more) { const e = type === 'message' ? new MessageEvent('message', more) : type === 'close' ? new CloseEvent('close', more) : new Event(type); this.dispatchEvent(e); const f = this['on' + type]; if (typeof f === 'function') f.call(this, e); }
    split(t) { const out = []; let i = 0; while (i < t.length) { const c = t.indexOf(':', i); if (c < 0) break; const n = Number(t.slice(i, c)); out.push(t.slice(c + 1, c + 1 + n)); i = c + 1 + n; } return out; }
    async ask(more) { const r = await fetch(this.base + (this.sid ? '&sid=' + this.sid : '') + '&t=' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { credentials: 'include', ...more }); if (!r.ok) throw new Error('live channel ' + r.status); return r.text(); }
    async start() {
      try {
        const first = this.split(await this.ask()); this.sid = JSON.parse(first[0].slice(1)).sid; this.readyState = 1; this.fire('open'); first.forEach((data) => { (window.__live = window.__live || []).push(data.slice(0, 3000)); this.fire('message', { data }); });
        while (this.readyState === 1) for (const data of this.split(await this.ask())) { if (data !== '3' && data !== '6') (window.__live = window.__live || []).push(data.slice(0, 3000)); if (data === '1') return this.end(); if (data !== '6') this.fire('message', { data }); }
      } catch (e) { (window.__liveErr = window.__liveErr || []).push(String(e)); this.end(); }
    }
    send(data) { this.queue = this.queue.then(() => this.ask({ method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: String(data).length + ':' + data })).catch(() => this.end()); }
    end() { if (this.readyState === 3) return; this.readyState = 3; this.fire('close', { code: 1000, reason: '', wasClean: true }); }
    close() { this.end(); }
  }
  for (const [k, v] of [['CONNECTING', 0], ['OPEN', 1], ['CLOSING', 2], ['CLOSED', 3]]) { Poll[k] = v; Poll.prototype[k] = v; }
  function Socket(url, p) { return /\/mds2\//.test(String(url)) ? new Poll(String(url)) : p === undefined ? new Real(url) : new Real(url, p); }
  Object.assign(Socket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3, __poll: true }); Socket.prototype = Real.prototype; window.WebSocket = Socket;
})();
