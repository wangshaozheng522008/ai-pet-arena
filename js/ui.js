import { ELEMENTS, PERSONALITY_TRAITS, dominantPersonality } from './pet.js';
import { SKILL_NAMES } from './battle.js';

export function renderBar(value, color) {
  const pct = Math.max(0, Math.min(100, value));
  return `<div class="stat-bar"><div class="stat-bar-fill" style="width:${pct}%;background:${color}"></div></div>`;
}

export function renderPetAvatar(pet, size = 'lg') {
  const el = ELEMENTS[pet.element];
  return `<div class="pet-avatar ${size}" style="--pet-color:${el.color}"><span class="pet-emoji">${el.emoji}</span></div>`;
}

export function renderOpponentAvatar(opponent, size = 'lg') {
  const el = ELEMENTS[opponent.element];
  return `<div class="pet-avatar ${size} opponent" style="--pet-color:${el.color}"><span class="pet-emoji">${el.emoji}</span></div>`;
}

export function renderPersonalityRadar(personality) {
  const traits = PERSONALITY_TRAITS.map((t) => {
    const val = personality[t] || 0;
    return `<div class="trait-row"><span class="trait-name">${t}</span>${renderBar(val, 'var(--accent3)')}<span class="trait-val">${val}</span></div>`;
  }).join('');
  return `<div class="personality-panel">${traits}</div>`;
}

export function renderHub(pet) {
  const el = ELEMENTS[pet.element];
  const trait = dominantPersonality(pet.personality);
  return `
    <div class="hub-layout">
      <header class="game-header">
        <div class="header-left">
          <span class="logo-mini">🎮 AI 灵宠竞技场</span>
        </div>
        <div class="header-right">
          <span class="badge">🔥 连续 ${pet.dailyStreak} 天</span>
          <span class="badge elo">ELO ${pet.elo}</span>
        </div>
      </header>

      <section class="pet-showcase card">
        ${renderPetAvatar(pet)}
        <div class="pet-info">
          <h2>${escapeHtml(pet.name)} <span class="element-tag" style="background:${el.color}22;color:${el.color}">${el.emoji} ${el.name}</span></h2>
          <p class="pet-meta">Lv.${pet.level} · 性格：<strong>${trait}</strong> · ${pet.wins}胜 ${pet.losses}负</p>
          <div class="stat-rows">
            <div class="stat-item"><span>心情</span>${renderBar(pet.mood, '#F4A261')}</div>
            <div class="stat-item"><span>饱食</span>${renderBar(pet.hunger, '#E85D4E')}</div>
            <div class="stat-item"><span>体力</span>${renderBar(pet.energy, '#2A9D8F')}</div>
          </div>
          <div class="combat-stats">
            <span>❤️ ${pet.stats.hp}</span>
            <span>⚔️ ${pet.stats.atk}</span>
            <span>🛡️ ${pet.stats.def}</span>
            <span>💨 ${pet.stats.spd}</span>
          </div>
        </div>
      </section>

      <nav class="action-grid">
        <button class="action-btn" data-action="care-feed">🍖 喂食</button>
        <button class="action-btn" data-action="care-play">🎾 玩耍</button>
        <button class="action-btn" data-action="care-train">💪 训练</button>
        <button class="action-btn" data-action="care-rest">😴 休息</button>
      </nav>

      <div class="main-actions">
        <button class="btn btn-primary btn-lg" data-action="arena">⚔️ 进入竞技场</button>
        <button class="btn btn-secondary" data-action="profile">📊 灵宠档案</button>
      </div>

      <p class="hint" id="hub-message"></p>
    </div>
  `;
}

export function renderCreate() {
  const elementCards = Object.entries(ELEMENTS).map(([key, el]) => `
    <label class="element-card">
      <input type="radio" name="element" value="${key}" ${key === 'fire' ? 'checked' : ''}>
      <span class="element-card-inner" style="--el-color:${el.color}">
        <span class="el-emoji">${el.emoji}</span>
        <span class="el-name">${el.name}</span>
      </span>
    </label>
  `).join('');

  return `
    <div class="create-screen">
      <div class="create-card card">
        <h1>领养你的灵宠</h1>
        <p class="subtitle">给它取个名字，选择元素属性，开启专属养成之旅</p>
        <label class="field">
          <span>灵宠名字</span>
          <input type="text" id="pet-name" maxlength="12" placeholder="例如：小火、波波" value="小灵">
        </label>
        <fieldset class="element-picker">
          <legend>选择元素</legend>
          <div class="element-grid">${elementCards}</div>
        </fieldset>
        <button class="btn btn-primary btn-lg" id="btn-start">开始冒险 🚀</button>
        <a href="ai-pet-arena.html" class="link-back">← 查看创意方案</a>
      </div>
    </div>
  `;
}

export function renderArena(pet, opponent) {
  const el = ELEMENTS[pet.element];
  const oppEl = ELEMENTS[opponent.element];
  return `
    <div class="arena-layout">
      <header class="game-header compact">
        <button class="btn-icon" data-action="back-hub">←</button>
        <span>竞技场 · 第 ${pet.wins + pet.losses + 1} 场</span>
        <span class="badge">${opponent.elo} ELO</span>
      </header>

      <section class="matchup card">
        <div class="fighter player-side">
          ${renderPetAvatar(pet, 'md')}
          <div>
            <strong>${escapeHtml(pet.name)}</strong>
            <span class="element-tag small" style="background:${el.color}22;color:${el.color}">${el.emoji}</span>
            <p>Lv.${pet.level}</p>
          </div>
        </div>
        <div class="vs">VS</div>
        <div class="fighter opponent-side">
          ${renderOpponentAvatar(opponent, 'md')}
          <div>
            <strong>${escapeHtml(opponent.name)}</strong>
            <span class="element-tag small" style="background:${oppEl.color}22;color:${oppEl.color}">${oppEl.emoji}</span>
            <p>Lv.${opponent.level} · ${opponent.dominantTrait}</p>
          </div>
        </div>
      </section>

      <p class="ai-comment" id="ai-comment"></p>

      <section class="battle-arena card" id="battle-arena">
        <div class="hp-bars">
          <div class="hp-row">
            <span>${escapeHtml(pet.name)}</span>
            <div class="hp-bar-wrap"><div class="hp-bar player-hp" id="player-hp-bar"></div></div>
            <span id="player-hp-text"></span>
          </div>
          <div class="hp-row">
            <span>${escapeHtml(opponent.name)}</span>
            <div class="hp-bar-wrap"><div class="hp-bar opponent-hp" id="opponent-hp-bar"></div></div>
            <span id="opponent-hp-text"></span>
          </div>
        </div>
        <div class="battle-log" id="battle-log"></div>
        <div class="battle-actions" id="battle-actions">
          <button class="btn btn-battle" data-battle="attack">⚔️ 普通攻击</button>
          <button class="btn btn-battle skill" data-battle="skill">✨ ${SKILL_NAMES[pet.element]}</button>
          <button class="btn btn-battle" data-battle="defend">🛡️ 防御</button>
        </div>
        <div class="battle-result hidden" id="battle-result"></div>
      </section>
    </div>
  `;
}

export function renderProfile(pet) {
  const el = ELEMENTS[pet.element];
  return `
    <div class="profile-layout">
      <header class="game-header compact">
        <button class="btn-icon" data-action="back-hub">←</button>
        <span>灵宠档案</span>
        <span></span>
      </header>
      <section class="card profile-card">
        ${renderPetAvatar(pet)}
        <h2>${escapeHtml(pet.name)}</h2>
        <p>${el.emoji} ${el.name}系 · Lv.${pet.level} · ELO ${pet.elo}</p>
        <div class="record-grid">
          <div><span class="num">${pet.wins}</span><span class="lbl">胜利</span></div>
          <div><span class="num">${pet.losses}</span><span class="lbl">失败</span></div>
          <div><span class="num">${pet.dailyStreak}</span><span class="lbl">连续登录</span></div>
        </div>
        <h3>性格画像 <small>（AI 根据你的互动习惯生成）</small></h3>
        ${renderPersonalityRadar(pet.personality)}
        <h3>属性详情</h3>
        <div class="combat-stats large">
          <span>❤️ 生命 ${pet.stats.hp}</span>
          <span>⚔️ 攻击 ${pet.stats.atk}</span>
          <span>🛡️ 防御 ${pet.stats.def}</span>
          <span>💨 速度 ${pet.stats.spd}</span>
        </div>
        <button class="btn btn-danger" data-action="reset">重置存档</button>
      </section>
    </div>
  `;
}

export function showToast(container, message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
