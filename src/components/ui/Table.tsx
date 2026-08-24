import { ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  emptyLabel?: string;
}

export function Table<T>({ columns, data, rowKey, emptyLabel = 'داده‌ای موجود نیست' }: TableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-white/10 bg-white dark:bg-brand-black-soft">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="border-b border-gray-100 dark:border-white/10 text-gray-400 text-xs">
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3 text-right font-medium whitespace-nowrap ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="text-center py-10 text-gray-400">
                {emptyLabel}
              </td>
            </tr>
          )}
          {data.map((row) => (
            <tr key={rowKey(row)} className="border-b last:border-0 border-gray-50 dark:border-white/5 hover:bg-gray-50/60 dark:hover:bg-white/5">
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 whitespace-nowrap text-brand-black dark:text-white ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
