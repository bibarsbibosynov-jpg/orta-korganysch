(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const COLS = 14;
  const ROWS = 9;
  const TILE = 60; // 14*60 = 840, 9*60 = 540

  const goldEl = document.getElementById("goldVal");
  const livesEl = document.getElementById("livesVal");
  const waveEl = document.getElementById("waveVal");
  const scoreEl = document.getElementById("scoreVal");
  const speedBtn = document.getElementById("speedBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const soundBtn = document.getElementById("soundBtn");
  const menuBtn = document.getElementById("menuBtn");
  const menuOverlay = document.getElementById("menuOverlay");
  const mapGridEl = document.getElementById("mapGrid");
  const startGameBtn = document.getElementById("startGameBtn");
  const endOverlay = document.getElementById("endOverlay");
  const endTag = document.getElementById("endTag");
  const endTitle = document.getElementById("endTitle");
  const endDesc = document.getElementById("endDesc");
  const endScoreEl = document.getElementById("endScore");
  const endWaveEl = document.getElementById("endWave");
  const endBestEl = document.getElementById("endBest");
  const retryBtn = document.getElementById("retryBtn");
  const backMenuBtn = document.getElementById("backMenuBtn");
  const towerListEl = document.getElementById("towerList");
  const buildHintEl = document.getElementById("buildHint");
  const inspectorEmpty = document.getElementById("inspectorEmpty");
  const inspectorBody = document.getElementById("inspectorBody");
  const inspName = document.getElementById("inspName");
  const inspLvl = document.getElementById("inspLvl");
  const inspStats = document.getElementById("inspStats");
  const upgradeBtn = document.getElementById("upgradeBtn");
  const sellBtn = document.getElementById("sellBtn");
  const rainBtn = document.getElementById("rainBtn");
  const rainCdEl = document.getElementById("rainCd");
  const freezeBtn = document.getElementById("freezeBtn");
  const freezeCdEl = document.getElementById("freezeCd");
  const waveStatusEl = document.getElementById("waveStatus");
  const wavePreviewEl = document.getElementById("wavePreview");
  const nextWaveBtn = document.getElementById("nextWaveBtn");

  const MAPS = [
    {
      id: "steppe",
      name: "Дала Өткелі",
      difficulty: "Қалыпты",
      startGold: 240,
      theme: { grassA: "#16302b", grassB: "#1a3832", road: "#785a3c", roadEdge: "#4a3723", accent: "#22c55e" },
      waypoints: [[0, 2], [4, 2], [4, 6], [9, 6], [9, 2], [13, 2]],
    },
    {
      id: "gorge",
      name: "Тау Шатқалы",
      difficulty: "Орташа",
      startGold: 260,
      theme: { grassA: "#1e293b", grassB: "#253247", road: "#64748b", roadEdge: "#334155", accent: "#38bdf8" },
      waypoints: [[0, 4], [3, 4], [3, 1], [7, 1], [7, 7], [11, 7], [11, 4], [13, 4]],
    },
    {
      id: "citadel",
      name: "Алтын Қала",
      difficulty: "Күрделі",
      startGold: 280,
      theme: { grassA: "#29201b", grassB: "#332821", road: "#92400e", roadEdge: "#451a03", accent: "#f59e0b" },
      waypoints: [[0, 1], [11, 1], [11, 4], [2, 4], [2, 7], [13, 7]],
    },
  ];

  const TOWER_TYPES = {
    archer: {
      id: "archer",
      icon: "🏹",
      name: "Садақшы",
      role: "Жылдам соққы",
      cost: 60,
      range: 155,
      damage: 22,
      fireRate: 1.45,
      color: "#22c55e",
      projColor: "#bef264",
      splash: 0,
      slow: 0,
      chain: 1,
    },
    cannon: {
      id: "cannon",
      icon: "💣",
      name: "Зеңбірек",
      role: "Аумақтық",
      cost: 100,
      range: 135,
      damage: 48,
      fireRate: 0.65,
      color: "#f97316",
      projColor: "#fdba74",
      splash: 62,
      slow: 0,
      chain: 1,
    },
    frost: {
      id: "frost",
      icon: "❄️",
      name: "Аяз",
      role: "Баяулатады",
      cost: 85,
      range: 135,
      damage: 16,
      fireRate: 1.0,
      color: "#38bdf8",
      projColor: "#bae6fd",
      splash: 45,
      slow: 0.45,
      chain: 1,
    },
    lightning: {
      id: "lightning",
      icon: "⚡",
      name: "Найзағай",
      role: "Тізбек соққы",
      cost: 135,
      range: 150,
      damage: 34,
      fireRate: 0.95,
      color: "#a855f7",
      projColor: "#e9d5ff",
      splash: 0,
      slow: 0,
      chain: 3,
    },
  };

  const ENEMY_TYPES = {
    scout: { name: "Барлаушы", hp: 58, speed: 92, reward: 12, color: "#facc15", r: 12 },
    warrior: { name: "Жауынгер", hp: 115, speed: 65, reward: 16, color: "#f97316", r: 14 },
    knight: { name: "Сауытты", hp: 250, speed: 46, reward: 25, color: "#94a3b8", r: 16 },
    raider: { name: "Шапқыншы", hp: 150, speed: 112, reward: 22, color: "#ec4899", r: 14 },
    boss: { name: "Қолбасшы Босс", hp: 920, speed: 38, reward: 110, color: "#ef4444", r: 22 },
  };

  const WAVES = [
    { label: "Барлаушылар", groups: [{ type: "scout", count: 8, interval: 0.8 }] },
    { label: "Жауынгерлер", groups: [{ type: "scout", count: 6, interval: 0.7 }, { type: "warrior", count: 6, interval: 0.95 }] },
    { label: "Шапқыншы топ", groups: [{ type: "raider", count: 7, interval: 0.8 }, { type: "warrior", count: 6, interval: 0.9 }] },
    { label: "Қорған бұзушы", groups: [{ type: "knight", count: 6, interval: 1.2 }, { type: "scout", count: 8, interval: 0.55 }] },
    { label: "Қолбасшы Босс!", groups: [{ type: "warrior", count: 8, interval: 0.7 }, { type: "boss", count: 1, interval: 1.5 }] },
    { label: "Дала дауылы", groups: [{ type: "raider", count: 12, interval: 0.6 }, { type: "knight", count: 5, interval: 1.0 }] },
    { label: "Темір сап", groups: [{ type: "knight", count: 10, interval: 0.9 }, { type: "warrior", count: 10, interval: 0.65 }] },
    { label: "Түнгі шабуыл", groups: [{ type: "raider", count: 14, interval: 0.5 }, { type: "knight", count: 8, interval: 0.85 }] },
    { label: "Ұлы шеп", groups: [{ type: "knight", count: 12, interval: 0.75 }, { type: "raider", count: 12, interval: 0.55 }] },
    { label: "Ақырғы шайқас!", groups: [{ type: "knight", count: 10, interval: 0.7 }, { type: "boss", count: 2, interval: 2.6 }] },
  ];

  const STORAGE_KEY = "orda_strategy_best_v1";
  let bestScores = {};
  try {
    bestScores = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    bestScores = {};
  }

  let soundEnabled = true;
  let audioCtx = null;

  function sfx(freq, dur = 0.1, type = "sine", vol = 0.06, slide = null) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, audioCtx.currentTime + dur);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {
      // Ignore audio errors
    }
  }

  const state = {
    mode: "menu", // menu | playing | gameover | victory
    paused: false,
    speedMult: 1,
    mapIndex: 0,
    gold: 240,
    lives: 20,
    wave: 0,
    score: 0,
    selectedBuild: "archer",
    selectedTowerId: null,
    targetingRain: false,
    hoverCell: null,
    roadCells: new Set(),
    pixelPath: [],
    towers: [],
    enemies: [],
    projectiles: [],
    bolts: [],
    particles: [],
    spawnQueue: [],
    spawnTimer: 0,
    waveActive: false,
    rainCd: 0,
    freezeCd: 0,
    globalFreezeTimer: 0,
    nextTowerId: 1,
  };

  function cellKey(c, r) {
    return `${c},${r}`;
  }

  function buildMapGeometry(map) {
    state.roadCells.clear();
    const pts = map.waypoints;
    const pixelPath = [];
    for (let i = 0; i < pts.length; i++) {
      const [c, r] = pts[i];
      pixelPath.push({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 });
      if (i < pts.length - 1) {
        const [nc, nr] = pts[i + 1];
        const dc = Math.sign(nc - c);
        const dr = Math.sign(nr - r);
        let cc = c;
        let rr = r;
        state.roadCells.add(cellKey(cc, rr));
        while (cc !== nc || rr !== nr) {
          cc += dc;
          rr += dr;
          state.roadCells.add(cellKey(cc, rr));
        }
      }
    }
    state.pixelPath = pixelPath;
  }

  function renderMapCards() {
    mapGridEl.innerHTML = "";
    MAPS.forEach((m, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `map-card ${idx === state.mapIndex ? "active" : ""}`;
      const best = bestScores[m.id] || 0;
      card.innerHTML = `
        <strong>${idx + 1}. ${m.name}</strong>
        <span>Қиындығы: ${m.difficulty}</span>
        <span>Рекорд: ${best}</span>
      `;
      card.addEventListener("click", () => {
        state.mapIndex = idx;
        renderMapCards();
        buildMapGeometry(MAPS[idx]);
      });
      mapGridEl.appendChild(card);
    });
  }

  function renderTowerShop() {
    towerListEl.innerHTML = "";
    Object.values(TOWER_TYPES).forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const affordable = state.gold >= t.cost;
      btn.className = `tower-btn ${state.selectedBuild === t.id && !state.targetingRain ? "selected" : ""} ${affordable ? "" : "cant-afford"}`;
      btn.innerHTML = `
        <div class="t-top"><span>${t.icon} ${t.name}</span><span class="t-cost">${t.cost}</span></div>
        <span class="t-role">${t.role}</span>
      `;
      btn.addEventListener("click", () => {
        state.selectedBuild = t.id;
        state.targetingRain = false;
        state.selectedTowerId = null;
        updateUI();
      });
      towerListEl.appendChild(btn);
    });
  }

  function getTowerStats(tower) {
    const base = TOWER_TYPES[tower.type];
    const mult = 1 + (tower.level - 1) * 0.45;
    return {
      damage: Math.round(base.damage * mult),
      range: Math.round(base.range + (tower.level - 1) * 18),
      fireRate: Number((base.fireRate * (1 + (tower.level - 1) * 0.14)).toFixed(2)),
      upgradeCost: Math.round(base.cost * (0.85 * tower.level)),
      sellRefund: Math.round(tower.spent * 0.7),
    };
  }

  function updateInspector() {
    const tower = state.towers.find((t) => t.id === state.selectedTowerId);
    if (!tower) {
      inspectorEmpty.classList.remove("hidden");
      inspectorBody.classList.add("hidden");
      return;
    }
    inspectorEmpty.classList.add("hidden");
    inspectorBody.classList.remove("hidden");
    const base = TOWER_TYPES[tower.type];
    const stats = getTowerStats(tower);
    inspName.textContent = `${base.icon} ${base.name}`;
    inspLvl.textContent = `Деңгей ${tower.level}/3`;
    inspStats.innerHTML = `
      <span>Соққы: <strong>${stats.damage}</strong></span>
      <span>Аймақ: <strong>${stats.range}</strong></span>
      <span>Жылд.: <strong>${stats.fireRate}/с</strong></span>
      <span>Тигізгені: <strong>${tower.kills}</strong></span>
    `;
    if (tower.level >= 3) {
      upgradeBtn.textContent = "Максимум";
      upgradeBtn.disabled = true;
    } else {
      upgradeBtn.textContent = `Күшейту (${stats.upgradeCost})`;
      upgradeBtn.disabled = state.gold < stats.upgradeCost;
    }
    sellBtn.textContent = `Сату (+${stats.sellRefund})`;
  }

  function updateUI() {
    goldEl.textContent = String(state.gold);
    livesEl.textContent = String(Math.max(0, state.lives));
    waveEl.textContent = `${state.wave} / ${WAVES.length}`;
    scoreEl.textContent = String(state.score);
    speedBtn.textContent = `×${state.speedMult}`;
    pauseBtn.textContent = state.paused ? "Жалғастыру" : "Кідірту";

    rainBtn.classList.toggle("active", state.targetingRain);
    rainBtn.disabled = state.rainCd > 0 || state.mode !== "playing";
    rainCdEl.textContent = state.rainCd > 0 ? `${Math.ceil(state.rainCd)}с` : (state.targetingRain ? "Алаңды таңда!" : "Дайын");

    freezeBtn.disabled = state.freezeCd > 0 || state.mode !== "playing";
    freezeCdEl.textContent = state.freezeCd > 0 ? `${Math.ceil(state.freezeCd)}с` : "Дайын";

    const nextWave = WAVES[state.wave];
    if (state.waveActive) {
      waveStatusEl.textContent = `Толқын ${state.wave} жүріп жатыр`;
      wavePreviewEl.textContent = `Қалған жау: ${state.enemies.length + state.spawnQueue.length}`;
      nextWaveBtn.disabled = true;
      nextWaveBtn.textContent = "Шайқас жүруде...";
    } else if (nextWave) {
      waveStatusEl.textContent = state.wave === 0 ? "Дайындық уақыты" : "Толқын тойтарылды!";
      wavePreviewEl.textContent = `Келесі (${state.wave + 1}/${WAVES.length}): ${nextWave.label}`;
      nextWaveBtn.disabled = state.mode !== "playing";
      nextWaveBtn.textContent = state.wave === 0 ? "1-толқынды бастау" : `Толқын ${state.wave + 1} бастау`;
    } else {
      waveStatusEl.textContent = "Барлық толқын жеңілді!";
      wavePreviewEl.textContent = "Қамал аман қалды";
      nextWaveBtn.disabled = true;
    }

    buildHintEl.textContent = state.targetingRain
      ? "Жебе жаңбырын түсіру үшін картадағы кез келген жерді басыңыз!"
      : "Мұнараны таңдап, бос алаңға орнатыңыз.";

    renderTowerShop();
    updateInspector();
  }

  function startMatch() {
    const map = MAPS[state.mapIndex];
    buildMapGeometry(map);
    state.mode = "playing";
    state.paused = false;
    state.speedMult = 1;
    state.gold = map.startGold;
    state.lives = 20;
    state.wave = 0;
    state.score = 0;
    state.selectedBuild = "archer";
    state.selectedTowerId = null;
    state.targetingRain = false;
    state.towers = [];
    state.enemies = [];
    state.projectiles = [];
    state.bolts = [];
    state.particles = [];
    state.spawnQueue = [];
    state.spawnTimer = 0;
    state.waveActive = false;
    state.rainCd = 0;
    state.freezeCd = 0;
    state.globalFreezeTimer = 0;
    menuOverlay.classList.add("hidden");
    endOverlay.classList.add("hidden");
    updateUI();
    sfx(440, 0.14, "triangle", 0.08, 660);
  }

  function finishMatch(won) {
    state.mode = won ? "victory" : "gameover";
    const map = MAPS[state.mapIndex];
    const bonus = won ? state.lives * 25 : 0;
    state.score += bonus;
    const prevBest = bestScores[map.id] || 0;
    if (state.score > prevBest) {
      bestScores[map.id] = state.score;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bestScores)); } catch {}
    }
    endTag.textContent = won ? "ЖЕҢІС!" : "ЖЕҢІЛІС";
    endTitle.textContent = won ? "Қамал қорғалды!" : "Қамал құлады";
    endDesc.textContent = won
      ? `${map.name} картасындағы барлық ${WAVES.length} толқын тойтарылды! Қалған өмір бонусы: +${bonus}.`
      : `Жау ${state.wave}-толқында шепті бұзып өтті. Басқа тактикамен қайта байқап көріңіз!`;
    endScoreEl.textContent = String(state.score);
    endWaveEl.textContent = `${state.wave} / ${WAVES.length}`;
    endBestEl.textContent = String(bestScores[map.id] || state.score);
    endOverlay.classList.remove("hidden");
    updateUI();
    sfx(won ? 520 : 180, 0.32, won ? "triangle" : "sawtooth", 0.09, won ? 880 : 75);
  }

  function startNextWave() {
    if (state.mode !== "playing" || state.waveActive || state.wave >= WAVES.length) return;
    const def = WAVES[state.wave];
    state.wave += 1;
    state.waveActive = true;
    state.spawnQueue = [];
    const scale = 1 + (state.wave - 1) * 0.16;
    def.groups.forEach((g) => {
      for (let i = 0; i < g.count; i++) {
        state.spawnQueue.push({ type: g.type, delay: i === 0 ? 0.3 : g.interval, scale });
      }
    });
    state.spawnTimer = 0.25;
    sfx(330, 0.18, "triangle", 0.08, 495);
    updateUI();
  }

  function spawnParticles(x, y, color, count = 8, speed = 110) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        r: 2 + Math.random() * 2.5,
        color,
      });
    }
  }

  function spawnEnemy(entry) {
    const base = ENEMY_TYPES[entry.type];
    const start = state.pixelPath[0];
    const maxHp = Math.round(base.hp * entry.scale);
    state.enemies.push({
      type: entry.type,
      x: start.x,
      y: start.y,
      wpIndex: 1,
      hp: maxHp,
      maxHp,
      speed: base.speed,
      reward: base.reward,
      color: base.color,
      r: base.r,
      slowTimer: 0,
      slowFactor: 1,
    });
  }

  function damageEnemy(enemy, amount, sourceTower = null) {
    enemy.hp -= amount;
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      state.gold += enemy.reward;
      state.score += enemy.reward * 2;
      if (sourceTower) sourceTower.kills += 1;
      spawnParticles(enemy.x, enemy.y, enemy.color, 10, 120);
      sfx(620, 0.06, "sine", 0.04, 420);
      updateUI();
    }
  }

  function update(dt) {
    if (state.mode !== "playing" || state.paused) return;
    const simDt = dt * state.speedMult;

    if (state.rainCd > 0) {
      state.rainCd = Math.max(0, state.rainCd - simDt);
      rainCdEl.textContent = state.rainCd > 0 ? `${Math.ceil(state.rainCd)}с` : (state.targetingRain ? "Алаңды таңда!" : "Дайын");
      rainBtn.disabled = state.rainCd > 0;
    }
    if (state.freezeCd > 0) {
      state.freezeCd = Math.max(0, state.freezeCd - simDt);
      freezeCdEl.textContent = state.freezeCd > 0 ? `${Math.ceil(state.freezeCd)}с` : "Дайын";
      freezeBtn.disabled = state.freezeCd > 0;
    }
    if (state.globalFreezeTimer > 0) {
      state.globalFreezeTimer = Math.max(0, state.globalFreezeTimer - simDt);
    }

    // Spawn enemies
    if (state.waveActive && state.spawnQueue.length > 0) {
      state.spawnTimer -= simDt;
      if (state.spawnTimer <= 0) {
        const next = state.spawnQueue.shift();
        spawnEnemy(next);
        state.spawnTimer = state.spawnQueue.length > 0 ? state.spawnQueue[0].delay : 0;
      }
    }

    // Move enemies along waypoints
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.dead) {
        state.enemies.splice(i, 1);
        continue;
      }
      if (e.slowTimer > 0) {
        e.slowTimer -= simDt;
        if (e.slowTimer <= 0) e.slowFactor = 1;
      }
      const freezeMult = state.globalFreezeTimer > 0 ? 0.25 : 1;
      const spd = e.speed * e.slowFactor * freezeMult;
      const target = state.pixelPath[e.wpIndex];
      if (!target) {
        state.lives -= e.type === "boss" ? 5 : 1;
        state.enemies.splice(i, 1);
        sfx(160, 0.16, "sawtooth", 0.08, 90);
        updateUI();
        if (state.lives <= 0) {
          finishMatch(false);
          return;
        }
        continue;
      }
      const dx = target.x - e.x;
      const dy = target.y - e.y;
      const dist = Math.hypot(dx, dy);
      const step = spd * simDt;
      if (dist <= step) {
        e.x = target.x;
        e.y = target.y;
        e.wpIndex += 1;
      } else {
        e.x += (dx / dist) * step;
        e.y += (dy / dist) * step;
      }
    }

    // Towers aim and fire
    for (const tw of state.towers) {
      tw.cooldown = Math.max(0, tw.cooldown - simDt);
      if (tw.cooldown > 0) continue;

      const stats = getTowerStats(tw);
      const base = TOWER_TYPES[tw.type];
      // Find enemy closest to fortress within range
      let bestTarget = null;
      let bestProgress = -1;
      for (const e of state.enemies) {
        const d = Math.hypot(e.x - tw.x, e.y - tw.y);
        if (d <= stats.range && e.wpIndex > bestProgress) {
          bestProgress = e.wpIndex;
          bestTarget = e;
        }
      }
      if (!bestTarget) continue;

      tw.cooldown = 1 / stats.fireRate;
      tw.angle = Math.atan2(bestTarget.y - tw.y, bestTarget.x - tw.x);

      if (base.chain > 1) {
        // Chain lightning instant hit
        const hitList = [bestTarget];
        let prev = bestTarget;
        for (let c = 1; c < base.chain; c++) {
          let nextEnemy = null;
          let minDist = 115;
          for (const e of state.enemies) {
            if (hitList.includes(e) || e.dead) continue;
            const d = Math.hypot(e.x - prev.x, e.y - prev.y);
            if (d < minDist) {
              minDist = d;
              nextEnemy = e;
            }
          }
          if (!nextEnemy) break;
          hitList.push(nextEnemy);
          prev = nextEnemy;
        }
        const pts = [{ x: tw.x, y: tw.y }, ...hitList.map((e) => ({ x: e.x, y: e.y }))];
        state.bolts.push({ pts, life: 0.14 });
        hitList.forEach((e, idx) => {
          damageEnemy(e, Math.round(stats.damage * (idx === 0 ? 1 : 0.72)), tw);
          spawnParticles(e.x, e.y, "#e9d5ff", 4, 80);
        });
        sfx(820, 0.08, "triangle", 0.04, 420);
      } else {
        state.projectiles.push({
          x: tw.x,
          y: tw.y,
          target: bestTarget,
          speed: tw.type === "cannon" ? 280 : 440,
          damage: stats.damage,
          splash: base.splash,
          slow: base.slow,
          color: base.projColor,
          source: tw,
        });
        sfx(tw.type === "cannon" ? 210 : 540, 0.07, "sine", 0.035, 300);
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      if (!p.target || p.target.dead) {
        state.projectiles.splice(i, 1);
        continue;
      }
      const dx = p.target.x - p.x;
      const dy = p.target.y - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * simDt;
      if (dist <= step + 6) {
        if (p.splash > 0) {
          for (const e of state.enemies) {
            if (e.dead) continue;
            if (Math.hypot(e.x - p.target.x, e.y - p.target.y) <= p.splash) {
              damageEnemy(e, p.damage, p.source);
              if (p.slow > 0) {
                e.slowFactor = Math.min(e.slowFactor, 1 - p.slow);
                e.slowTimer = 2.4;
              }
            }
          }
          spawnParticles(p.target.x, p.target.y, p.color, 12, 130);
        } else {
          damageEnemy(p.target, p.damage, p.source);
          if (p.slow > 0) {
            p.target.slowFactor = Math.min(p.target.slowFactor, 1 - p.slow);
            p.target.slowTimer = 2.2;
          }
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // Lightning bolts & particles
    for (let i = state.bolts.length - 1; i >= 0; i--) {
      state.bolts[i].life -= simDt;
      if (state.bolts[i].life <= 0) state.bolts.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * simDt;
      pt.y += pt.vy * simDt;
      pt.life -= simDt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Clean dead enemies and check wave completion
    state.enemies = state.enemies.filter((e) => !e.dead);
    if (state.waveActive && state.spawnQueue.length === 0 && state.enemies.length === 0) {
      state.waveActive = false;
      const waveBonus = 25 + state.wave * 8;
      state.gold += waveBonus;
      state.score += 100;
      if (state.wave >= WAVES.length) {
        finishMatch(true);
        return;
      }
      updateUI();
    } else if (state.waveActive) {
      wavePreviewEl.textContent = `Қалған жау: ${state.enemies.length + state.spawnQueue.length}`;
    }
  }

  function draw() {
    const map = MAPS[state.mapIndex];
    const theme = map.theme;

    // Grid background
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? theme.grassA : theme.grassB;
        ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
      }
    }

    // Road tiles
    for (const key of state.roadCells) {
      const [c, r] = key.split(",").map(Number);
      ctx.fillStyle = theme.roadEdge;
      ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
      ctx.fillStyle = theme.road;
      ctx.fillRect(c * TILE + 5, r * TILE + 5, TILE - 10, TILE - 10);
    }

    // Start portal & Fortress gate
    if (state.pixelPath.length > 1) {
      const start = state.pixelPath[0];
      const end = state.pixelPath[state.pixelPath.length - 1];
      ctx.fillStyle = "rgba(239, 68, 68, 0.3)";
      ctx.beginPath();
      ctx.arc(start.x, start.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ЖАУ", start.x, start.y);

      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(end.x - 22, end.y - 22, 44, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.font = "18px sans-serif";
      ctx.fillText("🏰", end.x, end.y + 1);
    }

    // Hover placement preview
    if (state.mode === "playing" && state.hoverCell) {
      const { c, r } = state.hoverCell;
      if (state.targetingRain) {
        ctx.strokeStyle = "rgba(249, 115, 22, 0.9)";
        ctx.fillStyle = "rgba(249, 115, 22, 0.18)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(c * TILE + TILE / 2, r * TILE + TILE / 2, 95, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        const occupied = state.towers.some((t) => t.col === c && t.row === r) || state.roadCells.has(cellKey(c, r));
        const spec = TOWER_TYPES[state.selectedBuild];
        const canPlace = !occupied && state.gold >= spec.cost;
        ctx.fillStyle = canPlace ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.25)";
        ctx.fillRect(c * TILE + 2, r * TILE + 2, TILE - 4, TILE - 4);
        if (!occupied) {
          ctx.strokeStyle = canPlace ? "rgba(34, 197, 94, 0.45)" : "rgba(239, 68, 68, 0.45)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(c * TILE + TILE / 2, r * TILE + TILE / 2, spec.range, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Selected tower range circle
    const selTower = state.towers.find((t) => t.id === state.selectedTowerId);
    if (selTower) {
      const st = getTowerStats(selTower);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(selTower.x, selTower.y, st.range, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Towers
    for (const tw of state.towers) {
      const spec = TOWER_TYPES[tw.type];
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = spec.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(tw.x - 20, tw.y - 20, 40, 40, 10);
      ctx.fill();
      ctx.stroke();

      // Turret barrel
      ctx.save();
      ctx.translate(tw.x, tw.y);
      ctx.rotate(tw.angle);
      ctx.fillStyle = spec.color;
      ctx.fillRect(0, -3, 18, 6);
      ctx.restore();

      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(spec.icon, tw.x, tw.y);

      // Level pips
      for (let l = 0; l < tw.level; l++) {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(tw.x - 10 + l * 10, tw.y + 15, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Enemies
    for (const e of state.enemies) {
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = e.slowTimer > 0 || state.globalFreezeTimer > 0 ? "#bae6fd" : "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();

      // HP bar
      const bw = e.r * 2.2;
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 9, bw, 5);
      ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
      ctx.fillRect(e.x - bw / 2, e.y - e.r - 9, bw * ratio, 5);
    }

    // Projectiles
    for (const p of state.projectiles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.splash > 0 ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lightning bolts
    for (const b of state.bolts) {
      ctx.strokeStyle = "#e9d5ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      b.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x + (Math.random() - 0.5) * 6, pt.y + (Math.random() - 0.5) * 6);
      });
      ctx.stroke();
    }

    // Particles
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Global freeze tint
    if (state.globalFreezeTimer > 0) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("pointermove", (e) => {
    const { x, y } = getCanvasCoords(e);
    const c = Math.floor(x / TILE);
    const r = Math.floor(y / TILE);
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) {
      state.hoverCell = { c, r };
    } else {
      state.hoverCell = null;
    }
  });

  canvas.addEventListener("pointerleave", () => {
    state.hoverCell = null;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "playing") return;
    const { x, y } = getCanvasCoords(e);

    if (state.targetingRain) {
      state.targetingRain = false;
      state.rainCd = 18;
      for (const en of state.enemies) {
        if (Math.hypot(en.x - x, en.y - y) <= 95) {
          damageEnemy(en, 130, null);
        }
      }
      spawnParticles(x, y, "#f97316", 28, 210);
      sfx(240, 0.25, "sawtooth", 0.08, 90);
      updateUI();
      return;
    }

    const c = Math.floor(x / TILE);
    const r = Math.floor(y / TILE);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;

    const existing = state.towers.find((t) => t.col === c && t.row === r);
    if (existing) {
      state.selectedTowerId = existing.id;
      updateUI();
      return;
    }

    if (state.roadCells.has(cellKey(c, r))) {
      state.selectedTowerId = null;
      updateUI();
      return;
    }

    const spec = TOWER_TYPES[state.selectedBuild];
    if (state.gold < spec.cost) {
      sfx(150, 0.1, "sine", 0.05, 110);
      return;
    }

    state.gold -= spec.cost;
    const newTower = {
      id: state.nextTowerId++,
      type: spec.id,
      col: c,
      row: r,
      x: c * TILE + TILE / 2,
      y: r * TILE + TILE / 2,
      level: 1,
      spent: spec.cost,
      cooldown: 0,
      angle: 0,
      kills: 0,
    };
    state.towers.push(newTower);
    state.selectedTowerId = newTower.id;
    spawnParticles(newTower.x, newTower.y, spec.color, 10, 90);
    sfx(500, 0.1, "triangle", 0.06, 700);
    updateUI();
  });

  upgradeBtn.addEventListener("click", () => {
    const tw = state.towers.find((t) => t.id === state.selectedTowerId);
    if (!tw || tw.level >= 3) return;
    const stats = getTowerStats(tw);
    if (state.gold < stats.upgradeCost) return;
    state.gold -= stats.upgradeCost;
    tw.spent += stats.upgradeCost;
    tw.level += 1;
    spawnParticles(tw.x, tw.y, "#fbbf24", 14, 120);
    sfx(640, 0.14, "triangle", 0.07, 920);
    updateUI();
  });

  sellBtn.addEventListener("click", () => {
    const idx = state.towers.findIndex((t) => t.id === state.selectedTowerId);
    if (idx === -1) return;
    const tw = state.towers[idx];
    const stats = getTowerStats(tw);
    state.gold += stats.sellRefund;
    state.towers.splice(idx, 1);
    state.selectedTowerId = null;
    spawnParticles(tw.x, tw.y, "#94a3b8", 10, 90);
    sfx(360, 0.1, "sine", 0.05, 240);
    updateUI();
  });

  rainBtn.addEventListener("click", () => {
    if (state.rainCd > 0 || state.mode !== "playing") return;
    state.targetingRain = !state.targetingRain;
    updateUI();
  });

  freezeBtn.addEventListener("click", () => {
    if (state.freezeCd > 0 || state.mode !== "playing") return;
    state.freezeCd = 22;
    state.globalFreezeTimer = 4.2;
    sfx(760, 0.25, "sine", 0.07, 380);
    updateUI();
  });

  nextWaveBtn.addEventListener("click", startNextWave);
  startGameBtn.addEventListener("click", startMatch);
  retryBtn.addEventListener("click", startMatch);
  backMenuBtn.addEventListener("click", () => {
    state.mode = "menu";
    endOverlay.classList.add("hidden");
    menuOverlay.classList.remove("hidden");
    renderMapCards();
  });
  menuBtn.addEventListener("click", () => {
    state.mode = "menu";
    menuOverlay.classList.remove("hidden");
    renderMapCards();
  });
  speedBtn.addEventListener("click", () => {
    state.speedMult = state.speedMult === 1 ? 2 : 1;
    updateUI();
  });
  pauseBtn.addEventListener("click", () => {
    state.paused = !state.paused;
    updateUI();
  });
  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
  });

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  buildMapGeometry(MAPS[0]);
  renderMapCards();
  updateUI();
  requestAnimationFrame(loop);
})();
