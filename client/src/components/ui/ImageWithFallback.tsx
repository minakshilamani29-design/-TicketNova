import { useState, type ImgHTMLAttributes } from 'react';

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  label?: string;
  tone?: 'purple' | 'blue' | 'cyan' | 'pink';
}

const tones = {
  purple: ['#4C1D95', '#7C3AED', '#22D3EE'],
  blue: ['#0C4A6E', '#2563EB', '#38BDF8'],
  cyan: ['#083344', '#0891B2', '#67E8F9'],
  pink: ['#701A75', '#DB2777', '#8B5CF6'],
};

function fallbackSvg(label: string, tone: keyof typeof tones) {
  const [a, b, c] = tones[tone];
  const safe = label.replace(/[<>&"']/g, '').slice(0, 28);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="640" cy="130" r="180" fill="white" opacity="0.08"/>
    <circle cx="160" cy="500" r="220" fill="white" opacity="0.07"/>
    <text x="400" y="290" text-anchor="middle" font-family="Arial,sans-serif" font-size="64" font-weight="800" fill="white" opacity="0.9">TicketNova</text>
    <text x="400" y="345" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="600" fill="white" opacity="0.78">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function ImageWithFallback({ src, label = 'TicketNova', tone = 'purple', alt, className = '', ...rest }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      {...rest}
      src={failed || !src ? fallbackSvg(label, tone) : src}
      alt={alt ?? label}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
