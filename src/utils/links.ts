// src/utils/links.ts
export const github = 'https://github.com/Zara-1052';
export const exporter = github + '/AO3-History-Exporter';

const archive = 'https://archiveofourown.org';

export function archiveLink(path: string | null | undefined) {
  if (!path || typeof path !== 'string') return;
  try {
    const url = new URL(path, archive);
    if (url.origin === archive && !url.username && !url.password) return url.href;
  } catch {
    // Keep the label as plain text when the exporter has no usable link.
  }
}
