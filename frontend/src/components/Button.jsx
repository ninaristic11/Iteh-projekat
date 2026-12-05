// Reusable dugme.
//   <Button>Sačuvaj</Button>
//   <Button variant="danger" size="sm" loading={saving} onClick={...}>Deaktiviraj</Button>
// variant: primary | secondary | danger | ghost    size: md | sm
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? 'Sačekajte…' : children}
    </button>
  );
}
