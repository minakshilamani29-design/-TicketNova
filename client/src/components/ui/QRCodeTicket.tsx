import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface Props {
  value: string;
  size?: number;
  className?: string;
}

export function QRCodeTicket({ value, size = 132, className = '' }: Props) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: { dark: '#080D22', light: '#FFFFFF' },
    })
      .then(setSrc)
      .catch(() => setSrc(''));
  }, [value, size]);

  return (
    <div className={`inline-flex items-center justify-center rounded-xl bg-white p-2 ${className}`}>
      {src ? (
        <img src={src} alt={`QR code for booking ${value}`} width={size} height={size} className="rounded-md" />
      ) : (
        <div className="skeleton" style={{ width: size, height: size }} />
      )}
    </div>
  );
}
