import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  MAX_RECENT_SEARCHES,
  addRecentSearch,
  loadRecentSearches,
  removeRecentSearch,
  saveRecentSearches,
} from './recentSearches';

describe('Recent Searches Utility (Last 3 Queries)', () => {
  it('stores up to 3 most recent queries and drops the oldest', () => {
    let list: string[] = [];
    list = addRecentSearch(list, 'scholarship');
    list = addRecentSearch(list, 'software');
    list = addRecentSearch(list, 'agritech');
    assert.deepEqual(list, ['agritech', 'software', 'scholarship']);

    list = addRecentSearch(list, 'founders');
    assert.equal(list.length, MAX_RECENT_SEARCHES);
    assert.deepEqual(list, ['founders', 'agritech', 'software']);
  });

  it('deduplicates case-insensitively and promotes repeated searches to the front', () => {
    const initial = ['software', 'scholarship', 'agritech'];
    const next = addRecentSearch(initial, '  SCHOLARSHIP  ');
    assert.deepEqual(next, ['SCHOLARSHIP', 'software', 'agritech']);
  });

  it('ignores blank or 1-character queries', () => {
    const initial = ['software'];
    assert.deepEqual(addRecentSearch(initial, '   '), ['software']);
    assert.deepEqual(addRecentSearch(initial, 'a'), ['software']);
  });

  it('removes a specific query cleanly and persists to storage', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    const saved = addRecentSearch(['software', 'agritech'], 'fellowship');
    saveRecentSearches(saved, storage);
    assert.deepEqual(loadRecentSearches(storage), [
      'fellowship',
      'software',
      'agritech',
    ]);

    const afterRemove = removeRecentSearch(saved, 'Software');
    assert.deepEqual(afterRemove, ['fellowship', 'agritech']);
  });
});
