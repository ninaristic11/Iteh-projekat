// Reusable dugme.
//   <Button>Sačuvaj</Button>
//   <Button variant="danger" size="sm" loading={saving} onClick={...}>Deaktiviraj</Button>
// variant: primary | secondary | danger | ghost    size: md | sm
// Prima ref (React 19), npr. da modal stavi fokus na dugme.
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ref,
  ...rest
}) {
  return (
    <button
      ref={ref}
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
