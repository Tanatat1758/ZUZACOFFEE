import React, { useState } from 'react';
import { Lock, Plus, QrCode, Search } from 'lucide-react';
import type { CoffeeCategory, CoffeeMenuItem, UserAccount } from '../types/coffee';
import { formatBaht } from '../utils/coffeeLogic';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface CoffeeMenuViewProps {
  items: CoffeeMenuItem[];
  currentUser: UserAccount | null;
  reducedMotion: boolean;
  onOpenAuth: () => void;
  onAddToCart: (item: CoffeeMenuItem, optionLabel: string) => void;
  activeTableCode?: string;
  onOpenQrModal: () => void;
}

const CATEGORIES: ('ทั้งหมด' | CoffeeCategory)[] = [
  'ทั้งหมด',
  'Signature',
  'Espresso',
  'Slow Bar',
  'Non-Coffee',
];

const SERVING_OPTIONS = ['เย็น · หวานปกติ', 'เย็น · หวาน 50%', 'เย็น · ไม่หวาน', 'ร้อน'];

export const CoffeeMenuView: React.FC<CoffeeMenuViewProps> = ({
  items,
  currentUser,
  reducedMotion,
  onOpenAuth,
  onAddToCart,
  activeTableCode,
  onOpenQrModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ทั้งหมด' | CoffeeCategory>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  // Strict Guest Restriction: Guests can only view shop atmosphere/reviews
  if (!currentUser) {
    return (
      <section className="py-20">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl border border-[#181411]/10 p-8 sm:p-12 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#F3F0EA] text-[#B4632A] mx-auto mb-5 flex items-center justify-center">
              <Lock className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <h1 className="text-2xl font-semibold text-[#181411] mb-3">
              เข้าสู่ระบบด้วย Gmail เพื่อชมเมนูกาแฟและสั่งซื้อ
            </h1>
            <p className="text-sm leading-relaxed text-[#5C534A] mb-7">
              สำหรับบุคคลทั่วไปสามารถรับชมบรรยากาศและรีวิวร้านได้จากหน้าแรก
              กรุณาลงทะเบียนหรือเข้าสู่ระบบด้วยบัญชี Gmail เพื่อเลือกสั่งเครื่องดื่มกาแฟสดของเรา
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

  const filteredItems = items.filter((item) => {
    const matchesCat = selectedCategory === 'ทั้งหมด' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.englishName.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-2">
              CRAFT COFFEE BAR · สมาชิก {currentUser.name}
            </p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
              เมนูกาแฟคั่วสดประจำร้าน
            </h1>
            <p className="text-sm text-[#5C534A] mt-2">
              สกัดสดแก้วต่อแก้วตามออร์เดอร์ เลือกระดับความหวานแล้วเพิ่มลงตะกร้าเพื่อชำระผ่าน QR Code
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
              <label htmlFor="coffee-search" className="sr-only">
                ค้นหาเมนูกาแฟ
              </label>
              <Search className="w-4 h-4 text-[#8A7F74] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="coffee-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อเมนูหรือรสชาติ..."
                className="w-full h-11 pl-10 pr-4 rounded-lg bg-white border border-[#181411]/12 text-sm text-[#181411] placeholder:text-[#8A7F74] focus:outline-none focus:border-[#B4632A]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="หมวดหมู่เมนูกาแฟ"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE6] rounded-xl mb-10"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#181411] shadow-sm'
                    : 'text-[#5C534A] hover:text-[#181411]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#181411]/8 p-12 text-center">
            <p className="text-base font-medium text-[#181411]">ไม่พบเมนูกาแฟที่ตรงกับการค้นหา</p>
            <p className="text-sm text-[#5C534A] mt-1">ลองเลือกหมวดหมู่ทั้งหมดหรือค้นหาด้วยคำอื่น</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item, idx) => {
              const currentOpt = selectedOptions[item.id] || SERVING_OPTIONS[0];
              return (
                <ScrollReveal key={item.id} delayMs={idx * 45} reducedMotion={reducedMotion}>
                  <article className="group card-editorial bg-white rounded-2xl border border-[#181411]/8 overflow-hidden h-full flex flex-col">
                    <div className="relative aspect-[4/3] bg-[#ECE7DF] overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8A7F74] mb-1.5">
                        <span>{item.category}</span>
                        <span>{item.available ? 'พร้อมเสิร์ฟ' : 'สินค้าหมดชั่วคราว'}</span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-base font-semibold text-[#181411] leading-snug">
                          {item.name}
                        </h2>
                        <span className="text-base font-semibold text-[#B4632A] tabular-nums shrink-0">
                          {formatBaht(item.price)}
                        </span>
                      </div>

                      <p className="text-xs text-[#8A7F74] mt-0.5 mb-3">{item.englishName}</p>
                      <p className="text-sm text-[#5C534A] leading-relaxed mb-3 flex-1">
                        {item.description}
                      </p>

                      {item.tastingNotes && (
                        <p className="text-xs text-[#7D6C5D] pb-4 mb-4 border-b border-[#181411]/8">
                          Notes: {item.tastingNotes}
                        </p>
                      )}

                      <div className="space-y-3 mt-auto">
                        <div>
                          <label htmlFor={`opt-${item.id}`} className="sr-only">
                            เลือกรูปแบบการชงสำหรับ {item.name}
                          </label>
                          <select
                            id={`opt-${item.id}`}
                            value={currentOpt}
                            onChange={(e) =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs text-[#181411] focus:outline-none focus:border-[#B4632A]"
                          >
                            {SERVING_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          disabled={!item.available}
                          onClick={() => onAddToCart(item, currentOpt)}
                          aria-label={`สั่งซื้อ ${item.name}`}
                          className="w-full h-11 px-4 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] disabled:bg-[#C9C2B8] disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{item.available ? 'สั่งซื้อ' : 'หมดชั่วคราว'}</span>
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
