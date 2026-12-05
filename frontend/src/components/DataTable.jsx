import Button from './Button.jsx';

// Reusable tabela sa paginacijom. Koristi se za članove i audit log,
// a mogu je koristiti i ostali (katalog, pozajmice, red čekanja).
//
//   <DataTable
//     columns={[
//       { key: 'email', header: 'Email' },
//       { key: 'role', header: 'Uloga', render: (row) => ROLE_LABELS[row.role] },
//     ]}
//     rows={data.items}
//     page={data.page} totalPages={data.totalPages} onPageChange={setPage}
//   />
export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  loading = false,
  emptyText = 'Nema podataka',
  page,
  totalPages,
  onPageChange,
}) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} style={c.width ? { width: c.width } : undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="muted center">Učitavanje…</td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="muted center">{emptyText}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {onPageChange && totalPages > 1 && (
        <div className="pagination">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            ← Prethodna
          </Button>
          <span className="muted">
            Strana {page} od {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Sledeća →
          </Button>
        </div>
      )}
    </div>
  );
}
