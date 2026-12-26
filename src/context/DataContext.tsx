// src/context/DataContext.tsx
import { createContext, useState, ReactNode, useContext, useMemo } from 'react';
import type { WorkData } from '../types/AO3Types';
import { filterWorks, sortWorks, defaultColumns, fields, type Field, type Filters, type SortConfig } from '../utils/columns';

function loadColumns(): Field[] {
  try {
    const saved = JSON.parse(localStorage.getItem('historyColumns') ?? 'null');
    if (Array.isArray(saved) && saved[0] === 'title' && saved.every(field => fields.includes(field))) {
      return [...new Set<Field>(saved)];
    }
  } catch {
    // Storage may be disabled or contain settings from a different version.
  }
  return defaultColumns;
}

function useHistoryState() {
  const [works, setWorks] = useState<WorkData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'visits', direction: 'desc' });
  const [filterField, setFilterField] = useState<Field | null>(null);
  const [filters, setFilters] = useState<Filters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, selectTab] = useState<'table' | 'stats' | 'visualizations'>('table');
  const [showAll, setShowAll] = useState(true);
  const [visible, setVisible] = useState(loadColumns);

  function setActiveTab(tab: typeof activeTab) {
    // Start each visit from the table with the full history. Keep the same
    // selection when comparing statistics with their visualizations.
    if (tab === 'table') setShowAll(true);
    selectTab(tab);
  }

  function setVisibleColumns(next: Field[]) {
    setVisible(next);
    try {
      localStorage.setItem('historyColumns', JSON.stringify(next));
    } catch {
      // The layout still works for this session.
    }
  }

  const matches = useMemo(() => filterWorks(works, searchTerm, filters), [works, searchTerm, filters]);
  const sorted = useMemo(() => sortWorks(matches, sortConfig), [matches, sortConfig]);
  const filtered = matches !== works;
  const summaryWorks = activeTab !== 'table' && showAll ? works : matches;

  return {
    works, setWorks, isLoading, setIsLoading, error, setError,
    filterField, setFilterField, sortConfig, setSortConfig, filters, setFilters, searchTerm, setSearchTerm,
    activeTab, setActiveTab, visible, setVisibleColumns, matches, sorted, filtered,
    showAll, setShowAll, summaryWorks,
  };
}

const DataContext = createContext<ReturnType<typeof useHistoryState> | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const value = useHistoryState();
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
}
