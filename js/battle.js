import {
  aiChooseAction,
  elementMultiplier,
  personalityBattleBonus,
  eloChange
} from './ai.js';
import { dominantPersonality } from './pet.js';

const ACTION_LABELS = {
  attack: '普通攻击',
  skill: '元素技能',
  defend: '防御姿态'
};

const SKILL_NAMES = {
  fire: '烈焰冲击',
  water: '潮汐怒涌',
  grass: '藤蔓缠绕',
  electric: '雷霆一击'
};

export function createBattleState(playerPet, opponent) {
  return {
    playerHp: playerPet.stats.hp,
    playerMaxHp: playerPet.stats.hp,
    opponentHp: opponent.stats.hp,
    opponentMaxHp: opponent.stats.hp,
    turn: 1,
    maxTurns: 12,
    log: [],
    playerDefending: false,
    opponentDefending: false,
    finished: false,
    winner: null,
    playerLastAction: null
  };
}

export function resolveTurn(state, playerPet, opponent, playerAction) {
  if (state.finished) return state;

  const next = { ...state, log: [...state.log] };
  next.playerDefending = false;
  next.opponentDefending = false;
  next.playerLastAction = playerAction;

  const playerTrait = dominantPersonality(playerPet.personality);
  const opponentAction = aiChooseAction(opponent, next, playerAction);

  const playerFirst = playerPet.stats.spd >= opponent.stats.spd;
  const order = playerFirst
    ? [
        { side: 'player', action: playerAction, trait: playerTrait },
        { side: 'opponent', action: opponentAction, trait: opponent.dominantTrait }
      ]
    : [
        { side: 'opponent', action: opponentAction, trait: opponent.dominantTrait },
        { side: 'player', action: playerAction, trait: playerTrait }
      ];

  for (const step of order) {
    if (next.finished) break;
    applyAction(next, playerPet, opponent, step);
  }

  next.turn += 1;
  if (next.turn > next.maxTurns && !next.finished) {
    if (next.playerHp > next.opponentHp) {
      next.finished = true;
      next.winner = 'player';
      next.log.push('⏱️ 时间到！你的灵宠以微弱优势获胜！');
    } else if (next.opponentHp > next.playerHp) {
      next.finished = true;
      next.winner = 'opponent';
      next.log.push('⏱️ 时间到！对手险胜一局。');
    } else {
      next.finished = true;
      next.winner = 'draw';
      next.log.push('⏱️ 时间到！双方战平。');
    }
  }

  return next;
}

function applyAction(state, playerPet, opponent, step) {
  const isPlayer = step.side === 'player';
  const actor = isPlayer ? playerPet : opponent;
  const target = isPlayer ? opponent : playerPet;
  const actorName = isPlayer ? playerPet.name : opponent.name;
  const action = step.action;

  if (action === 'defend') {
    if (isPlayer) state.playerDefending = true;
    else state.opponentDefending = true;
    state.log.push(`🛡️ ${actorName}进入防御姿态，下次受到的伤害降低。`);
    return;
  }

  const baseAtk = actor.stats.atk;
  const elemMult = elementMultiplier(actor.element, target.element);
  const persMult = personalityBattleBonus(step.trait, action);
  let damage = baseAtk * elemMult * persMult;

  if (action === 'skill') {
    damage *= 1.45;
  }

  const targetDefending = isPlayer ? state.opponentDefending : state.playerDefending;
  if (targetDefending) damage *= 0.55;

  const mitigation = target.stats.def * 0.35;
  damage = Math.max(3, Math.round(damage - mitigation));

  if (isPlayer) {
    state.opponentHp = Math.max(0, state.opponentHp - damage);
  } else {
    state.playerHp = Math.max(0, state.playerHp - damage);
  }

  const actionLabel = action === 'skill' ? SKILL_NAMES[actor.element] : ACTION_LABELS[action];
  let elemNote = '';
  if (elemMult > 1) elemNote = ' 属性克制，效果拔群！';
  if (elemMult < 1) elemNote = ' 属性被克制，威力减弱。';

  state.log.push(`⚔️ ${actorName}使出【${actionLabel}】，造成 ${damage} 点伤害！${elemNote}`);

  if (state.playerHp <= 0 || state.opponentHp <= 0) {
    state.finished = true;
    state.winner = state.playerHp > 0 ? 'player' : state.opponentHp > 0 ? 'opponent' : 'draw';
    if (state.winner === 'player') state.log.push(`🎉 ${playerPet.name} 赢得了胜利！`);
    else if (state.winner === 'opponent') state.log.push(`😿 ${opponent.name} 赢得了胜利……`);
    else state.log.push('🤝 双方同时倒下，平局！');
  }
}

export function battleRewards(state, playerPet, opponent) {
  const won = state.winner === 'player';
  const baseExp = 20 + opponent.level * 8;
  const expGain = won ? baseExp : Math.round(baseExp * 0.35);
  const eloDelta = eloChange(playerPet.elo, opponent.elo, won);
  return { won, expGain, eloDelta };
}

export { ACTION_LABELS, SKILL_NAMES };
