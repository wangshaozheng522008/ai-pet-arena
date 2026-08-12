import { ELEMENTS, dominantPersonality } from './pet.js';

const OPPONENT_NAMES = [
  '小火球', '碧波灵', '叶刃侠', '闪雷兽', '赤焰狐', '冰鳞蛟',
  '藤妖姬', '电光鼠', '焰尾猫', '潮涌龟', '翠风鸟', '雷角鹿',
  '炽羽鹰', '水灵精', '荆棘狼', '霹雳猿', '熔岩犬', '海星灵'
];

export function generateOpponent(playerPet) {
  const elements = Object.keys(ELEMENTS);
  const element = elements[Math.floor(Math.random() * elements.length)];
  const levelVariance = Math.floor(Math.random() * 3) - 1;
  const level = Math.max(1, playerPet.level + levelVariance);
  const eloDiff = Math.floor(Math.random() * 80) - 40;
  const opponentElo = Math.max(800, playerPet.elo + eloDiff);

  const scale = 1 + (level - 1) * 0.12;
  const personality = randomPersonality();

  return {
    name: OPPONENT_NAMES[Math.floor(Math.random() * OPPONENT_NAMES.length)],
    element,
    level,
    elo: opponentElo,
    personality,
    dominantTrait: dominantPersonality(personality),
    stats: {
      hp: Math.round(90 * scale + opponentElo / 50),
      atk: Math.round(18 * scale + opponentElo / 200),
      def: Math.round(14 * scale + opponentElo / 250),
      spd: Math.round(16 * scale + opponentElo / 220)
    },
    isAI: true
  };
}

function randomPersonality() {
  const traits = ['活泼', '沉稳', '勇敢', '温柔', '狡黠'];
  const result = {};
  let remaining = 100;
  traits.forEach((trait, i) => {
    if (i === traits.length - 1) {
      result[trait] = remaining;
    } else {
      const val = Math.floor(Math.random() * (remaining / 2)) + 5;
      result[trait] = val;
      remaining -= val;
    }
  });
  return result;
}

export function aiChooseAction(opponent, battleState, playerLastAction) {
  const trait = opponent.dominantTrait;
  const hpRatio = battleState.opponentHp / battleState.opponentMaxHp;
  const playerHpRatio = battleState.playerHp / battleState.playerMaxHp;

  if (hpRatio < 0.25 && trait !== '勇敢') {
    return Math.random() < 0.6 ? 'defend' : 'skill';
  }

  if (trait === '勇敢') {
    return Math.random() < 0.5 ? 'attack' : 'skill';
  }
  if (trait === '沉稳') {
    if (playerLastAction === 'attack') return Math.random() < 0.55 ? 'defend' : 'attack';
    return 'attack';
  }
  if (trait === '狡黠') {
    if (playerLastAction === 'defend') return 'skill';
    if (playerLastAction === 'skill') return 'defend';
    return Math.random() < 0.4 ? 'skill' : 'attack';
  }
  if (trait === '温柔') {
    return hpRatio < playerHpRatio ? 'defend' : 'attack';
  }
  return ['attack', 'skill', 'defend'][Math.floor(Math.random() * 3)];
}

export function elementMultiplier(attackerElement, defenderElement) {
  const info = ELEMENTS[attackerElement];
  if (!info) return 1;
  if (info.strong === defenderElement) return 1.35;
  if (info.weak === defenderElement) return 0.75;
  return 1;
}

export function personalityBattleBonus(trait, action) {
  const map = {
    勇敢: { attack: 1.12, skill: 1.05, defend: 0.95 },
    沉稳: { attack: 0.95, skill: 1.0, defend: 1.15 },
    活泼: { attack: 1.05, skill: 1.1, defend: 0.9 },
    温柔: { attack: 0.9, skill: 1.0, defend: 1.1 },
    狡黠: { attack: 1.0, skill: 1.18, defend: 1.05 }
  };
  return map[trait]?.[action] || 1;
}

export function eloChange(playerElo, opponentElo, won) {
  const k = 32;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actual = won ? 1 : 0;
  return Math.round(k * (actual - expected));
}

export function aiCommentary(trait, event) {
  const lines = {
    活泼: { start: '对手蹦蹦跳跳地冲了过来！', win: '它开心地转了个圈～', lose: '呜呜，下次一定赢回来！' },
    沉稳: { start: '对手冷静地分析着战局……', win: '它微微点头，表示认可。', lose: '它沉默地退到了一旁。' },
    勇敢: { start: '对手毫不畏惧地正面迎战！', win: '它高举爪子庆祝胜利！', lose: '它咬牙说：我还会回来的！' },
    温柔: { start: '对手友好地打了个招呼～', win: '它轻声说：打得不错哦。', lose: '它安慰你说：已经很棒了。' },
    狡黠: { start: '对手露出了意味深长的微笑……', win: '它眨了眨眼：承让啦～', lose: '它偷偷记下了你的招式。' }
  };
  return lines[trait]?.[event] || '';
}
