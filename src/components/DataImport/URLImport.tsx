// src/components/DataImport/URLImport.tsx
import { useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { validateWorkData } from '../../utils/dataProcessing';

export function URLImport() {
  const { setWorks, setError } = useData();

  useEffect(() => {
    const url = new URL(window.location.href);
    const encoded = url.searchParams.get('data');
    if (encoded === null) return;

    // The exporter inserts raw base64. URLSearchParams treats '+' as a space.
    url.searchParams.delete('data');
    window.history.replaceState(window.history.state, '', url);
    try {
      const binary = atob(encoded.replace(/ /g, '+'));
      const json = binary.trimStart().startsWith('%')
        ? decodeURIComponent(binary)
        : new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
      const data: unknown = JSON.parse(json);
      if (!validateWorkData(data)) throw new Error('Invalid history');
      setWorks(data);
    } catch {
      setError('Could not read the history link. Download JSON from the exporter and open the file here.');
    }
  }, [setWorks, setError]);

  return null;
}
