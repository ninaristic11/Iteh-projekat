import { useEffect } from 'react';
import Button from './Button.jsx';

// Reusable modal za potvrdu akcije.
//   <ConfirmModal open={!!target} title="Deaktivirati nalog?" message="..."
//     confirmText="Deaktiviraj" danger loading={saving}
//     onConfirm={handleConfirm} onCancel={() => setTarget(null)} />
export default function ConfirmModal({
  open,
  title,
  message,
  confirmText = 'Potvrdi',
  cancelText = 'Otkaži',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="modal-title">{title}</h2>
        {message && <p>{message}</p>}
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
