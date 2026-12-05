import Icon from './Icon.jsx';

// Reusable poruka o ishodu akcije ili grešci. Čitač ekrana je čita čim se pojavi.
//   <Notice tone="success">Nalog je deaktiviran.</Notice>
//   <Notice tone="error" onClose={() => setError('')}>{error}</Notice>
export default function Notice({ tone = 'info', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone === 'success' ? 'check' : 'alert'} size={18} />
      <div className="notice-body">{children}</div>
      {onClose && (
        <button type="button" className="icon-button notice-close" onClick={onClose}>
          <Icon name="x" size={16} label="Zatvori poruku" />
        </button>
      )}
    </div>
  );
}
