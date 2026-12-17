import { BulatPackage, PondShape } from '../data/catalog';

interface PondShapeVisualProps {
  shape: PondShape;
  bulatPackage?: BulatPackage;
  diameter?: number;
  length?: number;
  width?: number;
  height?: number;
  materialId?: string;
  includeFrame?: boolean;
  includeDrain?: boolean;
}

export function getShapePreviewImage(
  shape: PondShape,
  bulatPackage: BulatPackage = 'fullset',
  materialId = 'semikaret'
): { src: string; alt: string } {
  if (shape === 'lembaran') {
    return {
      src: '/assets/aistudio/lembaran_d61b900d.jpeg',
      alt: 'Terpal lembaran press custom warna hijau tua bahan A20',
    };
  }
  if (shape === 'kotak') {
    return {
      src: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
      alt: 'Kolam terpal kotak kombinasi warna oren kemerahan dan biru bahan A12',
    };
  }
  if (bulatPackage === 'tanpa-rangka') {
    return {
      src: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
      alt: 'Terpal kolam bulat tanpa rangka dengan dinding karpet talang tebal',
    };
  }
  if (bulatPackage === 'terpal-saja') {
    return {
      src: '/src/assets/images/kolam_bulat_oren_1796224340860.jpg',
      alt: 'Terpal kolam bulat saja warna oren kemerahan dan biru bahan A12',
    };
  }
  if (materialId === 'orchid') {
    return {
      src: '/src/assets/images/product_kolam_bulat_orchid_1796187631801.jpg',
      alt: 'Kolam bulat Orchid biru full set wiremesh',
    };
  }
  return {
    src: '/src/assets/images/kolam_bulat_fullset_1796222956173.jpg',
    alt: 'Kolam bulat Semikaret biru full set wiremesh dan karpet talang',
  };
}

function getMaterialColors(materialId = 'semikaret'): {
  wall: string;
  wallDark: string;
  water: string;
  accent: string;
} {
  switch (materialId) {
    case 'a5':
    case 'a8':
    case 'a12':
      // Referensi A12: Oren kemerahan (bagian dalam) dipadukan Biru (bagian luar)
      return { wall: '#1D4ED8', wallDark: '#EA580C', water: '#F97316', accent: '#60A5FA' };
    case 'a15':
      return { wall: '#0369A1', wallDark: '#075985', water: '#38BDF8', accent: '#BAE6FD' };
    case 'a20':
      // Referensi A20: Hijau tua
      return { wall: '#15803D', wallDark: '#14532D', water: '#22C55E', accent: '#86EFAC' };
    case 'orchid':
      return { wall: '#1E293B', wallDark: '#0F172A', water: '#0EA5E9', accent: '#38BDF8' };
    case 'semikaret':
    default:
      return { wall: '#047857', wallDark: '#064E3B', water: '#10B981', accent: '#6EE7B7' };
  }
}

export function PondShapeVisual({
  shape,
  bulatPackage = 'fullset',
  diameter = 2,
  length = 3,
  width = 2,
  height = 1.1,
  materialId = 'semikaret',
  includeFrame = true,
  includeDrain = true,
}: PondShapeVisualProps) {
  const palette = getMaterialColors(materialId);
  const scaleFactor =
    shape === 'bulat'
      ? 0.62 + ((Math.min(5, Math.max(1, diameter)) - 1) / 4) * 0.36
      : 0.72 + ((Math.min(8, Math.max(1, length)) - 1) / 7) * 0.26;
  const hLabel = `${height.toFixed(2).replace(/\.?0+$/, '')} m`;

  if (shape === 'lembaran') {
    const area = (length * width).toFixed(1).replace('.0', '');
    return (
      <svg
        viewBox="0 0 360 210"
        className="h-full w-full"
        role="img"
        aria-label={`Skema terpal lembaran ${length}m x ${width}m`}
      >
        <defs>
          <linearGradient id="sheetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.water} />
            <stop offset="55%" stopColor={palette.wall} />
            <stop offset="100%" stopColor={palette.wallDark} />
          </linearGradient>
        </defs>
        <rect width="360" height="210" rx="14" fill="#EFF7FF" />
        {/* Lembaran perspektif datar */}
        <g transform={`translate(180, 102) scale(${scaleFactor}) translate(-180, -102)`}>
          <polygon
            points="72,62 292,50 318,144 52,158"
            fill="url(#sheetGrad)"
            stroke="#062A56"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Garis lipatan tali tampar */}
          <polygon
            points="82,70 284,59 306,136 64,148"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="1.4"
            strokeDasharray="6 4"
          />
          {/* Sambungan press pemanas */}
          <line x1="182" y1="56" x2="185" y2="151" stroke="#BAE6FD" strokeWidth="1.6" opacity="0.65" />
          {/* Mata ayam kuningan */}
          {[
            [78, 66],
            [132, 63],
            [184, 60],
            [236, 57],
            [286, 55],
            [60, 152],
            [122, 149],
            [185, 146],
            [248, 143],
            [309, 140],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.4" fill="#FDE047" stroke="#062A56" strokeWidth="1" />
          ))}
        </g>
        {/* Label dimensi */}
        <text x="180" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#062A56">
          Panjang {length} m × Lebar {width} m
        </text>
        <text x="180" y="190" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0284C7">
          Luas Lembaran: {area} m² · Lipat Tepi + Ring Mata Ayam
        </text>
      </svg>
    );
  }

  if (shape === 'kotak') {
    const wallH = Math.round(28 + ((Math.min(1.2, Math.max(0.5, height)) - 0.5) / 0.7) * 26);
    return (
      <svg
        viewBox="0 0 360 210"
        className="h-full w-full"
        role="img"
        aria-label={`Skema kolam kotak ${length}m x ${width}m x ${hLabel}`}
      >
        <rect width="360" height="210" rx="14" fill="#EFF7FF" />
        <g transform={`translate(180, 106) scale(${scaleFactor}) translate(-180, -106)`}>
          {/* Dinding belakang dalam */}
          <polygon
            points={`85,${68 - wallH * 0.2} 255,${54 - wallH * 0.2} 295,${88 - wallH * 0.2} 122,${104 - wallH * 0.2}`}
            fill={palette.water}
            stroke={palette.wallDark}
            strokeWidth="2"
          />
          {/* Permukaan air beriak */}
          <polygon
            points={`92,${74 - wallH * 0.15} 252,${61 - wallH * 0.15} 285,${88 - wallH * 0.15} 124,${101 - wallH * 0.15}`}
            fill="#38BDF8"
            opacity="0.72"
          />
          {/* Dinding depan kiri */}
          <polygon
            points={`85,${68 - wallH * 0.2} 122,${104 - wallH * 0.2} 122,${104 + wallH} 85,${68 + wallH}`}
            fill={palette.wallDark}
            stroke="#041D3D"
            strokeWidth="1.8"
          />
          {/* Dinding depan kanan */}
          <polygon
            points={`122,${104 - wallH * 0.2} 295,${88 - wallH * 0.2} 295,${88 + wallH} 122,${104 + wallH}`}
            fill={palette.wall}
            stroke="#041D3D"
            strokeWidth="1.8"
          />
          {/* Rangka pipa galvanis bila aktif */}
          {includeFrame && (
            <g stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" fill="none">
              <polyline points={`85,${68 - wallH * 0.2} 122,${104 - wallH * 0.2} 295,${88 - wallH * 0.2}`} />
              <line x1="85" y1={68 - wallH * 0.2} x2="85" y2={68 + wallH} />
              <line x1="122" y1={104 - wallH * 0.2} x2="122" y2={104 + wallH} />
              <line x1="295" y1={88 - wallH * 0.2} x2="295" y2={88 + wallH} />
            </g>
          )}
          {/* Mata ayam atas */}
          {[138, 178, 218, 258, 282].map((x, i) => (
            <circle
              key={i}
              cx={x}
              cy={102 - wallH * 0.2 - i * 3}
              r="2.6"
              fill="#FDE047"
              stroke="#062A56"
              strokeWidth="0.9"
            />
          ))}
        </g>
        <text x="180" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#062A56">
          Kotak {length} m × {width} m × Tinggi {hLabel}
        </text>
        <text x="180" y="194" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0284C7">
          {includeFrame ? 'Terpal + Rangka Penguat' : 'Terpal Kotak Saja'}
          {includeDrain ? ' + Central Drain' : ''}
        </text>
      </svg>
    );
  }

  // shape === 'bulat'
  const rx = 98 * scaleFactor;
  const ry = 32 * scaleFactor;
  const wallPx = Math.round(28 + ((Math.min(1.3, Math.max(0.45, height)) - 0.45) / 0.85) * 34);
  const topY = 92 - wallPx * 0.35;
  const botY = topY + wallPx;
  const hasWiremesh = bulatPackage === 'fullset';
  const hasTalang = bulatPackage === 'fullset' || bulatPackage === 'tanpa-rangka';
  const showDrain = bulatPackage === 'fullset' || includeDrain;

  return (
    <svg
      viewBox="0 0 360 210"
      className="h-full w-full"
      role="img"
      aria-label={`Skema kolam bulat diameter ${diameter}m tinggi ${hLabel}`}
    >
      <defs>
        <linearGradient id="roundWallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.wallDark} />
          <stop offset="45%" stopColor={palette.wall} />
          <stop offset="100%" stopColor={palette.wallDark} />
        </linearGradient>
      </defs>
      <rect width="360" height="210" rx="14" fill="#EFF7FF" />

      {/* Silinder dinding kolam bulat */}
      <path
        d={`M ${180 - rx},${topY} L ${180 - rx},${botY} A ${rx} ${ry} 0 0 0 ${180 + rx},${botY} L ${180 + rx},${topY} Z`}
        fill="url(#roundWallGrad)"
        stroke="#041D3D"
        strokeWidth="2"
      />

      {/* Lapisan Karpet Talang di bagian dalam / atas */}
      {hasTalang && (
        <ellipse
          cx="180"
          cy={topY}
          rx={rx}
          ry={ry}
          fill="#0F172A"
          stroke="#334155"
          strokeWidth="3"
        />
      )}

      {/* Permukaan Air Kolam */}
      <ellipse
        cx="180"
        cy={topY + 3}
        rx={rx - 4}
        ry={ry - 3}
        fill={palette.water}
        stroke={palette.accent}
        strokeWidth="1.5"
      />
      <ellipse
        cx="180"
        cy={topY + 4}
        rx={(rx - 14) * 0.65}
        ry={(ry - 5) * 0.55}
        fill="none"
        stroke="#E0F2FE"
        strokeWidth="1.3"
        opacity="0.7"
      />

      {/* Kisi Rangka Besi Wiremesh jika Fullset */}
      {hasWiremesh && (
        <g stroke="#CBD5E1" strokeWidth="1.5" opacity="0.85">
          {[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((ratio) => {
            const x = 180 + rx * ratio;
            const yOffset = Math.sqrt(Math.max(0, 1 - ratio * ratio)) * ry;
            return (
              <line key={ratio} x1={x} y1={topY + yOffset} x2={x} y2={botY + yOffset} />
            );
          })}
          <path
            d={`M ${180 - rx},${topY + wallPx * 0.5} A ${rx} ${ry} 0 0 0 ${180 + rx},${topY + wallPx * 0.5}`}
            fill="none"
          />
        </g>
      )}

      {/* Mata ayam jika Terpal Saja */}
      {bulatPackage === 'terpal-saja' &&
        [-0.7, -0.35, 0, 0.35, 0.7].map((ratio, idx) => {
          const x = 180 + rx * ratio;
          const yOffset = Math.sqrt(Math.max(0, 1 - ratio * ratio)) * ry;
          return (
            <circle
              key={idx}
              cx={x}
              cy={topY + yOffset + 6}
              r="2.6"
              fill="#FDE047"
              stroke="#062A56"
              strokeWidth="0.9"
            />
          );
        })}

      {/* Central Drain PVC */}
      {showDrain && (
        <g>
          <circle cx="180" cy={topY + 4} r="5.5" fill="#FFFFFF" stroke="#062A56" strokeWidth="1.5" />
          <rect x="177.5" y={topY - 12} width="5" height="16" rx="2" fill="#F8FAFC" stroke="#062A56" strokeWidth="1.1" />
        </g>
      )}

      {/* Garis Dimensi Diameter */}
      <line
        x1={180 - rx}
        y1="26"
        x2={180 + rx}
        y2="26"
        stroke="#0284C7"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text x="180" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#062A56">
        Diameter Ø {diameter} m × Tinggi {hLabel}
      </text>

      <text x="180" y="194" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0284C7">
        {bulatPackage === 'fullset'
          ? 'Full Set: Terpal + Wiremesh + Karpet Talang + Drain'
          : bulatPackage === 'tanpa-rangka'
            ? 'Tanpa Rangka: Terpal Bulat + Karpet Talang'
            : 'Terpal Kolam Bulat Saja (Siap Pasang)'}
      </text>
    </svg>
  );
}
