// Every game has its own tune, made up in code from its name: chords, bass, drums and a melody.
// It is quiet, follows the mood of the game and grows as the score does.
const SCALES = { bright: [0, 2, 4, 7, 9], calm: [0, 2, 4, 7, 11], night: [0, 3, 5, 7, 10], drive: [0, 2, 3, 7, 9], play: [0, 2, 4, 5, 7, 9] }
const CHORDS = { bright: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], calm: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14]], night: [[0, 3, 7, 10], [8, 12, 15], [3, 7, 10], [10, 14, 17]], drive: [[0, 3, 7], [10, 14, 17], [8, 12, 15], [7, 10, 14]], play: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [7, 11, 14]] }
const SPEED = { bright: 112, calm: 78, night: 84, drive: 132, play: 104 }
const hz = (n) => 440 * 2 ** ((n - 69) / 12)

export function compose(slug, mood = 'bright') {
  let seed = 7
  for (const c of slug) seed = (seed * 31 + c.charCodeAt(0)) % 2147483647
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5; i++) rnd()
  const scale = SCALES[mood], root = 57 + Math.floor(rnd() * 7), chords = CHORDS[mood], swing = rnd() * 0.12
  // Two phrases of sixteen steps. The melody walks up and down the scale and rests often.
  const phrase = () => { let at = Math.floor(rnd() * scale.length); return Array.from({ length: 16 }, (_, i) => { if (rnd() > (i % 4 === 0 ? 0.82 : i % 2 ? 0.26 : 0.5)) return null; at = Math.max(-2, Math.min(scale.length + 3, at + Math.round((rnd() - 0.5) * 4))); const n = scale.length; return scale[((at % n) + n) % n] + 12 * Math.floor(at / n) }) }
  const a = phrase(), b = phrase()
  return { root, chords, swing, bpm: SPEED[mood] + Math.floor(rnd() * 12) - 6, bars: [a, a, b, a.map((n, i) => (i < 8 ? n : b[i]))], beat: Array.from({ length: 8 }, (_, i) => (i === 0 ? 1 : rnd() > 0.6 ? 0.7 : 0)), arp: rnd() > 0.5 }
}

export function makeTune(slug, mood) {
  const song = compose(slug, mood), soft = mood === 'calm' || mood === 'night'
  let audio, gain, timer = 0, step = 0, next = 0, heat = 0, loud = () => true, hiss = null
  const tone = (note, at, length, type, level, cut = 2400) => {
    const osc = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter()
    osc.type = type; osc.frequency.value = hz(note); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, at); f.frequency.exponentialRampToValueAtTime(cut * 0.35, at + length)
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(level, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0004, at + length)
    osc.connect(f).connect(g).connect(gain); osc.start(at); osc.stop(at + length + 0.02)
  }
  const hit = (at, level, high) => {
    if (!hiss) { hiss = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
    const s = audio.createBufferSource(), g = audio.createGain(), f = audio.createBiquadFilter()
    s.buffer = hiss; f.type = 'highpass'; f.frequency.value = high; g.gain.setValueAtTime(level, at); g.gain.exponentialRampToValueAtTime(0.0004, at + 0.05); s.connect(f).connect(g).connect(gain); s.start(at); s.stop(at + 0.08)
  }
  const kick = (at, level) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.12); g.gain.setValueAtTime(level, at); g.gain.exponentialRampToValueAtTime(0.0004, at + 0.18); o.connect(g).connect(gain); o.start(at); o.stop(at + 0.2) }
  function write() {
    const length = 60 / (song.bpm * (1 + heat * 0.12)) / 4
    // After a pause in the page the clock has moved on: carry on from now instead of playing everything late.
    if (next < audio.currentTime) next = audio.currentTime + 0.05
    while (next < audio.currentTime + 0.35) {
      const i = step % 16, bar = Math.floor(step / 16), chord = song.chords[bar % 4], at = next + (i % 2 ? song.swing * length : 0)
      if (loud()) {
        if (i === 0) for (const n of chord) tone(song.root + n - 12, at, length * 15, 'triangle', 0.022, 900)
        if (i % 2 === 0 && song.beat[i / 2]) tone(song.root + chord[0] - 24, at, length * 2.6, 'triangle', 0.075 * song.beat[i / 2], 500)
        const n = song.bars[bar % 4][i]
        if (n !== null && bar > 0) tone(song.root + n + 12, at, length * 3.4, soft ? 'sine' : 'triangle', 0.042, 3200)
        if (song.arp && bar > 1 && i % 2 === 0) tone(song.root + chord[(i / 2) % chord.length] + 12, at, length * 1.4, 'sine', 0.014 + heat * 0.012)
        if (!soft || heat > 0.4) { if (i % 8 === 0) kick(at, 0.12); if (i % 8 === 4) hit(at, 0.028, 1800) }
        if (bar > 1 && i % 4 === 2) hit(at, 0.012 + heat * 0.012, 7000)
      }
      next += length; step++
    }
  }
  return {
    play(context, to, on) {
      if (!context || timer) return
      audio = context; loud = on
      if (!gain) { gain = audio.createGain(); gain.connect(to) }
      gain.gain.cancelScheduledValues(audio.currentTime); gain.gain.setValueAtTime(0.0001, audio.currentTime); gain.gain.linearRampToValueAtTime(0.8, audio.currentTime + 0.6)
      next = audio.currentTime + 0.08; write(); timer = setInterval(write, 120)
    },
    push(k) { heat += (k - heat) * 0.01 },
    stop() { if (!timer) return; clearInterval(timer); timer = 0; step -= step % 16; gain.gain.cancelScheduledValues(audio.currentTime); gain.gain.setTargetAtTime(0.0001, audio.currentTime, 0.12) },
  }
}
