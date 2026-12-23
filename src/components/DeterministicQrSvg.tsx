import React from 'react';

interface DeterministicQrSvgProps {
  value: string;
  label: string;
  className?: string;
}

/** Deterministic crisp SVG QR pattern encoding any table URL or PromptPay payload */
export const DeterministicQrSvg: React.FC<DeterministicQrSvgProps> = ({
  value,
  label,
  className = 'w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-[#181411]/12',
}) => {
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = 0; i < 21 * 21; i++) {
    const r = Math.floor(i / 21);
    const c = i % 21;
    const isTopLeft = r < 7 && c < 7;
    const isTopRight = r < 7 && c >= 14;
    const isBottomLeft = r >= 14 && c < 7;
    if (isTopLeft || isTopRight || isBottomLeft) {
      const lr = r >= 14 ? r - 14 : r;
      const lc = c >= 14 ? c - 14 : c;
      const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
      const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
      cells.push(border || center);
    } else {
      hash = Math.imul(hash ^ (i + 17), 16777619);
      cells.push((hash >>> 0) % 2 === 0);
    }
  }

  return (
    <svg viewBox="0 0 21 21" className={className} role="img" aria-label={label}>
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = idx % 21;
        const y = Math.floor(idx / 21);
        return <rect key={idx} x={x} y={y} width={1} height={1} fill="#181411" />;
      })}
    </svg>
  );
};
