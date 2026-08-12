const STORAGE_KEY = 'ai-pet-arena-save';

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeSave(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearSave() {
  localStorage.removeItem(STORAGE_KEY);
}
