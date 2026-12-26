// src/utils/columns.ts
import type { WorkData } from '../types/AO3Types';

export function isDeletedWork(work: WorkData) {
  return work.id === '' && work.url === null && work.authorUrl === null &&
    ((work.title === 'Unknown Title' && work.author === 'Anonymous') ||
     (work.title === 'Deleted Work' && work.author === 'Unknown')) &&
    work.fandoms.length === 0 && work.stats.wordCount === 0 &&
    work.userStats.lastVisited === 'Unknown' && work.rating === 'Unknown' &&
    work.category === 'Unknown' && work.completion === 'Unknown';
}

function status(work: WorkData) {
  if (/^complete(d)?( work)?$/i.test(work.completion)) return 'Complete';
  if (/^(work in progress|wip|incomplete)/i.test(work.completion)) return 'WIP';
  return work.completion || 'Unknown';
}

type Column = {
  label: string;
  width: number;
  kind: 'text' | 'list' | 'number' | 'date';
  value: (work: WorkData) => string | string[] | number;
};

const names = (items: WorkData['fandoms']) => items.map(item => item.name);

export const columns = {
  title: { label: 'Title', width: 310, kind: 'text', value: w => isDeletedWork(w) ? 'Deleted Work' : w.title },
  author: { label: 'Author', width: 160, kind: 'text', value: w => isDeletedWork(w) ? 'Unknown' : w.author },
  words: { label: 'Words', width: 108, kind: 'number', value: w => w.stats.wordCount },
  visits: { label: 'Visits', width: 90, kind: 'number', value: w => w.userStats.visits },
  visited: { label: 'Last visited', width: 142, kind: 'date', value: w => w.userStats.lastVisited },
  updated: { label: 'Last updated', width: 148, kind: 'date', value: w => w.stats.publishDate ?? '' },
  rating: { label: 'Rating', width: 119, kind: 'text', value: w => w.rating },
  status: { label: 'Status', width: 120, kind: 'text', value: status },
  fandoms: { label: 'Fandoms', width: 220, kind: 'list', value: w => names(w.fandoms) },
  category: { label: 'Category', width: 140, kind: 'list', value: w => w.category.split(',').map(c => c.trim()) },
  relationships: { label: 'Relationships', width: 250, kind: 'list', value: w => names(w.tags.relationships) },
  characters: { label: 'Characters', width: 220, kind: 'list', value: w => names(w.tags.characters) },
  tags: { label: 'Additional tags', width: 260, kind: 'list', value: w => names(w.tags.freeforms) },
  warnings: { label: 'Warnings', width: 230, kind: 'list', value: w => names(w.tags.warnings) },
  kudos: { label: 'Kudos', width: 105, kind: 'number', value: w => w.stats.kudos },
  bookmarks: { label: 'Bookmarks', width: 144, kind: 'number', value: w => w.stats.bookmarks },
  comments: { label: 'Comments', width: 140, kind: 'number', value: w => w.stats.comments },
  hits: { label: 'Hits', width: 108, kind: 'number', value: w => w.stats.hits },
  language: { label: 'Language', width: 150, kind: 'text', value: w => w.stats.language ?? '' },
  chapters: { label: 'Chapters', width: 130, kind: 'text', value: w => w.stats.chapters ?? '' },
  series: { label: 'Series', width: 210, kind: 'text', value: w => w.series?.name ?? '' },
  id: { label: 'Work ID', width: 140, kind: 'text', value: w => w.id },
} satisfies Record<string, Column>;

export type Field = keyof typeof columns;
export const fields = Object.keys(columns) as Field[];
export const defaultColumns: Field[] = ['title', 'author', 'words', 'visits', 'visited', 'updated', 'rating', 'status'];
export interface SortConfig {
  key: Field;
  direction: 'asc' | 'desc';
}

export interface ColumnFilter {
  include?: string[];
  exclude?: string[];
  requireAll?: boolean;
  contains?: string;
  excludesText?: string;
  min?: string;
  max?: string;
}
export type Filters = Partial<Record<Field, ColumnFilter>>;

export function hasFilter(rule: ColumnFilter) {
  return Boolean(rule.include?.length || rule.exclude?.length || rule.min || rule.max ||
    rule.contains?.trim() || rule.excludesText?.trim());
}

export function choices(works: WorkData[], field: Field, selected?: ColumnFilter) {
  const column = columns[field];
  if (column.kind === 'number' || column.kind === 'date') return [];
  // Keep prior selections editable even after another filter rules them out.
  const unique = new Set([...(selected?.include ?? []), ...(selected?.exclude ?? [])]);
  for (const work of works) {
    const value = column.value(work);
    if (Array.isArray(value)) value.forEach(item => unique.add(item));
    else if (value) unique.add(value);
  }
  return [...unique].sort();
}

// AO3 displays calendar dates. Compare the day itself, regardless of local time zone.
function day(value: string) {
  const iso = /^\d{4}-\d\d-\d\d/.exec(value);
  const date = Date.parse(iso ? iso[0] : value + ' UTC');
  return Number.isFinite(date) ? date : null;
}

function predicate(field: Field, rule: ColumnFilter) {
  const column = columns[field];
  if (column.kind === 'number' || column.kind === 'date') {
    const parse = column.kind === 'date' ? day : Number;
    const min = rule.min ? parse(rule.min) : -Infinity;
    const max = rule.max ? parse(rule.max) : Infinity;
    return (work: WorkData) => {
      const raw = column.value(work);
      if (raw == null) return false;
      const value = typeof raw === 'number' ? raw : day(raw);
      return value != null && min != null && max != null && value >= min && value <= max;
    };
  }

  const includedValues = rule.include ?? [];
  const include = new Set(includedValues);
  const exclude = new Set(rule.exclude);
  const requiredText = rule.contains?.trim().toLowerCase();
  const forbiddenText = rule.excludesText?.trim().toLowerCase();
  return (work: WorkData) => {
    const raw = column.value(work);
    const values = Array.isArray(raw) ? raw : [raw];
    if (requiredText && !values.some(v => v.toLowerCase().includes(requiredText))) return false;
    if (forbiddenText && values.some(v => v.toLowerCase().includes(forbiddenText))) return false;
    if (values.some(value => exclude.has(value))) return false;
    if (!include.size) return true;
    if (rule.requireAll) return includedValues.every(value => values.includes(value));
    return values.some(value => include.has(value));
  };
}

export function filterWorks(works: WorkData[], search: string, filters: Filters) {
  const tests = fields.flatMap(field => {
    const rule = filters[field];
    return rule && hasFilter(rule) ? [predicate(field, rule)] : [];
  });
  const term = search.trim().toLowerCase();
  if (!term && !tests.length) return works;

  const contains = ({ name }: { name: string }) => name.toLowerCase().includes(term);
  return works.filter(work => {
    if (!tests.every(test => test(work))) return false;
    return !term || work.title.toLowerCase().includes(term) ||
      work.author.toLowerCase().includes(term) || work.fandoms.some(contains) ||
      work.tags.relationships.some(contains) || work.tags.characters.some(contains) ||
      work.tags.freeforms.some(contains) || work.tags.warnings.some(contains) ||
      work.series?.name.toLowerCase().includes(term);
  });
}

const alphabet = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function sortWorks(works: WorkData[], { key, direction }: SortConfig) {
  const sign = direction === 'asc' ? 1 : -1;
  const column = columns[key];
  if (column.kind === 'number') {
    const value = column.value;
    return [...works].sort((a, b) => {
      const left = value(a);
      const right = value(b);
      if (left == null || right == null) return Number(left == null) - Number(right == null);
      return sign * (left - right);
    });
  }

  // Compute dates and joined tag lists once per row, outside the comparison loop.
  const rows = works.map(work => {
    const raw = column.value(work);
    const text = Array.isArray(raw) ? raw.join(', ') : raw;
    const value = column.kind === 'date' ? day(text) : text;
    return { work, value };
  });
  rows.sort(({ value: a }, { value: b }) => {
    if (a === null || b === null) return Number(a === null) - Number(b === null);
    if (typeof a === 'number' && typeof b === 'number') return sign * (a - b);
    return sign * alphabet.compare(String(a), String(b));
  });
  return rows.map(row => row.work);
}
