import { useEffect, useRef } from 'react';
import Button from './Button.jsx';

// Reusable modal za potvrdu akcije. Esc i klik van prozora zatvaraju,
// fokus ide na „Otkaži“ (bezbedniji izbor) i vraća se na dugme koje je otvorilo modal.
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
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && !loading && onCancel();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={() => !loading && onCancel()}>
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby={message ? 'modal-message' : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="modal-title">{title}</h2>
        {message && <p id="modal-message">{message}</p>}
        <div className="modal-actions">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={loading}>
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
