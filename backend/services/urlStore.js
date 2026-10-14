const urlStore = new Map();

export function saveUrl(shortCode, longUrl) {
  urlStore.set(shortCode, longUrl);
}

export function getUrl(shortCode) {
  return urlStore.get(shortCode);
}