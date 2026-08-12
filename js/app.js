import { loadSave, writeSave, clearSave } from './storage.js';
import {
  createPet,
  applyCare,
  battleReady,
  afterBattle,
  tickDaily,
  expToNextLevel
} from './pet.js';
import { generateOpponent, aiCommentary } from './ai.js';
import { createBattleState, resolveTurn, battleRewards } from './battle.js';
import {
  renderCreate,
  renderHub,
  renderArena,
  renderProfile,
  showToast
} from './ui.js';

const app = document.getElementById('app');
const toastRoot = document.getElementById('toast-root');

let save = loadSave();
let screen = save ? 'hub' : 'create';
let opponent = null;
let battleState = null;

function init() {
  if (save?.pet) {
    save.pet = tickDaily(save.pet);
    writeSave(save);
  }
  render();
}

function render() {
  if (screen === 'create') {
    app.innerHTML = renderCreate();
    bindCreate();
    return;
  }
  if (screen === 'hub') {
    app.innerHTML = renderHub(save.pet);
    bindHub();
    return;
  }
  if (screen === 'arena') {
    app.innerHTML = renderArena(save.pet, opponent);
    bindArena();
    initBattle();
    return;
  }
  if (screen === 'profile') {
    app.innerHTML = renderProfile(save.pet);
    bindProfile();
  }
}

function bindCreate() {
  document.getElementById('btn-start').addEventListener('click', () => {
    const name = document.getElementById('pet-name').value;
    const element = document.querySelector('input[name="element"]:checked')?.value || 'fire';
    const pet = createPet({ name, element });
    save = { pet, version: 1 };
    writeSave(save);
    screen = 'hub';
    showToast(toastRoot, '欢迎！你的灵宠已诞生 🎉', 'success');
    render();
  });
}

function bindHub() {
  const msg = document.getElementById('hub-message');
  const pet = save.pet;
  const expNeed = expToNextLevel(pet.level);
  msg.textContent = `距离下一级还需 ${expNeed - pet.exp} 经验`;

  app.querySelectorAll('[data-action^="care-"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action.replace('care-', '');
      const result = applyCare(save.pet, action);
      if (!result.ok) {
        showToast(toastRoot, result.message, 'warn');
        return;
      }
      save.pet = result.pet;
      writeSave(save);
      showToast(toastRoot, result.message, 'success');
      render();
    });
  });

  app.querySelector('[data-action="arena"]').addEventListener('click', () => {
    const ready = battleReady(save.pet);
    if (!ready.ok) {
      showToast(toastRoot, ready.reason, 'warn');
      return;
    }
    opponent = generateOpponent(save.pet);
    battleState = null;
    screen = 'arena';
    render();
  });

  app.querySelector('[data-action="profile"]').addEventListener('click', () => {
    screen = 'profile';
    render();
  });
}

function bindArena() {
  app.querySelector('[data-action="back-hub"]').addEventListener('click', () => {
    screen = 'hub';
    render();
  });
}

function initBattle() {
  battleState = createBattleState(save.pet, opponent);
  const comment = aiCommentary(opponent.dominantTrait, 'start');
  document.getElementById('ai-comment').textContent = comment;
  updateBattleUI();
  bindBattleActions();
}

function bindBattleActions() {
  const actions = document.getElementById('battle-actions');
  actions.querySelectorAll('[data-battle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (battleState.finished) return;
      const action = btn.dataset.battle;
      battleState = resolveTurn(battleState, save.pet, opponent, action);
      updateBattleUI();
      if (battleState.finished) endBattle();
    });
  });
}

function updateBattleUI() {
  const playerPct = (battleState.playerHp / battleState.playerMaxHp) * 100;
  const oppPct = (battleState.opponentHp / battleState.opponentMaxHp) * 100;
  document.getElementById('player-hp-bar').style.width = `${playerPct}%`;
  document.getElementById('opponent-hp-bar').style.width = `${oppPct}%`;
  document.getElementById('player-hp-text').textContent = `${battleState.playerHp}/${battleState.playerMaxHp}`;
  document.getElementById('opponent-hp-text').textContent = `${battleState.opponentHp}/${battleState.opponentMaxHp}`;

  const logEl = document.getElementById('battle-log');
  logEl.innerHTML = battleState.log.slice(-6).map((line) => `<p>${line}</p>`).join('');
  logEl.scrollTop = logEl.scrollHeight;
}

function endBattle() {
  document.getElementById('battle-actions').classList.add('hidden');
  const rewards = battleRewards(battleState, save.pet, opponent);
  const won = rewards.won;
  const { pet: updated, leveled } = afterBattle(save.pet, won, rewards.expGain);
  updated.elo = Math.max(800, updated.elo + rewards.eloDelta);
  save.pet = updated;
  writeSave(save);

  const resultEl = document.getElementById('battle-result');
  resultEl.classList.remove('hidden');
  const comment = aiCommentary(opponent.dominantTrait, won ? 'lose' : 'win');
  resultEl.innerHTML = `
    <h3>${won ? '🎉 胜利！' : '😿 失败……'}</h3>
    <p>经验 +${rewards.expGain} · ELO ${rewards.eloDelta >= 0 ? '+' : ''}${rewards.eloDelta}</p>
    ${leveled ? '<p class="level-up">✨ 升级了！属性全面提升！</p>' : ''}
    <p class="ai-comment">${comment}</p>
    <button class="btn btn-primary" id="btn-battle-done">返回主页</button>
    <button class="btn btn-secondary" id="btn-battle-again">再来一局</button>
  `;

  document.getElementById('btn-battle-done').addEventListener('click', () => {
    screen = 'hub';
    render();
  });
  document.getElementById('btn-battle-again').addEventListener('click', () => {
    const ready = battleReady(save.pet);
    if (!ready.ok) {
      showToast(toastRoot, ready.reason, 'warn');
      screen = 'hub';
      render();
      return;
    }
    opponent = generateOpponent(save.pet);
    battleState = null;
    render();
  });
}

function bindProfile() {
  app.querySelector('[data-action="back-hub"]').addEventListener('click', () => {
    screen = 'hub';
    render();
  });
  app.querySelector('[data-action="reset"]').addEventListener('click', () => {
    if (confirm('确定要重置存档吗？所有进度将丢失。')) {
      clearSave();
      save = null;
      screen = 'create';
      render();
    }
  });
}

init();
