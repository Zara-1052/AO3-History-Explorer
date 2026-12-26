// src/components/Navigation/TabBar.tsx
import { useMemo } from 'react';
import { Container } from '../common/Container';
import { Icon } from '../common/Icon';
import { useData } from '../../context/DataContext';
import { totals } from '../../utils/dataProcessing';

const tabs = [
  { id: 'table', label: 'Table view', icon: 'table' },
  { id: 'stats', label: 'Statistics', icon: 'chart-bar' },
  { id: 'visualizations', label: 'Visualizations', icon: 'chart-pie' },
] as const;

export function TabBar() {
  const { activeTab, setActiveTab, works, summaryWorks } = useData();
  const { count, words, visits } = useMemo(() => totals(summaryWorks), [summaryWorks]);
  if (!works.length) return null;

  return (
    <div className="tab-strip border-b">
      <Container className="flex flex-wrap items-center justify-between gap-x-5">
        <nav className="tabs flex" aria-label="History views">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}>
              <Icon icon={tab.icon} size="sm" />
              {tab.label}
            </button>
          ))}
        </nav>
        <p className="totals">
          <span><b>{count.toLocaleString()}</b> {count === 1 ? 'work' : 'works'}</span>
          <span><b>{words.toLocaleString()}</b> words</span>
          <span><b>{visits.toLocaleString()}</b> visits</span>
          {summaryWorks.length > count && <span>{summaryWorks.length - count} deleted</span>}
        </p>
      </Container>
    </div>
  );
}
