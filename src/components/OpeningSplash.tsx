import React, { useEffect, useState } from 'react';

interface OpeningSplashProps {
  shopName: string;
  reducedMotion: boolean;
  onComplete: () => void;
}

export const OpeningSplash: React.FC<OpeningSplashProps> = ({
  shopName,
  reducedMotion,
  onComplete,
}) => {
  const [phase, setPhase] = useState<'enter' | 'exit' | 'done'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || reducedMotion) {
        return 'done';
      }
    }
    return 'enter';
  });

  useEffect(() => {
    if (phase === 'done') {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exit');
    }, 900);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1450);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase, onComplete]);

  if (phase === 'done') return null;

  return (
    <div
      aria-label="กำลังเปิดหน้าร้าน ZUZACOFFEE"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#181411] text-[#FAF9F6] transition-all duration-500 ease-out ${
        phase === 'exit' ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        {/* Minimalist animated coffee pour emblem */}
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="mb-6 text-[#D89A6A]"
        >
          <path
            d="M22 18C22 14 25 12 25 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-steam-1"
          />
          <path
            d="M32 16C32 12 35 10 35 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-steam-2"
          />
          <path
            d="M42 18C42 14 45 12 45 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-steam-1"
          />
          <path
            d="M16 26H46V39C46 46.18 40.18 52 33 52H29C21.82 52 16 46.18 16 39V26Z"
            stroke="#FAF9F6"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M46 30H50C52.76 30 55 32.24 55 35C55 37.76 52.76 40 50 40H46"
            stroke="#FAF9F6"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M12 56H52" stroke="#D89A6A" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <p className="text-xs tracking-[0.28em] text-[#C8B9A6] mb-3">
          SPECIALTY COFFEE &amp; ROASTERY
        </p>
        <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#FAF9F6]">
          {shopName}
        </h1>
        <div className="mt-6 w-36 h-[2px] bg-white/15 overflow-hidden">
          <div className="h-full bg-[#D89A6A] transition-all duration-700 ease-out w-full" />
        </div>
        <button
          type="button"
          onClick={() => {
            setPhase('done');
            onComplete();
          }}
          className="mt-8 text-xs text-[#C8B9A6] hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
        >
          เข้าสู่หน้าร้านทันที
        </button>
      </div>
    </div>
  );
};
