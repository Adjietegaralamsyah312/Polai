(() => {
  'use strict';

  // Aster Mere — original browser game prototype.
  // All visual assets are drawn procedurally on Canvas; no external asset pack is required.
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.getElementById('miniMap');
  const miniCtx = miniCanvas.getContext('2d');
  const TILE = 32;
  const MAP_W = 40;
  const MAP_H = 28;
  const WORLD_W = MAP_W * TILE;
  const WORLD_H = MAP_H * TILE;
  const SAVE_KEY = 'aster-mere-save-v1';
  const VIEW_W = canvas.width;
  const VIEW_H = canvas.height;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const $ = (id) => document.getElementById(id);

  const ITEMS = {
    moonleaf: { name: 'Moonleaf', icon: '☘', desc: 'Daun lembut yang menyimpan embun cahaya bulan.', kind: 'material' },
    emberroot: { name: 'Emberroot', icon: '✿', desc: 'Akar hangat dengan sari berwarna jingga.', kind: 'material' },
    dewblossom: { name: 'Dewblossom', icon: '❀', desc: 'Bunga pagi yang menjaga kejernihan ramuan.', kind: 'material' },
    sunroot: { name: 'Sunroot', icon: '◈', desc: 'Umbi kebun yang tumbuh subur di tanah terawat.', kind: 'material' },
    seed: { name: 'Benih Sunroot', icon: '✧', desc: 'Benih untuk ditanam di petak tanah yang sudah dicangkul.', kind: 'seed' },
    healing: { name: 'Healing Draught', icon: '⚗', desc: 'Ramuan pemulih yang menenangkan tubuh dan pikiran.', kind: 'potion' },
    focus: { name: 'Focus Tonic', icon: '♜', desc: 'Tonik yang membantu menjaga kejernihan fokus.', kind: 'potion' }
  };

  const RECIPES = [
    { id: 'healing', name: 'Healing Draught', icon: '🧪', ingredients: { moonleaf: 2, dewblossom: 1 }, desc: 'Ramuan pemulih untuk warga yang kelelahan.', output: 1 },
    { id: 'focus', name: 'Focus Tonic', icon: '🍶', ingredients: { emberroot: 2, sunroot: 1, dewblossom: 1 }, desc: 'Tonik hangat untuk memulihkan konsentrasi.', output: 1 }
  ];

  const BUILDINGS = [
    { id: 'home', name: 'Pondok Penjaga', x: 2, y: 15, w: 5, h: 4, door: { x: 4.5 * TILE, y: 19.1 * TILE }, type: 'home', roof: '#9b7255', wall: '#e9d5ad' },
    { id: 'shop', name: 'Kios Benih Elowen', x: 13, y: 7, w: 5, h: 4, door: { x: 15.5 * TILE, y: 11.1 * TILE }, type: 'shop', roof: '#b98758', wall: '#e9d9b8' },
    { id: 'hall', name: 'Balai Desa', x: 20, y: 4, w: 5, h: 4, door: { x: 22.5 * TILE, y: 8.1 * TILE }, type: 'hall', roof: '#7f8f78', wall: '#e7dfc5' },
    { id: 'clinic', name: 'Apotek Aster', x: 27, y: 7, w: 5, h: 4, door: { x: 29.5 * TILE, y: 11.1 * TILE }, type: 'clinic', roof: '#738e72', wall: '#e4e6d2' }
  ];

  const TREE_POSITIONS = [
    [1,2],[4,2],[8,3],[11,2],[18,2],[27,2],[34,2],[38,3],
    [1,8],[3,10],[8,8],[10,5],[11,16],[13,18],[18,18],[21,17],
    [24,20],[26,23],[29,24],[37,17],[38,22],[36,26],[5,26],[1,23],
    [17,25],[21,24],[24,3],[35,7],[37,9],[10,25]
  ].map(([x,y], i) => ({ x: x*TILE + 16, y: y*TILE + 19, variant: i % 4, scale: .88 + (i%3)*.08 }));

  const FORAGE_SEEDS = [
    { id: 'f1', x: 10.5*TILE, y: 9.5*TILE, item: 'moonleaf' },
    { id: 'f2', x: 8.5*TILE, y: 11.3*TILE, item: 'dewblossom' },
    { id: 'f3', x: 24.5*TILE, y: 15.5*TILE, item: 'emberroot' },
    { id: 'f4', x: 34.5*TILE, y: 17.5*TILE, item: 'moonleaf' },
    { id: 'f5', x: 19.5*TILE, y: 21.5*TILE, item: 'dewblossom' },
    { id: 'f6', x: 31.5*TILE, y: 24.5*TILE, item: 'emberroot' },
    { id: 'f7', x: 7.5*TILE, y: 6.5*TILE, item: 'moonleaf' },
    { id: 'f8', x: 16.5*TILE, y: 15.5*TILE, item: 'emberroot' }
  ];

  const NPC_BASE = [
    { id: 'mira', name: 'Mira', role: 'Apoteker desa', x: 28.0*TILE, y: 13.0*TILE, color: '#8a9c79', hair: '#57473d', icon: '🌿' },
    { id: 'tomas', name: 'Tomas', role: 'Penjaga kebun', x: 19.0*TILE, y: 13.2*TILE, color: '#a77b59', hair: '#5c4638', icon: '🧑‍🌾' },
    { id: 'elowen', name: 'Elowen', role: 'Pedagang benih', x: 14.0*TILE, y: 12.4*TILE, color: '#8c9eb0', hair: '#71513c', icon: '🌼' }
  ];

  const PLOT_LAYOUT = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
    PLOT_LAYOUT.push({ id: `p${row*5+col}`, x: (3.6 + col*1.12)*TILE, y: (20.8 + row*1.08)*TILE, tilled: false, planted: false, watered: false, stage: 0 });
  }

  const state = {
    player: { x: 7.5*TILE, y: 19.2*TILE, facing: 'down', walk: 0 },
    camera: { x: 0, y: 0 },
    inventory: { moonleaf: 1, emberroot: 0, dewblossom: 1, sunroot: 0, seed: 5, healing: 0, focus: 0 },
    money: 120,
    energy: 100,
    maxEnergy: 100,
    day: 1,
    minute: 7*60,
    weather: 'clear',
    selectedSlot: 0,
    plots: PLOT_LAYOUT.map(p => ({ ...p })),
    forage: FORAGE_SEEDS.map(f => ({ ...f, active: true })),
    quests: {},
    memories: ['Kamu tiba di Lembah Aster untuk menjaga apotek tua yang diwariskan kepadamu.'],
    firstVisit: true,
    selectedItem: null,
    totalGathered: 0,
    toastTimer: 0,
    autoSaveTimer: 0,
    timeAccumulator: 0,
    dayOverlayOpen: false,
    weatherParticles: [],
    lastPrompt: null
  };

  const keys = new Set();
  const touchDirections = new Set();
  let modalOpen = false;
  let lastFrame = 0;
  let nearestInteraction = null;

  function addMemory(text) {
    state.memories.unshift(text);
    state.memories = state.memories.slice(0, 8);
    renderMemories();
  }

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    state.toastTimer = 2.25;
  }

  function setTip(text) { $('tipText').textContent = text; }

  function openModal({ eyebrow = 'ASTER MERE', title, body = '', actions = [] }) {
    modalOpen = true;
    keys.clear();
    $('modalEyebrow').textContent = eyebrow;
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = body;
    const actionsEl = $('modalActions');
    actionsEl.innerHTML = '';
    actions.forEach((action, index) => {
      const button = document.createElement('button');
      button.className = action.primary || index === 0 ? 'primary-button' : 'secondary-button';
      button.textContent = action.label;
      button.addEventListener('click', () => {
        if (action.run) action.run();
        if (action.close !== false) closeModal();
      });
      actionsEl.appendChild(button);
    });
    $('modalBackdrop').classList.add('open');
    $('modalBackdrop').setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modalOpen = false;
    $('modalBackdrop').classList.remove('open');
    $('modalBackdrop').setAttribute('aria-hidden', 'true');
    if (state.firstVisit) showWelcomeIfNeeded();
  }

  function showWelcomeIfNeeded() {
    if (!state.firstVisit) return;
    state.firstVisit = false;
    openModal({
      eyebrow: 'SEBUAH AWAL YANG BARU',
      title: 'Selamat datang di Aster Mere',
      body: `<p>Di lembah yang dikelilingi hutan tua, apotek kecil menjadi tempat terakhir warga mencari pertolongan. Kamu mewarisi tempat itu—dan sebuah kebun yang lama terbengkalai.</p><p>Rawat kebun, kumpulkan tanaman liar, kenali penduduk, lalu racik ramuan untuk memulihkan kehidupan desa.</p><div class="help-grid"><div class="help-item"><strong>WASD / Panah</strong><span>Bergerak di desa</span></div><div class="help-item"><strong>E</strong><span>Berinteraksi / mengambil</span></div><div class="help-item"><strong>1–4</strong><span>Memilih peralatan kebun</span></div><div class="help-item"><strong>Shift</strong><span>Berjalan lebih cepat</span></div></div>`,
      actions: [{ label: 'Mulai menjelajah', primary: true, run: () => { addMemory('Pagi pertama dimulai. Apotek Aster menunggumu.'); showToast('Petualangan dimulai. Jelajahi lembah!'); } }]
    });
  }

  function hasItems(requirements) {
    return Object.entries(requirements).every(([id, amount]) => (state.inventory[id] || 0) >= amount);
  }

  function ingredientText(requirements) {
    return Object.entries(requirements).map(([id, amount]) => `${ITEMS[id].name} ×${amount}`).join(' · ');
  }

  function useItems(requirements) {
    if (!hasItems(requirements)) return false;
    Object.entries(requirements).forEach(([id, amount]) => { state.inventory[id] -= amount; });
    renderInventory();
    return true;
  }

  function gainItem(id, amount = 1) {
    if (!ITEMS[id]) return;
    state.inventory[id] = (state.inventory[id] || 0) + amount;
    renderInventory();
  }

  function countSlots() {
    return Object.values(state.inventory).filter(v => v > 0).length;
  }

  function inventoryTotal() {
    return Object.values(state.inventory).reduce((sum, amount) => sum + amount, 0);
  }

  function renderInventory() {
    const entries = Object.entries(state.inventory).filter(([, qty]) => qty > 0);
    $('quickInventory').innerHTML = '';
    entries.slice(0, 4).forEach(([id, qty]) => {
      const item = ITEMS[id];
      const row = document.createElement('div');
      row.className = 'quick-item';
      row.innerHTML = `<span class="item-glyph">${item.icon}</span><div><strong>${item.name}</strong><small>${item.kind === 'potion' ? 'Ramuan' : item.kind === 'seed' ? 'Benih' : 'Bahan alam'}</small></div><span class="item-quantity">${qty}</span>`;
      $('quickInventory').appendChild(row);
    });
    if (!entries.length) $('quickInventory').innerHTML = '<span class="memory-empty">Tas masih kosong.</span>';
    $('inventoryGrid').innerHTML = '';
    ITEMS && Object.entries(ITEMS).forEach(([id, item]) => {
      const qty = state.inventory[id] || 0;
      const cell = document.createElement('button');
      cell.className = `inventory-cell${state.selectedItem === id ? ' selected' : ''}`;
      cell.innerHTML = `<span class="item-glyph">${item.icon}</span><strong>${item.name}</strong><small>× ${qty}</small>`;
      cell.addEventListener('click', () => {
        state.selectedItem = id;
        renderInventory();
        const note = document.querySelector('.inventory-footnote');
        note.textContent = `${item.name}: ${item.desc}`;
      });
      $('inventoryGrid').appendChild(cell);
    });
    $('inventoryCapacity').textContent = `${countSlots()} / 24 jenis`;
    $('capacityFill').style.width = `${Math.min(100, countSlots()/24*100)}%`;
    $('seedCount').textContent = `${state.inventory.seed} tersisa`;
  }

  function renderQuests() {
    const list = $('questList');
    list.innerHTML = '';
    const questDefs = [
      { id: 'mira_moonleaf', icon: '☘', title: 'Daun untuk apotek', person: 'Mira · Apoteker', text: 'Kumpulkan 2 Moonleaf untuk meracik persediaan apotek.', need: { moonleaf: 2 }, reward: '45 G + kedekatan Mira' },
      { id: 'tomas_healing', icon: '⚗', title: 'Ramuan untuk Tomas', person: 'Tomas · Penjaga kebun', text: 'Buat 1 Healing Draught untuk membantu Tomas pulih.', need: { healing: 1 }, reward: '70 G + kedekatan Tomas' }
    ];
    let active = 0;
    questDefs.forEach(q => {
      const status = state.quests[q.id];
      if (!status || status === 'completed') return;
      active++;
      const current = Math.min(q.need[Object.keys(q.need)[0]], state.inventory[Object.keys(q.need)[0]] || 0);
      const total = q.need[Object.keys(q.need)[0]];
      const card = document.createElement('div');
      card.className = 'quest-card';
      card.innerHTML = `<div class="quest-card-head"><span class="quest-icon">${q.icon}</span><div><strong>${q.title}</strong><small>${q.person}</small></div></div><p>${q.text}</p><div class="quest-progress"><span>${current} / ${total} terkumpul</span><b>${status === 'ready' || current >= total ? 'Siap diserahkan' : 'Berlangsung'}</b></div>`;
      list.appendChild(card);
    });
    $('questCount').textContent = `${active} aktif`;
    if (!active) list.innerHTML = '<div class="quest-empty">Belum ada permintaan aktif. Temui warga di sekitar pusat desa untuk menemukan cerita mereka.</div>';
    renderObjective();
  }

  function renderObjective() {
    const count = Math.min(3, state.totalGathered);
    $('objectiveProgress').style.width = `${count/3*100}%`;
    $('objectiveProgressText').textContent = `${count} / 3 bahan dikumpulkan`;
    const strong = $('objectiveCard').querySelector('strong');
    const p = $('objectiveCard').querySelector('p');
    if (state.totalGathered >= 3) {
      strong.textContent = 'Temui Mira di apotek';
      p.textContent = 'Kamu sudah menemukan beberapa bahan. Bicaralah dengan Mira di sisi timur desa.';
    }
  }

  function renderMemories() {
    const box = $('memoryList');
    if (!state.memories.length) { box.innerHTML = '<div class="memory-empty">Cerita baru akan tercatat saat kamu menjelajah.</div>'; return; }
    box.innerHTML = state.memories.slice(0,4).map(m => `<div class="memory-entry"><span>✧</span><div>${m}</div></div>`).join('');
  }

  function renderStatus() {
    $('dayLabel').textContent = `Hari ${String(state.day).padStart(2,'0')}`;
    const h = Math.floor(state.minute/60) % 24;
    const m = state.minute % 60;
    $('timeLabel').textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
    $('moneyLabel').textContent = state.money;
    $('energyText').textContent = `${state.energy} / ${state.maxEnergy}`;
    $('energyFill').style.width = `${state.energy/state.maxEnergy*100}%`;
    $('weatherLabel').textContent = state.weather === 'rain' ? 'Hujan' : state.weather === 'cloudy' ? 'Berawan' : 'Cerah';
    $('weatherIcon').textContent = state.weather === 'rain' ? '☂' : state.weather === 'cloudy' ? '☁' : '☀';
  }

  function renderHotbar() {
    document.querySelectorAll('.hotbar-slot').forEach((el, i) => el.classList.toggle('selected', i === state.selectedSlot));
    $('seedCount').textContent = `${state.inventory.seed} tersisa`;
  }

  function switchTab(tab) {
    document.querySelectorAll('.right-tab').forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    ['journal','inventory','map'].forEach(name => $(`${name}Tab`).classList.toggle('hidden', name !== tab));
    if (tab === 'map') drawMiniMap();
  }

  function updateQuestState() {
    if (state.quests.mira_moonleaf === 'active' && (state.inventory.moonleaf || 0) >= 2) state.quests.mira_moonleaf = 'ready';
    if (state.quests.tomas_healing === 'active' && (state.inventory.healing || 0) >= 1) state.quests.tomas_healing = 'ready';
    renderQuests();
  }

  function saveGame(showMessage = false) {
    const payload = {
      version: 1,
      player: { x: state.player.x, y: state.player.y, facing: state.player.facing },
      inventory: state.inventory,
      money: state.money,
      energy: state.energy,
      day: state.day,
      minute: state.minute,
      weather: state.weather,
      plots: state.plots,
      forage: state.forage,
      quests: state.quests,
      memories: state.memories,
      firstVisit: state.firstVisit,
      totalGathered: state.totalGathered
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      if (showMessage) showToast('Progres berhasil disimpan.');
      return true;
    } catch (error) {
      if (showMessage) showToast('Penyimpanan browser tidak tersedia.');
      return false;
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1) return false;
      if (data.player) Object.assign(state.player, data.player);
      if (data.inventory) Object.keys(state.inventory).forEach(k => { state.inventory[k] = Math.max(0, Number(data.inventory[k]) || 0); });
      state.money = Math.max(0, Number(data.money) || 0);
      state.energy = clamp(Number(data.energy) || 100, 0, 100);
      state.day = Math.max(1, Number(data.day) || 1);
      state.minute = clamp(Number(data.minute) || 420, 420, 1320);
      state.weather = ['clear','cloudy','rain'].includes(data.weather) ? data.weather : 'clear';
      if (Array.isArray(data.plots) && data.plots.length === state.plots.length) state.plots = data.plots.map((p,i) => ({ ...state.plots[i], ...p }));
      if (Array.isArray(data.forage) && data.forage.length === state.forage.length) state.forage = data.forage.map((f,i) => ({ ...state.forage[i], ...f }));
      state.quests = data.quests && typeof data.quests === 'object' ? data.quests : {};
      state.memories = Array.isArray(data.memories) ? data.memories.slice(0,8) : [];
      state.firstVisit = Boolean(data.firstVisit);
      state.totalGathered = Math.max(0, Number(data.totalGathered) || 0);
      return true;
    } catch (error) { return false; }
  }

  function tileHash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function isWaterTile(tx, ty) {
    const dx = (tx - 34.2) / 3.1;
    const dy = (ty - 21.5) / 2.9;
    return dx*dx + dy*dy < 1;
  }

  function isPathTile(tx, ty) {
    return (ty === 13 && tx >= 4 && tx <= 34) || (tx === 7 && ty >= 13 && ty <= 20) || (tx === 15 && ty >= 10 && ty <= 13) || (tx === 22 && ty >= 8 && ty <= 13) || (tx === 29 && ty >= 10 && ty <= 13) || (ty === 18 && tx >= 10 && tx <= 19);
  }

  function isFarmDirt(tx, ty) { return tx >= 3 && tx <= 10 && ty >= 20 && ty <= 24; }

  function drawGround(tx, ty, sx, sy) {
    if (isWaterTile(tx,ty)) {
      ctx.fillStyle = '#6f9d9b'; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = 'rgba(202,229,211,.28)';
      const wave = tileHash(tx,ty);
      ctx.fillRect(sx + 5 + wave*9, sy + 8, 10, 1.5);
      ctx.fillRect(sx + 15, sy + 21 + wave*3, 8, 1.2);
      if ((tx+ty)%4===0) { ctx.fillStyle = 'rgba(220,237,217,.38)'; ctx.fillRect(sx+4,sy+26,3,1); }
      return;
    }
    if (isFarmDirt(tx,ty)) {
      ctx.fillStyle = '#a9916e'; ctx.fillRect(sx,sy,TILE,TILE);
      ctx.fillStyle = 'rgba(92,73,48,.11)';
      ctx.fillRect(sx+4,sy+5,20,2); ctx.fillRect(sx+9,sy+16,18,1);
      return;
    }
    if (isPathTile(tx,ty)) {
      ctx.fillStyle = '#c8b894'; ctx.fillRect(sx,sy,TILE,TILE);
      ctx.fillStyle = '#b7a783';
      const h = tileHash(tx,ty);
      ctx.fillRect(sx+4+h*7,sy+7,3,2); ctx.fillRect(sx+18,sy+20+h*5,4,2);
      ctx.fillStyle = 'rgba(245,235,209,.5)'; ctx.fillRect(sx+3,sy+2,12,1);
      return;
    }
    const h = tileHash(tx,ty);
    ctx.fillStyle = h > .82 ? '#8eae7e' : h > .48 ? '#87a878' : '#82a373';
    ctx.fillRect(sx,sy,TILE,TILE);
    ctx.fillStyle = 'rgba(220,232,183,.14)';
    if (h > .15) { ctx.fillRect(sx+5+(h*13),sy+7,2,2); ctx.fillRect(sx+21,sy+20,2,2); }
    if (h < .18) { ctx.fillStyle = '#c0c68e'; ctx.fillRect(sx+12,sy+12,2,3); }
  }

  function drawTree(tree, camX, camY) {
    const x = tree.x-camX, y = tree.y-camY;
    const s = tree.scale;
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    ctx.fillStyle = 'rgba(32,55,38,.18)'; ctx.beginPath(); ctx.ellipse(1,10,18,7,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#73573f'; ctx.fillRect(-4,-2,8,22); ctx.fillStyle = '#8a6847'; ctx.fillRect(-2,0,3,18);
    const colors = ['#476f50','#527b56','#5b8058','#456b4d'];
    const c = colors[tree.variant];
    ctx.fillStyle = '#365c45'; ctx.beginPath(); ctx.arc(-1,-14,16,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-4,-19,13,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = ['#78956b','#86a174','#91a678','#72926a'][tree.variant]; ctx.beginPath(); ctx.arc(4,-25,8,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(222,231,175,.23)'; ctx.beginPath(); ctx.arc(-8,-25,4,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  function drawBuilding(building, camX, camY) {
    const x = building.x*TILE-camX, y = building.y*TILE-camY;
    const w = building.w*TILE, h = building.h*TILE;
    if (x+w < -20 || x > VIEW_W+20 || y+h < -80 || y > VIEW_H+30) return;
    ctx.fillStyle = 'rgba(38,48,35,.18)'; ctx.fillRect(x+8,y+h-2,w-1,12);
    // roof silhouette and layered tiles
    ctx.fillStyle = '#5f5748'; ctx.beginPath(); ctx.moveTo(x-8,y+23); ctx.lineTo(x+w/2,y-19); ctx.lineTo(x+w+8,y+23); ctx.lineTo(x+w+3,y+34); ctx.lineTo(x-3,y+34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = building.roof; ctx.beginPath(); ctx.moveTo(x-5,y+20); ctx.lineTo(x+w/2,y-17); ctx.lineTo(x+w+5,y+20); ctx.lineTo(x+w,y+29); ctx.lineTo(x,y+29); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,245,213,.18)'; ctx.lineWidth = 2;
    for(let i=0;i<4;i++){ const yy=y+4+i*7; ctx.beginPath(); ctx.moveTo(x+8+i*2,yy+8); ctx.lineTo(x+w/2,yy-19+i*5); ctx.lineTo(x+w-8-i*2,yy+8); ctx.stroke(); }
    ctx.fillStyle = building.wall; ctx.fillRect(x+4,y+24,w-8,h-24);
    ctx.fillStyle = 'rgba(105,93,70,.12)'; ctx.fillRect(x+4,y+h-10,w-8,7);
    // windows
    const winY=y+44;
    [[x+20,winY],[x+w-39,winY]].forEach(([wx,wy])=>{
      ctx.fillStyle = '#7a6850'; ctx.fillRect(wx-2,wy-2,22,24);
      ctx.fillStyle = '#9cb4a0'; ctx.fillRect(wx,wy,18,20);
      ctx.fillStyle = 'rgba(245,245,210,.55)'; ctx.fillRect(wx+2,wy+2,5,16);
      ctx.fillStyle = '#b8a987'; ctx.fillRect(wx+8,wy,2,20); ctx.fillRect(wx,wy+9,18,2);
    });
    // door
    const doorX=x+w/2-9, doorY=y+h-45;
    ctx.fillStyle = '#72563e'; ctx.fillRect(doorX-2,doorY-2,22,47);
    ctx.fillStyle = building.type==='clinic' ? '#8b9b78' : '#986e4e'; ctx.fillRect(doorX,doorY,18,45);
    ctx.fillStyle = 'rgba(255,224,164,.65)'; ctx.fillRect(doorX+13,doorY+21,2,2);
    if(building.type==='clinic'){
      ctx.fillStyle='#fff5d9'; ctx.fillRect(x+w/2-8,y+26,16,17); ctx.fillStyle='#779778'; ctx.fillRect(x+w/2-2,y+28,4,13); ctx.fillRect(x+w/2-6,y+32,12,4);
    } else if(building.type==='shop') {
      ctx.fillStyle='#e9d1a3'; ctx.fillRect(x+w/2-15,y+27,30,9); ctx.fillStyle='#a66f50'; ctx.fillRect(x+w/2-15,y+27,15,9);
    } else if(building.type==='home') {
      ctx.fillStyle='#e8c98f'; ctx.fillRect(x+w/2-5,y+27,10,8);
    }
    // foundation stone
    ctx.fillStyle='#b6aa8e'; ctx.fillRect(x+1,y+h-3,w-2,5);
    ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fillRect(x+5,y+26,w-10,2);
  }

  function drawPlot(plot, camX, camY) {
    const x=plot.x-camX, y=plot.y-camY;
    if(x < -40 || y < -40 || x > VIEW_W+40 || y > VIEW_H+40) return;
    ctx.fillStyle='rgba(48,41,29,.15)'; ctx.fillRect(x-14,y-10,28,22);
    ctx.fillStyle=plot.tilled?'#846e50':'#9d8664'; ctx.fillRect(x-13,y-9,26,18);
    ctx.fillStyle='rgba(219,193,143,.18)'; ctx.fillRect(x-11,y-7,22,2);
    if(plot.watered && plot.planted){ ctx.fillStyle='rgba(109,152,163,.45)'; ctx.fillRect(x-10,y+6,20,2); }
    if(plot.planted){
      const growth=plot.stage;
      ctx.strokeStyle='#4f754c';ctx.lineWidth=2;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(x,y-5-growth*2);ctx.stroke();
      if(growth>=0){ctx.fillStyle='#83a66a';ctx.beginPath();ctx.ellipse(x-4,y-5-growth*2,4,2,-.4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(x+4,y-8-growth*2,4,2,.4,0,Math.PI*2);ctx.fill();}
      if(growth>=2){ctx.fillStyle='#d8b966';ctx.fillRect(x-3,y-12,6,5);ctx.fillStyle='#e8cd83';ctx.fillRect(x-1,y-14,3,4);}
      if(growth>=3){ctx.fillStyle='#d69e4d';ctx.beginPath();ctx.arc(x,y-12,5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f2d58a';ctx.fillRect(x-1,y-14,2,4);}
    } else if(plot.tilled){ctx.fillStyle='#c6a477';ctx.fillRect(x-2,y-1,4,2);}
  }

  function drawForage(f, camX, camY) {
    if(!f.active) return;
    const x=f.x-camX, y=f.y-camY;
    if(x < -20 || y < -20 || x > VIEW_W+20 || y > VIEW_H+20) return;
    const item=ITEMS[f.item];
    ctx.fillStyle='rgba(42,67,44,.18)';ctx.beginPath();ctx.ellipse(x,y+5,9,4,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#547a50';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+5);ctx.lineTo(x,y-4);ctx.stroke();
    ctx.fillStyle=f.item==='moonleaf'?'#6e9b67':f.item==='emberroot'?'#cb8c57':'#e4d5a1';
    ctx.beginPath();ctx.ellipse(x-5,y-3,5,3,-.6,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(x+5,y-6,5,3,.6,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=f.item==='dewblossom'?'#fff3d5':'#d5e2a5';ctx.beginPath();ctx.arc(x,y-8,2.5,0,Math.PI*2);ctx.fill();
    const pulse=(Math.sin(performance.now()/400+f.x)*.5+.5);
    if(pulse>.78){ctx.fillStyle='rgba(255,248,204,.5)';ctx.beginPath();ctx.arc(x+7,y-10,2,0,Math.PI*2);ctx.fill();}
  }

  function drawCharacter(character, camX, camY, isPlayer=false) {
    const x=character.x-camX, y=character.y-camY;
    if(x < -30 || y < -40 || x > VIEW_W+30 || y > VIEW_H+40) return;
    const moving=isPlayer && (keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||touchDirections.size>0);
    const step=moving?Math.sin(performance.now()/90)*2:0;
    ctx.fillStyle='rgba(37,52,37,.23)';ctx.beginPath();ctx.ellipse(x,y+8,10,5,0,0,Math.PI*2);ctx.fill();
    // legs
    ctx.fillStyle=isPlayer?'#4c5e59':'#554f47';ctx.fillRect(x-6,y-1+step,5,10);ctx.fillRect(x+1,y-1-step,5,10);
    // body
    ctx.fillStyle=character.color||'#6e8a70';ctx.fillRect(x-8,y-12,16,14);
    ctx.fillStyle='rgba(245,231,190,.25)';ctx.fillRect(x-7,y-11,3,11);
    // neck and face
    ctx.fillStyle='#d9a77d';ctx.fillRect(x-4,y-17,8,7);
    ctx.fillStyle=character.hair||'#4b433b';ctx.fillRect(x-7,y-22,14,8);ctx.fillRect(x-8,y-18,3,5);ctx.fillRect(x+5,y-18,3,5);
    ctx.fillStyle='#e7b98c';ctx.fillRect(x-6,y-16,12,8);
    ctx.fillStyle='#3b473c';
    const face=character.facing||'down';
    if(!isPlayer||face==='down'){ctx.fillRect(x-3,y-12,2,2);ctx.fillRect(x+2,y-12,2,2);}
    if(isPlayer&&face==='up'){ctx.fillStyle=character.hair||'#493d34';ctx.fillRect(x-7,y-18,14,8);}
    if(isPlayer){ctx.fillStyle='#d8b16b';ctx.fillRect(x-7,y-3,14,3);}
    if(!isPlayer){
      ctx.fillStyle='rgba(255,254,245,.87)';ctx.fillRect(x-20,y-40,40,13);
      ctx.fillStyle='#576b58';ctx.font='700 8px DM Sans';ctx.textAlign='center';ctx.fillText(character.name,x,y-31);
    }
  }

  function drawDecor(camX,camY) {
    // tiny flower clusters and grass tufts generated deterministically
    const startX=Math.floor(camX/TILE)-1, endX=Math.ceil((camX+VIEW_W)/TILE)+1;
    const startY=Math.floor(camY/TILE)-1, endY=Math.ceil((camY+VIEW_H)/TILE)+1;
    for(let ty=startY;ty<endY;ty++) for(let tx=startX;tx<endX;tx++){
      if(tx<0||ty<0||tx>=MAP_W||ty>=MAP_H||isPathTile(tx,ty)||isWaterTile(tx,ty)||isFarmDirt(tx,ty))continue;
      const h=tileHash(tx+100,ty+40);
      if(h>.92){const x=tx*TILE+8+h*12-camX,y=ty*TILE+21-camY;ctx.fillStyle='#e9dfb6';ctx.fillRect(x,y,2,2);ctx.fillStyle='#8d9f72';ctx.fillRect(x+2,y+2,1,4);}
      else if(h<.035){const x=tx*TILE+18-camX,y=ty*TILE+11-camY;ctx.fillStyle='rgba(224,229,185,.45)';ctx.fillRect(x,y,2,5);ctx.fillRect(x+3,y+2,2,3);}
    }
  }

  function drawWeather() {
    if(state.weather!=='rain')return;
    ctx.strokeStyle='rgba(224,239,232,.42)';ctx.lineWidth=1;
    for(let i=0;i<55;i++){
      const x=(i*73+performance.now()*.11)%VIEW_W;
      const y=(i*47+performance.now()*.27)%VIEW_H;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+9);ctx.stroke();
    }
  }

  function drawWorld() {
    const targetX=clamp(state.player.x-VIEW_W/2,0,WORLD_W-VIEW_W);
    const targetY=clamp(state.player.y-VIEW_H/2,0,WORLD_H-VIEW_H);
    state.camera.x+=(targetX-state.camera.x)*.12;
    state.camera.y+=(targetY-state.camera.y)*.12;
    const camX=state.camera.x, camY=state.camera.y;
    ctx.clearRect(0,0,VIEW_W,VIEW_H);
    const fromX=Math.floor(camX/TILE),toX=Math.ceil((camX+VIEW_W)/TILE);
    const fromY=Math.floor(camY/TILE),toY=Math.ceil((camY+VIEW_H)/TILE);
    for(let ty=fromY;ty<=toY;ty++)for(let tx=fromX;tx<=toX;tx++){
      if(tx<0||ty<0||tx>=MAP_W||ty>=MAP_H){ctx.fillStyle='#718a69';ctx.fillRect(tx*TILE-camX,ty*TILE-camY,TILE,TILE);continue;}
      drawGround(tx,ty,tx*TILE-camX,ty*TILE-camY);
    }
    // pond banks
    ctx.fillStyle='rgba(192,174,130,.7)';ctx.beginPath();ctx.ellipse(34.2*TILE-camX,21.5*TILE-camY,3.45*TILE,3.25*TILE,0,0,Math.PI*2);ctx.stroke();
    drawDecor(camX,camY);
    // Fence around the homestead garden
    ctx.strokeStyle='#8d7655';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2.5*TILE-camX,20.2*TILE-camY);ctx.lineTo(2.5*TILE-camX,24.9*TILE-camY);ctx.lineTo(10.6*TILE-camX,24.9*TILE-camY);ctx.lineTo(10.6*TILE-camX,20.2*TILE-camY);ctx.stroke();
    ctx.strokeStyle='#c2aa81';ctx.lineWidth=2;ctx.beginPath();for(let x=2.5;x<=10.6;x+=.75){ctx.moveTo(x*TILE-camX,20.2*TILE-camY-4);ctx.lineTo(x*TILE-camX,20.2*TILE-camY+5);ctx.moveTo(x*TILE-camX,24.9*TILE-camY-4);ctx.lineTo(x*TILE-camX,24.9*TILE-camY+5);}ctx.stroke();
    state.plots.forEach(p=>drawPlot(p,camX,camY));
    TREE_POSITIONS.forEach(t=>drawTree(t,camX,camY));
    BUILDINGS.forEach(b=>drawBuilding(b,camX,camY));
    state.forage.forEach(f=>drawForage(f,camX,camY));
    NPC_BASE.forEach(npc=>drawCharacter(npc,camX,camY,false));
    drawCharacter(state.player,camX,camY,true);
    drawWeather();
    // subtle time-of-day grading
    const hour=state.minute/60;
    if(hour>=18.5 || hour<6){ctx.fillStyle=`rgba(28,39,67,${hour>=20?0.28:0.17})`;ctx.fillRect(0,0,VIEW_W,VIEW_H);}
    else if(hour<8){ctx.fillStyle='rgba(248,210,143,.07)';ctx.fillRect(0,0,VIEW_W,VIEW_H);}
  }

  function drawMiniMap() {
    const w=miniCanvas.width,h=miniCanvas.height;
    miniCtx.clearRect(0,0,w,h);
    miniCtx.fillStyle='#85a875';miniCtx.fillRect(0,0,w,h);
    const sx=w/MAP_W, sy=h/MAP_H;
    for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++){
      if(isPathTile(x,y)){miniCtx.fillStyle='#c7b38d';miniCtx.fillRect(x*sx,y*sy,sx+1,sy+1);}
      if(isWaterTile(x,y)){miniCtx.fillStyle='#6c9d9e';miniCtx.fillRect(x*sx,y*sy,sx+1,sy+1);}
      if(isFarmDirt(x,y)){miniCtx.fillStyle='#a78f6b';miniCtx.fillRect(x*sx,y*sy,sx+1,sy+1);}
    }
    BUILDINGS.forEach(b=>{miniCtx.fillStyle=b.type==='clinic'?'#8ea77d':b.type==='shop'?'#d0aa68':'#b78b61';miniCtx.fillRect(b.x*sx,b.y*sy,b.w*sx,b.h*sy);});
    miniCtx.fillStyle='#5c718f';miniCtx.beginPath();miniCtx.arc(state.player.x/WORLD_W*w,state.player.y/WORLD_H*h,4.5,0,Math.PI*2);miniCtx.fill();
    miniCtx.strokeStyle='rgba(255,255,255,.9)';miniCtx.lineWidth=1.5;miniCtx.stroke();
  }

  function collides(x,y) {
    const r=9;
    if(x-r<0||y-r<0||x+r>WORLD_W||y+r>WORLD_H)return true;
    const points=[[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]];
    for(const [px,py] of points){if(isWaterTile(Math.floor(px/TILE),Math.floor(py/TILE)))return true;}
    for(const b of BUILDINGS){
      const bx=b.x*TILE,by=b.y*TILE,bw=b.w*TILE,bh=b.h*TILE;
      if(x+r>bx&&x-r<bx+bw&&y+r>by+20&&y-r<by+bh)return true;
    }
    for(const t of TREE_POSITIONS){if(Math.hypot(x-t.x,y-t.y)<15)return true;}
    return false;
  }

  function updateMovement(dt) {
    if(modalOpen||state.dayOverlayOpen)return;
    let dx=0,dy=0;
    if(keys.has('w')||keys.has('arrowup')||touchDirections.has('up'))dy-=1;
    if(keys.has('s')||keys.has('arrowdown')||touchDirections.has('down'))dy+=1;
    if(keys.has('a')||keys.has('arrowleft')||touchDirections.has('left'))dx-=1;
    if(keys.has('d')||keys.has('arrowright')||touchDirections.has('right'))dx+=1;
    if(dx||dy){
      const len=Math.hypot(dx,dy);dx/=len;dy/=len;
      const speed=(keys.has('shift')?202:147)*dt;
      const nx=state.player.x+dx*speed,ny=state.player.y+dy*speed;
      if(!collides(nx,state.player.y))state.player.x=nx;
      if(!collides(state.player.x,ny))state.player.y=ny;
      if(Math.abs(dx)>Math.abs(dy))state.player.facing=dx>0?'right':'left';else state.player.facing=dy>0?'down':'up';
      state.player.walk+=dt*9;
    }
  }

  function getNearestInteraction() {
    const p=state.player;
    let best=null;
    const consider=(obj,type,label,x,y,range=47)=>{
      const d=Math.hypot(p.x-x,p.y-y);
      if(d<range&&(!best||d<best.distance))best={obj,type,label,distance:d};
    };
    state.forage.forEach(f=>{if(f.active)consider(f,'forage',`Ambil ${ITEMS[f.item].name}`,f.x,f.y,53);});
    state.plots.forEach(plot=>consider(plot,'plot','Periksa petak kebun',plot.x,plot.y,43));
    NPC_BASE.forEach(npc=>consider(npc,'npc',`Bicara dengan ${npc.name}`,npc.x,npc.y,55));
    BUILDINGS.forEach(b=>consider(b,'building',b.type==='clinic'?'Masuk ke apotek':b.type==='shop'?'Kunjungi kios benih':b.type==='home'?'Istirahat di pondok':'Lihat balai desa',b.door.x,b.door.y,63));
    return best;
  }

  function updatePrompt() {
    nearestInteraction=getNearestInteraction();
    const prompt=$('interactionPrompt');
    if(nearestInteraction&&!modalOpen&&!state.dayOverlayOpen){
      $('promptText').textContent=nearestInteraction.label;
      prompt.classList.add('visible');
    }else prompt.classList.remove('visible');
  }

  function spendEnergy(amount) {
    if(state.energy<amount){showToast('Energi menipis. Pulang dan beristirahatlah.');return false;}
    state.energy-=amount;renderStatus();return true;
  }

  function performToolAction(plot) {
    switch(state.selectedSlot){
      case 0:
        if(plot.planted){showToast('Petak ini sudah ditanami.');return;}
        if(plot.tilled){showToast('Tanah sudah siap untuk ditanami.');return;}
        if(!spendEnergy(4))return;
        plot.tilled=true;showToast('Tanah berhasil diolah. Pilih benih dengan tombol 2.');setTip('Tanam benih pada petak yang sudah dicangkul.');addMemory('Kamu mulai menghidupkan kembali kebun di belakang pondok.');break;
      case 1:
        if(!plot.tilled||plot.planted){showToast('Cangkul tanah terlebih dahulu sebelum menanam.');return;}
        if((state.inventory.seed||0)<1){showToast('Benih habis. Kunjungi kios Elowen.');return;}
        if(!spendEnergy(3))return;
        state.inventory.seed--;plot.planted=true;plot.stage=0;plot.watered=false;showToast('Benih Sunroot ditanam. Siram agar tumbuh.');setTip('Tanaman yang disiram akan tumbuh setiap pergantian hari.');break;
      case 2:
        if(!plot.planted){showToast('Belum ada tanaman untuk disiram.');return;}
        if(plot.watered){showToast('Tanaman ini sudah disiram hari ini.');return;}
        if(state.weather==='rain'){plot.watered=true;showToast('Hujan sudah menyirami kebun.');return;}
        if(!spendEnergy(2))return;
        plot.watered=true;showToast('Sunroot mendapat air.');break;
      case 3:
        if(!plot.planted||plot.stage<3){showToast('Sunroot belum siap dipanen. Rawat beberapa hari lagi.');return;}
        if(!spendEnergy(2))return;
        plot.planted=false;plot.tilled=true;plot.watered=false;plot.stage=0;gainItem('sunroot',2);showToast('Panen berhasil: Sunroot ×2.');addMemory('Panen Sunroot pertamamu berhasil!');break;
    }
    renderInventory();updateQuestState();saveGame(false);
  }

  function interact() {
    if(modalOpen||state.dayOverlayOpen)return;
    const target=nearestInteraction||getNearestInteraction();
    if(!target){showToast('Tidak ada yang bisa dijangkau di dekatmu.');return;}
    if(target.type==='forage'){
      const f=target.obj;
      f.active=false;gainItem(f.item,1);state.totalGathered++;state.energy=Math.max(0,state.energy-1);state.minute=Math.min(1320,state.minute+5);renderStatus();updateQuestState();renderObjective();
      showToast(`${ITEMS[f.item].name} ×1 ditambahkan ke tas.`);
      if(state.totalGathered===1)addMemory('Tanaman liar pertama ditemukan. Alam lembah masih menyimpan banyak bahan.');
      if(state.totalGathered>=3)setTip('Mira di Apotek Aster mungkin membutuhkan bahan yang kamu temukan.');
      saveGame(false);return;
    }
    if(target.type==='plot'){performToolAction(target.obj);return;}
    if(target.type==='npc'){interactNPC(target.obj);return;}
    if(target.type==='building'){
      const b=target.obj;
      if(b.type==='clinic')openClinic();
      else if(b.type==='shop')openShop();
      else if(b.type==='home')openHome();
      else openTownHall();
    }
  }

  function interactNPC(npc) {
    if(npc.id==='mira'){
      const status=state.quests.mira_moonleaf;
      if(!status){
        openModal({eyebrow:'MIRA · APOTEKER DESA',title:'Bahan untuk apotek',body:`<div class="dialogue-portrait">🌿</div><div class="dialogue-quote">“Senang akhirnya ada yang mau membantu. Persediaan Moonleaf kita hampir habis. Bisa bawakan dua helai?”</div><p>Mira membutuhkan <strong>2 Moonleaf</strong>. Kamu dapat menemukannya di rerumputan sekitar lembah.</p>`,actions:[{label:'Terima permintaan',primary:true,run:()=>{state.quests.mira_moonleaf='active';showToast('Permintaan Mira ditambahkan ke jurnal.');addMemory('Mira meminta dua Moonleaf untuk persediaan apotek.');renderQuests();saveGame(false);}},{label:'Nanti dulu'}]});
      }else if(status==='active'||status==='ready'){
        if((state.inventory.moonleaf||0)>=2){
          openModal({eyebrow:'MIRA · APOTEKER DESA',title:'Terima kasih banyak',body:`<div class="dialogue-portrait">🌿</div><div class="dialogue-quote">“Tepat seperti yang kubutuhkan. Daun ini akan menyelamatkan banyak persediaan.”</div><p>Serahkan 2 Moonleaf untuk menerima <strong>45 G</strong>.</p>`,actions:[{label:'Serahkan bahan',primary:true,run:()=>{useItems({moonleaf:2});state.quests.mira_moonleaf='completed';state.money+=45;state.minute=Math.min(1320,state.minute+20);addMemory('Mira menerima Moonleaf dan mulai mempercayaimu.');showToast('Permintaan selesai: +45 G.');renderStatus();renderQuests();saveGame(false);}},{label:'Belum sekarang'}]});
        }else openModal({eyebrow:'MIRA · APOTEKER DESA',title:'Masih mencari bahan?',body:`<div class="dialogue-portrait">🌿</div><div class="dialogue-quote">“Dua Moonleaf, ya. Jangan terburu-buru—lembah ini penuh tanaman yang mudah terlewat.”</div><p>Moonleaf dalam tas: <strong>${state.inventory.moonleaf||0} / 2</strong>.</p>`,actions:[{label:'Baik, aku lanjut mencari',primary:true}]});
      }else openModal({eyebrow:'MIRA · APOTEKER DESA',title:'Apotek mulai pulih',body:`<div class="dialogue-portrait">🌿</div><div class="dialogue-quote">“Terima kasih sudah membantu desa. Pintu apotek selalu terbuka untukmu.”</div><p>Kamu dapat menggunakan meja racik di dalam apotek untuk membuat ramuan.</p>`,actions:[{label:'Sampai nanti',primary:true}]});
    } else if(npc.id==='tomas'){
      const status=state.quests.tomas_healing;
      if(!status){
        openModal({eyebrow:'TOMAS · PENJAGA KEBUN',title:'Sedikit bantuan',body:`<div class="dialogue-portrait">🧑‍🌾</div><div class="dialogue-quote">“Punggungku belum pulih sejak badai minggu lalu. Satu Healing Draught mungkin bisa membantu.”</div><p>Tomas membutuhkan <strong>1 Healing Draught</strong>. Racik di meja apotek menggunakan 2 Moonleaf dan 1 Dewblossom.</p>`,actions:[{label:'Aku akan membuatnya',primary:true,run:()=>{state.quests.tomas_healing='active';renderQuests();addMemory('Tomas meminta satu Healing Draught untuk memulihkan tenaganya.');saveGame(false);}},{label:'Mungkin nanti'}]});
      }else if(status==='active'||status==='ready'){
        if((state.inventory.healing||0)>=1){
          openModal({eyebrow:'TOMAS · PENJAGA KEBUN',title:'Kau menyelamatkan hariku',body:`<div class="dialogue-portrait">🧑‍🌾</div><div class="dialogue-quote">“Ah, aroma herbal yang tepat! Terima kasih, kawan. Kebun ini berutang banyak padamu.”</div><p>Serahkan 1 Healing Draught untuk menerima <strong>70 G</strong>.</p>`,actions:[{label:'Serahkan ramuan',primary:true,run:()=>{useItems({healing:1});state.quests.tomas_healing='completed';state.money+=70;state.energy=Math.min(100,state.energy+10);addMemory('Tomas pulih setelah meminum Healing Draught buatanmu.');showToast('Permintaan selesai: +70 G dan +10 energi.');renderStatus();renderQuests();saveGame(false);}},{label:'Belum sekarang'}]});
        }else openModal({eyebrow:'TOMAS · PENJAGA KEBUN',title:'Bagaimana ramuannya?',body:`<div class="dialogue-portrait">🧑‍🌾</div><div class="dialogue-quote">“Aku bisa menunggu. Pastikan takaran ramuannya tepat.”</div><p>Healing Draught dalam tas: <strong>${state.inventory.healing||0} / 1</strong>.</p>`,actions:[{label:'Aku akan kembali',primary:true}]});
      }else openModal({eyebrow:'TOMAS · PENJAGA KEBUN',title:'Kebun terasa lebih hidup',body:`<div class="dialogue-portrait">🧑‍🌾</div><div class="dialogue-quote">“Kau punya tangan yang baik untuk merawat sesuatu.”</div><p>Tomas kini lebih sering bekerja di kebun desa.</p>`,actions:[{label:'Sampai jumpa',primary:true}]});
    }else if(npc.id==='elowen')openShop();
  }

  function openClinic() {
    const body=`<p>Meja racik tua masih berfungsi. Pilih resep untuk mengubah bahan alam menjadi ramuan yang berguna bagi warga.</p><div class="recipe-list">${RECIPES.map(recipe=>{
      const enough=hasItems(recipe.ingredients);
      return `<div class="recipe-row"><span class="recipe-art">${recipe.icon}</span><div class="recipe-info"><strong>${recipe.name}</strong><small>${ingredientText(recipe.ingredients)}</small></div><button data-craft="${recipe.id}" ${enough?'':'disabled'}>RACIK</button></div>`;
    }).join('')}</div>`;
    openModal({eyebrow:'APOTEK ASTER · MEJA RACIK',title:'Racik ramuan',body,actions:[{label:'Selesai',primary:true}]});
    document.querySelectorAll('[data-craft]').forEach(button=>button.addEventListener('click',()=>craftPotion(button.dataset.craft)));
  }

  function craftPotion(recipeId) {
    const recipe=RECIPES.find(r=>r.id===recipeId);
    if(!recipe)return;
    if(!hasItems(recipe.ingredients)){showToast('Bahan belum mencukupi.');return;}
    if(!spendEnergy(5))return;
    useItems(recipe.ingredients);gainItem(recipe.id,recipe.output);state.minute=Math.min(1320,state.minute+20);
    showToast(`${recipe.name} berhasil diracik.`);addMemory(`Kamu berhasil meracik ${recipe.name} di Apotek Aster.`);updateQuestState();saveGame(false);
    openClinic();
  }

  function openShop() {
    openModal({eyebrow:'KIOS ELOWEN · PERSediaan KEBUN',title:'Benih dan perlengkapan',body:`<div class="dialogue-quote">“Tanah yang baik selalu dimulai dari benih yang tepat. Pilih yang kamu perlukan.”</div><div class="shop-list"><div class="shop-row"><span class="recipe-art">✧</span><div class="shop-info"><strong>Benih Sunroot ×3</strong><small>Untuk petak kebun · 18 G</small></div><button data-buy="seed">BELI</button></div><div class="shop-row"><span class="recipe-art">☘</span><div class="shop-info"><strong>Moonleaf ×1</strong><small>Bahan ramuan · 22 G</small></div><button data-buy="moonleaf">BELI</button></div><div class="shop-row"><span class="recipe-art">❀</span><div class="shop-info"><strong>Dewblossom ×1</strong><small>Bahan ramuan · 20 G</small></div><button data-buy="dewblossom">BELI</button></div></div>`,actions:[{label:'Kembali',primary:true}]});
    document.querySelectorAll('[data-buy]').forEach(button=>button.addEventListener('click',()=>buyItem(button.dataset.buy)));
  }

  function buyItem(id) {
    const offers={seed:{price:18,amount:3},moonleaf:{price:22,amount:1},dewblossom:{price:20,amount:1}};
    const offer=offers[id];if(!offer)return;
    if(state.money<offer.price){showToast('Koin tidak cukup.');return;}
    if(countSlots()>=24 && !state.inventory[id]){showToast('Tas penuh.');return;}
    state.money-=offer.price;gainItem(id,offer.amount);renderStatus();showToast(`${ITEMS[id].name} berhasil dibeli.`);saveGame(false);openShop();
  }

  function openHome() {
    openModal({eyebrow:'PONDOK PENJAGA',title:'Istirahatkan perjalanan',body:`<p>Rumah kecilmu berada tepat di samping kebun. Tidur akan mengakhiri hari, memulihkan energi, dan memberi tanaman kesempatan untuk tumbuh.</p><p><strong>Catatan:</strong> tanaman yang disiram hari ini akan tumbuh saat hari berganti. Tanaman yang tidak disiram tidak akan bertambah besar.</p>`,actions:[{label:'Tidur dan mulai hari baru',primary:true,run:()=>advanceDay('Kamu beristirahat dengan tenang. Matahari terbit membawa hari yang baru.')},{label:'Tetap terjaga'}]});
  }

  function openTownHall() {
    openModal({eyebrow:'BALAI DESA',title:'Papan pengumuman',body:`<p>Selembar pengumuman lama tertempel di papan:</p><div class="dialogue-quote">“Desa Aster menyambut siapa pun yang bersedia menjaga tanah, air, dan sesama. Perbuatan kecil akan selalu dikenang.”</div><p>Belum ada pengumuman baru hari ini.</p>`,actions:[{label:'Tutup',primary:true}]});
  }

  function buyItemPlaceholder(){/* intentionally empty; all purchases flow through buyItem */}

  function advanceDay(message='Hari baru dimulai.') {
    state.day++;
    state.minute=7*60;
    state.energy=state.maxEnergy;
    state.weather=Math.random()<.22?'rain':Math.random()<.45?'cloudy':'clear';
    let grown=0;
    state.plots.forEach(plot=>{
      if(plot.planted){
        if(plot.watered||state.weather==='rain'){plot.stage=Math.min(3,plot.stage+1);grown++;}
        plot.watered=false;
      }
    });
    state.forage.forEach(f=>f.active=true);
    renderStatus();renderInventory();renderQuests();
    state.dayOverlayOpen=true;
    $('dayOverlayTitle').textContent=`Hari ${String(state.day).padStart(2,'0')}`;
    $('dayOverlayText').textContent=`${message} ${grown?`${grown} tanaman mendapat kesempatan tumbuh.`:'Kebun menunggu sentuhan tanganmu.'} Cuaca hari ini: ${state.weather==='rain'?'hujan':state.weather==='cloudy'?'berawan':'cerah'}.`;
    $('dayOverlay').classList.add('show');
    addMemory(`Hari ${state.day} dimulai. Energi pulih dan lembah kembali hidup.`);
    saveGame(false);
  }

  function dismissDayOverlay(){state.dayOverlayOpen=false;$('dayOverlay').classList.remove('show');showToast(`Hari ${state.day} dimulai. Selamat menjelajah!`);}

  function updateClock(dt) {
    if(modalOpen||state.dayOverlayOpen)return;
    state.timeAccumulator+=dt;
    if(state.timeAccumulator>=1){
      const ticks=Math.floor(state.timeAccumulator);
      state.timeAccumulator-=ticks;
      state.minute+=ticks*10;
      if(state.minute>=22*60){
        state.minute=22*60;
        renderStatus();
        advanceDay('Malam telah tiba. Kamu kembali ke pondok untuk beristirahat.');
        return;
      }
      renderStatus();
    }
  }

  function update(dt) {
    updateMovement(dt);
    updateClock(dt);
    updatePrompt();
    if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)$('toast').classList.remove('show');}
    state.autoSaveTimer+=dt;
    if(state.autoSaveTimer>=18){state.autoSaveTimer=0;saveGame(false);}
  }

  function frame(time) {
    const dt=Math.min(.04,(time-lastFrame)/1000||0);
    lastFrame=time;
    update(dt);
    drawWorld();
    requestAnimationFrame(frame);
  }

  function setupControls() {
    window.addEventListener('keydown', e=>{
      const key=e.key.toLowerCase();
      if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))e.preventDefault();
      if(modalOpen){if(key==='escape')closeModal();return;}
      if(key==='e'||key==='enter'){interact();return;}
      if(key>='1'&&key<='4'){state.selectedSlot=Number(key)-1;renderHotbar();return;}
      keys.add(key);
    });
    window.addEventListener('keyup', e=>keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>{keys.clear();touchDirections.clear();});
    document.querySelectorAll('.hotbar-slot').forEach(el=>el.addEventListener('click',()=>{state.selectedSlot=Number(el.dataset.slot);renderHotbar();}));
    document.querySelectorAll('.right-tab').forEach(el=>el.addEventListener('click',()=>switchTab(el.dataset.tab)));
    document.querySelectorAll('[data-tab]').forEach(el=>{if(!el.classList.contains('right-tab'))el.addEventListener('click',()=>switchTab(el.dataset.tab));});
    $('saveButton').addEventListener('click',()=>saveGame(true));
    $('modalClose').addEventListener('click',closeModal);
    $('modalBackdrop').addEventListener('click',e=>{if(e.target===$('modalBackdrop'))closeModal();});
    $('dayOverlayButton').addEventListener('click',dismissDayOverlay);
    $('helpButton').addEventListener('click',()=>openModal({eyebrow:'PANDUAN SINGKAT',title:'Cara bermain',body:`<div class="help-grid"><div class="help-item"><strong>WASD / Panah</strong><span>Bergerak</span></div><div class="help-item"><strong>E / Enter</strong><span>Berinteraksi dengan objek</span></div><div class="help-item"><strong>1 · Cangkul</strong><span>Menyiapkan petak kebun</span></div><div class="help-item"><strong>2 · Benih</strong><span>Menanam di tanah olahan</span></div><div class="help-item"><strong>3 · Penyiram</strong><span>Menyiram tanaman</span></div><div class="help-item"><strong>4 · Panen</strong><span>Memanen Sunroot matang</span></div><div class="help-item"><strong>Shift</strong><span>Berjalan cepat</span></div><div class="help-item"><strong>HP / Tablet</strong><span>Gunakan tombol arah di layar</span></div></div><p>Temui Mira di apotek, Tomas di jalur tengah, dan Elowen di kios benih. Tidur di pondok untuk memulai hari baru.</p>`,actions:[{label:'Mengerti',primary:true}]}));
    $('resetButton').addEventListener('click',()=>openModal({eyebrow:'PENGATURAN PERMAINAN',title:'Mulai dari awal?',body:'<p>Semua progres lokal Aster Mere akan dihapus, termasuk inventaris, kebun, dan jurnal. Tindakan ini tidak dapat dibatalkan.</p>',actions:[{label:'Hapus progres',primary:true,run:()=>{localStorage.removeItem(SAVE_KEY);location.reload();}},{label:'Batalkan'}]}));
    $('touchAction').addEventListener('pointerdown',e=>{e.preventDefault();interact();});
    document.querySelectorAll('.dpad button').forEach(btn=>{
      const dir=btn.dataset.dir;
      btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);touchDirections.add(dir);});
      const stop=()=>touchDirections.delete(dir);
      btn.addEventListener('pointerup',stop);btn.addEventListener('pointercancel',stop);btn.addEventListener('lostpointercapture',stop);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(false);});
    window.addEventListener('beforeunload',()=>saveGame(false));
  }

  function init() {
    const loaded=loadGame();
    setupControls();
    renderStatus();renderInventory();renderQuests();renderMemories();renderHotbar();drawMiniMap();
    $('locationName').textContent='Lembah Aster';
    $('ambientText').textContent=state.weather==='rain'?'Tetes hujan membasahi jalan berbatu.':'Angin lembah membawa aroma bunga liar.';
    if(loaded){
      showToast('Progres terakhir berhasil dimuat.');
      if(state.firstVisit)showWelcomeIfNeeded();
    }else showWelcomeIfNeeded();
    requestAnimationFrame(frame);
  }

  init();
})();
