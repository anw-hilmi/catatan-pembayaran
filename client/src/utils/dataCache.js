const cache = new Map();
const pendingRequests = new Map();
const revisions = new Map();
let cacheGeneration = 0;

export const DATA_CACHE_KEYS = {
  activeTransactions: "transactions:active",
  deletedTransactions: "transactions:deleted",
  guruTransactions: "transactions:guru",
  accounts: "accounts",
};

export const hasCachedData = (key) => cache.has(key);

export const getCachedData = (key) => cache.get(key);

export function fetchCachedData(key, fetcher) {
  if (cache.has(key)) return Promise.resolve(cache.get(key));
  if (pendingRequests.has(key)) return pendingRequests.get(key);

  const generation = cacheGeneration;
  const revision = revisions.get(key) || 0;
  let request;
  request = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      if (
        generation === cacheGeneration &&
        revision === (revisions.get(key) || 0)
      ) {
        cache.set(key, data);
      }
      return data;
    })
    .finally(() => {
      if (pendingRequests.get(key) === request) {
        pendingRequests.delete(key);
      }
    });

  pendingRequests.set(key, request);
  return request;
}

export function setCachedData(key, data) {
  revisions.set(key, (revisions.get(key) || 0) + 1);
  cache.set(key, data);
}

export function updateCachedData(key, updater, fallbackValue) {
  if (!cache.has(key) && fallbackValue === undefined) return undefined;
  const current = cache.has(key) ? cache.get(key) : fallbackValue;
  const updated = updater(current);
  setCachedData(key, updated);
  return updated;
}

export function clearCachedData() {
  cacheGeneration += 1;
  cache.clear();
  pendingRequests.clear();
  revisions.clear();
}
