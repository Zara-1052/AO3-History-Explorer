// src/components/DataTable/TableHeader.tsx
import { FiArrowDown, FiArrowUp, FiFilter } from 'react-icons/fi';
import { useData } from '../../context/DataContext';
import { columns, hasFilter } from '../../utils/columns';

export function TableHeader() {
  const { visible, sortConfig, setSortConfig, setFilterField, filters } = useData();
  return <thead><tr>
    {visible.map(field => {
      const { label, kind } = columns[field];
      const sorted = sortConfig.key === field;
      const ascending = sorted && sortConfig.direction === 'asc';
      const descendingNext = sorted ? ascending : kind === 'number';
      const filtered = hasFilter(filters[field] ?? {});
      return <th key={field} scope="col" aria-sort={sorted ? ascending ? 'ascending' : 'descending' : undefined}>
        <div className="flex items-center">
          <button className={'flex grow items-center gap-1 py-3 ' + (kind === 'number' ? 'justify-end' : '')}
            onClick={() => setSortConfig({ key: field, direction: descendingNext ? 'desc' : 'asc' })}>
            {label} {sorted && (ascending ? <FiArrowUp /> : <FiArrowDown />)}
          </button>
          <button className={'action filter-icon ' + (filtered ? 'selected' : '')}
            title={'Filter ' + label} aria-label={'Filter ' + label} onClick={() => setFilterField(field)}>
            <FiFilter />
          </button>
        </div>
      </th>;
    })}
  </tr></thead>;
}
