// src/components/common/ArchiveLink.tsx
import { useState } from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { archiveLink } from '../../utils/links';

interface LinkProps {
  path?: string | null;
  label: string;
  copy?: boolean;
}

export function ArchiveLink({ path, label, copy }: LinkProps) {
  const href = archiveLink(path);
  if (!href) return <>{label}</>;
  const link = <a href={href} target="_blank" rel="noreferrer">{label}</a>;
  if (!copy) return link;
  return (
    <div className="flex items-start justify-between gap-1">
      {link}
      <CopyButton key={href} href={href} label={label} />
    </div>
  );
}

function CopyButton({ href, label }: { href: string; label: string }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
      setMessage('Copied');
    } catch {
      setMessage('Use the link menu to copy');
    }
    window.setTimeout(() => setMessage(''), 2400);
  }
  return <div className="relative shrink-0">
    <button className="action copy" title="Copy AO3 link" aria-label={'Copy link to ' + label} onClick={copy}>
      {message === 'Copied' ? <FiCheck /> : <FiCopy />}
    </button>
    <span role="status" className="copy-result">{message}</span>
  </div>;
}
