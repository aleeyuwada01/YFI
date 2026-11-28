export const RECENT_SEARCHES_KEY = 'yfi_recent_opp_searches_v1';
export const MAX_RECENT_SEARCHES = 3;

/**
 * Normalizes a search query and prepends it to the recent searches list,
 * deduplicating case-insensitively and capping to `maxItems` (default 3).
 */
export function addRecentSearch(
  existing: readonly string[],
  rawQuery: string,
  maxItems = MAX_RECENT_SEARCHES
): string[] {
  const cleaned = rawQuery.trim().replace(/\s+/g, ' ');
  if (cleaned.length < 2) {
    return [...existing].slice(0, maxItems);
  }

  const lower = cleaned.toLowerCase();
  const deduped = existing.filter(
    (item) => item.trim().toLowerCase() !== lower
  );

  return [cleaned, ...deduped].slice(0, maxItems);
}

/**
 * Removes a query from the recent searches list (case-insensitive).
 */
export function removeRecentSearch(
  existing: readonly string[],
  queryToRemove: string
): string[] {
  const lower = queryToRemove.trim().toLowerCase();
  return existing.filter((item) => item.trim().toLowerCase() !== lower);
}

export function loadRecentSearches(
  storage?: Pick<Storage, 'getItem'>
): string[] {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return [];
  try {
    const raw = store.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length >= 2)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function saveRecentSearches(
  queries: readonly string[],
  storage?: Pick<Storage, 'setItem'>
): void {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(
      RECENT_SEARCHES_KEY,
      JSON.stringify(queries.slice(0, MAX_RECENT_SEARCHES))
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
