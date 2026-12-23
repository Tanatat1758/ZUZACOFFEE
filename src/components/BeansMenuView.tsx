import React, { useState } from 'react';
import { Lock, Plus, QrCode, Search } from 'lucide-react';
import type { CoffeeBeanItem, RoastLevel, UserAccount } from '../types/coffee';
import { formatBaht } from '../utils/coffeeLogic';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface BeansMenuViewProps {
  beans: CoffeeBeanItem[];
  currentUser: UserAccount | null;
  reducedMotion: boolean;
  onOpenAuth: () => void;
  onAddToCart: (bean: CoffeeBeanItem, grindOption: string) => void;
  activeTableCode?: string;
  onOpenQrModal: () => void;
}

const ROAST_FILTERS: ('ทั้งหมด' | RoastLevel)[] = [
  'ทั้งหมด',
  'คั่วอ่อน (Light)',
  'คั่วกลาง (Medium)',
  'คั่วกลาง-เข้ม (Med-Dark)',
  'คั่วเข้ม (Dark)',
];

const GRIND_OPTIONS = [
  'เมล็ดเต็ม (Whole Bean)',
  'บดสำหรับดริป (Pour Over)',
  'บดสำหรับเอสเปรสโซ่ (Espresso)',
  'บดสำหรับโมก้าพอต (Moka Pot)',
];

export const BeansMenuView: React.FC<BeansMenuViewProps> = ({
  beans,
  currentUser,
  reducedMotion,
  onOpenAuth,
  onAddToCart,
  activeTableCode,
  onOpenQrModal,
}) => {
  const [roastFilter, setRoastFilter] = useState<'ทั้งหมด' | RoastLevel>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrinds, setSelectedGrinds] = useState<Record<string, string>>({});

  if (!currentUser) {
    return (
      <section className="py-20">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl border border-[#181411]/10 p-8 sm:p-12 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#F3F0EA] text-[#B4632A] mx-auto mb-5 flex items-center justify-center">
              <Lock className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <h1 className="text-2xl font-semibold text-[#181411] mb-3">
              เข้าสู่ระบบด้วย Gmail เพื่อชมเมล็ดกาแฟคั่วสดและสั่งซื้อ
            </h1>
            <p className="text-sm leading-relaxed text-[#5C534A] mb-7">
              เข้าสู่ระบบสมาชิกเพื่อดูรายละเอียดสายพันธุ์ แหล่งผลิต ระดับการคั่ว ขนาดบรรจุ
              และสั่งซื้อเมล็ดกาแฟคั่วใหม่จากโรงคั่วของเรา
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-12 px-6 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors cursor-pointer"
            >
              เข้าสู่ระบบ / สมัครสมาชิก Gmail
            </button>
          </div>
        </div>
      </section>
    );
  }

  const filteredBeans = beans.filter((b) => {
    const matchesRoast = roastFilter === 'ทั้งหมด' || b.roastLevel === roastFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.variety.toLowerCase().includes(q) ||
      b.origin.toLowerCase().includes(q) ||
      b.tastingNotes.toLowerCase().includes(q);
    return matchesRoast && matchesSearch;
  });

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-2">
              SMALL-BATCH ROASTERY · คั่วสดใหม่ทุกสัปดาห์
            </p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
              เมนูเมล็ดกาแฟคั่วพิเศษ
            </h1>
            <p className="text-sm text-[#5C534A] mt-2">
              ระบุชนิดเมล็ด แหล่งผลิต ระดับการคั่ว และขนาดบรรจุชัดเจน พร้อมบริการบดฟรีตามอุปกรณ์ชงของคุณ
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={onOpenQrModal}
              className="h-11 px-4 rounded-lg border border-[#B4632A]/40 bg-white text-[#B4632A] text-xs sm:text-sm font-medium hover:bg-[#B4632A] hover:text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>{activeTableCode ? `QR: ${activeTableCode}` : 'สแกน QR สั่งกาแฟ'}</span>
            </button>

            <div className="relative w-full sm:w-64 lg:w-72">
              <label htmlFor="beans-search" className="sr-only">
                ค้นหาเมล็ดกาแฟ
              </label>
              <Search className="w-4 h-4 text-[#8A7F74] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="beans-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาแหล่งผลิตหรือสายพันธุ์..."
                className="w-full h-11 pl-10 pr-4 rounded-lg bg-white border border-[#181411]/12 text-sm text-[#181411] placeholder:text-[#8A7F74] focus:outline-none focus:border-[#B4632A]"
              />
            </div>
          </div>
        </div>

        {/* Roast Level Filter Bar */}
        <div
          role="tablist"
          aria-label="กรองตามระดับการคั่ว"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-xl mb-10"
        >
          {ROAST_FILTERS.map((level) => {
            const active = roastFilter === level;
            return (
              <button
                key={level}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRoastFilter(level)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#181411] shadow-sm'
                    : 'text-[#5C534A] hover:text-[#181411]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>

        {filteredBeans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#181411]/8 p-12 text-center">
            <p className="text-base font-medium text-[#181411]">ไม่พบเมล็ดกาแฟที่ตรงกับการค้นหา</p>
            <p className="text-sm text-[#5C534A] mt-1">ลองเปลี่ยนระดับการคั่วหรือล้างคำค้นหา</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filteredBeans.map((bean, idx) => {
              const currentGrind = selectedGrinds[bean.id] || GRIND_OPTIONS[0];
              return (
                <ScrollReveal key={bean.id} delayMs={idx * 55} reducedMotion={reducedMotion}>
                  <article className="group card-editorial bg-white rounded-2xl border border-[#181411]/8 overflow-hidden h-full grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto bg-[#ECE7DF] overflow-hidden">
                      <SafeImage
                        src={bean.imageUrl}
                        alt={bean.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    <div className="sm:col-span-7 p-6 flex flex-col">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h2 className="text-lg font-semibold text-[#181411] leading-snug">
                          {bean.name}
                        </h2>
                        <span className="text-lg font-semibold text-[#B4632A] tabular-nums shrink-0">
                          {formatBaht(bean.price)}
                        </span>
                      </div>

                      <p className="text-xs text-[#7D6C5D] mb-4">{bean.tastingNotes}</p>

                      {/* Structured Bean Specifications: Variety, Origin, Roast Level, Pack Size */}
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs py-4 border-y border-[#181411]/8 mb-4">
                        <div>
                          <dt className="text-[#8A7F74]">ชนิดเมล็ดกาแฟ</dt>
                          <dd className="font-medium text-[#181411] mt-0.5">{bean.variety}</dd>
                        </div>
                        <div>
                          <dt className="text-[#8A7F74]">แหล่งผลิต</dt>
                          <dd className="font-medium text-[#181411] mt-0.5">{bean.origin}</dd>
                        </div>
                        <div>
                          <dt className="text-[#8A7F74]">ระดับการคั่ว</dt>
                          <dd className="font-medium text-[#181411] mt-0.5">{bean.roastLevel}</dd>
                        </div>
                        <div>
                          <dt className="text-[#8A7F74]">ขนาดบรรจุ</dt>
                          <dd className="font-medium text-[#181411] mt-0.5 tabular-nums">
                            {bean.packSize}
                          </dd>
                        </div>
                      </dl>

                      <div className="space-y-3 mt-auto">
                        <div>
                          <label htmlFor={`grind-${bean.id}`} className="sr-only">
                            เลือกระดับการบดสำหรับ {bean.name}
                          </label>
                          <select
                            id={`grind-${bean.id}`}
                            value={currentGrind}
                            onChange={(e) =>
                              setSelectedGrinds((prev) => ({
                                ...prev,
                                [bean.id]: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs text-[#181411] focus:outline-none focus:border-[#B4632A]"
                          >
                            {GRIND_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          disabled={!bean.inStock}
                          onClick={() => onAddToCart(bean, `${bean.packSize} · ${currentGrind}`)}
                          aria-label={`สั่งซื้อเมล็ดกาแฟ ${bean.name}`}
                          className="w-full h-11 px-4 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] disabled:bg-[#C9C2B8] disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{bean.inStock ? 'สั่งซื้อเมล็ดกาแฟ' : 'สินค้าหมดชั่วคราว'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
