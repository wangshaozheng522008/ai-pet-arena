export const ELEMENTS = {
  fire: { name: '烈焰', emoji: '🔥', color: '#E85D4E', strong: 'grass', weak: 'water' },
  water: { name: '碧波', emoji: '💧', color: '#2A9D8F', strong: 'fire', weak: 'grass' },
  grass: { name: '翠叶', emoji: '🌿', color: '#52B788', strong: 'water', weak: 'fire' },
  electric: { name: '雷鸣', emoji: '⚡', color: '#F4A261', strong: 'water', weak: 'grass' }
};

export const PERSONALITY_TRAITS = ['活泼', '沉稳', '勇敢', '温柔', '狡黠'];

const BASE_STATS = { hp: 100, atk: 20, def: 15, spd: 18 };

export function createPet({ name, element }) {
  const stats = { ...BASE_STATS };
  return {
    name: name.trim().slice(0, 12) || '小灵',
    element,
    level: 1,
    exp: 0,
    stats,
    mood: 80,
    hunger: 70,
    energy: 100,
    personality: { 活泼: 20, 沉稳: 20, 勇敢: 20, 温柔: 20, 狡黠: 20 },
    wins: 0,
    losses: 0,
    elo: 1000,
    createdAt: Date.now(),
    lastCareAt: 0,
    dailyStreak: 1,
    lastLoginDate: new Date().toDateString()
  };
}

export function expToNextLevel(level) {
  return 50 + level * 30;
}

export function dominantPersonality(personality) {
  return Object.entries(personality).sort((a, b) => b[1] - a[1])[0][0];
}

export function applyCare(pet, action) {
  const now = Date.now();
  const cooldown = 8000;
  if (now - pet.lastCareAt < cooldown) {
    return { ok: false, message: '灵宠需要休息一下，稍后再来吧～' };
  }

  const updates = { lastCareAt: now };
  const personalityDelta = {};

  switch (action) {
    case 'feed':
      updates.hunger = Math.min(100, pet.hunger + 25);
      updates.mood = Math.min(100, pet.mood + 5);
      personalityDelta.温柔 = 3;
      break;
    case 'play':
      updates.mood = Math.min(100, pet.mood + 20);
      updates.energy = Math.max(0, pet.energy - 10);
      updates.hunger = Math.max(0, pet.hunger - 8);
      personalityDelta.活泼 = 4;
      break;
    case 'train':
      if (pet.energy < 20) return { ok: false, message: '体力不足，先让灵宠休息一下吧！' };
      updates.energy = Math.max(0, pet.energy - 20);
      updates.hunger = Math.max(0, pet.hunger - 10);
      personalityDelta.勇敢 = 4;
      personalityDelta.沉稳 = 2;
      break;
    case 'rest':
      updates.energy = Math.min(100, pet.energy + 35);
      updates.mood = Math.min(100, pet.mood + 8);
      personalityDelta.沉稳 = 3;
      break;
    default:
      return { ok: false, message: '未知操作' };
  }

  const next = { ...pet, ...updates };
  next.personality = adjustPersonality(pet.personality, personalityDelta);
  return { ok: true, pet: next, message: careMessage(action) };
}

function adjustPersonality(current, delta) {
  const next = { ...current };
  let total = 0;
  for (const [trait, value] of Object.entries(delta)) {
    next[trait] = Math.min(100, (next[trait] || 0) + value);
  }
  for (const trait of PERSONALITY_TRAITS) total += next[trait] || 0;
  if (total > 100) {
    const scale = 100 / total;
    for (const trait of PERSONALITY_TRAITS) next[trait] = Math.round((next[trait] || 0) * scale);
  }
  return next;
}

function careMessage(action) {
  const messages = {
    feed: '灵宠开心地享用了美食！',
    play: '你们一起玩耍，感情更深了～',
    train: '训练完成，战斗力提升了！',
    rest: '灵宠美美地睡了一觉，精神饱满！'
  };
  return messages[action];
}

export function levelUpIfNeeded(pet) {
  let next = { ...pet };
  let leveled = false;
  while (next.exp >= expToNextLevel(next.level)) {
    next.exp -= expToNextLevel(next.level);
    next.level += 1;
    next.stats = {
      hp: next.stats.hp + 12,
      atk: next.stats.atk + 3,
      def: next.stats.def + 2,
      spd: next.stats.spd + 2
    };
    leveled = true;
  }
  return { pet: next, leveled };
}

export function battleReady(pet) {
  if (pet.energy < 15) return { ok: false, reason: '体力不足（需要 15 点）' };
  if (pet.hunger < 20) return { ok: false, reason: '太饿了，先喂食吧！' };
  if (pet.mood < 15) return { ok: false, reason: '心情低落，先陪它玩一会儿吧！' };
  return { ok: true };
}

export function afterBattle(pet, won, expGain) {
  const next = {
    ...pet,
    exp: pet.exp + expGain,
    energy: Math.max(0, pet.energy - 15),
    hunger: Math.max(0, pet.hunger - 12),
    mood: Math.min(100, pet.mood + (won ? 10 : -5)),
    wins: pet.wins + (won ? 1 : 0),
    losses: pet.losses + (won ? 0 : 1)
  };
  return levelUpIfNeeded(next);
}

export function tickDaily(pet) {
  const today = new Date().toDateString();
  if (pet.lastLoginDate === today) return pet;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const streak = pet.lastLoginDate === yesterday.toDateString() ? pet.dailyStreak + 1 : 1;
  return {
    ...pet,
    lastLoginDate: today,
    dailyStreak: streak,
    hunger: Math.max(0, pet.hunger - 15),
    mood: Math.max(0, pet.mood - 10),
    energy: Math.min(100, pet.energy + 20)
  };
}
