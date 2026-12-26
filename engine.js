/* ============================================================
   KASA//LAB — Uyumluluk, FPS Motoru, Bütçe Optimizatörü
   ============================================================ */

const Engine = (() => {
  const RESOLUTIONS = {
    '1080p': { label: '1080p Full HD', gpuScale: 1.00, cpuScale: 1.00 },
    '1440p': { label: '1440p QHD', gpuScale: 0.74, cpuScale: 1.03 },
    '4k':    { label: '4K UHD',     gpuScale: 0.45, cpuScale: 1.06 }
  };
  const QUALITIES = {
    low:    { label: 'Düşük', gpuScale: 1.34 },
    medium: { label: 'Orta',  gpuScale: 1.15 },
    high:   { label: 'Yüksek', gpuScale: 1.00 },
    ultra:  { label: 'Ultra', gpuScale: 0.86 }
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const money = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(n || 0)) + ' ₺';

  function mapById(hw) {
    const m = {};
    (hw || []).forEach(i => { m[i.id] = i; });
    return m;
  }

  function getSystem(parts, hwMap) {
    const items = {};
    let price = 0;
    CATEGORIES.forEach(c => {
      const item = hwMap[parts && parts[c.id]];
      items[c.id] = item || null;
      if (item) price += Number(item.price) || 0;
    });
    return { items, price, complete: CATEGORIES.every(c => !!items[c.id]) };
  }

  function requiredWattage(cpu, gpu) {
    const base = (cpu ? cpu.tdp : 65) + (gpu ? gpu.tdp : 150) + 110;
    return Math.ceil((base * 1.28) / 50) * 50;
  }

  function checkCompatibility(parts, hwMap) {
    const s = getSystem(parts, hwMap);
    const issues = [];
    const { cpu, gpu, ram, mobo, storage, psu, case: pcCase, cooler } = s.items;
    const err = (msg, cat) => issues.push({ level: 'error', message: msg, category: cat });
    const warn = (msg, cat) => issues.push({ level: 'warn', message: msg, category: cat });

    if (cpu && mobo && cpu.socket !== mobo.socket) err(`${cpu.brand} ${cpu.model} (${cpu.socket}) ile ${mobo.model} (${mobo.socket}) soketi uyuşmuyor.`, 'mobo');
    if (mobo && ram && ram.type !== mobo.ramType) err(`${mobo.model} yalnızca ${mobo.ramType} destekler, seçili bellek ${ram.type}.`, 'ram');
    if (cpu && ram && cpu.ramType && !cpu.ramType.includes(ram.type)) err(`${cpu.model} ${ram.type} desteklemiyor.`, 'ram');
    if (mobo && pcCase && Array.isArray(pcCase.formFactors) && !pcCase.formFactors.includes(mobo.formFactor)) err(`${pcCase.model}, ${mobo.formFactor} anakartı sığdırmıyor.`, 'case');
    if (gpu && pcCase && gpu.length && pcCase.maxGpuLength && gpu.length > pcCase.maxGpuLength) err(`${gpu.model} (${gpu.length}mm), ${pcCase.model} içine sığmıyor (max ${pcCase.maxGpuLength}mm).`, 'case');
    if (cpu && cooler && Array.isArray(cooler.sockets) && !cooler.sockets.includes(cpu.socket)) err(`${cooler.model} ${cpu.socket} soketini desteklemiyor.`, 'cooler');
    if (cpu && cooler && cooler.tdp < cpu.tdp) warn(`${cooler.model} (${cooler.tdp}W), ${cpu.model} (${cpu.tdp}W) için yetersiz; ısı kısıtlaması olabilir.`, 'cooler');
    if (cooler && pcCase) {
      if (cooler.type === 'air' && cooler.height > pcCase.maxCoolerHeight) err(`Soğutucu yüksekliği (${cooler.height}mm) kasa limitini (${pcCase.maxCoolerHeight}mm) aşıyor.`, 'cooler');
      if (cooler.type === 'aio' && cooler.radiator > pcCase.radiator) err(` ${cooler.radiator}mm radyatör, kasanın desteklediği ${pcCase.radiator}mm sınırını aşıyor.`, 'cooler');
    }
    if (cpu && gpu && psu && psu.wattage < requiredWattage(cpu, gpu)) warn(`Önerilen güç ${requiredWattage(cpu, gpu)}W; seçili PSU ${psu.wattage}W yetersiz kalabilir.`, 'psu');
    if (ram && ram.gb < 16) warn('16GB altı bellek, yeni nesil AAA oyunlarda takılmalara yol açabilir.', 'ram');
    if (storage && storage.speed <= 2) warn('SATA/HDD yükleme süreleri NVMe’ye göre belirgin biçimde uzundur (FPS etkilenmez).', 'storage');
    if (cpu && gpu) {
      const cCap = 22 + cpu.score * 1.55;
      const gCap = gpu.score * 3.1;
      if (gCap > cCap * 1.9) warn(`${gpu.brand} ${gpu.model}, işlemci tarafından darboğazlanabilir. Daha güçlü bir CPU düşünün.`, 'cpu');
    }
    return { issues, errors: issues.filter(i => i.level === 'error'), warnings: issues.filter(i => i.level === 'warn'), system: s };
  }

  function estimateFPS(parts, hwMap, game, opts = {}) {
    const s = getSystem(parts, hwMap);
    if (!s.items.cpu || !s.items.gpu || !s.items.ram) return null;
    const { cpu, gpu, ram } = s.items;
    const res = RESOLUTIONS[opts.resolution] || RESOLUTIONS['1080p'];
    const qual = QUALITIES[opts.quality] || QUALITIES.high;
    const rt = !!opts.rt;

    const gpuFactor = Math.pow(Math.max(gpu.score, 1) / 100, 0.92);
    const rtGpu = rt ? (gpu.rt ? 0.74 : 0.42) : 1;
    const vramPenalty = gpu.vram < (game.vramNeed || 4) ? 0.68 : 1;
    const gpuFps = game.baseFps1080 * gpuFactor * res.gpuScale * qual.gpuScale * rtGpu * vramPenalty;

    const cpuFactor = 1.15 * Math.pow(Math.max(cpu.score, 1) / 90, 0.8);
    const qualCpu = 1 + (qual.gpuScale - 1) * 0.5;
    const cpuFps = game.baseFps1080 * cpuFactor * res.cpuScale * qualCpu * (rt ? 0.94 : 1);

    const w = clamp((game.cpuWeight || 0.45) * 0.55, 0.15, 0.45);
    let fps = 1 / ((1 - w) / Math.max(gpuFps, 1) + w / Math.max(cpuFps, 1));

    let ramPenalty = 1;
    if (ram.gb < (game.minRam || 8)) ramPenalty *= 0.68;
    else if (ram.gb >= 32 && cpu.score >= 85) ramPenalty *= 1.03;
    fps *= ramPenalty;

    const throttled = opts.throttled !== undefined ? opts.throttled :
      checkCompatibility(parts, hwMap).warnings.some(x => x.category === 'cooler');
    if (throttled) fps *= 0.90;

    const ratio = gpuFps / Math.max(cpuFps, 1);
    const bottleneck = ratio < 0.82 ? 'GPU' : ratio > 1.25 ? 'CPU' : 'Dengeli';
    const rating = fps >= 120 ? { label: 'Akıcı', cls: 'great' } :
                   fps >= 60  ? { label: 'Oynanabilir', cls: 'good' } :
                   fps >= 30  ? { label: 'Zorlanıyor', cls: 'mid' } :
                                { label: 'Oynanamaz', cls: 'bad' };
    return {
      gameId: game.id, fps: Math.max(1, Math.round(fps)), bottleneck, rating,
      gpuFps: Math.round(gpuFps), cpuFps: Math.round(cpuFps),
      vramWarning: gpu.vram < (game.vramNeed || 4),
      ramWarning: ram.gb < (game.minRam || 8)
    };
  }

  function computeAllFPS(parts, hwMap, games, opts = {}) {
    if (opts.throttled === undefined) {
      opts = { ...opts, throttled: checkCompatibility(parts, hwMap).warnings.some(x => x.category === 'cooler') };
    }
    const list = (games || []).map(g => ({ game: g, ...(estimateFPS(parts, hwMap, g, opts) || {}) }))
      .filter(x => x.fps != null);
    const avg = list.length ? Math.round(list.reduce((a, b) => a + b.fps, 0) / list.length) : 0;
    return { list, avg, min: list.length ? Math.min(...list.map(x => x.fps)) : 0 };
  }

  function compatibleCandidates(parts, hwMap, category, hw) {
    const list = hw.filter(i => i.category === category);
    const { cpu, gpu, ram, mobo, case: pcCase, cooler } = getSystem(parts, hwMap).items;
    return list.filter(i => {
      if (category === 'mobo' && cpu) return i.socket === cpu.socket;
      if (category === 'ram' && mobo) return i.type === mobo.ramType && (!cpu || cpu.ramType.includes(i.type));
      if (category === 'gpu') return true;
      if (category === 'case') return (!mobo || (Array.isArray(i.formFactors) && i.formFactors.includes(mobo.formFactor))) && (!gpu || !gpu.length || !i.maxGpuLength || gpu.length <= i.maxGpuLength);
      if (category === 'cooler') {
        if (cpu && Array.isArray(i.sockets) && !i.sockets.includes(cpu.socket)) return false;
        if (pcCase) {
          if (i.type === 'air' && i.height > pcCase.maxCoolerHeight) return false;
          if (i.type === 'aio' && i.radiator > pcCase.radiator) return false;
        }
        return true;
      }
      if (category === 'psu' && cpu && gpu) return i.wattage >= requiredWattage(cpu, gpu);
      return true;
    });
  }

  /* Bütçe optimizatörü: uyumlu kombinasyonları tarar.
     mode: 'max-fps' (bütçeyle en yüksek FPS) | 'cheapest-target' (hedef FPS'i en ucuz yakala) */
  function optimizeBuy(options) {
    const { budget, resolution = '1080p', quality = 'high', rt = false,
      mode = 'cheapest-target', targetFps = 60, gameIds = [], hwMap, hw, games } = options;
    const active = hw.filter(i => i.active !== false);
    const targetGames = gameIds && gameIds.length ? games.filter(g => gameIds.includes(g.id)) : games;
    if (!targetGames.length) return { results: [], evaluated: 0 };

    const byCat = (c) => active.filter(i => i.category === c).sort((a, b) => a.price - b.price);
    const cpus = byCat('cpu'), mobos = byCat('mobo'), rams = byCat('ram'),
          gpus = byCat('gpu'),
          cases = byCat('case').filter(c => Array.isArray(c.formFactors)),
          coolers = byCat('cooler').filter(k => Array.isArray(k.sockets)),
          psus = byCat('psu'), storages = byCat('storage').filter(s => s.type !== 'HDD');
    if (!cpus.length || !gpus.length || !storages.length) return { results: [], evaluated: 0 };

    const cheapestStorage = storages[0];
    let evaluated = 0;
    const results = [];

    for (const cpu of cpus) {
      for (const mobo of mobos) {
        if (mobo.socket !== cpu.socket) continue;
        for (const ram of rams) {
          if (ram.type !== mobo.ramType || !cpu.ramType.includes(ram.type)) continue;
          const baseCost = cpu.price + mobo.price + ram.price + cheapestStorage.price;
          if (baseCost >= budget) continue;
          for (const gpu of gpus) {
            if (baseCost + gpu.price >= budget) continue;
            const pcCase = cases.find(c => c.formFactors.includes(mobo.formFactor) && gpu.length <= c.maxGpuLength);
            if (!pcCase) continue;
            const cooler = coolers.find(k => k.sockets.includes(cpu.socket) &&
              (k.type === 'air' ? k.height <= pcCase.maxCoolerHeight : k.radiator <= pcCase.radiator) &&
              k.tdp >= cpu.tdp * 0.85) || coolers.find(k => k.sockets.includes(cpu.socket));
            if (!cooler) continue;
            const psu = psus.find(p => p.wattage >= requiredWattage(cpu, gpu));
            if (!psu) continue;
            const parts = { cpu: cpu.id, gpu: gpu.id, ram: ram.id, mobo: mobo.id,
              storage: cheapestStorage.id, psu: psu.id, case: pcCase.id, cooler: cooler.id };
            const price = baseCost + gpu.price + pcCase.price + cooler.price + psu.price;
            if (price > budget) continue;
            evaluated++;
            const perf = computeAllFPS(parts, hwMap, targetGames, { resolution, quality, rt });
            const minFps = perf.min, avg = perf.avg;
            const key = `${cpu.id}|${gpu.id}|${ram.id}`;
            results.push({ parts, price, avg, minFps, key });
          }
        }
      }
    }

    if (!results.length) return { results: [], evaluated };

    if (mode === 'cheapest-target') {
      const winners = results.filter(r => r.minFps >= targetFps)
        .sort((a, b) => a.price - b.price || b.avg - a.avg);
      if (winners.length) {
        // Farklı GPU/CPU kombinasyonlarından ilk 3 alternatifi sun
        const picked = [];
        const seen = new Set();
        for (const r of winners) {
          if (!seen.has(r.key)) { picked.push(r); seen.add(r.key); }
          if (picked.length === 3) break;
        }
        return { results: picked, evaluated, achieved: true, targetFps };
      }
    }
    const best = results.slice().sort((a, b) => b.avg - a.avg || a.price - b.price);
    const picked = [];
    const seen = new Set();
    for (const r of best) {
      if (!seen.has(r.key)) { picked.push(r); seen.add(r.key); }
      if (picked.length === 3) break;
    }
    return { results: picked, evaluated, achieved: false, targetFps };
  }

  return { RESOLUTIONS, QUALITIES, money, mapById, getSystem, requiredWattage,
    checkCompatibility, estimateFPS, computeAllFPS, compatibleCandidates,
    optimizeBuy };
})();
