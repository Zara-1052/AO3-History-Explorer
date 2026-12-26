// src/components/DataTable/WorksTable.tsx
import { useRef, useState, useLayoutEffect, Fragment } from 'react';
import { useData } from '../../context/DataContext';
import type { WorkData } from '../../types/AO3Types';
import { columns, type Field } from '../../utils/columns';
import { Icon } from '../common/Icon';
import { ArchiveLink } from '../common/ArchiveLink';
import { TableHeader } from './TableHeader';

function Links({ items }: { items: WorkData['fandoms'] }) {
  return <>{items.map((item, index) => <Fragment key={index}>
    {index > 0 && ', '}<ArchiveLink label={item.name} path={item.url} />
  </Fragment>)}</>;
}

const ratings: Record<string, string> = {
  'Teen And Up Audiences': 'Teen+',
  'General Audiences': 'General',
};

function cell(work: WorkData, field: Field, separateFandoms: boolean) {
  switch (field) {
    case 'title':
      return <div className="work-info">
        <div className="work-title"><ArchiveLink label={columns.title.value(work)} path={work.url} copy /></div>
        {!separateFandoms && <div className="fandoms"><Links items={work.fandoms} /></div>}
      </div>;
    case 'author': return <ArchiveLink label={columns.author.value(work)} path={work.authorUrl} />;
    case 'series': return work.series ? <ArchiveLink label={work.series.name} path={work.series.url} /> : '–';
    case 'fandoms': return <Links items={work.fandoms} />;
    case 'relationships':
    case 'warnings':
    case 'characters': return <Links items={work.tags[field]} />;
    case 'tags': return <Links items={work.tags.freeforms} />;
    case 'rating': return <span className="rating" title={work.rating} data-rating={work.rating}>
      {Object.prototype.hasOwnProperty.call(ratings, work.rating) ? ratings[work.rating] : work.rating}
    </span>;
    case 'status': {
      const status = columns.status.value(work);
      return <span className="status" data-status={status}>{status}</span>;
    }
    default: {
      const value = columns[field].value(work);
      if (Array.isArray(value)) return value.join(', ');
      return value == null || value === '' ? '–' : value.toLocaleString();
    }
  }
}

export function WorksTable() {
  const { sorted, visible, works, sortConfig, setSortConfig } = useData();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const viewport = useRef<HTMLDivElement>(null);
  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const firstPage = Math.max(1, Math.min(page - 2, pages - 4));
  const start = (page - 1) * size;
  const rows = sorted.slice(start, start + size);
  const separateFandoms = visible.includes('fandoms');

  useLayoutEffect(() => setPage(1), [sorted, size]);
  useLayoutEffect(() => {
    if (viewport.current) viewport.current.scrollTop = 0;
  }, [page, sorted, size]);

  return (
    <section aria-label="Your reading history" className="ao3-card history">
      {!visible.includes(sortConfig.key) &&
        <button className="text-action text-sm m-3" onClick={() => setSortConfig({ key: 'title', direction: 'asc' })}>
          Sorted by hidden column {columns[sortConfig.key].label} ({sortConfig.direction}). Sort by title
        </button>}
      <div className="table-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Scrollable history">
        <table aria-label="Reading history">
          <colgroup>{visible.map(field => <col key={field} style={{ width: field === 'title' ? 'var(--title-width)' : columns[field].width }} />)}</colgroup>
          <TableHeader />
          <tbody>
            {rows.map((work, i) => (
              <tr key={start + i}>
                {visible.map(field => <td key={field} className={columns[field].kind}>{cell(work, field, separateFandoms)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-6">No matching works. Try clearing a filter or changing your search.</p>}
      </div>
      <div className="pagination flex flex-wrap items-center gap-3 justify-between px-4 py-2 border-t">
        <span>{rows.length ? start + 1 : 0}–{start + rows.length} of {sorted.length.toLocaleString()} entries
          {sorted.length !== works.length && ' (' + works.length.toLocaleString() + ' total)'}
        </span>
        <label>Rows per page
          <select className="ml-2" value={size} onChange={e => setSize(Number(e.target.value))}>
            {[10, 20, 50, 100].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
        {pages > 1 && <nav aria-label="Pages" className="flex items-center">
          <button className="action" disabled={page === 1} onClick={() => setPage(1)} aria-label="First page"><Icon icon="chevron-double-left" /></button>
          <button className="action" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><Icon icon="chevron-left" /></button>
          {Array.from({ length: Math.min(5, pages) }, (_, i) => firstPage + i).map(n =>
            <button key={n} className="action" aria-label={'Page ' + n} aria-current={page === n ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
          )}
          <button className="action" disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page"><Icon icon="chevron-right" /></button>
          <button className="action" disabled={page === pages} onClick={() => setPage(pages)} aria-label="Last page"><Icon icon="chevron-double-right" /></button>
        </nav>}
      </div>
    </section>
  );
}
