// src/components/Visualization/ChartPanel.tsx
import { useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { generateChartData } from '../../utils/dataProcessing';
import { Chart } from './Chart';
import { ArchiveLink } from '../common/ArchiveLink';

export default function ChartPanel() {
  const { summaryWorks } = useData();
  const charts = useMemo(() => generateChartData(summaryWorks), [summaryWorks]);
  const fandomLinks = useMemo(() => {
    const links = new Map<string, string>();
    summaryWorks.forEach(work => work.fandoms.forEach(fandom => links.set(fandom.name, fandom.url)));
    return links;
  }, [summaryWorks]);
  if (!charts.ratingDistribution.labels.length) return <p>No available works in this selection.</p>;

  const distributions = [
    { title: 'Top fandoms', data: charts.fandomDistribution, type: 'pie' },
    { title: 'Word count', data: charts.wordCountDistribution, type: 'bar' },
    { title: 'Categories', data: charts.categoryDistribution, type: 'doughnut' },
    { title: 'Ratings', data: charts.ratingDistribution, type: 'pie' },
  ] as const;

  return <>
    <p className="muted text-sm mb-3">A work can appear in several fandoms or categories. Counts exclude deleted entries.</p>
    <div className="grid lg:grid-cols-2 gap-4">
      {distributions.map(({ title, data, type }) => (
        <section key={title} className="ao3-card p-5 min-w-0">
          <h3 className="mb-3">{title}</h3>
          <Chart type={type} data={data} height={300} />
          <ul className="mt-3 text-sm">
            {data.labels.map((label, index) => <li key={label} className="flex justify-between items-center gap-2 py-1 border-t">
              <div className="grow min-w-0">
                {data === charts.fandomDistribution
                  ? <ArchiveLink label={label} path={fandomLinks.get(label)} copy />
                  : label}
              </div>
              <span>{data.datasets[0].data[index].toLocaleString()}</span>
            </li>)}
          </ul>
        </section>
      ))}
    </div>
  </>;
}
