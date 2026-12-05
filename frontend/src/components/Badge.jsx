import { ROLE_LABELS } from '../constants/roles.js';

// Reusable oznake.
//   <RoleBadge role="LIBRARIAN" />
//   <StatusBadge active={user.isActive} />
//   <Badge tone="neutral">Vi</Badge>
export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function RoleBadge({ role }) {
  return <span className={`badge badge-role badge-role-${role.toLowerCase()}`}>{ROLE_LABELS[role] ?? role}</span>;
}

export function StatusBadge({ active }) {
  return (
    <span className={`status ${active ? 'status-on' : 'status-off'}`}>
      <span className="status-dot" aria-hidden="true" />
      {active ? 'Aktivan' : 'Deaktiviran'}
    </span>
  );
}
