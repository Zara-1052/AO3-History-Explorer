// src/components/DataImport/FileUpload.tsx
import React, { useState, useRef } from 'react';
import { exporter } from '../../utils/links';
import { FiLock } from 'react-icons/fi';
import { Icon } from '../common/Icon';
import { useData } from '../../context/DataContext';
import { validateWorkData } from '../../utils/dataProcessing';

export const FileUpload: React.FC = () => {
  const { setWorks, setIsLoading, setError } = useData();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File) => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          throw new Error('Failed to read file content');
        }

        const jsonData = JSON.parse(result);

        // Validate the structure of the imported data
        if (!validateWorkData(jsonData)) {
          throw new Error('Invalid data structure');
        }

        setWorks(jsonData);
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to parse JSON file:', err);
        const errorMessage = err instanceof Error && err.message === 'Invalid data structure'
          ? 'Invalid file format. Please make sure you\'re uploading a valid AO3 history JSON file exported from the AO3 History Exporter extension.'
          : 'Failed to parse JSON file. Please make sure it\'s a valid JSON file.';
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      setError('Error reading file. Please try again.');
      setIsLoading(false);
    };

    reader.readAsText(file);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <section className="import-panel ao3-card">
      <h2>Import your reading history</h2>
      <p className="muted mt-2">Open a JSON file from AO3 History Exporter to search your works, check your totals and explore your reading habits.</p>
      <input type="file" ref={fileInputRef} accept=".json" onChange={handleFileInputChange} hidden />
      <button
        type="button"
        className={isDragging ? 'drop-area dragging' : 'drop-area'}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleButtonClick}
      >
        <span className="ao3-button-primary flex items-center gap-2">
          <Icon icon="upload" /> Choose JSON file
        </span>
        <span className="muted text-sm">or drop it here</span>
      </button>
      <p className="flex items-center gap-2 text-sm muted"><FiLock className="shrink-0" /> Your file stays in this browser. Reloading clears your history.</p>
      <section className="border-t mt-6 pt-5 text-sm leading-relaxed">
        <h3 className="mb-2">Need a history file?</h3>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Install AO3 History Exporter for <a href="https://addons.mozilla.org/en-US/firefox/addon/ao3-history-exporter/" target="_blank" rel="noreferrer">Firefox</a> or follow the <a href={exporter + '#installation'} target="_blank" rel="noreferrer">Tampermonkey instructions</a> for the <a href={exporter + '/blob/main/ao3-history-exporter.js'} target="_blank" rel="noreferrer">userscript</a>.</li>
          <li>Open your History on AO3 and select <strong>Export Reading History</strong>.</li>
          <li>Select <strong>Download JSON</strong>, then open that file here.</li>
        </ol>
        <p className="muted mt-3">If AO3 limits your requests, pause the export and check the <a href={exporter + '#usage'} target="_blank" rel="noreferrer">exporter guide</a>.</p>
      </section>
    </section>
  );
};
