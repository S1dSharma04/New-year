// The soundtrack: song 1 for 32 seconds, then song 2 from its 16-second mark. The show's clock follows the music, so cuts land on the beat.
const Sound = (() => {
  const SWAP = 32, SKIP = 15.99 - 15.504, AGAIN = 77; // AGAIN: song 2 starts over here, 96 beats after it began
  let ac, out, bufs, on = true, t0 = 0, playing = false, nodes = [], want = null;
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  try { ac = new (self.AudioContext || self.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .9; out.connect(ac.destination); Promise.all([ac.decodeAudioData(raw(MUSIC.a)), ac.decodeAudioData(raw(MUSIC.b))]).then(b => { bufs = b; self.MUSIC = null; if (want !== null) go(want()); }).catch(() => { ac = null; }); } catch { ac = null; }
  function add(buf, at, skip, vol, len) { const now = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), late = Math.max(0, now - at); if (late >= buf.duration - skip || len && late >= len) return; s.buffer = buf; s.connect(g); g.connect(out); g.gain.setValueAtTime(vol, Math.max(now, at)); if (len) { g.gain.setValueAtTime(vol, Math.max(now, at + len - .03)); g.gain.linearRampToValueAtTime(0, at + len + .01); } s.start(Math.max(now, at), skip + late); nodes.push(s); return s; }
  function stop() { for (const s of nodes.splice(0)) { s.onended = null; try { s.stop(); } catch { } } playing = false; }
  function go(T) { stop(); t0 = ac.currentTime + .02 - T; add(bufs[0], t0, 0, 1, SWAP); for (let k = 0; k < 12; k++) add(bufs[1], t0 + SWAP + k * (AGAIN - SWAP), SKIP, k ? .6 : 1); playing = true; }
  return { get ready() { return !!bufs || !ac; }, get playing() { return playing && ac.state === 'running'; }, get time() { return ac.currentTime - t0; }, get on() { return on; },
    // clock: a function giving the show's present time, so music that is allowed late joins in at the right place
    start(clock) { if (!ac) return Promise.resolve(false); return Promise.race([ac.resume(), new Promise(r => setTimeout(r, 250))]).then(() => { if (ac.state !== 'running') return false; if (!playing) { if (bufs) go(clock()); else want = clock; } return true; }); },
    restart() { if (ac && bufs && ac.state === 'running') go(0); else stop(); }, pause(v) { if (ac && playing) v ? ac.suspend() : ac.resume(); },
    toggle() { on = !on; if (ac) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .05); return on; } };
})();
