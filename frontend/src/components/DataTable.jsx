import Button from './Button.jsx';
import Icon from './Icon.jsx';

// Reusable tabela sa paginacijom. Koristi se za članove i istoriju aktivnosti,
// a mogu je koristiti i ostali (katalog, pozajmice, red čekanja).
//
//   <DataTable
//     caption="Lista članova"
//     columns={[
//       { key: 'email', header: 'Email' },
//       { key: 'role', header: 'Uloga', render: (row) => <RoleBadge role={row.role} /> },
//       { key: 'actions', header: 'Akcije', hideHeader: true, align: 'end' },
//     ]}
//     rows={data.items}
//     page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage}
//   />
export default function DataTable({
  caption,
  columns,
  rows,
  rowKey = 'id',
  loading = false,
  emptyText = 'Nema podataka',
  page,
  totalPages,
  total,
  onPageChange,
}) {
  return (
    <div className="table-wrap" aria-busy={loading || undefined}>
      <div className="table-scroll">
        <table className="table">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={c.align === 'end' ? 'align-end' : undefined} style={c.width ? { width: c.width } : undefined}>
                  {c.hideHeader ? <span className="sr-only">{c.header}</span> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="table-state">Učitavanje…</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="table-state">{emptyText}</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row[rowKey]}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.align === 'end' ? 'align-end' : undefined}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && totalPages > 1 && (
        <nav className="pagination" aria-label="Strane tabele">
          <span className="pagination-info">
            Strana {page} od {totalPages}
            {total !== undefined && <span className="muted">, ukupno {total}</span>}
          </span>
          <div className="pagination-buttons">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
              <Icon name="chevronLeft" size={16} />
              Prethodna
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
              Sledeća
              <Icon name="chevronRight" size={16} />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
