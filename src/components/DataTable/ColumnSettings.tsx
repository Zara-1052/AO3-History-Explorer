// src/components/DataTable/ColumnSettings.tsx
import { useState } from 'react';
import { FiArrowDown, FiArrowUp, FiColumns } from 'react-icons/fi';
import { useData } from '../../context/DataContext';
import { columns, defaultColumns, fields, type Field } from '../../utils/columns';
import { Dialog } from '../common/Dialog';

export function ColumnSettings() {
  const [open, setOpen] = useState(false);
  const { visible, setVisibleColumns } = useData();

  function move(index: number, step: number) {
    const next = [...visible];
    const [field] = next.splice(index, 1);
    next.splice(index + step, 0, field);
    setVisibleColumns(next);
  }

  function toggle(field: Field) {
    setVisibleColumns(visible.includes(field) ? visible.filter(f => f !== field) : [...visible, field]);
  }

  return <>
    <button className="control" onClick={() => setOpen(true)}><FiColumns />Columns</button>
    {open && <Dialog title="Table columns" close={() => setOpen(false)}
      footer={<button className="text-action" onClick={() => setVisibleColumns(defaultColumns)}>Restore defaults</button>}>
      <p className="muted mb-3">Title stays first. This browser remembers your column order and visibility.</p>
      {[...visible, ...fields.filter(field => !visible.includes(field))].map((field, i) => {
        const label = columns[field].label;
        return <div key={field} className="flex items-center border-b">
          <label className="flex items-center gap-3 py-2 grow">
            <input type="checkbox" checked={visible.includes(field)} disabled={field === 'title'} onChange={() => toggle(field)} />
            {label}
          </label>
          {i > 0 && i < visible.length && <>
            <button className="action" aria-label={'Move ' + label + ' up'} disabled={i === 1} onClick={() => move(i, -1)}><FiArrowUp /></button>
            <button className="action" aria-label={'Move ' + label + ' down'} disabled={i === visible.length - 1} onClick={() => move(i, 1)}><FiArrowDown /></button>
          </>}
        </div>;
      })}
    </Dialog>}
  </>;
}
