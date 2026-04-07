// src/components/tables/Table.tsx
import React, { useState, useMemo } from 'react';
import { useTheme } from '../../design-tokens/ThemeProvider';
import { elevationLight, elevationDark } from '../../design-tokens/elevation';

// Column definition (SYSTEM LEVEL)
export type Column<T> = {
  Header: string;
  accessor: keyof T;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
};

// Generic Props
type TableProps<T> = {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
};

const Table = <T extends Record<string, any>>({
  columns,
  data,
  pageSize: initialPageSize = 5,
}: TableProps<T>) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const elevation = isDark ? elevationDark.card : elevationLight.card;

  const hoverBg = isDark
    ? 'rgba(255,255,255,0.04)'
    : 'rgba(0,0,0,0.03)';

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize] = useState(initialPageSize);
  const [sortBy, setSortBy] = useState<{ key: keyof T; desc: boolean }>({
    key: columns[0].accessor,
    desc: false,
  });

  // Sorting (generic-safe)
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aValue = a[sortBy.key];
      const bValue = b[sortBy.key];

      if (aValue < bValue) return sortBy.desc ? 1 : -1;
      if (aValue > bValue) return sortBy.desc ? -1 : 1;
      return 0;
    });
  }, [data, sortBy]);

  // Pagination
  const pagedData = sortedData.slice(
    pageIndex * pageSize,
    (pageIndex + 1) * pageSize
  );

  // Sorting handler
  const handleSort = (column: keyof T) => {
    if (sortBy.key === column) {
      setSortBy({ key: column, desc: !sortBy.desc });
    } else {
      setSortBy({ key: column, desc: false });
    }
  };

  // Pagination controls
  const canPreviousPage = pageIndex > 0;
  const canNextPage =
    pageIndex < Math.ceil(data.length / pageSize) - 1;

  return (
    <div className="w-full">
      <table
        className="min-w-full overflow-x-auto rounded-lg transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: elevation,
        }}
      >
        <thead
          style={{
            backgroundColor: 'var(--color-surface)',
          }}
        >
          <tr>
            {columns.map((column) => (
              <th
                key={column.accessor as string}
                onClick={() => handleSort(column.accessor)}
                className="cursor-pointer px-4 py-3 text-left text-sm font-semibold transition-colors duration-150"
                style={{
                  color: 'var(--color-on-surface)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = hoverBg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-sort={
                  sortBy.key === column.accessor
                    ? sortBy.desc
                      ? 'descending'
                      : 'ascending'
                    : 'none'
                }
              >
                <div className="flex items-center gap-1">
                  {column.Header}
                  {sortBy.key === column.accessor && (
                    <span>{sortBy.desc ? '▼' : '▲'}</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {pagedData.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="transition-colors duration-150"
              style={{
                borderTop: '1px solid var(--color-border)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = hoverBg;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {columns.map((column) => {
                const value = row[column.accessor];

                return (
                  <td
                    key={column.accessor as string}
                    className="px-4 py-3 text-sm"
                    style={{
                      color: 'var(--color-on-surface)',
                    }}
                  >
                    {column.render
                      ? column.render(value, row)
                      : String(value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div
        className="mt-4 flex items-center justify-between text-sm"
        style={{ color: 'var(--color-on-surface)' }}
      >
        <div>
          Page {pageIndex + 1} of{' '}
          {Math.max(1, Math.ceil(data.length / pageSize))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setPageIndex(0)}
            disabled={!canPreviousPage}
            style={{ color: 'var(--color-primary)' }}
          >
            {'<<'}
          </button>
          <button
            onClick={() => setPageIndex(pageIndex - 1)}
            disabled={!canPreviousPage}
            style={{ color: 'var(--color-primary)' }}
          >
            {'<'}
          </button>
          <button
            onClick={() => setPageIndex(pageIndex + 1)}
            disabled={!canNextPage}
            style={{ color: 'var(--color-primary)' }}
          >
            {'>'}
          </button>
          <button
            onClick={() =>
              setPageIndex(Math.ceil(data.length / pageSize) - 1)
            }
            disabled={!canNextPage}
            style={{ color: 'var(--color-primary)' }}
          >
            {'>>'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Table;

/* ===========================
   USAGE EXAMPLE (SYSTEM LEVEL)
   =========================== */

type TableData = {
  name: string;
  progress: number;
};

const columns: Column<TableData>[] = [
  {
    Header: 'Name',
    accessor: 'name',
  },
  {
    Header: 'Progress',
    accessor: 'progress',
    render: (value) => (
      <div className="flex items-center gap-2">
        <div
          className="w-full h-2 rounded"
          style={{ backgroundColor: 'var(--color-border)' }}
        >
          <div
            className="h-2 rounded"
            style={{
              width: `${value}%`,
              backgroundColor: 'var(--color-primary)',
            }}
          />
        </div>
        <span>{value}%</span>
      </div>
    ),
  },
];

const projects: TableData[] = [
  { name: 'Project A', progress: 80 },
  { name: 'Project B', progress: 60 },
  { name: 'Project C', progress: 90 },
  { name: 'Project D', progress: 70 },
  { name: 'Project E', progress: 50 },
  { name: 'Project F', progress: 85 },
];

export function Example() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Projects</h2>
      <Table columns={columns} data={projects} />
    </div>
  );
}