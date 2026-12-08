import { useState } from 'react';

interface ClinicImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

export default function ClinicImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  fallbackLabel,
}: ClinicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EDE6DA] text-[#464E4B] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-2 text-[#7A5628]"
        >
          <path
            d="M14.2 10.5C11 10.5 9 13.2 9 16.8C9 21.2 11.2 26.4 13 30.3C13.6 31.6 15.5 31.5 15.9 30.1L18.1 23.2C18.6 21.7 21.4 21.7 21.9 23.2L24.1 30.1C24.5 31.5 26.4 31.6 27 30.3C28.8 26.4 31 21.2 31 16.8C31 13.2 29 10.5 25.8 10.5C23.5 10.5 21.8 11.9 20 11.9C18.2 11.9 16.5 10.5 14.2 10.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-xs font-medium text-[#16201D]">
          {fallbackLabel ?? 'Enamel Dental Studio'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
