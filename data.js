/* ============================================================
   KASA//LAB — Başlangıç Veritabanı (Donanım + Oyunlar)
   Tüm fiyatlar TL, yaklaşık piyasa değerleridir.
   Yaklaşık piyasa değerleri; uyumluluk ve FPS motoru tarafından kullanılır.
   ============================================================ */

const DATA_VERSION = '2026.12.1';
const CATEGORIES = [
  { id: 'cpu', name: 'İşlemci', short: 'CPU', icon: 'cpu', required: true },
  { id: 'gpu', name: 'Ekran Kartı', short: 'GPU', icon: 'gpu', required: true },
  { id: 'ram', name: 'Bellek', short: 'RAM', icon: 'ram', required: true },
  { id: 'mobo', name: 'Anakart', short: 'ANAKART', icon: 'mobo', required: true },
  { id: 'storage', name: 'Depolama', short: 'SSD', icon: 'ssd', required: true },
  { id: 'psu', name: 'Güç Kaynağı', short: 'PSU', icon: 'psu', required: true },
  { id: 'case', name: 'Kasa', short: 'KASA', icon: 'case', required: true },
  { id: 'cooler', name: 'Soğutucu', short: 'SOĞUTUCU', icon: 'cooler', required: true }
];

const DEFAULT_HARDWARE = [
  /* -------------------- İŞLEMCİ -------------------- */
  { id: 'cpu-r5-5500', category: 'cpu', brand: 'AMD', model: 'Ryzen 5 5500', price: 2500, socket: 'AM4', ramType: 'DDR4', score: 50, tdp: 65, cores: '6C / 12T', boost: '4.2 GHz', year: 2022, color: '#f97316' },
  { id: 'cpu-r5-5600', category: 'cpu', brand: 'AMD', model: 'Ryzen 5 5600', price: 3400, socket: 'AM4', ramType: 'DDR4', score: 63, tdp: 65, cores: '6C / 12T', boost: '4.4 GHz', year: 2022, color: '#f97316' },
  { id: 'cpu-r7-5700x3d', category: 'cpu', brand: 'AMD', model: 'Ryzen 7 5700X3D', price: 6900, socket: 'AM4', ramType: 'DDR4', score: 78, tdp: 105, cores: '8C / 16T', boost: '4.1 GHz', year: 2024, color: '#f97316' },
  { id: 'cpu-i3-12100f', category: 'cpu', brand: 'Intel', model: 'Core i3-12100F', price: 2800, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 54, tdp: 58, cores: '4C / 8T', boost: '4.3 GHz', year: 2022, color: '#38bdf8' },
  { id: 'cpu-i5-12400f', category: 'cpu', brand: 'Intel', model: 'Core i5-12400F', price: 3900, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 65, tdp: 65, cores: '6C / 12T', boost: '4.4 GHz', year: 2022, color: '#38bdf8' },
  { id: 'cpu-i5-13400f', category: 'cpu', brand: 'Intel', model: 'Core i5-13400F', price: 5300, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 72, tdp: 65, cores: '10C / 16T', boost: '4.6 GHz', year: 2023, color: '#38bdf8' },
  { id: 'cpu-r5-7600', category: 'cpu', brand: 'AMD', model: 'Ryzen 5 7600', price: 6200, socket: 'AM5', ramType: 'DDR5', score: 80, tdp: 65, cores: '6C / 12T', boost: '5.1 GHz', year: 2023, color: '#f97316' },
  { id: 'cpu-r5-9600x', category: 'cpu', brand: 'AMD', model: 'Ryzen 5 9600X', price: 7800, socket: 'AM5', ramType: 'DDR5', score: 86, tdp: 65, cores: '6C / 12T', boost: '5.4 GHz', year: 2024, color: '#f97316' },
  { id: 'cpu-i5-14600k', category: 'cpu', brand: 'Intel', model: 'Core i5-14600K', price: 8800, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 89, tdp: 125, cores: '14C / 20T', boost: '5.3 GHz', year: 2023, color: '#38bdf8' },
  { id: 'cpu-r7-7700x', category: 'cpu', brand: 'AMD', model: 'Ryzen 7 7700X', price: 9100, socket: 'AM5', ramType: 'DDR5', score: 88, tdp: 105, cores: '8C / 16T', boost: '5.4 GHz', year: 2022, color: '#f97316' },
  { id: 'cpu-i7-14700k', category: 'cpu', brand: 'Intel', model: 'Core i7-14700K', price: 13500, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 95, tdp: 125, cores: '20C / 28T', boost: '5.6 GHz', year: 2023, color: '#38bdf8' },
  { id: 'cpu-r7-7800x3d', category: 'cpu', brand: 'AMD', model: 'Ryzen 7 7800X3D', price: 13200, socket: 'AM5', ramType: 'DDR5', score: 97, tdp: 120, cores: '8C / 16T', boost: '5.0 GHz', year: 2023, color: '#f97316', tag: 'Oyuncu Kralı' },
  { id: 'cpu-r7-9800x3d', category: 'cpu', brand: 'AMD', model: 'Ryzen 7 9800X3D', price: 16500, socket: 'AM5', ramType: 'DDR5', score: 106, tdp: 120, cores: '8C / 16T', boost: '5.2 GHz', year: 2024, color: '#f97316', tag: 'En İyi FPS' },
  { id: 'cpu-i9-14900k', category: 'cpu', brand: 'Intel', model: 'Core i9-14900K', price: 19500, socket: 'LGA1700', ramType: 'DDR4/DDR5', score: 99, tdp: 125, cores: '24C / 32T', boost: '6.0 GHz', year: 2023, color: '#38bdf8' },
  { id: 'cpu-r9-7950x3d', category: 'cpu', brand: 'AMD', model: 'Ryzen 9 7950X3D', price: 21500, socket: 'AM5', ramType: 'DDR5', score: 102, tdp: 170, cores: '16C / 32T', boost: '5.7 GHz', year: 2023, color: '#f97316' },

  /* -------------------- EKRAN KARTI -------------------- */
  { id: 'gpu-gtx1650', category: 'gpu', brand: 'NVIDIA', model: 'GeForce GTX 1650 4GB', price: 3800, score: 22, vram: 4, tdp: 75, length: 190, rt: false, year: 2019, color: '#76b900' },
  { id: 'gpu-rtx3050', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 3050 8GB', price: 5800, score: 35, vram: 8, tdp: 130, length: 235, rt: true, year: 2022, color: '#76b900' },
  { id: 'gpu-rx6600', category: 'gpu', brand: 'AMD', model: 'Radeon RX 6600 8GB', price: 5400, score: 39, vram: 8, tdp: 132, length: 210, rt: false, year: 2021, color: '#ed1c24', tag: 'Fiyat/Perf' },
  { id: 'gpu-arca750', category: 'gpu', brand: 'Intel', model: 'Arc A750 8GB', price: 6200, score: 46, vram: 8, tdp: 225, length: 272, rt: true, year: 2022, color: '#0071c5' },
  { id: 'gpu-rtx3060', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 3060 12GB', price: 8200, score: 51, vram: 12, tdp: 170, length: 242, rt: true, year: 2021, color: '#76b900' },
  { id: 'gpu-rx7600', category: 'gpu', brand: 'AMD', model: 'Radeon RX 7600 8GB', price: 8300, score: 54, vram: 8, tdp: 165, length: 240, rt: true, year: 2023, color: '#ed1c24' },
  { id: 'gpu-rx6700xt', category: 'gpu', brand: 'AMD', model: 'Radeon RX 6700 XT 12GB', price: 9800, score: 64, vram: 12, tdp: 230, length: 275, rt: true, year: 2021, color: '#ed1c24' },
  { id: 'gpu-rtx3060ti', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 3060 Ti 8GB', price: 10400, score: 66, vram: 8, tdp: 200, length: 242, rt: true, year: 2020, color: '#76b900' },
  { id: 'gpu-rtx4060', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4060 8GB', price: 10500, score: 62, vram: 8, tdp: 115, length: 245, rt: true, year: 2023, color: '#76b900', tag: 'Düşük Tüketim' },
  { id: 'gpu-rtx4060ti', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4060 Ti 8GB', price: 13200, score: 73, vram: 8, tdp: 160, length: 245, rt: true, year: 2023, color: '#76b900' },
  { id: 'gpu-rtx4060ti16', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4060 Ti 16GB', price: 15500, score: 75, vram: 16, tdp: 165, length: 245, rt: true, year: 2023, color: '#76b900' },
  { id: 'gpu-rx7800xt', category: 'gpu', brand: 'AMD', model: 'Radeon RX 7800 XT 16GB', price: 16500, score: 96, vram: 16, tdp: 263, length: 287, rt: true, year: 2023, color: '#ed1c24', tag: '1440p Kralı' },
  { id: 'gpu-rtx4070', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4070 12GB', price: 18500, score: 94, vram: 12, tdp: 200, length: 244, rt: true, year: 2023, color: '#76b900' },
  { id: 'gpu-rtx4070s', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4070 SUPER 12GB', price: 21500, score: 110, vram: 12, tdp: 220, length: 267, rt: true, year: 2024, color: '#76b900' },
  { id: 'gpu-rtx4070tis', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4070 Ti SUPER 16GB', price: 27500, score: 130, vram: 16, tdp: 285, length: 305, rt: true, year: 2024, color: '#76b900' },
  { id: 'gpu-rx7900xtx', category: 'gpu', brand: 'AMD', model: 'Radeon RX 7900 XTX 24GB', price: 34000, score: 145, vram: 24, tdp: 355, length: 320, rt: true, year: 2022, color: '#ed1c24' },
  { id: 'gpu-rtx4080s', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4080 SUPER 16GB', price: 39000, score: 160, vram: 16, tdp: 320, length: 310, rt: true, year: 2024, color: '#76b900' },
  { id: 'gpu-rtx4090', category: 'gpu', brand: 'NVIDIA', model: 'GeForce RTX 4090 24GB', price: 62000, score: 198, vram: 24, tdp: 450, length: 336, rt: true, year: 2022, color: '#76b900', tag: '4K Canavar' },

  /* -------------------- BELLEK -------------------- */
  { id: 'ram-8d4', category: 'ram', brand: 'Corsair', model: 'Vengeance LPX 8GB (1x8) DDR4 3200', price: 650, type: 'DDR4', gb: 8, mhz: 3200, year: 2020, color: '#a78bfa' },
  { id: 'ram-16d4-3200', category: 'ram', brand: 'G.Skill', model: 'Ripjaws V 16GB (2x8) DDR4 3200', price: 1100, type: 'DDR4', gb: 16, mhz: 3200, year: 2020, color: '#a78bfa' },
  { id: 'ram-16d4-3600', category: 'ram', brand: 'Corsair', model: 'Vengeance RGB 16GB (2x8) DDR4 3600', price: 1350, type: 'DDR4', gb: 16, mhz: 3600, year: 2021, color: '#a78bfa' },
  { id: 'ram-32d4-3600', category: 'ram', brand: 'G.Skill', model: 'Trident Z RGB 32GB (2x16) DDR4 3600', price: 2200, type: 'DDR4', gb: 32, mhz: 3600, year: 2021, color: '#a78bfa' },
  { id: 'ram-16d5-5200', category: 'ram', brand: 'Kingston', model: 'Fury Beast 16GB (2x8) DDR5 5200', price: 1500, type: 'DDR5', gb: 16, mhz: 5200, year: 2022, color: '#c084fc' },
  { id: 'ram-16d5-5600', category: 'ram', brand: 'Corsair', model: 'Vengeance 16GB (2x8) DDR5 5600', price: 1750, type: 'DDR5', gb: 16, mhz: 5600, year: 2023, color: '#c084fc' },
  { id: 'ram-32d5-6000', category: 'ram', brand: 'G.Skill', model: 'Trident Z5 Neo 32GB (2x16) DDR5 6000 CL30', price: 2850, type: 'DDR5', gb: 32, mhz: 6000, year: 2024, color: '#c084fc', tag: 'Tavsiye' },
  { id: 'ram-32d5-6400', category: 'ram', brand: 'Corsair', model: 'Dominator Titanium 32GB DDR5 6400', price: 3400, type: 'DDR5', gb: 32, mhz: 6400, year: 2024, color: '#c084fc' },
  { id: 'ram-64d5-6000', category: 'ram', brand: 'G.Skill', model: 'Trident Z5 64GB (2x32) DDR5 6000', price: 5400, type: 'DDR5', gb: 64, mhz: 6000, year: 2024, color: '#c084fc' },

  /* -------------------- ANAKART -------------------- */
  { id: 'mb-h510', category: 'mobo', brand: 'ASRock', model: 'H510M-HDV/M.2', price: 1500, socket: 'LGA1200', ramType: 'DDR4', formFactor: 'mATX', chipset: 'H510', year: 2021, color: '#22d3ee' },
  { id: 'mb-b450', category: 'mobo', brand: 'MSI', model: 'B450M PRO-VDH MAX', price: 1700, socket: 'AM4', ramType: 'DDR4', formFactor: 'mATX', chipset: 'B450', year: 2020, color: '#22d3ee' },
  { id: 'mb-h610', category: 'mobo', brand: 'Gigabyte', model: 'H610M H DDR4', price: 1900, socket: 'LGA1700', ramType: 'DDR4', formFactor: 'mATX', chipset: 'H610', year: 2022, color: '#22d3ee' },
  { id: 'mb-a620', category: 'mobo', brand: 'ASRock', model: 'A620M-HDV/M.2+', price: 2400, socket: 'AM5', ramType: 'DDR5', formFactor: 'mATX', chipset: 'A620', year: 2023, color: '#22d3ee' },
  { id: 'mb-b550', category: 'mobo', brand: 'Gigabyte', model: 'B550 AORUS ELITE V2', price: 2900, socket: 'AM4', ramType: 'DDR4', formFactor: 'ATX', chipset: 'B550', year: 2021, color: '#22d3ee' },
  { id: 'mb-b760d4', category: 'mobo', brand: 'MSI', model: 'B760M BOMBER DDR4', price: 3100, socket: 'LGA1700', ramType: 'DDR4', formFactor: 'mATX', chipset: 'B760', year: 2023, color: '#22d3ee' },
  { id: 'mb-b650m', category: 'mobo', brand: 'MSI', model: 'B650M PRO-VDH WIFI', price: 3600, socket: 'AM5', ramType: 'DDR5', formFactor: 'mATX', chipset: 'B650', year: 2023, color: '#22d3ee' },
  { id: 'mb-b760d5', category: 'mobo', brand: 'ASUS', model: 'TUF GAMING B760-PLUS WIFI', price: 3900, socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', chipset: 'B760', year: 2023, color: '#22d3ee' },
  { id: 'mb-x570', category: 'mobo', brand: 'ASUS', model: 'TUF GAMING X570-PLUS', price: 4300, socket: 'AM4', ramType: 'DDR4', formFactor: 'ATX', chipset: 'X570', year: 2020, color: '#22d3ee' },
  { id: 'mb-b650', category: 'mobo', brand: 'MSI', model: 'MAG B650 TOMAHAWK WIFI', price: 4900, socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', chipset: 'B650', year: 2022, color: '#22d3ee', tag: 'En Çok Satan' },
  { id: 'mb-z790', category: 'mobo', brand: 'Gigabyte', model: 'Z790 AORUS ELITE AX', price: 6800, socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', chipset: 'Z790', year: 2023, color: '#22d3ee' },
  { id: 'mb-x670e', category: 'mobo', brand: 'ASUS', model: 'ROG STRIX X670E-E GAMING', price: 9800, socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', chipset: 'X670E', year: 2022, color: '#22d3ee' },

  /* -------------------- DEPOLAMA -------------------- */
  { id: 'ssd-hdd2', category: 'storage', brand: 'Seagate', model: 'BarraCuda 2TB 7200RPM HDD', price: 1400, capacity: '2TB', type: 'HDD', speed: 1, year: 2021, color: '#fbbf24' },
  { id: 'ssd-sata500', category: 'storage', brand: 'Kingston', model: 'A400 500GB SATA SSD', price: 1100, capacity: '500GB', type: 'SATA', speed: 2, year: 2020, color: '#fbbf24' },
  { id: 'ssd-sata1', category: 'storage', brand: 'Crucial', model: 'MX500 1TB SATA SSD', price: 1750, capacity: '1TB', type: 'SATA', speed: 2, year: 2021, color: '#fbbf24' },
  { id: 'ssd-nv3-1', category: 'storage', brand: 'WD', model: 'SN570 1TB NVMe Gen3', price: 2200, capacity: '1TB', type: 'NVMe Gen3', speed: 5, year: 2021, color: '#fbbf24' },
  { id: 'ssd-nv4-1', category: 'storage', brand: 'Kingston', model: 'NV3 1TB NVMe Gen4', price: 2900, capacity: '1TB', type: 'NVMe Gen4', speed: 8, year: 2024, color: '#fbbf24', tag: 'Tavsiye' },
  { id: 'ssd-nv4-2', category: 'storage', brand: 'Samsung', model: '970 EVO Plus 2TB NVMe Gen4', price: 4600, capacity: '2TB', type: 'NVMe Gen4', speed: 8, year: 2023, color: '#fbbf24' },
  { id: 'ssd-nv4-4', category: 'storage', brand: 'Crucial', model: 'T705 4TB NVMe Gen4', price: 8800, capacity: '4TB', type: 'NVMe Gen4', speed: 9, year: 2024, color: '#fbbf24' },

  /* -------------------- GÜÇ KAYNAĞI -------------------- */
  { id: 'psu-550b', category: 'psu', brand: 'Thermaltake', model: 'Smart 550W 80+ Bronze', price: 1500, wattage: 550, efficiency: 'Bronze', year: 2021, color: '#34d399' },
  { id: 'psu-650g', category: 'psu', brand: 'Corsair', model: 'RM650e 650W 80+ Gold', price: 2300, wattage: 650, efficiency: 'Gold', year: 2023, color: '#34d399' },
  { id: 'psu-750g', category: 'psu', brand: 'Seasonic', model: 'Focus GX-750 750W 80+ Gold', price: 3100, wattage: 750, efficiency: 'Gold', year: 2022, color: '#34d399', tag: 'Tavsiye' },
  { id: 'psu-850g', category: 'psu', brand: 'Corsair', model: 'RM850x 850W 80+ Gold', price: 3900, wattage: 850, efficiency: 'Gold', year: 2023, color: '#34d399' },
  { id: 'psu-1000p', category: 'psu', brand: 'Seasonic', model: 'Vertex GX-1000 1000W Platinum', price: 5800, wattage: 1000, efficiency: 'Platinum', year: 2023, color: '#34d399' },
  { id: 'psu-1200p', category: 'psu', brand: 'Corsair', model: 'HX1200i 1200W Platinum', price: 8200, wattage: 1200, efficiency: 'Platinum', year: 2023, color: '#34d399' },

  /* -------------------- KASA -------------------- */
  { id: 'case-nzxt-h5', category: 'case', brand: 'NZXT', model: 'H5 Flow', price: 2400, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 365, maxCoolerHeight: 165, radiator: 240, color: '#60a5fa' },
  { id: 'case-corsair-4000d', category: 'case', brand: 'Corsair', model: '4000D Airflow', price: 2900, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 360, maxCoolerHeight: 170, radiator: 360, color: '#60a5fa', tag: 'En Çok Satan' },
  { id: 'case-montech-air', category: 'case', brand: 'Montech', model: 'AIR 903 MAX', price: 3200, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 400, maxCoolerHeight: 180, radiator: 360, color: '#60a5fa' },
  { id: 'case-lian-o11', category: 'case', brand: 'Lian Li', model: 'O11 Dynamic EVO', price: 5900, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 420, maxCoolerHeight: 167, radiator: 360, color: '#60a5fa' },
  { id: 'case-fractal-north', category: 'case', brand: 'Fractal', model: 'North Charcoal', price: 6400, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 355, maxCoolerHeight: 170, radiator: 360, color: '#60a5fa' },
  { id: 'case-coolermaster-q300', category: 'case', brand: 'Cooler Master', model: 'MasterBox Q300L', price: 1500, formFactors: ['mATX', 'ITX'], maxGpuLength: 360, maxCoolerHeight: 159, radiator: 240, color: '#60a5fa' },
  { id: 'case-bequiet-500', category: 'case', brand: 'be quiet!', model: 'Pure Base 500 DX', price: 3400, formFactors: ['ATX', 'mATX', 'ITX'], maxGpuLength: 369, maxCoolerHeight: 190, radiator: 360, color: '#60a5fa' },

  /* -------------------- SOĞUTUCU -------------------- */
  { id: 'cool-stock', category: 'cooler', brand: 'OEM', model: 'Stok Kutu Soğutucu', price: 0, type: 'air', height: 70, tdp: 70, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2023, color: '#fb7185' },
  { id: 'cool-120', category: 'cooler', brand: 'Arctic', model: 'Alpine 12 120mm', price: 650, type: 'air', height: 155, tdp: 125, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2022, color: '#fb7185' },
  { id: 'cool-tower', category: 'cooler', brand: 'DeepCool', model: 'AK400 Zero Dark', price: 1200, type: 'air', height: 155, tdp: 180, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2023, color: '#fb7185', tag: 'Fiyat/Perf' },
  { id: 'cool-dual', category: 'cooler', brand: 'Thermalright', model: 'Peerless Assassin 120 SE', price: 1900, type: 'air', height: 157, tdp: 245, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2023, color: '#fb7185', tag: 'Tavsiye' },
  { id: 'cool-aio240', category: 'cooler', brand: 'NZXT', model: 'Kraken 240 RGB', price: 2600, type: 'aio', radiator: 240, tdp: 250, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2023, color: '#fb7185' },
  { id: 'cool-aio360', category: 'cooler', brand: 'Arctic', model: 'Liquid Freezer III 360', price: 3900, type: 'aio', radiator: 360, tdp: 320, sockets: ['AM4', 'AM5', 'LGA1700', 'LGA1200'], year: 2024, color: '#fb7185' }
];

const DEFAULT_GAMES = [
  { id: 'g-valorant', title: 'VALORANT', genre: 'Rekabetçi FPS', year: 2020, baseFps1080: 210, cpuWeight: 0.62, vramNeed: 4, minRam: 8, minSpec: 'i3-12100F / GTX 1650', recSpec: 'Ryzen 5 5600 / RTX 3060', palette: ['#ff4655', '#1a1c29'], description: 'Taktiksel 5v5 atış oyunu, yüksek FPS odaklı.', yearTag: 'Esports' },
  { id: 'g-cs2', title: 'Counter-Strike 2', genre: 'Rekabetçi FPS', year: 2023, baseFps1080: 185, cpuWeight: 0.60, vramNeed: 4, minRam: 8, minSpec: 'i5-12400F / GTX 1650', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#f5a623', '#1c1b18'], description: 'Source 2 motoruyla gelen efsanevi taktiksel FPS.' },
  { id: 'g-lol', title: 'League of Legends', genre: 'MOBA', year: 2009, baseFps1080: 240, cpuWeight: 0.68, vramNeed: 2, minRam: 8, minSpec: 'i3-12100F / GT 1030', recSpec: 'Ryzen 5 5600 / GTX 1650', palette: ['#c8aa6e', '#0a1428'], description: 'Dünya çapında en çok oynanan MOBA.' },
  { id: 'g-fortnite', title: 'Fortnite', genre: 'Battle Royale', year: 2017, baseFps1080: 125, cpuWeight: 0.46, vramNeed: 6, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#8b5cf6', '#1e1b4b'], description: 'Unreal Engine 5 ile sürekli güncellenen battle royale.' },
  { id: 'g-rocket', title: 'Rocket League', genre: 'Spor / Araç', year: 2015, baseFps1080: 200, cpuWeight: 0.52, vramNeed: 4, minRam: 8, minSpec: 'i3-12100F / GTX 1650', recSpec: 'Ryzen 5 5600 / RTX 3060', palette: ['#0ea5e9', '#082f49'], description: 'Futbol + araç kombinasyonlu yüksek tempolu spor oyunu.' },
  { id: 'g-apex', title: 'Apex Legends', genre: 'Battle Royale', year: 2019, baseFps1080: 145, cpuWeight: 0.52, vramNeed: 6, minRam: 16, minSpec: 'i5-12400F / GTX 1650', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#e11d48', '#1f0d1b'], description: 'Hızlı tempolu takım tabanlı battle royale.' },
  { id: 'g-r6', title: 'Rainbow Six Siege', genre: 'Taktiksel FPS', year: 2015, baseFps1080: 170, cpuWeight: 0.55, vramNeed: 6, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#38bdf8', '#0f172a'], description: 'Yıkılabilir ortamlarla taktiksel 5v5 çatışma.' },
  { id: 'g-pubg', title: 'PUBG: Battlegrounds', genre: 'Battle Royale', year: 2017, baseFps1080: 115, cpuWeight: 0.48, vramNeed: 6, minRam: 16, minSpec: 'i5-12400F / GTX 1650', recSpec: 'Ryzen 5 5600 / RTX 3060 Ti', palette: ['#eab308', '#1c1917'], description: 'Gerçekçi ve geniş haritalı klasik battle royale.' },
  { id: 'g-gtav', title: 'GTA V Enhanced', genre: 'Açık Dünya', year: 2015, baseFps1080: 118, cpuWeight: 0.50, vramNeed: 8, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#fb923c', '#1c1917'], description: 'Los Santos açık dünyası, gelişmiş ışıklandırma ile.' },
  { id: 'g-warzone', title: 'Call of Duty: Warzone', genre: 'Battle Royale', year: 2020, baseFps1080: 105, cpuWeight: 0.44, vramNeed: 8, minRam: 16, minSpec: 'i5-13400F / RTX 3060', recSpec: 'Ryzen 7 7800X3D / RTX 4070', palette: ['#84cc16', '#141a0d'], description: 'Yüksek çözünürlüklü, yoğun savaş alanları.' },
  { id: 'g-minecraft', title: 'Minecraft (Shaders)', genre: 'Sandbox', year: 2011, baseFps1080: 150, cpuWeight: 0.65, vramNeed: 6, minRam: 16, minSpec: 'i3-12100F / GTX 1650', recSpec: 'Ryzen 5 7600 / RTX 4060', palette: ['#22c55e', '#14532d'], description: 'Işık izleme ve shaders ile sınırsız yapı dünyası.' },
  { id: 'g-forza', title: 'Forza Horizon 5', genre: 'Yarış', year: 2021, baseFps1080: 112, cpuWeight: 0.40, vramNeed: 8, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 5 7600 / RTX 4070', palette: ['#f97316', '#3b0764'], description: 'Meksika açık dünyasında fotogerçekçi yarış.' },
  { id: 'g-baldur', title: "Baldur's Gate 3", genre: 'RPG', year: 2023, baseFps1080: 92, cpuWeight: 0.58, vramNeed: 8, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 7 7800X3D / RTX 4070', palette: ['#d97706', '#2e1065'], description: 'Derin hikâyeli, devasa açık dünyalı RPG şaheseri.' },
  { id: 'g-elden', title: 'ELDEN RING', genre: 'Aksiyon RPG', year: 2022, baseFps1080: 78, cpuWeight: 0.42, vramNeed: 8, minRam: 16, minSpec: 'i5-12400F / GTX 1650', recSpec: 'Ryzen 5 7600 / RTX 4060 Ti', palette: ['#eab308', '#1c1917'], description: 'Zorlu boss savaşları ve geniş açık dünya.' },
  { id: 'g-rdr2', title: 'Red Dead Redemption 2', genre: 'Açık Dünya', year: 2018, baseFps1080: 72, cpuWeight: 0.44, vramNeed: 8, minRam: 16, minSpec: 'i5-12400F / RX 6600', recSpec: 'Ryzen 7 7800X3D / RTX 4070', palette: ['#dc2626', '#1c1917'], description: 'Sinema kalitesinde görselliğe sahip vahşi batı destanı.' },
  { id: 'g-hogwarts', title: 'Hogwarts Legacy', genre: 'Aksiyon RPG', year: 2023, baseFps1080: 76, cpuWeight: 0.45, vramNeed: 8, minRam: 16, minSpec: 'i5-13400F / RTX 3060', recSpec: 'Ryzen 7 7800X3D / RTX 4070', palette: ['#a855f7', '#1e1b4b'], description: 'Büyü okulu açık dünyasında keşif ve savaş.' },
  { id: 'g-cyberpunk', title: 'Cyberpunk 2077', genre: 'Açık Dünya RPG', year: 2020, baseFps1080: 68, cpuWeight: 0.42, vramNeed: 10, minRam: 16, minSpec: 'i5-13400F / RTX 3060', recSpec: 'Ryzen 7 7800X3D / RTX 4070 Super', palette: ['#facc15', '#ec4899'], description: 'Night City’de path tracing destekli neon açık dünya.' },
  { id: 'g-alanwake2', title: 'Alan Wake 2', genre: 'Gerilim / Aksiyon', year: 2023, baseFps1080: 56, cpuWeight: 0.38, vramNeed: 10, minRam: 16, minSpec: 'i5-14600K / RTX 4060 Ti', recSpec: 'Ryzen 7 7800X3D / RTX 4070 Super', palette: ['#ef4444', '#0f172a'], description: 'Görsel olarak son derece ağır, sinematik gerilim oyunu.' },
  { id: 'g-wukong', title: 'Black Myth: Wukong', genre: 'Aksiyon RPG', year: 2024, baseFps1080: 60, cpuWeight: 0.40, vramNeed: 12, minRam: 16, minSpec: 'i5-13400F / RTX 4060 Ti', recSpec: 'Ryzen 7 7800X3D / RTX 4070 Super', palette: ['#f59e0b', '#1c1917'], description: 'Unreal Engine 5 ile hazırlanmış epik aksiyon RPG.' }
];

const DEFAULT_PRESET_BUILDS = [
  {
    id: 'sys-baslangic', name: 'Bütçe Canavarı', createdAt: '2026-11-15T14:20:00.000Z',
    parts: { cpu: 'cpu-r5-5600', gpu: 'gpu-rx6600', ram: 'ram-16d4-3200', mobo: 'mb-b550', storage: 'ssd-nv3-1', psu: 'psu-550b', case: 'case-coolermaster-q300', cooler: 'cool-120' }
  },
  {
    id: 'sys-1440', name: '1440p Akıcı Avcısı', createdAt: '2026-12-02T19:05:00.000Z',
    parts: { cpu: 'cpu-r7-7800x3d', gpu: 'gpu-rx7800xt', ram: 'ram-32d5-6000', mobo: 'mb-b650', storage: 'ssd-nv4-1', psu: 'psu-750g', case: 'case-corsair-4000d', cooler: 'cool-dual' }
  }
];
