// src/components/Stats/StatisticsPanel.tsx
import { useMemo } from 'react';
import { ArchiveLink } from '../common/ArchiveLink';
import { useData } from '../../context/DataContext';
import type { Ranking } from '../../types/AO3Types';
import { generateStats } from '../../utils/dataProcessing';

function Rankings({ title, items }: { title: string; items: Ranking[] }) {
  return <section className="ao3-card p-5">
    <h3>{title}</h3>
    {!items.length && <p className="muted mt-2">No entries in this selection.</p>}
    <ol className="rankings mt-3">
      {items.map(({ name, url, count }, index) => (
        <li key={name} className="flex items-center gap-3 border-t">
          <span className="muted w-5 text-right">{index + 1}</span>
          <div className="grow min-w-0"><ArchiveLink label={name} path={url} copy /></div>
          <span className="shrink-0">{count.toLocaleString()} {count === 1 ? 'work' : 'works'}</span>
        </li>
      ))}
    </ol>
  </section>;
}

export function StatisticsPanel() {
  const { summaryWorks } = useData();
  const stats = useMemo(() => generateStats(summaryWorks), [summaryWorks]);
  const work = stats.mostVisitedWork;
  if (!work) return <p>No available works in this selection.</p>;
  return (
    <div className="space-y-4">
      <section className="ao3-card p-5">
        <h2>Reading totals</h2>
        <dl className="grid grid-cols-2 lg:grid-cols-5 gap-3 py-4">
          {Object.entries({
            'Works': stats.totalWorks,
            'Unique authors': stats.totalAuthors,
            'Words': stats.totalWordCount,
            'Words per work': stats.averageWordCount,
            'Visits': stats.totalVisits,
          }).map(([label, number]) => <div key={label}>
            <dt className="muted text-sm">{label}</dt>
            <dd className="text-xl font-semibold">{number.toLocaleString()}</dd>
          </div>)}
        </dl>
        <div className="flex flex-wrap gap-2 items-center border-t pt-3">
          <strong>Most visited</strong>
          <ArchiveLink label={work.title} path={work.url} copy />
          <span>({work.userStats.visits.toLocaleString()} visits)</span>
        </div>
        <p className="muted text-sm mt-2">Each work contributes its word count once, regardless of visits. Totals exclude deleted entries.</p>
      </section>
      <div className="grid lg:grid-cols-2 gap-4">
        <Rankings title="Top authors" items={stats.topAuthors} />
        <Rankings title="Top fandoms" items={stats.topFandoms} />
        <Rankings title="Top relationships" items={stats.topRelationships} />
        <Rankings title="Top tags" items={stats.topFreeformTags} />
      </div>
    </div>
  );
}
