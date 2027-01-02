export function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'No records found.',
  className = '',
}) {
  if (!data.length) {
    return (
      <div className="px-5 py-8 text-center text-sm text-[#64748B]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={`w-full overflow-x-auto ${className}`}>
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="bg-[#F8F9FB] border-b border-[#E2E5E9]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-2.5 text-[12px] font-semibold text-[#1E293B] whitespace-nowrap ${
                  col.headerClassName || ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EEF1F4]">
          {data.map((row, rowIndex) => {
            const key =
              typeof rowKey === 'function' ? rowKey(row, rowIndex) : row[rowKey] ?? rowIndex;
            return (
              <tr
                key={key}
                className="transition-colors hover:bg-[#FAFBFD]"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-2.5 text-[13px] text-[#334155] whitespace-nowrap ${
                      col.cellClassName || ''
                    }`}
                  >
                    {col.render ? col.render(row, rowIndex) : row[col.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
