// Polica sa hrbatima knjiga: znak aplikacije.
//   <Logo />            mali znak + naziv (meni)
//   <Shelf count={34} /> široka polica (ekran za prijavu)

const TONES = ['#3A5BB0', '#2B4A96', '#E8EDF7', '#5B76C0', '#1C346F', '#C9D4EE', '#4565B5', '#9FB2E0'];

// Ponovljiv „nasumičan“ niz, da polica izgleda isto pri svakom učitavanju.
function seeded(i) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function Shelf({ count = 34, className = '' }) {
  const spines = [];
  let x = 0;
  for (let i = 0; i < count; i += 1) {
    const w = 14 + Math.round(seeded(i + 1) * 16);
    const h = 120 + Math.round(seeded(i + 7) * 90);
    const tone = TONES[Math.floor(seeded(i + 3) * TONES.length)];
    const lean = i % 11 === 6;
    spines.push(
      <g key={i} transform={lean ? `translate(${x},220) rotate(9) translate(0,${-h})` : `translate(${x},${220 - h})`}>
        <rect width={w} height={h} rx="1.5" fill={tone} />
        <rect y={h * 0.12} width={w} height="3" fill="rgba(255,255,255,.28)" />
        <rect y={h * 0.8} width={w} height="2" fill="rgba(255,255,255,.22)" />
      </g>,
    );
    // nagnuta knjiga se oslanja na sledeću, pa joj treba prostor koliko se vrh pomeri udesno
    x += w + (lean ? Math.ceil(h * Math.sin((9 * Math.PI) / 180)) + 2 : 2);
  }
  return (
    <svg className={`shelf ${className}`} viewBox={`0 0 ${x} 228`} preserveAspectRatio="xMinYMax slice" aria-hidden="true" focusable="false">
      {spines}
      <rect y="220" width={x} height="8" fill="#0F214D" />
    </svg>
  );
}

export function Logo({ inverted = false }) {
  const a = inverted ? '#FFFFFF' : '#213F86';
  const b = inverted ? '#C9D4EE' : '#5B76C0';
  return (
    <span className={`logo ${inverted ? 'logo-inverted' : ''}`}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">
        <rect x="2" y="5" width="5" height="18" rx="1" fill={a} />
        <rect x="8.5" y="2" width="5" height="21" rx="1" fill={b} />
        <rect x="15" y="6" width="5" height="17" rx="1" fill={a} transform="rotate(-12 17.5 23)" />
        <rect x="1" y="23" width="24" height="2" fill={a} />
      </svg>
      <span className="logo-word">Biblioteka</span>
    </span>
  );
}
