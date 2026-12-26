// tests/columns.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { choices, filterWorks, sortWorks } from '../src/utils/columns.ts';

function work(fandom, pairing, kudos) {
  return {
    fandoms: [{ name: fandom }],
    rating: 'General Audiences',
    category: 'F/F, Gen',
    tags: { relationships: [{ name: pairing }] },
    stats: { kudos },
  };
}

const works = [
  work('Doctor Who', 'A/B', 98),
  work('Doctor Who', 'A/B', 1400),
  work('Doctor Who', 'C/D', 2200),
  work('Sherlock Holmes', 'E/F', 5000),
];

test('filter by fandom, rating and pairing before sorting kudos numerically', () => {
  const matches = filterWorks(works, '', {
    fandoms: { include: ['Doctor Who'] },
    rating: { include: ['General Audiences'] },
    category: { include: ['F/F'] },
    relationships: { include: ['A/B'] },
  });
  const sorted = sortWorks(matches, { key: 'kudos', direction: 'desc' });
  assert.deepEqual(sorted.map(row => row.stats.kudos), [1400, 98]);
  assert.equal(matches[0].stats.kudos, 98);
});

test('pairing choices preserve excluded values outside the selected fandom', () => {
  const matches = filterWorks(works, '', { fandoms: { include: ['Doctor Who'] } });
  assert.deepEqual(choices(matches, 'relationships'), ['A/B', 'C/D']);
  assert.deepEqual(choices(matches, 'relationships', { exclude: ['E/F'] }), ['A/B', 'C/D', 'E/F']);
});

test('ranges include both endpoints and exclusions override a matching category', () => {
  const filters = {
    kudos: { min: '98', max: '1400' },
    category: { include: ['F/F', 'Gen'], requireAll: true },
  };
  assert.deepEqual(filterWorks(works, '', filters), works.slice(0, 2));
  filters.category = { include: ['F/F'], exclude: ['Gen'] };
  assert.deepEqual(filterWorks(works, '', filters), []);
});

test('incomplete and unknown works never pass a complete-only filter', () => {
  const rows = ['Complete Work', 'Incomplete', 'Unknown'].map(completion => ({ completion }));
  assert.deepEqual(filterWorks(rows, '', { status: { include: ['Complete'] } }), [rows[0]]);
  assert.deepEqual(filterWorks(rows, '', { status: { include: ['WIP'] } }), [rows[1]]);
});
