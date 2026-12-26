/* ============================================================
   KASA//LAB — Gerçekçi Ürün / Kapak Görsel Motoru
   Dış bağlantı gerektirmeyen, stüdyo ışıklı SVG ürün renderları.
   Özel fotoğraf URL'si tanımlanırsa doğrudan onu kullanır.
   ============================================================ */

const Art = (() => {
  const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\s+/g, ' ').trim());

  function studioDefs(id, accent) {
    return `<defs>
      <linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e9edf4"/><stop offset="100%" stop-color="#d7dee9"/></linearGradient>
      <radialGradient id="spot${id}"><stop offset="0%" stop-color="#ffffff" stop-opacity=".92"/><stop offset="65%" stop-color="#eef2f8" stop-opacity=".3"/><stop offset="100%" stop-color="#e9edf4" stop-opacity="0"/></radialGradient>
      <linearGradient id="metal${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="28%" stop-color="#1e293b"/><stop offset="62%" stop-color="#0f172a"/><stop offset="100%" stop-color="#334155"/></linearGradient>
      <linearGradient id="metalLight${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="35%" stop-color="#94a3b8"/><stop offset="75%" stop-color="#64748b"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
      <linearGradient id="pcb${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#172554"/><stop offset="100%" stop-color="#0b1220"/></linearGradient>
      <linearGradient id="accent${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${accent}"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient>
      <filter id="sh${id}" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#0f172a" flood-opacity=".28"/></filter>
      <filter id="soft${id}"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>`;
  }

  function fan(cx, cy, r, accent, id, blades = 9) {
    let out = `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="#0b1220" stroke="#334155" stroke-width="1.5"/>`;
    for (let i = 0; i < blades; i++) {
      const a = (i * 360) / blades;
      out += `<path d="M ${cx} ${cy} Q ${cx + r * .62} ${cy - r * .3} ${cx + r * .86} ${cy - r * .08} Q ${cx + r * .48} ${cy + r * .3} ${cx} ${cy} Z" fill="#334155" stroke="#475569" stroke-width=".5" transform="rotate(${a} ${cx} ${cy})"/>`;
    }
    return out + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .25}" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .08}" fill="${accent}"/>`;
  }

  function hardware(item) {
    if (item.image) return item.image;
    const accent = item.color || '#3b82f6';
    const id = 'p' + hash(item.id || item.model || 'x');
    const c = CATEGORIES.find(x => x.id === item.category);
    const name = esc(item.model || '');
    const brand = esc(item.brand || '');
    const W = 420, H = 250;
    let body = '';

    if (item.category === 'cpu') {
      body = `<ellipse cx="210" cy="214" rx="105" ry="14" fill="#0f172a" opacity=".16" filter="url(#soft${id})"/>
        <g filter="url(#sh${id})">
          ${Array.from({ length: 11 }, (_, i) => `<rect x="${128 + i * 15}" y="28" width="5" height="12" rx="1" fill="#d4af6a"/><rect x="${128 + i * 15}" y="208" width="5" height="12" rx="1" fill="#d4af6a"/>`).join('')}
          ${Array.from({ length: 11 }, (_, i) => `<rect x="110" y="${45 + i * 15}" width="12" height="5" rx="1" fill="#d4af6a"/><rect x="298" y="${45 + i * 15}" width="12" height="5" rx="1" fill="#d4af6a"/>`).join('')}
          <rect x="122" y="36" width="176" height="176" rx="10" fill="#1b2638" stroke="#64748b" stroke-width="1.5"/>
          <rect x="122" y="36" width="176" height="176" rx="10" fill="url(#metalLight${id})" opacity=".16"/>
          <rect x="136" y="50" width="148" height="148" rx="6" fill="#0c1320" stroke="#475569"/>
          <rect x="152" y="66" width="116" height="116" rx="4" fill="url(#metal${id})" stroke="${accent}" stroke-opacity=".6"/>
          <path d="M 152 66 H 268 L 152 182 Z" fill="#ffffff" opacity=".06"/>
          <text x="210" y="119" text-anchor="middle" fill="#f8fafc" font-family="Inter,Arial" font-weight="800" font-size="20">${esc(brand)}</text>
          <text x="210" y="139" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="11">${esc(item.socket || '')}</text>
          <circle cx="132" cy="46" r="3" fill="#d4af6a"/>
        </g>`;
    } else if (item.category === 'gpu') {
      const fans = (item.vram || 8) >= 12 ? 3 : 2;
      const pos = fans === 3 ? [112, 210, 308] : [148, 272];
      body = `<ellipse cx="210" cy="204" rx="168" ry="13" fill="#0f172a" opacity=".16" filter="url(#soft${id})"/>
        <g filter="url(#sh${id})">
          <rect x="28" y="62" width="364" height="112" rx="9" fill="url(#metal${id})" stroke="#475569"/>
          <path d="M 30 64 H 390 L 30 140 Z" fill="#ffffff" opacity=".05"/>
          <rect x="30" y="160" width="360" height="14" rx="2" fill="#1e293b" stroke="#475569"/>
          <rect x="44" y="174" width="40" height="12" fill="#cbd5e1"/><rect x="336" y="174" width="40" height="12" fill="#cbd5e1"/>
          ${Array.from({ length: 26 }, (_, i) => `<line x1="${42 + i * 13}" y1="171" x2="${42 + i * 13}" y2="178" stroke="#64748b" stroke-width="1"/>`).join('')}
          <rect x="34" y="66" width="352" height="4" fill="${accent}" opacity=".85"/>
          ${pos.map(x => fan(x, 118, 42, accent, id)).join('')}
          <text x="44" y="48" fill="#1e293b" font-family="Inter,Arial" font-weight="800" font-size="15">${esc(brand)}</text>
          <rect x="306" y="32" width="78" height="22" rx="4" fill="#0f172a"/>
          <text x="345" y="47" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="11">${esc((item.vram || 8) + ' GB')}</text>
        </g>`;
    } else if (item.category === 'ram') {
      body = `<ellipse cx="210" cy="210" rx="125" ry="11" fill="#0f172a" opacity=".14" filter="url(#soft${id})"/>
        <g filter="url(#sh${id})">
          ${[0, 62, 124].map((x, i) => `<g transform="translate(${100 + x},32)">
            <rect x="0" y="10" width="40" height="156" rx="4" fill="url(#metal${id})" stroke="#475569"/>
            <rect x="3" y="4" width="34" height="9" rx="2" fill="${accent}" opacity=".9"/>
            <rect x="4" y="22" width="32" height="136" rx="2" fill="#0b1220" stroke="#334155"/>
            ${[0,1,2,3].map(j => `<rect x="9" y="${36 + j * 29}" width="22" height="20" rx="1" fill="#1e293b" stroke="#475569" stroke-width=".7"/>`).join('')}
            ${Array.from({ length: 7 }, j => `<rect x="${4 + j * 4.6}" y="168" width="2.5" height="9" fill="#d4af6a"/>`).join('')}
          </g>`).join('')}
        </g>
        <text x="210" y="227" text-anchor="middle" fill="#334155" font-family="monospace" font-size="11">${esc(item.gb + 'GB ' + item.type + ' ' + item.mhz + 'MHz')}</text>`;
    } else if (item.category === 'mobo') {
      body = `<ellipse cx="210" cy="215" rx="140" ry="11" fill="#0f172a" opacity=".14" filter="url(#soft${id})"/>
        <g filter="url(#sh${id})">
          <rect x="72" y="24" width="276" height="192" rx="8" fill="url(#pcb${id})" stroke="#334155" stroke-width="2"/>
          <path d="M 74 26 H 346 L 74 160 Z" fill="#ffffff" opacity=".035"/>
          <rect x="96" y="44" width="78" height="78" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
          <rect x="108" y="56" width="54" height="54" rx="3" fill="url(#metalLight${id})"/>
          <rect x="118" y="66" width="34" height="34" rx="2" fill="#334155"/>
          ${[0,1,2,3].map(i => `<rect x="${196 + i * 16}" y="40" width="7" height="114" rx="1" fill="#1e293b" stroke="${accent}" stroke-opacity=".75"/>`).join('')}
          <rect x="96" y="150" width="152" height="14" rx="2" fill="#1e293b" stroke="#475569"/>
          <rect x="96" y="174" width="172" height="10" rx="2" fill="#0f172a" stroke="#475569"/>
          <rect x="282" y="146" width="48" height="54" rx="3" fill="#1e293b" stroke="#475569"/>
          <rect x="292" y="38" width="38" height="66" rx="3" fill="url(#metal${id})" stroke="#475569"/>
          <text x="210" y="232" text-anchor="middle" fill="#334155" font-family="monospace" font-size="11">${esc(item.chipset || '')} • ${esc(item.socket || '')} • ${esc(item.ramType || '')}</text>
        </g>`;
    } else if (item.category === 'storage') {
      if (item.type === 'HDD') {
        body = `<g filter="url(#sh${id})"><rect x="66" y="58" width="288" height="134" rx="8" fill="url(#metalLight${id})" stroke="#64748b"/>
          <rect x="76" y="66" width="268" height="118" rx="5" fill="#334155"/>
          <circle cx="210" cy="125" r="50" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="210" cy="125" r="30" fill="url(#metalLight${id})" opacity=".75"/>
          <circle cx="210" cy="125" r="9" fill="#0f172a" stroke="#cbd5e1"/>
          <rect x="90" y="76" width="62" height="14" rx="2" fill="#e2e8f0" opacity=".85"/>
          <text x="330" y="198" text-anchor="end" fill="#475569" font-family="monospace" font-size="10">${esc(item.capacity)}</text></g>`;
      } else if (String(item.type).startsWith('SATA')) {
        body = `<g filter="url(#sh${id})"><rect x="96" y="62" width="228" height="126" rx="7" fill="#1e293b" stroke="#64748b"/>
          <rect x="110" y="76" width="200" height="48" rx="3" fill="#0f172a" stroke="#475569"/>
          <text x="210" y="104" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="14" font-weight="700">${esc(item.capacity)} SATA</text>
          <rect x="110" y="136" width="200" height="38" rx="3" fill="#334155"/>
          <rect x="324" y="98" width="22" height="54" rx="2" fill="#1e293b" stroke="#64748b"/></g>`;
      } else {
        body = `<g filter="url(#sh${id})"><rect x="42" y="92" width="336" height="66" rx="6" fill="#0f172a" stroke="#475569"/>
          <rect x="58" y="104" width="102" height="42" rx="3" fill="#1e293b" stroke="#334155"/>
          <text x="109" y="130" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="11" font-weight="700">${esc(item.capacity)}</text>
          <rect x="172" y="104" width="62" height="42" rx="2" fill="#1e293b" stroke="#475569"/>
          <rect x="244" y="104" width="62" height="42" rx="2" fill="#1e293b" stroke="#475569"/>
          <rect x="316" y="104" width="14" height="42" fill="#d4af6a"/>
          <path d="M 44 94 H 376" stroke="#ffffff" stroke-opacity=".25"/></g>
          <text x="210" y="190" text-anchor="middle" fill="#334155" font-family="monospace" font-size="12">${esc(item.type)}</text>`;
      }
    } else if (item.category === 'psu') {
      body = `<g filter="url(#sh${id})"><rect x="86" y="42" width="248" height="166" rx="9" fill="url(#metal${id})" stroke="#475569"/>
        <path d="M 88 44 H 332 L 88 150 Z" fill="#ffffff" opacity=".05"/>
        ${fan(210, 122, 56, accent, id, 11)}
        <rect x="86" y="178" width="248" height="30" rx="4" fill="#0f172a"/>
        <text x="210" y="198" text-anchor="middle" fill="#e2e8f0" font-family="monospace" font-size="12" font-weight="700">${esc(item.wattage)}W • 80+ ${esc(item.efficiency)}</text></g>`;
    } else if (item.category === 'case') {
      body = `<g filter="url(#sh${id})">
        <rect x="128" y="20" width="164" height="210" rx="9" fill="url(#metal${id})" stroke="#475569" stroke-width="2"/>
        <rect x="140" y="32" width="140" height="186" rx="5" fill="#0b1220" stroke="#334155"/>
        <path d="M 142 34 L 278 34 L 142 155 Z" fill="#ffffff" opacity=".08"/>
        ${[76, 128, 180].map(y => fan(196, y, 20, accent, id, 8)).join('')}
        <rect x="146" y="38" width="128" height="4" rx="2" fill="${accent}" opacity=".7"/>
        <rect x="146" y="208" width="128" height="4" rx="2" fill="${accent}" opacity=".5"/>
        <rect x="268" y="40" width="4" height="170" fill="#334155"/>
      </g><text x="210" y="242" text-anchor="middle" fill="#334155" font-family="monospace" font-size="10">${esc(Array.isArray(item.formFactors) ? item.formFactors.slice(0, 2).join(' / ') : '')}</text>`;
    } else if (item.category === 'cooler') {
      if (item.type === 'aio') {
        body = `<g filter="url(#sh${id})">
          <rect x="62" y="48" width="124" height="150" rx="6" fill="url(#metal${id})" stroke="#475569"/>
          ${[86, 123, 160].map(y => fan(124, y, 16, accent, id, 7)).join('')}
          <path d="M 186 74 C 238 48, 250 120, 286 112" fill="none" stroke="#1e293b" stroke-width="9" stroke-linecap="round"/>
          <path d="M 186 174 C 238 198, 250 140, 286 148" fill="none" stroke="#1e293b" stroke-width="9" stroke-linecap="round"/>
          <circle cx="312" cy="130" r="54" fill="url(#metal${id})" stroke="#475569" stroke-width="2"/>
          ${fan(312, 130, 45, accent, id)}
        </g><text x="210" y="232" text-anchor="middle" fill="#334155" font-family="monospace" font-size="11">${esc(item.radiator || 240)}mm Sıvı Soğutma</text>`;
      } else {
        body = `<g filter="url(#sh${id})">
          <rect x="148" y="34" width="124" height="180" rx="5" fill="url(#metalLight${id})" stroke="#64748b"/>
          ${Array.from({ length: 13 }, (_, i) => `<line x1="154" y1="${44 + i * 13}" x2="266" y2="${44 + i * 13}" stroke="#475569" stroke-width="2.5"/>`).join('')}
          <circle cx="210" cy="124" r="68" fill="#0b1220" fill-opacity=".55"/>
          ${fan(210, 124, 62, accent, id, 9)}
        </g><text x="210" y="236" text-anchor="middle" fill="#334155" font-family="monospace" font-size="11">${esc(item.tdp || 150)}W • ${esc(item.height || 155)}mm</text>`;
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${studioDefs(id, accent)}
      <rect width="${W}" height="${H}" fill="url(#bg${id})"/>
      <ellipse cx="210" cy="115" rx="205" ry="130" fill="url(#spot${id})"/>
      ${body}
      <text x="16" y="240" fill="#64748b" font-family="Inter,Arial" font-size="9" font-weight="600">${esc(brand)} ${name.length > 34 ? name.slice(0, 33) + '…' : name}</text>
    </svg>`;
    return uri(svg);
  }

  function game(game) {
    if (game.image) return game.image;
    const [c1, c2] = game.palette || ['#2563eb', '#0f172a'];
    const id = 'c' + hash(game.id || game.title || 'x');
    const h = hash(game.title || 'x');
    const title = esc(game.title || '');
    const short = title.length > 21 ? title.slice(0, 20) + '…' : title;
    const genre = esc(game.genre || '');
    const v = h % 4;
    let scene = '';
    if (v === 0) {
      scene = `<path d="M0 215 L70 155 L125 195 L205 120 L280 180 L360 115 L480 210 L480 270 L0 270Z" fill="#050914" opacity=".78"/>
        <circle cx="372" cy="82" r="48" fill="${c1}" opacity=".32"/><circle cx="372" cy="82" r="30" fill="#fff" opacity=".12"/>`;
    } else if (v === 1) {
      scene = `<path d="M230 270 L280 140 L320 190 L370 80 L420 190 L480 130 L480 270Z" fill="#050914" opacity=".8"/>
        <path d="M0 270 L100 210 L180 245 L260 190 L340 270Z" fill="#050914" opacity=".55"/>`;
    } else if (v === 2) {
      scene = `<circle cx="350" cy="140" r="105" fill="${c1}" opacity=".18"/>
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${265 + i * 30}" y="${110 - (i % 3) * 24}" width="20" height="${160 + (i % 3) * 24}" fill="#050914" opacity=".62"/>`).join('')}`;
    } else {
      scene = `<polygon points="330,35 440,95 410,220 290,225 255,110" fill="${c1}" opacity=".16" stroke="${c1}" stroke-opacity=".45"/>
        <polygon points="350,75 410,115 390,190 320,190 300,120" fill="#050914" opacity=".55"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270" width="480" height="270">
      <defs>
        <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c2}"/><stop offset="65%" stop-color="#0b1220"/><stop offset="100%" stop-color="${c1}" stop-opacity=".55"/></linearGradient>
        <radialGradient id="l${id}"><stop offset="0%" stop-color="${c1}" stop-opacity=".5"/><stop offset="100%" stop-color="${c1}" stop-opacity="0"/></radialGradient>
        <linearGradient id="v${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".78"/></linearGradient>
      </defs>
      <rect width="480" height="270" fill="url(#g${id})"/>
      <circle cx="115" cy="215" r="175" fill="url(#l${id})"/>
      ${scene}
      <rect width="480" height="270" fill="url(#v${id})"/>
      <rect x="22" y="20" width="${Math.min(genre.length * 6.4 + 24, 160)}" height="22" rx="4" fill="#ffffff" fill-opacity=".12"/>
      <text x="32" y="35" fill="#f1f5f9" font-family="Inter,Arial" font-size="10" font-weight="700">${genre.toUpperCase()}</text>
      <text x="24" y="200" fill="#ffffff" font-family="Inter,Arial" font-size="${short.length > 16 ? 25 : 31}" font-weight="800" letter-spacing="-.5">${short}</text>
      <rect x="24" y="213" width="46" height="3" rx="1.5" fill="${c1}"/>
      <text x="24" y="240" fill="#cbd5e1" font-family="monospace" font-size="10">${esc(game.year || '')} • PERFORMANS REHBERİ</text>
    </svg>`;
    return uri(svg);
  }

  /* Gerçekçi, animasyonlu kasa render'ı */
  function casePreviewSVG(parts, hwMap) {
    const cpu = hwMap[parts.cpu], gpu = hwMap[parts.gpu], ram = hwMap[parts.ram], cooler = hwMap[parts.cooler];
    const accent = (gpu && gpu.color) || '#3b82f6';
    return `<svg class="case-svg" viewBox="0 0 360 410" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="45%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity=".14"/><stop offset="38%" stop-color="#ffffff" stop-opacity=".02"/><stop offset="100%" stop-color="#38bdf8" stop-opacity=".05"/></linearGradient>
        <linearGradient id="glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="50%" stop-color="#fff" stop-opacity=".22"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="glow"><stop offset="0%" stop-color="${accent}" stop-opacity=".34"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient>
        <filter id="caseShadow"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#0f172a" flood-opacity=".35"/></filter>
        <clipPath id="glassClip"><rect x="70" y="34" width="218" height="336" rx="5"/></clipPath>
      </defs>
      <ellipse cx="180" cy="392" rx="126" ry="14" fill="#0f172a" opacity=".18"/>
      <circle class="case-aura" cx="180" cy="195" r="175" fill="url(#glow)"/>
      <g filter="url(#caseShadow)">
        <!-- Kasa gövdesi -->
        <rect x="52" y="20" width="256" height="360" rx="12" fill="url(#frame)" stroke="#475569" stroke-width="2"/>
        <rect x="52" y="20" width="256" height="360" rx="12" fill="none" stroke="#94a3b8" stroke-opacity=".15"/>
        <rect x="60" y="28" width="240" height="344" rx="7" fill="#080d17" stroke="#334155"/>
        <!-- Ön panel & fanlar -->
        <rect x="60" y="28" width="22" height="344" rx="4" fill="#111827" stroke="#334155"/>
        ${[86, 160, 234, 308].map(y => `<g class="fan-spin" style="transform-origin:71px ${y}px">${fan(71, y, 24, accent, 'f' + y, 7)}</g>`).join('')}
        <rect x="62" y="340" width="18" height="4" rx="2" fill="${accent}" class="rgb-glow"/>
        <!-- İç platform / kablo kanalları -->
        <rect x="88" y="34" width="18" height="332" fill="#0f172a"/>
        <rect x="106" y="36" width="180" height="330" fill="#0b1120"/>
        <!-- Üst radyatör -->
        <rect x="118" y="40" width="164" height="26" rx="3" fill="#1e293b" stroke="#334155"/>
        <g class="fan-spin" style="transform-origin:164px 53px">${fan(164, 53, 12, accent, 'top1', 6)}</g>
        <g class="fan-spin" style="transform-origin:236px 53px">${fan(236, 53, 12, accent, 'top2', 6)}</g>
        <!-- Anakart -->
        <rect x="124" y="78" width="154" height="190" rx="4" fill="#101c36" stroke="#334155"/>
        ${[0,1,2,3].map(i => `<rect x="${256 + i * 4}" y="92" width="2" height="90" fill="${accent}" opacity=".35"/>`).join('')}
        <!-- CPU / AIO pompası -->
        <circle cx="196" cy="122" r="30" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
        <circle class="rgb-glow" cx="196" cy="122" r="22" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity=".85"/>
        <text x="196" y="126" text-anchor="middle" fill="#e2e8f0" font-family="Inter,Arial" font-size="8" font-weight="700">${esc(cpu ? cpu.brand : 'CPU')}</text>
        <path d="M 216 104 C 254 84, 272 68, 280 56" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
        <path d="M 216 140 C 254 160, 272 166, 280 166" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
        <!-- RAM -->
        ${[0, 1, 2, 3].map(i => `<rect x="${252 + i * 7}" y="92" width="5" height="74" rx="1" fill="#1e293b"/>
          <rect class="rgb-glow" x="${252 + i * 7}" y="92" width="5" height="5" fill="${ram ? ram.color : accent}"/>`).join('')}
        <!-- Ekran kartı -->
        <rect x="132" y="186" width="144" height="56" rx="5" fill="#182234" stroke="${gpu ? gpu.color : '#64748b'}" stroke-width="1.5"/>
        <rect x="132" y="186" width="144" height="3" fill="${gpu ? gpu.color : accent}" opacity=".9"/>
        <g class="fan-spin" style="transform-origin:172px 216px">${fan(172, 216, 17, accent, 'g1', 7)}</g>
        <g class="fan-spin" style="transform-origin:236px 216px">${fan(236, 216, 17, accent, 'g2', 7)}</g>
        <text x="204" y="258" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="8">${esc(gpu ? gpu.brand + ' ' + (gpu.model.match(/\d{4}/) || [''])[0] : 'GPU BEKLİYOR')}</text>
        <!-- PSU kapağı -->
        <rect x="118" y="288" width="164" height="70" rx="4" fill="#111827" stroke="#334155"/>
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${134 + i * 16}" y1="298" x2="${134 + i * 16}" y2="348" stroke="#334155" stroke-width="2"/>`).join('')}
        <text x="200" y="332" text-anchor="middle" fill="#64748b" font-family="monospace" font-size="9">PSU</text>
        <!-- Cam panel + ışık süpürme -->
        <g clip-path="url(#glassClip)">
          <rect x="70" y="34" width="218" height="336" fill="url(#glass)"/>
          <rect class="glass-sweep" x="-120" y="20" width="90" height="380" fill="url(#glare)" transform="skewX(-18)"/>
        </g>
        <rect x="70" y="34" width="218" height="336" rx="5" fill="none" stroke="#64748b" stroke-opacity=".45"/>
        <!-- Güç düğmesi -->
        <circle class="power-led" cx="282" cy="34" r="3" fill="${accent}"/>
      </g>
    </svg>`;
  }

  return { hardware, game, casePreviewSVG };
})();
