import { useState } from 'react';
import { Plane } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2B0A0D] via-[#5A0B12] to-[#1A181B] text-white/90 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Plane className="w-8 h-8 mb-2 text-[#E6C987]" />
        <span className="font-serif text-sm tracking-wide text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
