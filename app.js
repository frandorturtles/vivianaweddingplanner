{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wa = m => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const img = (id, alt = '', chica = true, extra = 'loading="lazy"') => {
  const [w, h, c] = FOTOS[id], s = Math.min(720, w);
  return `<img src="img/${id}${chica ? '-s' : ''}.webp" ${chica ? `srcset="img/${id}-s.webp ${s}w, img/${id}.webp ${w}w" sizes="(max-width:760px) 92vw, 50vw"` : ''} width="${w}" height="${h}" style="background:${c}" alt="${alt}" ${extra}>`;
};
const transicion = f => document.startViewTransition && !calma ? document.startViewTransition(f) : (f(), { finished: Promise.resolve() });
const historia = id => HISTORIAS.find(h => h.id === id);

// Telón: solo la primera vez en cada visita
try { if (sessionStorage.telon) document.documentElement.classList.add('visto'); sessionStorage.telon = 1; } catch {}

const enlazarWa = r => $$('[data-wa]', r).forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

// ---------- Portada ----------
const hero = $('.hero'), fondos = $('#fondos'), hnav = $('#heroNav');
fondos.innerHTML = PORTADA.map((p, i) => `<div class="${p.derecha ? 'derecha' : ''}">${img(p.foto, i ? '' : t('Primer baile de los novios entre nubes de humo'), false, i ? 'loading="lazy"' : 'fetchpriority="high"').replace('style="', `style="object-position:${p.foco};`)}</div>`).join('');
hnav.innerHTML = PORTADA.map((p, i) => `<button type="button" aria-label="${p.nombre}" aria-pressed="false" data-i="${i}">${p.nombre}</button>`).join('');
let act = -1, reloj;
const mostrar = i => {
  const d = [...fondos.children], b = [...hnav.children];
  if (i === act) return;
  d.forEach((x, k) => { x.classList.toggle('antes', k === act); x.classList.toggle('activa', k === i); });
  b.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  act = i; clearTimeout(reloj);
  if (!calma && !hero.classList.contains('pausa')) reloj = setTimeout(() => mostrar((act + 1) % PORTADA.length), 7000);
};
mostrar(0);
hnav.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; hero.classList.add('pausa'); clearTimeout(reloj); mostrar(+b.dataset.i); });

// ---------- Frase que se enciende al bajar ----------
const frase = $('#frase');
const mani = $('.manifiesto'), dt15 = $('.datos dt');
if (!calma) {
  frase.innerHTML = frase.textContent.split(' ').map((p, i) => `<span class="p${/coraz|heart/.test(p) ? ' luz' : ''}" style="--i:${i}"><b>${p}</b></span>`).join(' ');
  dt15.innerHTML = dt15.textContent.replace('15', '<span class="num" id="num">0</span>'); dt15.setAttribute('aria-label', EN ? '15+ years' : '+15 años');
  $('#petalos').innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37 + 5) % 100}%;--d:${9 + i * 5 % 8}s;--r:${-(i * 1.9)}s;--e:${.6 + i % 4 * .22};--x:${i % 2 ? 9 : -7}vw"></i>`).join('');
  const contar = () => { const n = $('#num'), t0 = performance.now(), paso = a => { const k = Math.min(1, (a - t0) / 1900); n.textContent = Math.round(15 * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
  let contado = false;
  new IntersectionObserver(es => es.forEach(e => mani.classList.toggle('cae', e.isIntersecting))).observe(mani);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { mani.classList.add('viva'); o.disconnect(); } }), { rootMargin: '0px 0px -22%' }).observe(frase);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !contado) { contado = true; $('.datos').classList.add('viva'); contar(); o.disconnect(); } }), { rootMargin: '0px 0px -12%' }).observe($('.datos'));
}

// ---------- Tipos de evento ----------
$('#paneles').innerHTML = EVENTOS.map((e, i) => `<a class="panel ${i ? '' : 'si'}" href="#contacto" data-tipo="${e[4]}">${img(e[2]).replace('style="', `style="object-position:${e[3]};`)}<div><h3>${e[0]}</h3><p>${e[1]}</p><span>${t('Planear este evento')}</span></div></a>`).join('');
const paneles = $$('.panel');
paneles.forEach(p => ['mouseenter', 'focus'].forEach(ev => p.addEventListener(ev, () => paneles.forEach(x => x.classList.toggle('si', x === p)))));
document.addEventListener('click', e => { const p = e.target.closest('[data-tipo]'); if (!p) return; const r = $$('[name=tipo]').find(x => x.value === p.dataset.tipo); if (r) { r.checked = true; redactar(); } });

// ---------- Historias ----------
$('#tarjetas').innerHTML = HISTORIAS.map(h => `<button type="button" class="tarjeta" data-h="${h.id}"><span class="foto" data-c>${img(h.portada, h.nombre).replace('style="', `style="object-position:${h.foco};`)}${h.segunda ? img(h.segunda) : ''}</span><h3>${h.nombre}</h3><span>${h.tipo}${h.lugar ? (EN ? ' at ' : ' en ') + h.lugar : ''}</span></button>`).join('');

const dh = $('#historia');
const pintar = h => {
  const sig = HISTORIAS[(HISTORIAS.indexOf(h) + 1) % HISTORIAS.length];
  dh.setAttribute('aria-label', h.nombre);
  dh.innerHTML = `<button class="cerrar" data-cerrar aria-label="${t('Cerrar historia')}">×</button>
  <div class="h-cab">${img(h.portada, h.nombre, false, '').replace('style="', `style="object-position:${h.foco};`)}<div><h2>${h.nombre}</h2><p>${[h.tipo, h.lugar, h.fecha].filter(Boolean).join(' · ')}</p></div></div>
  <div class="h-cuerpo"><div class="relato">${h.texto.map(x => `<p>${x}</p>`).join('')}</div><dl>${h.creditos.map(([r, u]) => `<div><dt>${r}</dt><dd><a href="${IG}${u}/" target="_blank" rel="noopener">@${u}</a></dd></div>`).join('')}<div><dt>${t('Publicación')}</dt><dd><a href="${IG}p/${h.post}/" target="_blank" rel="noopener">${t('Ver en Instagram')}</a></dd></div></dl></div>
  ${h.video ? `<div class="h-video ${h.vertical ? 'vert' : ''}"><video controls playsinline preload="none" poster="${(VIDEOS.find(v => v[0] === h.video) || [])[4] || `video/${h.video}.jpg`}" src="video/${h.video}.mp4"></video></div>` : ''}
  <div class="h-fotos"><div class="muro"></div></div>
  <div class="h-fin"><div><h2>${t('¿Imaginas algo así?')}</h2><br><a class="btn rojo" data-wa="${EN ? `Hi Viviana, I saw “${h.nombre}” in your portfolio and I’d love something like it for my event.` : `Hola Viviana, vi la historia “${h.nombre}” en tu portafolio y me encantaría algo así para mi evento.`}">${t('Cuéntale a Viviana')}</a></div><button type="button" class="h-sig" data-h="${sig.id}">${t('Siguiente historia')}<b>${sig.nombre}</b></button></div>`;
  muro($('.muro', dh), h.fotos.map(f => [f, '', (GALERIA.find(g => g[0] === f) || [])[2] || h.nombre]), 3);
  enlazarWa(dh); dh.scrollTop = 0;
};
const abrir = (id, desde) => {
  const h = historia(id); if (!h) return;
  const f = desde && !dh.open && $('img', desde);
  if (f) f.style.viewTransitionName = 'portada';
  const tv = transicion(() => {
    if (f) f.style.viewTransitionName = '';
    pintar(h); if (!dh.open) dh.showModal(); document.body.classList.add('fijo');
    if (f) $('.h-cab img', dh).style.viewTransitionName = 'portada';
  });
  tv.finished.finally(() => { const c = $('.h-cab img', dh); if (c) c.style.viewTransitionName = ''; });
};
const ruta = () => { const h = historia(location.hash.slice(1)); if (h) { if (!dh.open || dh.getAttribute('aria-label') !== h.nombre) abrir(h.id); } else if (dh.open) cerrarH(); };
const cerrarH = () => transicion(() => { $$('video', dh).forEach(v => v.pause()); dh.close(); document.body.classList.remove('fijo'); });
let empujada = false;
const irA = (id, desde) => { abrir(id, desde); if (dh.open || empujada) history.replaceState(null, '', '#' + id); else { history.pushState(null, '', '#' + id); empujada = true; } };
const salir = () => { if (empujada) { empujada = false; history.back(); } else { history.replaceState(null, '', '#historias'); cerrarH(); } };
addEventListener('popstate', () => { if (!historia(location.hash.slice(1))) empujada = false; ruta(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) irA(b.dataset.h, b.matches('.tarjeta') ? b : null); });
dh.addEventListener('cancel', e => { e.preventDefault(); salir(); });
dh.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) salir(); });

// ---------- Muro de fotos y visor ----------
const colocar = (el, lista, max) => {
  const n = Math.max(2, Math.min(max, Math.floor(innerWidth / 300))), alto = Array(n).fill(0), cols = Array.from({ length: n }, () => []);
  lista.forEach((g, i) => { const k = alto.indexOf(Math.min(...alto)); alto[k] += FOTOS[g[0]][1] / FOTOS[g[0]][0]; cols[k].push(`<button type="button" class="pieza" data-n="${i}">${img(g[0], g[2])}<span aria-hidden="true">${g[2]}</span></button>`); });
  el.innerHTML = cols.map(c => `<div>${c.join('')}</div>`).join('');
};
const muro = (el, lista, max) => { el._l = lista; el._m = max; colocar(el, lista, max); };
const visor = $('#visor'), vimg = $('img', visor), vcap = $('figcaption', visor); let vl = [], vi = 0;
const verFoto = i => { vi = (i + vl.length) % vl.length; const [id, , tt] = vl[vi], [w, h] = FOTOS[id]; vimg.src = `img/${id}.webp`; vimg.width = w; vimg.height = h; vimg.alt = tt; vcap.textContent = `${tt} (${vi + 1} ${EN ? 'of' : 'de'} ${vl.length})`; };
document.addEventListener('click', e => {
  const p = e.target.closest('.pieza'); if (!p) return;
  vl = p.closest('.muro')._l; const f = $('img', p); f.style.viewTransitionName = 'foto';
  transicion(() => { f.style.viewTransitionName = ''; verFoto(+p.dataset.n); vimg.style.viewTransitionName = 'foto'; visor.showModal(); document.body.classList.add('fijo'); }).finished.finally(() => vimg.style.viewTransitionName = '');
});
const pasar = d => transicion(() => verFoto(vi + d));
$('.ant', visor).onclick = () => pasar(-1); $('.sig', visor).onclick = () => pasar(1);
$('.cerrar', visor).onclick = () => visor.close();
visor.addEventListener('close', () => { if (!dh.open) document.body.classList.remove('fijo'); });
visor.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pasar(1); if (e.key === 'ArrowLeft') pasar(-1); });
let x0 = null; const vf = $('figure', visor);
vf.addEventListener('touchstart', e => x0 = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
vf.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) pasar(d < 0 ? 1 : -1); });

const CATS = [['todas', 'Todas'], ['bodas', 'Bodas'], ['quince', 'Quince años'], ['montajes', 'Montajes y detalles'], ['viviana', 'Tras bambalinas']];
const gal = $('#muro'), mas = $('#masFotos'); let cat = 'todas', completa = false;
$('#filtros').innerHTML = CATS.map(([c, n]) => `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${t(n)}</button>`).join('');
const galeria = () => { const l = GALERIA.filter(g => cat === 'todas' || g[1] === cat); mas.hidden = completa || l.length <= 16; mas.textContent = EN ? `See all ${l.length} photos` : `Ver las ${l.length} fotos`; muro(gal, mas.hidden ? l : l.slice(0, 16), 4); };
galeria();
$('#filtros').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); transicion(galeria); };
mas.onclick = () => { completa = true; transicion(galeria); };
let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; $$('.muro').forEach(m => m._l && colocar(m, m._l, m._m)); });

// ---------- Proceso ----------
$('#marco').innerHTML = PASOS.map((p, i) => img(p[2]).replace('<img', `<img class="${i ? '' : 'si'}"`)).join('');
$('#pasos').innerHTML = PASOS.map((p, i) => `<li class="${i ? '' : 'si'}">${img(p[2])}<h3>${p[0]}</h3><p>${p[1]}</p></li>`).join('');
const pasosLi = $$('#pasos li'), marcos = $$('#marco img');
const obsPaso = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = pasosLi.indexOf(e.target); pasosLi.forEach((l, k) => l.classList.toggle('si', k === i)); marcos.forEach((m, k) => { m.classList.toggle('si', k <= i); }); }), { rootMargin: '-49% 0px -49%' });
pasosLi.forEach(l => obsPaso.observe(l));

// ---------- Servicios ----------
$('#acordeon').innerHTML = SERVICIOS.map((s, i) => `<details name="servicio" ${i ? '' : 'open'}><summary>${s[0]}</summary><p>${s[1]}</p><a class="btn borde" data-wa="${EN ? `Hi Viviana, I’m interested in ${s[0].toLowerCase()}. Could you tell me more?` : `Hola Viviana, me interesa el servicio de ${s[0].toLowerCase()}. ¿Me das más información?`}">${t('Preguntar por este servicio')}</a></details>`).join('');
$('#servFoto').innerHTML = SERVICIOS.map((s, i) => img(s[2]).replace('<img', `<img class="${i ? '' : 'si'}"`)).join('');
$$('#acordeon details').forEach((d, i) => d.addEventListener('toggle', () => { if (d.open) $$('#servFoto img').forEach((m, k) => m.classList.toggle('si', k === i)); }));

// ---------- Videos ----------
const cinta = $('#cinta');
cinta.innerHTML = VIDEOS.map(([id, tt, d, o, p]) => `<figure class="${o}"><div class="pelicula"><video playsinline preload="none" poster="${p || `video/${id}.jpg`}" src="video/${id}.mp4"></video><button type="button" class="play" aria-label="${EN ? 'Play' : 'Reproducir'} ${tt}"></button></div><figcaption><h3>${tt}</h3><p>${d}</p></figcaption></figure>`).join('');
cinta.addEventListener('click', e => { const b = e.target.closest('.play'); if (!b) return; const v = b.previousElementSibling; b.hidden = true; b.style.display = 'none'; v.controls = true; v.play().catch(() => {}); v.focus(); });
document.addEventListener('play', e => $$('video').forEach(v => v !== e.target && v.pause()), true);
$$('[data-mover]').forEach(b => b.onclick = () => cinta.scrollBy({ left: b.dataset.mover * cinta.clientWidth * .7, behavior: calma ? 'auto' : 'smooth' }));

// ---------- Planea tu evento ----------
const radios = (n, l, f) => l.map((x, i) => `<label><input type="radio" name="${n}" id="${n}${i}" value="${f(x)}" ${i ? '' : 'checked'}>`);
const FRASES = { 'Boda': 'mi boda', 'Quince años': 'una fiesta de quince años', 'Cumpleaños': 'una fiesta de cumpleaños', 'Bautizo': 'un bautizo', 'Evento corporativo': 'un evento corporativo para mi empresa', 'Boda de destino': 'mi boda de destino', 'Otro evento': 'un evento' };
const TIPOS = Object.keys(FRASES).map(t), OTRO = ESTILOS.length - 1;
$('#tipos').innerHTML = radios('tipo', TIPOS, x => x).map((r, i) => `${r}<span>${TIPOS[i]}</span></label>`).join('');
$('#estilos').innerHTML = radios('estilo', ESTILOS, x => x[0]).map((r, i) => `${r}${i === OTRO ? '<i class="otro"><svg viewBox="' + $('.va-fondo').getAttribute('viewBox') + '" fill="currentColor"><use href="#l-va"/></svg></i>' : img(ESTILOS[i][1])}<span>${ESTILOS[i][0]}</span></label>`).join('');
const plan = $('#plan'), fecha = $('#fecha'), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
fecha.min = [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'), String(hoy.getDate()).padStart(2, '0')].join('-');
const redactar = () => {
  const v = id => $('#' + id).value.trim(), tipo = plan.elements.tipo.value, est = plan.elements.estilo.value;
  const que = t(Object.values(FRASES)[TIPOS.indexOf(tipo)]), otro = est === ESTILOS[OTRO][0];
  $('#ideaCaja').hidden = !otro;
  let c = '', m = EN ? `Hi Viviana${v('nombre') ? `, I’m ${v('nombre')}` : ''}. I’d like to plan ${que}${v('ciudad') ? ` in ${v('ciudad')}` : ''}.` : `Hola Viviana${v('nombre') ? `, soy ${v('nombre')}` : ''}. Quiero planear ${que}${v('ciudad') ? ` en ${v('ciudad')}` : ''}.`;
  if (fecha.value) { const [a, me, d] = fecha.value.split('-').map(Number), f = new Date(a, me - 1, d), dias = Math.round((f - hoy) / 864e5);
    if (a > 2000 && dias >= 0) { m += `\n${t('Fecha')}: ${f.toLocaleDateString(EN ? 'en-US' : 'es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}`; c = EN ? (dias ? `${dias} ${dias === 1 ? 'day' : 'days'} until your event` : 'It’s today!') : dias ? `${dias === 1 ? 'Falta 1 día' : `Faltan ${dias} días`} para tu evento` : '¡Es hoy!'; } }
  const amb = otro ? (EN ? 'my own idea' : 'una idea propia') + (v('idea') ? `, ${v('idea')}` : '') : est.toLowerCase();
  m += EN ? `\nGuests: about ${v('invitados')}\nMood: ${amb}` : `\nInvitados: unos ${v('invitados')}\nAmbiente: ${amb}`;
  $('#invOut').value = v('invitados'); $('#mensaje').textContent = m; $('#cuenta').textContent = c; $('#enviar').href = wa(m);
};
plan.addEventListener('input', redactar); plan.addEventListener('submit', e => e.preventDefault()); redactar();
$('#copiar').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('+57 300 700 1033'); b.textContent = t('Copiado'); } catch { b.textContent = t('Mantén presionado el número'); } setTimeout(() => b.textContent = t('Copiar número'), 2200); };

// ---------- Menú, barra y scroll ----------
const menu = $('#menu'), hamb = $('#hamb'), barra = $('#barra');
const alternar = v => { menu.classList.toggle('abierto', v); hamb.setAttribute('aria-expanded', v); hamb.setAttribute('aria-label', t(v ? 'Cerrar menú' : 'Abrir menú')); document.body.classList.toggle('fijo', v); };
hamb.onclick = () => alternar(!menu.classList.contains('abierto'));
menu.addEventListener('click', e => e.target.closest('a') && alternar(false));
addEventListener('keydown', e => e.key === 'Escape' && menu.classList.contains('abierto') && alternar(false));
let antesY = 0, pend = false;
const alBajar = () => { pend = false; const y = scrollY;
  barra.classList.toggle('solida', y > innerHeight * .8); barra.classList.toggle('oculta', y > innerHeight && y > antesY + 2); antesY = y;
  $('.flota').classList.toggle('si', y > innerHeight * .7 && $('#contacto').getBoundingClientRect().top > innerHeight * .6);
  if (!calma) { const r = mani.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) mani.style.setProperty('--t', Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight * .35))).toFixed(3)); } };
addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(alBajar); } }, { passive: true }); alBajar();
const obsNav = new IntersectionObserver(es => es.forEach(e => { const a = $(`a[href="#${e.target.id}"]`, menu); a && a.classList.toggle('aqui', e.isIntersecting); }), { rootMargin: '-45% 0px -50%' });
$$('main section[id]').forEach(s => obsNav.observe(s));

// ---------- Aparición suave ----------
if (!calma) {
  $$('.titulo,.viv-txt>*,.plan>*').forEach(x => x.dataset.r = '');
  $$('.viviana figure').forEach(x => x.dataset.c = '');
  document.documentElement.classList.add('js');
  const obsVer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('ok'); obsVer.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' });
  $$('[data-r],[data-c]').forEach(x => obsVer.observe(x));
}
enlazarWa(document);

// ---------- Cambio de idioma (conserva el lugar y lo escrito) ----------
const lang = $('#lang'); lang.innerHTML = EN ? '<span>ES</span><b>EN</b>' : '<b>ES</b><span>EN</span>';
lang.setAttribute('aria-label', EN ? 'Ver en español' : 'View in English'); lang.href = EN ? '?lang=es' : '?lang=en'; lang.hreflang = EN ? 'es' : 'en';
const campos = ['nombre', 'ciudad', 'fecha', 'invitados', 'idea'];
lang.addEventListener('click', () => { try { const sec = $$('main>section').findLast(s => s.getBoundingClientRect().top < innerHeight / 2); sessionStorage.vuelta = JSON.stringify({ sec: sec.id || 'manifiesto', d: sec.getBoundingClientRect().top, v: campos.map(c => $('#' + c).value), r: ['tipo', 'estilo'].map(n => $$(`[name=${n}]`).findIndex(x => x.checked)) }); } catch {} });
try { const e = JSON.parse(sessionStorage.vuelta || 'null'); sessionStorage.removeItem('vuelta'); if (e) { campos.forEach((c, i) => $('#' + c).value = e.v[i]); ['tipo', 'estilo'].forEach((n, i) => { const x = $$(`[name=${n}]`)[e.r[i]]; if (x) x.checked = true; }); redactar(); const s = document.getElementById(e.sec) || mani; scrollTo({ top: scrollY + s.getBoundingClientRect().top - e.d, behavior: 'instant' }); } } catch {}
if (location.hash) ruta();
}
