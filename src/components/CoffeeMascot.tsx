import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface CoffeeMascotProps {
  reducedMotion: boolean;
  contextualMessage?: string;
  onMascotAction?: () => void;
}

const COFFEE_TIPS = [
  'สวัสดีครับ! ผมน้องซูซ่า บาริสต้าเมล็ดกาแฟ ยินดีต้อนรับสู่ ZUZACOFFEE ครับ',
  'วันนี้ลอง ZUZA Dirty นมเย็นจัดคู่ช็อตเอสเปรสโซ่ไหมครับ?',
  'เมล็ด Ethiopia Yirgacheffe ล็อตนี้คั่วใหม่ หอมกลิ่นมะลิและพีชมากครับ',
  'สมาชิก Gmail สั่งผ่านเว็บแล้วรอฟังเสียงกระดิ่งแจ้งเตือนได้เลย!',
  'ซื้อครบ ฿500 บริการจัดส่งฟรีถึงหน้าบ้านทันทีครับ',
];

export const CoffeeMascot: React.FC<CoffeeMascotProps> = ({
  reducedMotion,
  contextualMessage,
  onMascotAction,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);
  const headGroupRef = useRef<SVGGElement>(null);

  const [collapsed, setCollapsed] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const [winking, setWinking] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(false);

  // Show contextual message briefly when order or cart updates
  useEffect(() => {
    if (!contextualMessage) return;
    setShowBubble(true);
    setBouncing(true);
    const bounceTimer = window.setTimeout(() => setBouncing(false), 500);
    const hideTimer = window.setTimeout(() => setShowBubble(false), 5200);
    return () => {
      window.clearTimeout(bounceTimer);
      window.clearTimeout(hideTimer);
    };
  }, [contextualMessage]);

  // Event-driven 60fps pointer tracking via direct SVG transforms (0% idle CPU when cursor stops)
  useEffect(() => {
    if (reducedMotion || collapsed) return;

    let rafId = 0;
    let running = false;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      const pupilTx = (currentX * 3.4).toFixed(2);
      const pupilTy = (currentY * 2.6).toFixed(2);
      const headRot = (currentX * 4.5).toFixed(2);
      const headTy = (currentY * 1.8).toFixed(2);

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${pupilTx}px, ${pupilTy}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${pupilTx}px, ${pupilTy}px)`;
      }
      if (headGroupRef.current) {
        headGroupRef.current.style.transform = `translateY(${headTy}px) rotate(${headRot}deg)`;
      }

      if (Math.abs(targetX - currentX) > 0.005 || Math.abs(targetY - currentY) > 0.005) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (!box) return;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(dist, 280) / 280;
      targetX = (dx / dist) * clamped;
      targetY = (dy / dist) * clamped;
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, collapsed]);

  const handleMascotClick = () => {
    setBouncing(true);
    setWinking(true);
    setTipIndex((prev) => (prev + 1) % COFFEE_TIPS.length);
    setShowBubble(true);
    onMascotAction?.();
    window.setTimeout(() => setBouncing(false), 480);
    window.setTimeout(() => setWinking(false), 320);
  };

  if (collapsed) {
    return (
      <div className="fixed bottom-4 right-4 z-30">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="เรียกน้องซูซ่ามาสคอตบาริสต้า"
          className="h-11 px-3.5 rounded-full bg-[#181411] text-[#FAF9F6] text-xs font-medium shadow-lg hover:bg-[#2E2620] transition-colors cursor-pointer flex items-center gap-2"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#D89A6A]" aria-hidden="true" />
          <span>น้องซูซ่า</span>
        </button>
      </div>
    );
  }

  const bubbleText = contextualMessage || COFFEE_TIPS[tipIndex];

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-30 flex flex-col items-end pointer-events-none select-none"
    >
      {/* Speech Bubble */}
      {showBubble && (
        <div
          role="status"
          className="pointer-events-auto mb-2.5 max-w-[250px] bg-[#181411] text-[#FAF9F6] text-xs leading-relaxed px-4 py-3 rounded-2xl rounded-br-sm shadow-xl border border-white/10 animate-fade-in-scale"
        >
          <div className="flex items-start justify-between gap-2">
            <p>{bubbleText}</p>
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="ปิดข้อความน้องซูซ่า"
              className="text-[#C8B9A6] hover:text-white shrink-0 mt-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Mascot Character */}
      <div className="relative pointer-events-auto group">
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="ซ่อนมาสคอตบาริสต้า"
          className="absolute -top-1 -right-1 z-10 w-6 h-6 rounded-full bg-white border border-[#181411]/15 text-[#5C534A] hover:text-[#181411] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow-sm cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>

        <button
          type="button"
          onClick={handleMascotClick}
          aria-label="โต้ตอบกับน้องซูซ่า มาสคอตบาริสต้ากาแฟ"
          className={`w-[88px] h-[94px] sm:w-[98px] sm:h-[104px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B4632A] cursor-pointer ${
            bouncing ? 'animate-mascot-bounce' : reducedMotion ? '' : 'animate-gentle-float'
          }`}
        >
          <svg
            viewBox="0 0 120 128"
            className="w-full h-full drop-shadow-[0_12px_20px_rgba(24,20,17,0.22)]"
            fill="none"
          >
            {/* Soft ground shadow */}
            <ellipse cx="60" cy="118" rx="30" ry="6" fill="#181411" fillOpacity="0.14" />

            {/* Rising warm steam from tiny cup */}
            <path
              d="M95 66C95 62 98 60 98 56"
              stroke="#B4632A"
              strokeWidth="2.2"
              strokeLinecap="round"
              className={reducedMotion ? 'opacity-60' : 'animate-steam-1'}
            />
            <path
              d="M101 68C101 64 104 62 104 58"
              stroke="#B4632A"
              strokeWidth="1.8"
              strokeLinecap="round"
              className={reducedMotion ? 'opacity-40' : 'animate-steam-2'}
            />

            {/* Animated Head + Bean Body Group */}
            <g
              ref={headGroupRef}
              style={{ transformOrigin: '58px 70px' }}
            >
              {/* Roasted Coffee Bean Body */}
              <ellipse
                cx="56"
                cy="64"
                rx="34"
                ry="42"
                fill="#4A2D1B"
                stroke="#181411"
                strokeWidth="3"
              />
              {/* Subtle Bean Highlight */}
              <path
                d="M36 38C40 31 48 27 56 27"
                stroke="#7A4C2E"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Top Bean Seam */}
              <path
                d="M56 23C59 31 53 38 56 45"
                stroke="#2B180D"
                strokeWidth="2.6"
                strokeLinecap="round"
              />

              {/* Barista Cap */}
              <path
                d="M32 34C36 22 48 18 62 20C74 22 82 28 84 36L32 34Z"
                fill="#181411"
              />
              <path
                d="M28 34C44 30 68 31 89 37"
                stroke="#181411"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <rect x="52" y="25" width="10" height="4" rx="2" fill="#D89A6A" />

              {/* Barista Cream Apron */}
              <path
                d="M31 79C31 76 34 74 37 74H75C78 74 81 76 81 79L77 104C76 108 72 110 68 110H44C40 110 36 108 35 104L31 79Z"
                fill="#F5EFE6"
                stroke="#181411"
                strokeWidth="2.6"
              />
              {/* Apron pocket & emblem */}
              <path
                d="M46 91H66V99C66 101.2 64.2 103 62 103H50C47.8 103 46 101.2 46 99V91Z"
                fill="#E8DFD3"
                stroke="#181411"
                strokeWidth="1.8"
              />
              <circle cx="56" cy="83" r="3.2" fill="#B4632A" />

              {/* Expressive Eyes Tracking Mouse */}
              <g>
                {/* Left Eye */}
                <circle cx="44" cy="56" r="7.2" fill="#FAF9F6" stroke="#181411" strokeWidth="2.2" />
                {winking ? (
                  <path
                    d="M39 56C41 53.5 47 53.5 49 56"
                    stroke="#181411"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                ) : (
                  <circle ref={leftPupilRef} cx="44" cy="56" r="3.4" fill="#181411" />
                )}

                {/* Right Eye */}
                <circle cx="68" cy="56" r="7.2" fill="#FAF9F6" stroke="#181411" strokeWidth="2.2" />
                <circle ref={rightPupilRef} cx="68" cy="56" r="3.4" fill="#181411" />

                {/* Rosy Coffee Cheeks */}
                <ellipse cx="34" cy="64" rx="4.2" ry="2.4" fill="#D8835B" fillOpacity="0.65" />
                <ellipse cx="78" cy="64" rx="4.2" ry="2.4" fill="#D8835B" fillOpacity="0.65" />

                {/* Friendly Smile */}
                <path
                  d="M49 65C52 69.5 60 69.5 63 65"
                  stroke="#FAF9F6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Left Arm Waving */}
              <path
                d="M24 76C17 72 15 64 19 59"
                stroke="#181411"
                strokeWidth="4.2"
                strokeLinecap="round"
              />

              {/* Right Arm Holding Tiny Ceramic Coffee Cup */}
              <path
                d="M84 79C90 79 92 78 95 77"
                stroke="#181411"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <rect
                x="89"
                y="72"
                width="17"
                height="16"
                rx="4"
                fill="#FAF9F6"
                stroke="#181411"
                strokeWidth="2.4"
              />
              <path
                d="M106 76H109C110.7 76 112 77.3 112 79C112 80.7 110.7 82 109 82H106"
                stroke="#181411"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <rect x="92" y="75" width="11" height="4" rx="1.5" fill="#B4632A" />
            </g>
          </svg>
        </button>
      </div>
    </div>
  );
};
