/* ============ Dashboard Pocket ============
   Versão de bolso do Meu Dashboard, feita para o celular carregando.
   Lê a agenda cifrada e a inspiração direto do dashboard maior
   (mesmo endereço adrianobarrosc.github.io, então a senha da agenda
   digitada lá também vale aqui, no mesmo navegador). */
'use strict';

const PAGES = 'https://adrianobarrosc.github.io';
const DASH = PAGES + '/dashboard-pessoal/';
const INSP_URL = PAGES + '/Inspiracao/';
const RECIFE = { lat: -8.0539, lon: -34.8811, nome: 'Recife' };
const NOITE_INI = 21 * 60 + 30, NOITE_FIM = 5 * 60 + 30;      // sua rotina: dormir 21h30, acordar 5h30

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const chaveDia = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hhmm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mesAno = d => cap(d.toLocaleDateString('pt-BR', { month: 'long' })) + ' de ' + d.getFullYear();
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
async function pegarJSON(url, fresco = true) {
  const u = fresco ? url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now() : url;
  const r = await fetch(u, { cache: fresco ? 'no-store' : 'default' });
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return r.json();
}
const durTxt = min => min < 60 ? `${Math.round(min)} min` : `${Math.floor(min / 60)}h${min % 60 >= 1 ? pad(Math.round(min % 60)) : ''}`;

/* =========================================================
   Cores ao longo do dia (as mesmas do dashboard maior)
   ========================================================= */
const NOITE = { base1: '#120e0b', base2: '#1a140f', base3: '#080605', b1: '#3d2b1d', b2: '#33251d', b3: '#2e271d', b4: '#4a331d', bop: .40,
  txt: '#e8dccb', realce: '#d2a877', acento: '#b0704c', dourado: '#d4aa6c', rosa: '#c99a85', ok: '#b8c48e', filtro: 1 };
const PALETAS = [
  [0, NOITE],
  [5, { ...NOITE, filtro: .8 }],
  [6.5, { base1: '#171a20', base2: '#221f24', base3: '#0e0f13', b1: '#4a5468', b2: '#6a5560', b3: '#4d5c55', b4: '#7a6a52', bop: .5,
    txt: '#eeeef0', realce: '#a9c2d3', acento: '#c97a6e', dourado: '#dcc08e', rosa: '#d4a8a8', ok: '#a6d1b6', filtro: .25 }],
  [9, { base1: '#151b26', base2: '#1d2230', base3: '#0d1016', b1: '#3c5068', b2: '#4f4c5e', b3: '#3f5a55', b4: '#6a624f', bop: .55,
    txt: '#eef1f4', realce: '#9ec3d8', acento: '#c96a6a', dourado: '#d9bf8c', rosa: '#d6a3a8', ok: '#9fd3b4', filtro: 0 }],
  [15, null],
  [17.5, { base1: '#1a1714', base2: '#262019', base3: '#0f0d0b', b1: '#5a4c3e', b2: '#634a44', b3: '#4c4c3d', b4: '#7d6040', bop: .5,
    txt: '#f0e9df', realce: '#d3b48a', acento: '#c3765c', dourado: '#dcb67c', rosa: '#d0a090', ok: '#b5cc9a', filtro: .35 }],
  [20, { base1: '#140f0c', base2: '#1e1611', base3: '#0a0807', b1: '#46321f', b2: '#3d2c22', b3: '#3a3226', b4: '#573b20', bop: .45,
    txt: '#ece2d3', realce: '#d6ac7a', acento: '#b9704c', dourado: '#d8ae70', rosa: '#cc9c88', ok: '#bcc590', filtro: .75 }],
  [22.5, NOITE],
  [24, NOITE],
];
PALETAS.forEach((p, i) => { if (!p[1]) p[1] = PALETAS[i - 1][1]; });
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const horaTeste = () => { const q = new URLSearchParams(location.search).get('hora'); return q !== null ? parseFloat(q) : null; };   // ?hora=22 para pré-visualizar
function horaAgora() { const q = horaTeste(); if (q !== null) return q; const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
function aplicarPaleta() {
  const h = horaAgora();
  let i = PALETAS.findIndex(p => p[0] > h); if (i <= 0) i = 1;
  const [h0, a] = PALETAS[i - 1], [h1, b] = PALETAS[i];
  const t = Math.min(1, Math.max(0, (h - h0) / (h1 - h0)));
  const raiz = document.documentElement.style;
  for (const k of Object.keys(a)) {
    const v = typeof a[k] === 'number' ? (a[k] + (b[k] - a[k]) * t).toFixed(3)
      : rgbHex(hexRgb(a[k]).map((x, j) => x + (hexRgb(b[k])[j] - x) * t));
    raiz.setProperty('--' + k, v);
    if (k === 'txt') {
      const [r, g, bl] = hexRgb(v);
      raiz.setProperty('--txt2', `rgba(${r},${g},${bl},.70)`); raiz.setProperty('--txt3', `rgba(${r},${g},${bl},.48)`);
    }
    if (k === 'base1') $('meta[name="theme-color"]')?.setAttribute('content', v);
  }
}

/* =========================================================
   Alternância do card da direita (abas com barra de tempo + deslizar)
   ========================================================= */
class Giro {
  constructor(card, aoMostrar) {
    this.slides = [...card.querySelectorAll(':scope > .palco > .slide')];
    this.abas = [...card.querySelectorAll(':scope > .cab .abas button')];
    this.i = 0; this.segura = false; this.aoMostrar = aoMostrar;
    this.abas.forEach((b, i) => b.addEventListener('click', () => this.ir(i)));
    this.slides.forEach((s, k) => { s.inert = k !== 0; });
    document.addEventListener('visibilitychange', () => this.agendar());
    // deslizar para o lado troca de aba
    const palco = card.querySelector('.palco'); let x0 = null, y0 = 0;
    palco.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    palco.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) this.ir(this.i + (dx < 0 ? 1 : -1), dx > 0);
    }, { passive: true });
    this.agendar();
  }
  ir(i, volta = false) {
    this.i = (i + this.slides.length) % this.slides.length;
    this.slides.forEach((s, k) => { s.classList.toggle('volta', volta && k !== this.i); s.classList.toggle('on', k === this.i); s.inert = k !== this.i; });
    this.abas.forEach((b, k) => b.classList.toggle('on', k === this.i));
    this.aoMostrar?.(this.i);
    this.agendar();
  }
  segurar(v) { this.segura = v; this.agendar(); }
  agendar() {
    clearTimeout(this.t);
    this.abas.forEach(b => { const p = b.querySelector('.prog i'); if (p) { p.style.transition = 'none'; p.style.width = '0'; } });
    if (this.segura || document.hidden || document.documentElement.classList.contains('noite')) return;
    const dur = +this.slides[this.i].dataset.dur || 15000;
    const p = this.abas[this.i]?.querySelector('.prog i');
    if (p) { void p.offsetWidth; p.style.transition = `width ${dur}ms linear`; p.style.width = '100%'; }
    this.t = setTimeout(() => this.ir(this.i + 1), dur);
  }
}

/* =========================================================
   Relógio: digital (algarismos que rolam), empilhado e analógico
   ========================================================= */
const ESTILOS = ['digital', 'pilhado', 'analogico'];
const Relogio = {
  estilo: ESTILOS.includes(ls.get('pocket-relogio')) ? ls.get('pocket-relogio') : 'digital',
  ultimo: '',
  montar() {
    const p = $('#rel-palco'); this.ultimo = '';
    if (this.estilo === 'digital') {
      p.innerHTML = `<div class="dig-wrap"><div class="dig" aria-live="off">
        <span class="slot"><b></b></span><span class="slot"><b></b></span><span class="dois">:</span><span class="slot"><b></b></span><span class="slot"><b></b></span>
        </div><div class="dig-seg"><i></i></div></div>`;
    } else if (this.estilo === 'pilhado') {
      p.innerHTML = `<div class="pilhado"><span class="hh"></span><span class="mm"></span></div>`;
    } else {
      let marcas = '';
      for (let k = 0; k < 60; k++) {
        const h = k % 5 === 0, a = k * 6 * Math.PI / 180, r1 = h ? 80 : 86, r2 = 92;
        marcas += `<line x1="${(100 + r1 * Math.sin(a)).toFixed(2)}" y1="${(100 - r1 * Math.cos(a)).toFixed(2)}" x2="${(100 + r2 * Math.sin(a)).toFixed(2)}" y2="${(100 - r2 * Math.cos(a)).toFixed(2)}" stroke="currentColor" stroke-opacity="${h ? .9 : .3}" stroke-width="${h ? 3 : 1.2}" stroke-linecap="round"/>`;
      }
      const num = [12, 3, 6, 9].map((n, k) => { const a = k * Math.PI / 2; return `<text x="${100 + 66 * Math.sin(a)}" y="${100 - 66 * Math.cos(a) + 6}" text-anchor="middle" font-size="17" font-weight="300" fill="currentColor" font-family="Inter,system-ui">${n}</text>`; }).join('');
      p.innerHTML = `<svg class="ana" viewBox="0 0 200 200" aria-hidden="true" style="color:var(--ana-txt,var(--txt))">
        <circle cx="100" cy="100" r="97" fill="rgba(0,0,0,.14)" stroke="rgba(255,255,255,.14)"/>
        ${marcas}${num}
        <line class="ponteiro hor" x1="100" y1="108" x2="100" y2="52" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
        <line class="ponteiro min" x1="100" y1="112" x2="100" y2="24" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
        <g class="ponteiro seg"><line x1="100" y1="120" x2="100" y2="16" stroke="var(--acento)" stroke-width="1.6" stroke-linecap="round"/></g>
        <circle cx="100" cy="100" r="4.5" fill="var(--acento)"/><circle cx="100" cy="100" r="1.8" fill="var(--base3)"/>
      </svg>`;
    }
    this.tique(true);
  },
  trocar() {
    this.estilo = ESTILOS[(ESTILOS.indexOf(this.estilo) + 1) % ESTILOS.length];
    ls.set('pocket-relogio', this.estilo); this.montar();
  },
  tique(forcar = false) {
    const d = new Date(), hm = pad(d.getHours()) + pad(d.getMinutes());
    if (this.estilo === 'digital') {
      const slots = document.querySelectorAll('.dig .slot');
      [...hm].forEach((c, k) => {
        const s = slots[k]; if (!s) return;
        const atual = s.querySelector('b:not(.sai)');
        if (atual && atual.textContent === c && !forcar) return;
        if (forcar || !atual?.textContent) { s.innerHTML = `<b>${c}</b>`; return; }
        atual.classList.add('sai'); setTimeout(() => atual.remove(), 600);
        const n = document.createElement('b'); n.className = 'entra'; n.textContent = c; s.appendChild(n);
        requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('entra')));
      });
      const barra = $('.dig-seg i');
      if (barra) {
        const s = d.getSeconds();
        if (s === 0 || forcar) { barra.style.transition = 'none'; barra.style.width = (s / 60 * 100) + '%'; void barra.offsetWidth; }
        barra.style.transition = 'width 1s linear'; barra.style.width = ((s + 1) / 60 * 100) + '%';
      }
    } else if (this.estilo === 'pilhado') {
      if (hm !== this.ultimo || forcar) { $('.pilhado .hh').textContent = hm.slice(0, 2); $('.pilhado .mm').textContent = hm.slice(2); }
    } else {
      const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
      const rot = (sel, g) => { const el = $('.ana .' + sel); if (el) el.setAttribute('transform', `rotate(${g.toFixed(2)} 100 100)`); };
      rot('hor', h * 30); rot('min', m * 6); rot('seg', s * 6);
    }
    if (hm !== this.ultimo || forcar) {
      this.ultimo = hm;
      const fer = feriados(d.getFullYear()).get(chaveDia(d));
      $('#rel-data').innerHTML = `<b>${cap(d.toLocaleDateString('pt-BR', { weekday: 'long' }))}</b>, ${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}${fer ? ` · 🎉 ${esc(fer)}` : ''}`;
      mostrarProximo();
    }
  },
};

/* =========================================================
   Bateria: mostra a carga e liga os modos de carregamento
   ========================================================= */
const Bateria = {
  b: null,
  async iniciar() {
    if (navigator.getBattery) {
      try {
        this.b = await navigator.getBattery();
        ['chargingchange', 'levelchange', 'chargingtimechange'].forEach(ev => this.b.addEventListener(ev, () => { this.mostrar(); Tela.avaliar(); }));
      } catch { this.b = null; }
    }
    this.mostrar(); Tela.avaliar();
  },
  get carregando() { return this.b ? this.b.charging : null; },     // null = navegador não informa (iPhone)
  mostrar() {
    const el = $('#bateria'), raiz = document.documentElement;
    raiz.classList.toggle('economia', this.b ? !this.b.charging : false);
    if (!this.b) { el.hidden = true; return; }
    const pct = Math.round(this.b.level * 100), carga = this.b.charging;
    let extra = '';
    if (carga && pct >= 100) extra = ' · completa';
    else if (carga && isFinite(this.b.chargingTime) && this.b.chargingTime > 0) extra = ` · cheia em ${durTxt(this.b.chargingTime / 60)}`;
    else if (carga) extra = ' · carregando';
    el.className = 'chip' + (carga ? ' carga' : pct <= 20 ? ' baixa' : '');
    el.innerHTML = `<span class="pilha"><i style="width:calc((100% - 5px) * ${Math.max(.06, this.b.level).toFixed(2)})"></i></span>${carga ? '⚡' : ''}${pct}%${extra}`;
    el.hidden = false;
  },
};

/* =========================================================
   Tela ligada (Screen Wake Lock): por padrão, só enquanto carrega
   ========================================================= */
const MODOS_TELA = { carregando: '☀ Tela ligada ao carregar', sempre: '☀ Tela sempre ligada', nunca: '☾ Tela pode apagar' };
const Tela = {
  trava: null,
  modo: MODOS_TELA[ls.get('pocket-tela')] ? ls.get('pocket-tela') : 'carregando',
  get quer() {
    if (this.modo === 'nunca') return false;
    if (this.modo === 'sempre') return true;
    return Bateria.carregando ?? true;                // sem informação de bateria: mantém ligada
  },
  async avaliar() {
    const b = $('#b-tela');
    b.hidden = !('wakeLock' in navigator); b.textContent = MODOS_TELA[this.modo];
    if (!('wakeLock' in navigator)) return;
    if (this.quer && document.visibilityState === 'visible') {
      if (this.trava) return;
      try {
        this.trava = await navigator.wakeLock.request('screen');
        this.trava.addEventListener('release', () => { this.trava = null; });
      } catch { this.trava = null; }
    } else if (this.trava) { try { await this.trava.release(); } catch {} this.trava = null; }
  },
  trocar() {
    const ks = Object.keys(MODOS_TELA); this.modo = ks[(ks.indexOf(this.modo) + 1) % ks.length];
    ls.set('pocket-tela', this.modo); this.avaliar();
  },
};

/* =========================================================
   Modo noite, controles que somem e proteção contra marcação da tela
   ========================================================= */
let despertoAte = 0;
function modoNoite() {
  const h = horaAgora(), min = Math.round(h * 60) % 1440;
  const noite = (min >= NOITE_INI || min < NOITE_FIM) && Date.now() > despertoAte;
  const raiz = document.documentElement, antes = raiz.classList.contains('noite');
  raiz.classList.toggle('noite', noite);
  if (antes !== noite) { giro?.agendar(); if (giro?.i === 0) mostrarSessao(ss.i, noite); }
}
function despertar() {
  const raiz = document.documentElement;
  if (raiz.classList.contains('noite')) { despertoAte = Date.now() + 30e3; modoNoite(); setTimeout(modoNoite, 30.5e3); }
}
let ociosoT;
function mexeu() {
  document.documentElement.classList.remove('ocioso');
  clearTimeout(ociosoT); ociosoT = setTimeout(() => document.documentElement.classList.add('ocioso'), 8000);
}
function deslocar() {
  const r = () => (Math.round(Math.random() * 8) - 4) + 'px';
  document.documentElement.style.setProperty('--dx', r()); document.documentElement.style.setProperty('--dy', r());
}

/* =========================================================
   Calendário (com feriados nacionais, de PE e do Recife)
   ========================================================= */
function pascoa(a) {
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25),
    h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4,
    m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * m - 7 * i + 114) / 451),
    mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1;
  return new Date(a, mes - 1, dia);
}
const cacheFer = {};
function feriados(ano) {
  if (cacheFer[ano]) return cacheFer[ano];
  const m = new Map();
  const fixo = (mm, dd, n) => m.set(`${ano}-${pad(mm)}-${pad(dd)}`, n);
  fixo(1, 1, 'Confraternização Universal'); fixo(3, 6, 'Data Magna de Pernambuco'); fixo(4, 21, 'Tiradentes');
  fixo(5, 1, 'Dia do Trabalho'); fixo(6, 24, 'São João'); fixo(7, 16, 'Nossa Senhora do Carmo');
  fixo(9, 7, 'Independência do Brasil'); fixo(10, 12, 'Nossa Senhora Aparecida'); fixo(11, 2, 'Finados');
  fixo(11, 15, 'Proclamação da República'); fixo(11, 20, 'Dia da Consciência Negra');
  fixo(12, 8, 'Nossa Senhora da Conceição'); fixo(12, 25, 'Natal');
  const p = pascoa(ano), mov = (dd, n) => { const d = new Date(p); d.setDate(d.getDate() + dd); m.set(chaveDia(d), n); };
  mov(-48, 'Carnaval'); mov(-47, 'Carnaval'); mov(-2, 'Sexta-feira Santa'); mov(0, 'Páscoa'); mov(60, 'Corpus Christi');
  return (cacheFer[ano] = m);
}
let calDesloc = 0, diasComEvento = new Set();
function renderCal() {
  const hoje = new Date();
  const base = new Date(hoje.getFullYear(), hoje.getMonth() + calDesloc, 1);
  const ano = base.getFullYear(), mes = base.getMonth();
  const inicio = new Date(ano, mes, 1 - base.getDay());
  const fer = new Map([...feriados(ano - 1), ...feriados(ano), ...feriados(ano + 1)]);
  const ferHoje = fer.get(chaveDia(hoje));
  const semanas = Math.ceil((base.getDay() + new Date(ano, mes + 1, 0).getDate()) / 7);
  let cel = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<div class="sem">${x}</div>`).join('');
  for (let k = 0; k < semanas * 7; k++) {
    const d = new Date(inicio); d.setDate(inicio.getDate() + k);
    const key = chaveDia(d), cls = ['d'];
    if (d.getMonth() !== mes) cls.push('fora');
    if (d.getDay() === 0 || d.getDay() === 6) cls.push('fds');
    if (fer.has(key)) cls.push('fer');
    if (key === chaveDia(hoje)) cls.push('hoje');
    if (diasComEvento.has(key)) cls.push('ev');
    cel += `<div class="${cls.join(' ')}">${d.getDate()}</div>`;
  }
  const k0 = chaveDia(hoje), prox = [...fer.keys()].filter(k => k > k0).sort()[0];
  let proxTxt = '';
  if (prox) {
    const [a, m, dd] = prox.split('-').map(Number);
    const dias = Math.round((new Date(a, m - 1, dd) - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / 864e5);
    proxTxt = `<span class="festa fraco">Próximo feriado: ${esc(fer.get(prox))} · ${dias === 1 ? 'amanhã' : `em ${dias} dias`}</span>`;
  }
  $('#s-cal').innerHTML = `<div class="cal">
    <div class="cal-hoje">
      <span class="dsem">${cap(hoje.toLocaleDateString('pt-BR', { weekday: 'long' }))}</span>
      <span class="dnum">${hoje.getDate()}</span>
      <span class="dmes">${mesAno(hoje)}</span>
      ${ferHoje ? `<span class="festa">🎉 ${esc(ferHoje)}</span>` : proxTxt}
    </div>
    <div class="cal-mes">
      <div class="titulo"><button data-m="-1" aria-label="Mês anterior">‹</button><span>${mesAno(base)}</span><button data-m="1" aria-label="Próximo mês">›</button></div>
      <div class="cal-g" style="grid-template-rows:auto repeat(${semanas},1fr)">${cel}</div>
    </div></div>`;
  $('#s-cal').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { calDesloc += +b.dataset.m; renderCal(); giro?.agendar(); });
}

/* =========================================================
   Agenda: o mesmo arquivo cifrado do Meu Dashboard
   ========================================================= */
const b64 = { de: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), para: u => btoa(String.fromCharCode(...new Uint8Array(u))) };
let agendaCifrada = null, agenda = null;
async function derivarChave(senha, pac) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64.de(pac.sal), iterations: pac.iter },
    base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
}
async function decifrar(pac, chave) {
  const txt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.de(pac.iv) }, chave, b64.de(pac.dados));
  return JSON.parse(new TextDecoder().decode(txt));
}
async function chaveGuardada(pac) {
  const g = ls.get('dash-agenda-chave');                 // a mesma chave que o dashboard maior guarda
  if (!g || g.sal !== pac.sal) return null;
  return crypto.subtle.importKey('raw', b64.de(g.k), 'AES-GCM', true, ['decrypt']);
}
async function carregarAgenda() {
  try {
    agendaCifrada = await pegarJSON(DASH + 'data/agenda.json');
    ls.set('pocket-agenda-cache', agendaCifrada);
  } catch {
    agendaCifrada = ls.get('pocket-agenda-cache');
    if (!agendaCifrada) { agenda = null; mostrarCadeado(false); return; }
  }
  const chave = await chaveGuardada(agendaCifrada).catch(() => null);
  if (!chave) { agenda = null; mostrarCadeado(true); mostrarProximo(); return; }
  try { agenda = await decifrar(agendaCifrada, chave); mostrarCadeado(false); renderAgenda(); }
  catch { ls.del('dash-agenda-chave'); agenda = null; mostrarCadeado(true); mostrarProximo(); }
}
// A agenda não tem mais card próprio: só alimenta a linha do próximo compromisso e os pontinhos do calendário.
// Sem a senha neste aparelho, aparece o botão 🔒 Agenda, que abre a folha da senha.
function mostrarCadeado(v) { $('#b-agenda').hidden = !v; }
function pedirSenha(msg) {
  const f = $('#folha-senha'); f.hidden = false;
  $('#senha-msg').textContent = msg || 'A mesma senha do Meu Dashboard. Ela fica guardada só neste aparelho.';
  const i = $('#i-senha'); i.value = ''; setTimeout(() => i.focus(), 50);
}
$('#f-senha').onsubmit = async ev => {
  ev.preventDefault();
  const btn = ev.target.querySelector('button[type=submit]'); btn.textContent = 'Abrindo…';
  try {
    const chave = await derivarChave($('#i-senha').value, agendaCifrada);
    agenda = await decifrar(agendaCifrada, chave);
    ls.set('dash-agenda-chave', { sal: agendaCifrada.sal, k: b64.para(await crypto.subtle.exportKey('raw', chave)) });
    $('#folha-senha').hidden = true; mostrarCadeado(false); renderAgenda();
  } catch { pedirSenha('Senha incorreta. Tente de novo.'); }
  btn.textContent = 'Abrir agenda';
};
$('#senha-cancelar').onclick = () => { $('#folha-senha').hidden = true; };
function renderAgenda() {
  if (!agenda) return;
  diasComEvento = new Set();
  for (const e of agenda.eventos) {
    if (e.diaInteiro) { const d = new Date(e.ini + 'T12:00'), f = new Date(e.fim + 'T12:00'); for (; d < f; d.setDate(d.getDate() + 1)) diasComEvento.add(chaveDia(d)); }
    else diasComEvento.add(chaveDia(new Date(e.ini)));
  }
  renderCal();
  mostrarProximo();
}
// Linha "próximo compromisso" embaixo do relógio
function mostrarProximo() {
  const el = $('#rel-prox');
  if (!agenda) { el.hidden = true; return; }
  const agora = Date.now();
  const lista = agenda.eventos.filter(e => !e.diaInteiro && Date.parse(e.fim) > agora && Date.parse(e.ini) - agora < 36 * 3600e3)
    .sort((a, b) => a.ini.localeCompare(b.ini));
  const e = lista[0];
  if (!e) { el.hidden = true; return; }
  const i = new Date(e.ini), jaComecou = i <= agora;
  const quando = jaComecou ? 'Agora' : chaveDia(i) === chaveDia(new Date()) ? `${hhmm(i)} · em ${durTxt(Math.round((i - agora) / 60e3))}` : `Amanhã ${hhmm(i)}`;
  el.innerHTML = `<span class="ponto" style="--cor:${esc(e.cor || 'var(--realce)')}"></span>${esc(quando)} · <b>${esc(e.titulo)}</b>`;
  el.hidden = false;
}

/* =========================================================
   Entretenimento: as indicações da Sessão, como no dashboard maior,
   mas numa rodada curta (6 títulos × 5 s = 30 s)
   ========================================================= */
const SESSAO = PAGES + '/Sessao/';
const KIND = { filmes: 'Filme', streaming: 'Série', leitura: 'Leitura', games: 'Jogo' };
const ICO = { filmes: '🎬', streaming: '📺', leitura: '📚', games: '🎮' };
const TMDB = 'https://image.tmdb.org/t/p/';
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const relativo = iso => { const d = Math.floor((Date.now() - Date.parse(iso)) / 864e5); return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`; };
const capa = (it, tam = 'w500') => {
  if (it.tmdb?.poster) return TMDB + tam + encodeURI(it.tmdb.poster);
  const c = it.visual?.cover; if (!c) return '';
  return /^https?:/.test(c) ? c : SESSAO + c;
};
const ss = { itens: [], i: 0, t: null };
const SS_DUR = 5000;
const COTA = { filmes: 2, streaming: 2, leitura: 1, games: 1 };
const ativoSessao = () => giro?.i === 0 && !document.hidden && !document.documentElement.classList.contains('noite');
async function carregarSessao() {
  try {
    const d = await pegarJSON(SESSAO + 'data.json', false);
    const todos = Object.entries(d.sources || {}).flatMap(([k, s]) => (s.items || []).map(it => ({ ...it, media: it.media || k })));
    // mesma regra do dashboard maior: o que entrou nas últimas 24 h aparece como recém-adicionado,
    // o resto da cota é indicação aleatória (só títulos com capa)
    const limiteNovo = Date.now() - 864e5, grupos = [];
    for (const [media, n] of Object.entries(COTA)) {
      const doTipo = todos.filter(it => it.media === media);
      const novos = doTipo.filter(it => it.addedAt && Date.parse(it.addedAt) >= limiteNovo)
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, n);
      const sorteio = doTipo.filter(it => !novos.includes(it) && capa(it)).sort(() => Math.random() - .5)
        .slice(0, n - novos.length).map(it => ({ ...it, sorteado: true }));
      grupos.push([...novos, ...sorteio]);
    }
    ss.itens = grupos.flatMap(g => g.map((it, k) => ({ it, pos: (k + 0.5) / g.length }))).sort((a, b) => a.pos - b.pos).map(x => x.it);
    $('#s-ent').dataset.dur = Math.max(1, ss.itens.length) * SS_DUR;      // a aba dura exatamente uma rodada
    $('#ss-barras').innerHTML = ss.itens.map(() => '<i><b></b></i>').join('');
    mostrarSessao(ativoSessao() ? ss.i : 0, !ativoSessao());
    if (giro?.i === 0) giro.agendar();
  } catch (e) {
    $('#ss-palco').innerHTML = `<div class="carregando erro">Não foi possível ler a Sessão.<br><small>${esc(e.message)}</small></div>`;
  }
}
function slideSessao(it) {
  const uid = it.media + '|' + fold(it.title);
  const c = capa(it, 'w500');
  const meta = [it.year, it.creator, it.tmdb?.rating ? `★ ${it.tmdb.rating.toFixed(1)}` : (it.game?.metacritic ? `Metacritic ${it.game.metacritic}` : '')].filter(Boolean);
  const sin = it.synopsis || it.extSummary?.text || it.tmdb?.overview || '';
  const onde = (it.tmdb?.watch?.flatrate || []).slice(0, 4);
  const titulo = it.tmdb?.name && fold(it.tmdb.name) !== fold(it.title) && it.title.length > 60 ? it.tmdb.name : it.title;
  return `<a class="ss" href="${SESSAO}?item=${encodeURIComponent(uid)}" target="_blank" rel="noopener">
    <div class="capa ${c ? '' : 'sem'}" ${c ? `style="background-image:url('${c.replace(/'/g, '%27')}')"` : ''}>${c ? '' : ICO[it.media] || '🎞️'}</div>
    <div class="info">
      <span class="tipo">${ICO[it.media] || ''} ${KIND[it.media] || ''} · ${it.sorteado || !it.addedAt ? 'indicação' : 'adicionado ' + relativo(it.addedAt)}</span>
      <h2>${esc(titulo)}</h2>
      ${meta.length ? `<div class="meta">${meta.map(esc).join(' · ')}</div>` : ''}
      ${it.genres?.length ? `<div class="gen">${it.genres.slice(0, 3).map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}
      ${sin ? `<p class="sin">${esc(sin)}</p>` : ''}
      ${onde.length ? `<div class="onde">${onde.map(o => o.logo ? `<img src="${TMDB}w92${encodeURI(o.logo)}" alt="${esc(o.name)}" title="${esc(o.name)}">` : esc(o.name)).join('')}</div>` : ''}
    </div></a>`;
}
// corta a sinopse no número de linhas que cabe
function encaixarSin(el) {
  const info = el.querySelector('.info'), p = el.querySelector('.sin'); if (!info || !p) return;
  let n = 6; p.style.webkitLineClamp = n; p.style.display = '';
  while (n > 0 && info.scrollHeight > info.clientHeight + 1) { n--; if (n) p.style.webkitLineClamp = n; else p.style.display = 'none'; }
}
function mostrarSessao(i, semTimer) {
  const n = ss.itens.length; if (!n) return;
  ss.i = (i + n) % n;
  const it = ss.itens[ss.i], palco = $('#ss-palco');
  const novo = document.createElement('div');
  novo.className = 'ss-slide'; novo.innerHTML = slideSessao(it);
  palco.querySelector('.carregando')?.remove();
  palco.appendChild(novo); encaixarSin(novo);
  requestAnimationFrame(() => requestAnimationFrame(() => novo.classList.add('on')));
  [...palco.children].slice(0, -1).forEach(v => { v.classList.remove('on'); setTimeout(() => v.remove(), 600); });
  // fundo desfocado com a capa, como no dashboard maior
  const f = $('#ss-fundo'), c = capa(it, 'w500'), camada = document.createElement('div');
  if (c) camada.style.backgroundImage = `url('${c.replace(/'/g, '%27')}')`;
  f.appendChild(camada); requestAnimationFrame(() => camada.classList.add('on'));
  [...f.children].slice(0, -1).forEach(v => { v.classList.remove('on'); setTimeout(() => v.remove(), 1000); });
  const prox = ss.itens[(ss.i + 1) % n]; if (prox && capa(prox)) new Image().src = capa(prox);
  const roda = !semTimer && ativoSessao();
  [...$('#ss-barras').children].forEach((b, k) => {
    b.classList.toggle('feita', k < ss.i);
    const x = b.firstChild; x.style.transition = 'none'; x.style.width = '0';
    if (k === ss.i && roda) { void x.offsetWidth; x.style.transition = `width ${SS_DUR}ms linear`; x.style.width = '100%'; }
  });
  clearTimeout(ss.t);
  if (roda && ss.i < n - 1) ss.t = setTimeout(() => mostrarSessao(ss.i + 1), SS_DUR);
}

/* =========================================================
   Tempo (Open-Meteo)
   ========================================================= */
const WMO = {
  0: ['Céu limpo', '☀️', '🌙'], 1: ['Predomínio de sol', '🌤️', '🌙'], 2: ['Parcialmente nublado', '⛅', '☁️'], 3: ['Nublado', '☁️', '☁️'],
  45: ['Nevoeiro', '🌫️'], 48: ['Nevoeiro', '🌫️'], 51: ['Garoa fraca', '🌦️'], 53: ['Garoa', '🌦️'], 55: ['Garoa forte', '🌧️'],
  56: ['Garoa gelada', '🌧️'], 57: ['Garoa gelada', '🌧️'], 61: ['Chuva fraca', '🌦️'], 63: ['Chuva moderada', '🌧️'], 65: ['Chuva forte', '🌧️'],
  66: ['Chuva gelada', '🌧️'], 67: ['Chuva gelada', '🌧️'], 71: ['Neve fraca', '🌨️'], 73: ['Neve', '🌨️'], 75: ['Neve forte', '❄️'], 77: ['Grãos de neve', '🌨️'],
  80: ['Pancadas de chuva', '🌦️'], 81: ['Pancadas de chuva', '🌧️'], 82: ['Pancadas fortes', '⛈️'], 85: ['Neve', '🌨️'], 86: ['Neve', '🌨️'],
  95: ['Trovoadas', '⛈️'], 96: ['Trovoadas com granizo', '⛈️'], 99: ['Trovoadas com granizo', '⛈️'],
};
const wmo = (c, dia = 1) => { const w = WMO[c] || ['—', '🌡️']; return { txt: w[0], ico: (!dia && w[2]) ? w[2] : w[1] }; };
function obterLocal() {
  return new Promise(res => {
    const salvo = ls.get('dash-local');                  // a mesma localização guardada pelo dashboard maior
    if (!navigator.geolocation) return res(salvo || RECIFE);
    let feito = false; const fim = v => { if (!feito) { feito = true; res(v); } };
    setTimeout(() => fim(salvo || RECIFE), 9000);
    navigator.geolocation.getCurrentPosition(
      p => fim({ lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }),
      () => fim(salvo || RECIFE), { timeout: 8000, maximumAge: 30 * 60e3, enableHighAccuracy: false });
  });
}
async function nomeDoLocal(l) {
  const salvo = ls.get('dash-local');
  if (salvo?.nome && Math.abs(salvo.lat - l.lat) < .02 && Math.abs(salvo.lon - l.lon) < .02) return salvo.nome;
  try {
    const r = await pegarJSON(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${l.lat}&longitude=${l.lon}&localityLanguage=pt`, false);
    return [r.city || r.locality, r.principalSubdivisionCode?.split('-')[1]].filter(Boolean).join(' · ') || 'Sua localização';
  } catch { return 'Sua localização'; }
}
async function carregarTempo() {
  const el = $('#s-tempo');
  try {
    const l = await obterLocal();
    if (!l.nome) l.nome = await nomeDoLocal(l);
    ls.set('dash-local', l);
    const t = await pegarJSON(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}` +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day' +
      '&hourly=temperature_2m,precipitation_probability,weather_code,is_day' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      '&timezone=auto&forecast_days=2', false);
    const c = t.current, w = wmo(c.weather_code, c.is_day);
    let i0 = t.hourly.time.findIndex(x => x.slice(0, 13) === c.time.slice(0, 13)); if (i0 < 0) i0 = 0;
    const horas = [];
    for (let k = i0 + 1; k < t.hourly.time.length && horas.length < 6; k += 2) {
      const hw = wmo(t.hourly.weather_code[k], t.hourly.is_day[k]);
      horas.push(`<div>${t.hourly.time[k].slice(11, 13)}h<span>${hw.ico}</span><b>${Math.round(t.hourly.temperature_2m[k])}°</b><small>${t.hourly.precipitation_probability[k] ?? 0}%</small></div>`);
    }
    el.innerHTML = `<div class="tempo">
      <div class="tempo-top">
        <div class="tempo-ico">${w.ico}</div>
        <div class="tempo-temp">${Math.round(c.temperature_2m)}°</div>
        <div><div class="tempo-desc">${esc(w.txt)}</div>
          <div class="tempo-loc">📍 ${esc(l.nome)}</div>
          <div class="tempo-loc">Máx ${Math.round(t.daily.temperature_2m_max[0])}° · Mín ${Math.round(t.daily.temperature_2m_min[0])}°</div></div>
      </div>
      <div class="tempo-dados">
        <div>Sensação<b>${Math.round(c.apparent_temperature)}°</b></div>
        <div>Umidade<b>${c.relative_humidity_2m}%</b></div>
        <div>Vento<b>${Math.round(c.wind_speed_10m)} km/h</b></div>
        <div>Chuva hoje<b>${t.daily.precipitation_probability_max[0] ?? 0}%</b></div>
      </div>
      <div class="horas">${horas.join('')}</div>
    </div>`;
    const chip = $('#chip-tempo');
    chip.textContent = `${w.ico} ${Math.round(c.temperature_2m)}°`; chip.title = w.txt; chip.hidden = false;
  } catch (e) {
    el.innerHTML = `<div class="carregando erro">Não foi possível obter a previsão agora.<br><small>${esc(e.message)}</small></div>`;
  }
}

/* =========================================================
   Inspiração: o mesmo conteúdo do dashboard maior
   (citação e dica da hora, alternando; menção à pausa da página Inspiração)
   ========================================================= */
let inspiracao = null, pausa = null;
const CAT = { produtividade: '⚡ Produtividade', tecnologia: '💻 Tecnologia', saude: '🌿 Saúde' };
const CATS = Object.keys(CAT);
async function carregarInspiracao() {
  try { inspiracao = await pegarJSON(DASH + 'inspiracao.json'); ls.set('pocket-insp-cache', inspiracao); }
  catch { inspiracao = ls.get('pocket-insp-cache'); }
  await carregarPausa();
  mostrarInspiracao(false);
}
async function carregarPausa() { try { pausa = await pegarJSON(INSP_URL + 'data/hoje.json'); } catch { pausa = null; } }
function mencaoPausa() {
  if (!pausa?.titulo) return '';
  const nova = Date.now() - Date.parse(pausa.gerado_em) < 6 * 3600e3;
  const rot = nova ? 'Nova pausa' : (pausa.turno === 'tarde' ? 'Pausa da tarde' : 'Pausa da manhã');
  return `<a class="pausa${nova ? ' nova' : ''}" href="${INSP_URL}" target="_blank" rel="noopener">🌿 <b>${rot}:</b> ${esc(pausa.titulo)}${pausa.audio ? ' · 🎧 ' + esc(pausa.audio_duracao || '') : ''} ↗</a>`;
}
// mesma mistura determinística do dashboard maior: muda a cada hora
const daHora = (lista, sal) => { const h = Math.floor(Date.now() / 3600e3); return lista[((h * 7919 + sal * 104729) % lista.length + lista.length) % lista.length]; };
function mostrarInspiracao(avancar = true) {
  const el = $('#s-insp');
  if (!inspiracao) { el.innerHTML = '<div class="carregando">Inspiração indisponível.</div>'; return; }
  const n = +(ls.get('pocket-insp-n') ?? 0);
  if (avancar) ls.set('pocket-insp-n', n + 1);
  let html;
  if (n % 2 === 0) {
    const pri = inspiracao.citacoes.filter(x => x.p), outras = inspiracao.citacoes.filter(x => !x.p);
    const hora = Math.floor(Date.now() / 3600e3);
    const c = (hora % 3 !== 2 || !outras.length) && pri.length ? daHora(pri, 1) : daHora(outras, 5);
    html = `<span class="tipo">${c.ideia ? '💡 Ideia para levar' : 'Citação da hora'}</span>
      <blockquote class="${c.ideia ? 'ideia' : ''}">${esc(c.t)}</blockquote>
      <span class="autor">${esc(c.a)}</span>${mencaoPausa()}`;
  } else {
    const cat = CATS[Math.floor(n / 2) % CATS.length];
    const d = daHora(inspiracao.dicas[cat], 2 + CATS.indexOf(cat));
    html = `<span class="tipo">${CAT[cat]} · dica da hora</span>
      <h3>${esc(d.t)}</h3>
      ${d.k ? `<div class="kbd">${d.k.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <p>${esc(d.d)}</p>
      ${d.f ? `<span class="fonte">${esc(d.f)}</span>` : ''}${mencaoPausa()}`;
  }
  el.innerHTML = `<div class="insp">${html}</div>`;
  ajustarInsp();
}
// corta o parágrafo da dica no número de linhas que cabe
function ajustarInsp() {
  const box = $('#s-insp .insp'), p = box?.querySelector('p'); if (!p) return;
  p.style.webkitLineClamp = 'unset';
  const lh = parseFloat(getComputedStyle(p).lineHeight) || 20;
  let n = 8; p.style.webkitLineClamp = n;
  while (n > 1 && box.scrollHeight > box.clientHeight + 1) { n--; p.style.webkitLineClamp = n; }
}

/* =========================================================
   Início
   ========================================================= */
aplicarPaleta(); setInterval(aplicarPaleta, 2 * 60e3);
let giro = null;
giro = new Giro($('#c-dir'), i => {
  if (i === 1) { calDesloc = 0; renderCal(); }
  if (i === 3) mostrarInspiracao();
  $('#c-dir').classList.toggle('ent', i === 0);
  if (i === 0) mostrarSessao(0); else clearTimeout(ss.t);
});
renderCal();
Relogio.montar();
setInterval(() => Relogio.tique(), 1000);
modoNoite(); setInterval(modoNoite, 30e3);
Bateria.iniciar();
carregarTempo(); carregarAgenda(); carregarInspiracao(); carregarSessao();
$('#c-dir').classList.add('ent');

let diaAtual = chaveDia(new Date());
setInterval(() => {
  const d = chaveDia(new Date());
  if (d !== diaAtual) { diaAtual = d; calDesloc = 0; renderCal(); Relogio.tique(true); }
  if (agenda) renderAgenda();
}, 60e3);
setInterval(carregarTempo, 20 * 60e3);
setInterval(carregarAgenda, 10 * 60e3);
setInterval(() => { if (giro?.i !== 0) carregarSessao(); }, 30 * 60e3);   // novo sorteio de indicações a cada meia hora
setInterval(carregarPausa, 15 * 60e3);
setInterval(carregarInspiracao, 60 * 60e3);
deslocar(); setInterval(deslocar, 60e3);
addEventListener('resize', () => { ajustarInsp(); const u = $('#ss-palco .ss-slide:last-child'); if (u) encaixarSin(u); });

// toques: acordam o modo noite e mostram os controles
addEventListener('pointerdown', () => { despertar(); mexeu(); if (!Tela.trava) Tela.avaliar(); }, { passive: true });
mexeu();
$('#rel-palco').addEventListener('dblclick', () => Relogio.trocar());
$('#b-estilo').onclick = () => Relogio.trocar();
$('#b-tela').onclick = () => Tela.trocar();
$('#b-agenda').onclick = () => pedirSenha();

// voltar à página: refaz a trava da tela e atualiza o que ficou velho
const marcarVisibilidade = () => document.documentElement.classList.toggle('oculto', document.visibilityState !== 'visible');
document.addEventListener('visibilitychange', () => {
  marcarVisibilidade();
  if (document.visibilityState === 'visible') { Tela.avaliar(); Relogio.tique(true); modoNoite(); if (giro?.i === 0) mostrarSessao(0); }
});
marcarVisibilidade();

// tela cheia (no app instalado já abre assim; no navegador, pelo botão)
const instalado = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
if (document.fullscreenEnabled && !instalado) $('#b-cheia').hidden = false;
$('#b-cheia').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});

// instalação (PWA)
let pedidoInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; $('#b-instalar').hidden = false; });
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
if (ios && !instalado) $('#b-instalar').hidden = false;
$('#b-instalar').onclick = async () => {
  if (pedidoInstalar) { pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; $('#b-instalar').hidden = true; }
  else $('#folha').hidden = false;
};
$('#folha-ok').onclick = () => { $('#folha').hidden = true; };
addEventListener('appinstalled', () => { $('#b-instalar').hidden = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
