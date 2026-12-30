// Draws a score card on this device, then shares or saves it.
const load = (src) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src })
const MEDAL = { bronze: ['#f0b07c', '#a85a26'], silver: ['#ffffff', '#93a0ba'], gold: ['#ffeb9c', '#e09a12'] }

export async function drawCard({ slug, name, score, medal, run, note, version }) {
  const c = document.createElement('canvas'), g = c.getContext('2d')
  c.width = 1080; c.height = 1350
  await Promise.all([document.fonts.load('700 80px Fredoka'), document.fonts.load('500 40px Figtree')])
  const back = g.createLinearGradient(0, 0, 700, 1350); back.addColorStop(0, '#2b3a86'); back.addColorStop(1, '#0d1230')
  g.fillStyle = back; g.fillRect(0, 0, 1080, 1350)
  const cover = await load(`/covers/${slug}.webp?v=${version}`)
  g.save(); g.beginPath(); g.roundRect(70, 70, 940, 705, 48); g.clip(); g.drawImage(cover, 70, 70, 940, 705); g.restore()
  const fit = (text, size, weight, family, width) => { do { g.font = `${weight} ${size}px ${family}`; size -= 2 } while (g.measureText(text).width > width && size > 24) }
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; fit(name, 84, 700, 'Fredoka', medal ? 720 : 940); g.fillText(name, 70, 885)
  g.fillStyle = '#ffc93c'; fit(score, 210, 700, 'Fredoka', medal ? 720 : 940); g.fillText(score, 64, 1080)
  g.fillStyle = '#c9d2f5'; fit(note, 42, 500, 'Figtree', 940); g.fillText(note, 70, 1160)
  if (medal) {
    const q = g.createLinearGradient(0, 850, 0, 1050); q.addColorStop(0, MEDAL[medal][0]); q.addColorStop(1, MEDAL[medal][1])
    g.fillStyle = q; g.beginPath(); g.arc(905, 960, 95, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke()
    g.fillStyle = '#2a1c05'; g.textAlign = 'center'; g.font = '700 42px Fredoka'; g.fillText(medal, 905, 974); g.textAlign = 'left'
  }
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(70, 1210, 940, 3)
  g.fillStyle = '#ffc93c'; g.font = '700 54px Fredoka'; g.fillText('rompzone', 70, 1290)
  if (run > 1) { g.textAlign = 'right'; g.fillStyle = '#ffffff'; g.font = '500 40px Figtree'; g.fillText(`${run} day streak`, 1010, 1287) }
  return c
}

export async function openCard(info) {
  const box = document.getElementById('card-box'), say = document.getElementById('card-done'), send = document.getElementById('card-share'), save = document.getElementById('card-save'), copy = document.getElementById('card-copy')
  const canvas = await drawCard(info), url = location.origin + location.pathname + (info.beat ? '?beat=' + info.beat : ''), picture = document.getElementById('card-picture')
  picture.src = canvas.toDataURL('image/png'); picture.alt = `Score card: ${info.name}, ${info.score}`
  const file = await new Promise((k) => canvas.toBlob((b) => k(new File([b], `rompzone-${info.slug}.png`, { type: 'image/png' })), 'image/png'))
  const files = navigator.canShare?.({ files: [file] })
  say.textContent = ''
  send.hidden = !navigator.share
  send.onclick = async () => { try { await navigator.share({ text: info.text, url, ...(files ? { files: [file] } : {}) }) } catch (e) { if (e.name !== 'AbortError') say.textContent = 'Could not share. Try saving the picture.' } }
  save.href = picture.src; save.download = file.name
  copy.onclick = async () => { try { await navigator.clipboard.writeText(info.text + ' ' + url); say.textContent = 'Copied.' } catch { say.textContent = 'Could not copy.' } }
  box.showModal()
}
