// src/components/ExportSection/ExportButtons.tsx
import { useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { Dialog } from '../common/Dialog';
import { useData } from '../../context/DataContext';

export function ExportButtons() {
  const { works, sorted, filtered } = useData();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const entries = all || !filtered ? works : sorted;

  async function download(format: 'Excel' | 'CSV' | 'JSON') {
    setError('');
    setBusy(true);
    try {
      const exports = await import('../../utils/exportUtils');
      await exports[`exportTo${format}`](entries);
      setOpen(false);
    } catch {
      setError('Could not download the file. Check your connection and browser permissions, then try again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button className="control export" disabled={busy} onClick={() => {
      setAll(!sorted.length);
      setError('');
      setOpen(true);
    }}><FiDownload />{busy ? 'Exporting…' : 'Export'}</button>
    {open && <Dialog title="Export history" close={() => setOpen(false)}>
      {filtered && <select className="w-full mb-3" aria-label="Export scope" value={all ? 'all' : 'matches'}
        onChange={e => setAll(e.target.value === 'all')} disabled={busy}>
        <option value="matches" disabled={!sorted.length}>Matching entries ({sorted.length})</option>
        <option value="all">All entries ({works.length})</option>
      </select>}
      <p className="muted mb-4">Download {entries.length.toLocaleString()} entries across all pages. Each format keeps its usual fields regardless of which columns are visible.</p>
      <div className="flex flex-wrap gap-2">
        {(['Excel', 'CSV', 'JSON'] as const).map(format =>
          <button key={format} className="control" disabled={busy} onClick={() => download(format)}>
            <FiDownload />{format}
          </button>)}
      </div>
      {error && <p role="alert" className="mt-3">{error}</p>}
    </Dialog>}
  </>;
}
