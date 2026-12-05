import { TYPES, CITATIONS, FICHE, secours, verifier } from './posts.js';

const $ = (id) => document.getElementById(id);
const demo = new URLSearchParams(location.search).has('demo');
let post = null, page = 0;

$('type').innerHTML = Object.entries(TYPES).map(([k, t]) => `<option value="${k}">${t.nom}</option>`).join('');
$('citation').innerHTML = CITATIONS.map((c, i) => `<option value="${i}">${c.texte.slice(0, 60)}…</option>`).join('');
$('fiche').value = localStorage.getItem('selena-fiche') || FICHE;
$('fiche').oninput = () => localStorage.setItem('selena-fiche', $('fiche').value);
$('reset').onclick = () => { $('fiche').value = FICHE; localStorage.removeItem('selena-fiche'); };
const majCit = () => { $('lab-cit').hidden = $('type').value !== 'citation'; };
$('type').onchange = majCit; majCit();

$('form').onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const d = { ...f, fiche: $('fiche').value, citation: f.type === 'citation' ? CITATIONS[+f.citation] : null };
  $('go').disabled = true; $('go').textContent = '🌬️ La tempête écrit…';
  try {
    if (demo) { await new Promise((r) => setTimeout(r, 900)); post = secours(d); post.controles = verifier(post, d); post.source = 'demo'; }
    else post = await (await fetch('/api/generer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })).json();
    if (post.error) throw new Error(post.error);
    afficher(d);
  } catch (err) { alert('Oups : ' + err.message); }
  $('go').disabled = false; $('go').textContent = '🏮 Générer le post';
};

function afficher(d) {
  $('resultat').hidden = false;
  $('source').textContent = post.source === 'ia' ? '✨ Écrit par l’IA (Gemini), à relire avant de publier' : `🛟 Post de secours écrit par le code${post.raison ? ' (' + post.raison + ')' : ''}`;
  $('legende').value = post.legende;
  $('tags').textContent = post.hashtags.join(' ');
  $('idee').textContent = post.idee_visuel;
  $('controles').innerHTML = post.controles.map((c) => `<li>${c.ok ? '✅' : '⚠️'} ${c.txt}</li>`).join('');
  post.pages = d.format === 'carrousel' && post.slides.length ? [post.accroche, ...post.slides] : [post.accroche];
  page = 0; dessiner();
}

$('prev').onclick = () => { page = Math.max(0, page - 1); dessiner(); };
$('next').onclick = () => { page = Math.min(post.pages.length - 1, page + 1); dessiner(); };
$('copier').onclick = async () => { await navigator.clipboard.writeText(`${$('legende').value}\n\n${post.hashtags.join(' ')}`); $('copier').textContent = 'Copié ✓'; setTimeout(() => ($('copier').textContent = 'Copier légende + hashtags'), 1500); };
$('png').onclick = () => { const a = document.createElement('a'); a.download = `selena-post-${page + 1}.png`; a.href = $('visuel').toDataURL('image/png'); a.click(); };

function lignes(ctx, texte, max) {
  const out = []; let l = '';
  for (const m of texte.split(' ')) { if (ctx.measureText(l + m).width > max && l) { out.push(l.trim()); l = ''; } l += m + ' '; }
  return [...out, l.trim()];
}

const fond = new Image(); fond.src = 'couverture.jpg';
const pret = Promise.all([new Promise((r) => { fond.onload = r; fond.onerror = r; }), document.fonts.load('italic 60px "Cormorant Garamond"'), document.fonts.load('700 60px Cinzel')]);

async function dessiner() {
  await pret;
  const c = $('visuel'), ctx = c.getContext('2d'), W = 1080, H = 1350;
  ctx.fillStyle = '#1c1d2e'; ctx.fillRect(0, 0, W, H);
  if (fond.naturalWidth) { // recadrage 4:5 de la couverture, décalé à chaque slide
    const iw = fond.naturalWidth, ih = fond.naturalHeight, sw = iw * 0.8, sh = sw * H / W, y = ih * 0.17; // sous le titre de la couverture
    const off = [0.1, 0.45, 0.25, 0.7, 0.0, 0.35][page % 6], sx = [0.1, 0.0, 0.2, 0.05, 0.15, 0.1][page % 6];
    ctx.drawImage(fond, iw * sx, y + (ih - y - sh) * off, sw, sh, 0, 0, W, H);
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(28,29,46,.55)'); g.addColorStop(.45, 'rgba(28,29,46,.78)'); g.addColorStop(1, 'rgba(20,20,34,.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(243,238,226,.35)'; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80);
  const t = post.pages[page].replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
  let size = 78, font = (s) => `italic 500 ${s}px "Cormorant Garamond", Georgia, serif`;
  ctx.font = font(size); let ls = lignes(ctx, t, 840);
  while (ls.length > 7 && size > 48) { size -= 6; ctx.font = font(size); ls = lignes(ctx, t, 840); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#f3eee2'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18;
  const y0 = H / 2 - 40 - ((ls.length - 1) * size * 1.25) / 2;
  ls.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * size * 1.25));
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f3eee2'; ctx.font = '700 64px Cinzel, Georgia, serif'; ctx.fillText('SÉLÉNA', W / 2, H - 170);
  ctx.fillStyle = '#c9c1dc'; ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'; ctx.fillText('~ Captive de la tempête ~', W / 2, H - 120);
  ctx.font = '500 22px Cinzel, Georgia, serif'; ctx.fillText('J U S T I N E   C O M B E A U', W / 2, H - 78);
  const n = post.pages.length; $('nav').hidden = n < 2; $('num').textContent = `${page + 1} / ${n}`;
  if (n > 1) { ctx.font = 'italic 30px "Cormorant Garamond", serif'; ctx.textAlign = 'right'; ctx.fillText(`${page + 1}/${n}`, W - 70, 90); }
}
