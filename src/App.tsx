// src/App.tsx
import { lazy, Suspense, useState } from 'react';
import { FiGithub } from 'react-icons/fi';
import { github } from './utils/links';
import { ThemeProvider } from './context/ThemeContext';
import { DataProvider, useData } from './context/DataContext';
import { Container } from './components/common/Container';
import { Header } from './components/Layout/Header';
import { TabBar } from './components/Navigation/TabBar';
import { FileUpload } from './components/DataImport/FileUpload';
import { URLImport } from './components/DataImport/URLImport';
import { WorksTable } from './components/DataTable/WorksTable';
import { StatisticsPanel } from './components/Stats/StatisticsPanel';
import { FilterPanel } from './components/DataTable/FilterPanel';
import { ExportButtons } from './components/ExportSection/ExportButtons';

function loadCharts() {
  return lazy(() => import('./components/Visualization/ChartPanel').catch(() => ({
    default: () => <p role="alert">Could not load the charts. Check your connection and reopen Visualizations. Your history is still here.</p>,
  })));
}

function Visualizations() {
  // Leaving and reopening this tab retries a failed chunk without reloading the history.
  const [ChartPanel] = useState(loadCharts);
  return <Suspense fallback={<p role="status">Loading charts…</p>}><ChartPanel /></Suspense>;
}

function AppContent() {
  const { activeTab, isLoading, error, works } = useData();

  return (
    <div className="min-h-screen flex flex-col bg-ao3-beige dark:bg-ao3-charcoal">
      <Header />
      
      {/* Hidden component that loads data from URL parameters */}
      <URLImport />
      
      <TabBar />
      
      <main className="flex-grow py-4">
        <Container>
          {isLoading && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md mb-6 text-blue-700 dark:text-blue-300">
              <p>Loading your data...</p>
            </div>
          )}
          
          {error && (
            <div role="alert" className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md mb-6 text-red-700 dark:text-red-300">
              <p className="font-medium">Error</p>
              <p>{error}</p>
            </div>
          )}
          
          {works.length === 0 ? (
            <div className="max-w-2xl mx-auto">
              {!isLoading && <FileUpload />}
            </div>
          ) : (
            <>
              <FilterPanel><ExportButtons /></FilterPanel>
              <div hidden={activeTab !== 'table'}><WorksTable /></div>
              {activeTab === 'stats' && <StatisticsPanel />}
              {activeTab === 'visualizations' && <Visualizations />}
            </>
          )}
        </Container>
      </main>
      
      <footer className="surface border-t py-5 text-sm">
        <Container className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p>AO3 History Explorer © {new Date().getFullYear()} · Developed by <a href={github} target="_blank" rel="noreferrer">Zara</a></p>
            <p className="muted text-xs mt-1">Unaffiliated with Archive of Our Own (AO3).</p>
          </div>
          <a className="inline-flex items-center gap-2" href={github + '/AO3-History-Explorer'} target="_blank" rel="noreferrer">
            <FiGithub aria-hidden /> View source
          </a>
        </Container>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </ThemeProvider>
  );
}

export default App;
