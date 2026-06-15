const cache = new Map();

export const getCached = (key, ttlMs = 60000) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > ttlMs) {
    cache.delete(key);
    return null;
  }
  return entry.data;
};

export const setCached = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

export const clearCache = (key) => {
  cache.delete(key);
};