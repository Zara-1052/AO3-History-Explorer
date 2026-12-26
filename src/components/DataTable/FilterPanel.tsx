// src/components/DataTable/FilterPanel.tsx
import { useMemo, useState, type ReactNode } from 'react';
import { FiFilter, FiSearch, FiX } from 'react-icons/fi';
import { useData } from '../../context/DataContext';
import { choices, columns, fields, filterWorks, hasFilter, type ColumnFilter, type Field } from '../../utils/columns';
import { Dialog } from '../common/Dialog';
import { ColumnSettings } from './ColumnSettings';

function describe(rule: ColumnFilter) {
  return [
    rule.contains?.trim() && 'contains “' + rule.contains.trim() + '”',
    rule.excludesText?.trim() && 'excludes “' + rule.excludesText.trim() + '”',
    rule.include?.join(rule.requireAll ? ' and ' : ' or '),
    rule.exclude?.length && 'except ' + rule.exclude.join(', '),
    rule.min && '≥ ' + rule.min,
    rule.max && '≤ ' + rule.max,
  ].filter(Boolean).join(', ');
}

function Conditions({ field }: { field: Field }) {
  const { works, filters, setFilters, searchTerm } = useData();
  const [term, setTerm] = useState('');
  const [limit, setLimit] = useState(60);
  const rule = filters[field] ?? {};
  const column = columns[field];
  const items = useMemo(() => {
    if (column.kind === 'date' || column.kind === 'number') return [];
    // Ignore this column's own rule so checking one pairing leaves the others available.
    const otherFilters = { ...filters };
    delete otherFilters[field];
    const candidates = filterWorks(works, searchTerm, otherFilters);
    return choices(candidates, field, filters[field]);
  }, [works, searchTerm, field, column, filters]);
  const found = useMemo(() => {
    const query = term.toLowerCase();
    return query ? items.filter(item => item.toLowerCase().includes(query)) : items;
  }, [term, items]);

  function update(changes: ColumnFilter) {
    setFilters({ ...filters, [field]: { ...rule, ...changes } });
  }

  if (column.kind === 'date' || column.kind === 'number') {
    const date = column.kind === 'date';
    const reversed = rule.min && rule.max && (date ? rule.min > rule.max : +rule.min > +rule.max);
    return <>
      <div className="grid grid-cols-2 gap-3">
        {(['min', 'max'] as const).map(bound => (
          <label key={bound}>{bound === 'min' ? 'From' : 'To'}
            <input className="block w-full mt-1" type={date ? 'date' : 'number'} min={date ? undefined : 0}
              value={rule[bound] ?? ''} onChange={e => update({ [bound]: e.target.value })} />
          </label>
        ))}
      </div>
      <p className="mt-3 muted">{reversed ? 'The start must be at or below the end.' : 'Includes both limits. Leave either blank for no limit.'}</p>
    </>;
  }

  function toggle(mode: 'include' | 'exclude', value: string) {
    const other = mode === 'include' ? 'exclude' : 'include';
    const selected = rule[mode] ?? [];
    update({
      [mode]: selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value],
      [other]: rule[other]?.filter(v => v !== value),
    });
  }

  return <>
    <details className="mb-3" open={!!(rule.contains || rule.excludesText) || undefined}>
      <summary className="cursor-pointer">Text filters</summary>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <label>Contains
          <input type="search" className="w-full mt-1" value={rule.contains ?? ''} onChange={e => update({ contains: e.target.value })} />
        </label>
        <label>Doesn’t contain
          <input type="search" className="w-full mt-1" value={rule.excludesText ?? ''} onChange={e => update({ excludesText: e.target.value })} />
        </label>
      </div>
    </details>
    <input type="search" aria-label="Search values" className="w-full" placeholder={'Search ' + items.length.toLocaleString() + ' values'}
      value={term} onChange={e => { setTerm(e.target.value); setLimit(60); }} />
    {column.kind === 'list' && <label className="flex items-center gap-2 mt-3">
      <input type="checkbox" checked={!!rule.requireAll} onChange={e => update({ requireAll: e.target.checked })} />
      Require every included value
    </label>}
    <div className="choice-grid muted mt-3 border-b py-1"><span>Value</span><span>Include</span><span>Exclude</span></div>
    <div className="max-h-[36vh] overflow-auto">
      {found.slice(0, limit).map(item => (
        <div key={item} className="choice-grid border-b">
          <span className="break-words">{item}</span>
          {(['include', 'exclude'] as const).map(mode => (
            <label key={mode} className="block py-2 cursor-pointer">
              <input type="checkbox" aria-label={mode + ' ' + item} checked={rule[mode]?.includes(item) ?? false}
                onChange={() => toggle(mode, item)} />
            </label>
          ))}
        </div>
      ))}
      {!found.length && <p className="py-3 muted">No values found.</p>}
      {limit < found.length && <button className="text-action py-2" onClick={() => setLimit(limit + 60)}>Show more</button>}
    </div>
  </>;
}

export function FilterPanel({ children }: { children: ReactNode }) {
  const { filters, setFilters, searchTerm, setSearchTerm, filterField, setFilterField,
    activeTab, works, matches, filtered, showAll, setShowAll } = useData();
  const active = fields.filter(field => hasFilter(filters[field] ?? {}));

  function remove(field: Field) {
    const next = { ...filters };
    delete next[field];
    setFilters(next);
  }

  return (
    <section className="mb-4 text-sm" aria-label="History controls">
      <div className="toolbar flex flex-wrap items-center gap-2">
        <label className="relative grow basis-64">
          <FiSearch className="absolute left-3 top-3 muted" />
          <input type="search" aria-label="Search history" className="w-full pl-9" placeholder="Search titles, authors, fandoms, tags…"
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </label>
        <button className="control" onClick={() => setFilterField(active[0] ?? 'fandoms')}><FiFilter />Filters {active.length || ''}</button>
        {activeTab === 'table' ? <ColumnSettings /> : filtered && (
          <select aria-label="Summary scope" value={showAll ? 'all' : 'matches'} onChange={e => setShowAll(e.target.value === 'all')}>
            <option value="matches">Matching works</option>
            <option value="all">All works</option>
          </select>
        )}
        {children}
      </div>
      {filtered && <div className="flex flex-wrap items-center gap-2 mt-3">
        <span role="status">{matches.length.toLocaleString()} matching entries of {works.length.toLocaleString()}</span>
        {active.map(field => <div className="flex surface border rounded max-w-full items-center" key={field}>
          <button className="px-2 py-1 truncate" onClick={() => setFilterField(field)}>
            {columns[field].label} · {describe(filters[field]!)}
          </button>
          <button className="action" aria-label={'Remove ' + columns[field].label + ' filter'} onClick={() => remove(field)}><FiX /></button>
        </div>)}
        <button className="text-action" onClick={() => { setSearchTerm(''); setFilters({}); }}>Clear all</button>
      </div>}
      {filterField && <Dialog title="Filter history" close={() => setFilterField(null)}
        footer={<button className="text-action" onClick={() => remove(filterField)}>Clear this column</button>}>
        <p role="status" className="mb-3">{matches.length.toLocaleString()} matching entries. Filters on different columns must all match.</p>
        <select className="w-full mb-3" aria-label="Filter column" value={filterField} onChange={e => setFilterField(e.target.value as Field)}>
          {fields.map(field => <option value={field} key={field}>{columns[field].label}{active.includes(field) && ' (filtered)'}</option>)}
        </select>
        <Conditions field={filterField} key={filterField} />
      </Dialog>}
    </section>
  );
}
