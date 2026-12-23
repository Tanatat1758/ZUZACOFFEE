import React, { useState } from 'react';
import { ArrowRight, Clock, Mail, MapPin, Phone, QrCode, Star, X } from 'lucide-react';
import type {
  AppView,
  AtmospherePhoto,
  SatisfactionRating,
  ShopInfo,
  ShopReview,
  UserAccount,
} from '../types/coffee';
import { calculateSatisfactionStats } from '../utils/coffeeLogic';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

interface HomeViewProps {
  shopInfo: ShopInfo;
  atmospherePhotos: AtmospherePhoto[];
  reviews: ShopReview[];
  satisfactionRatings: SatisfactionRating[];
  currentUser: UserAccount | null;
  reducedMotion: boolean;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenQrModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  shopInfo,
  atmospherePhotos,
  reviews,
  satisfactionRatings,
  currentUser,
  reducedMotion,
  onNavigate,
  onOpenAuth,
  onOpenQrModal,
}) => {
  const [lightboxPhoto, setLightboxPhoto] = useState<AtmospherePhoto | null>(null);
  const satStats = calculateSatisfactionStats(satisfactionRatings);
  const avgStar =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-20 sm:space-y-24 pb-20">
      {/* Section 1: Storefront Editorial Hero */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-[#B4632A] mb-4">
                  SPECIALTY ROASTERY · ARI, BANGKOK
                </p>
                <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.18] text-[#181411]">
                  {shopInfo.subtitle}
                </h1>
                <p className="mt-5 text-base leading-relaxed text-[#5C534A] max-w-[46ch]">
                  {shopInfo.storyBody}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#181411]/10 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  {currentUser ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onNavigate('coffee')}
                        className="h-12 px-6 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <span>สั่งเมนูกาแฟสด</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('beans')}
                        className="h-12 px-5 rounded-lg border border-[#181411]/20 text-[#181411] text-sm font-medium hover:border-[#181411] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        เลือกซื้อเมล็ดกาแฟ
                      </button>
                      <button
                        type="button"
                        onClick={onOpenQrModal}
                        className="h-12 px-5 rounded-lg border border-[#B4632A]/40 bg-[#FAF9F6] text-[#B4632A] text-sm font-medium hover:bg-[#B4632A] hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>สแกน QR สั่งกาแฟ</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="h-12 px-6 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <span>เข้าสู่ระบบด้วย Gmail เพื่อสั่งซื้อ</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onOpenQrModal}
                        className="h-12 px-5 rounded-lg border border-[#B4632A]/40 bg-[#FAF9F6] text-[#B4632A] text-sm font-medium hover:bg-[#B4632A] hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>สแกน QR สั่งกาแฟ</span>
                      </button>
                      <a
                        href="#atmosphere-gallery"
                        className="h-12 px-5 rounded-lg border border-[#181411]/20 text-[#181411] text-sm font-medium hover:border-[#181411] transition-colors inline-flex items-center whitespace-nowrap"
                      >
                        ชมบรรยากาศร้าน
                      </a>
                    </>
                  )}
                </div>

                {!currentUser && (
                  <p className="text-xs text-[#6E6359]">
                    บุคคลทั่วไปสามารถชมบรรยากาศ รีวิว และข้อมูลร้านได้ทันที · สมัครหรือเข้าสู่ระบบด้วย Gmail เพื่อดูเมนูกาแฟ เมล็ดกาแฟ และสั่งซื้อออนไลน์
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative h-[320px] sm:h-[440px] lg:h-full min-h-[380px] rounded-2xl overflow-hidden bg-[#ECE7DF]">
                <SafeImage
                  src={shopInfo.heroImage}
                  alt={`บรรยากาศภายในร้าน ${shopInfo.name}`}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 sm:p-8 text-white">
                  <p className="text-xs text-white/80">
                    {shopInfo.hours} · คั่วสดใหม่ทุกสัปดาห์
                  </p>
                  <p className="text-sm sm:text-base font-medium mt-1">
                    {shopInfo.storyTitle}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Quiet Proof Strip below hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-[#181411]/10">
            <div>
              <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
                {avgStar} / 5.0
              </p>
              <p className="text-xs text-[#6E6359] mt-1">คะแนนรีวิวบรรยากาศจากผู้มาเยือน</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
                {satStats.count > 0 ? `${satStats.average} / 10` : '10.0 / 10'}
              </p>
              <p className="text-xs text-[#6E6359] mt-1">
                ความพึงพอใจหลังรับสินค้า ({satStats.count} รายการ)
              </p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
                72 ชม.
              </p>
              <p className="text-xs text-[#6E6359] mt-1">ความสดใหม่ของเมล็ดนับจากวันคั่ว</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
                รับร้าน / จัดส่ง
              </p>
              <p className="text-xs text-[#6E6359] mt-1">ชำระผ่าน QR Code พร้อมเสียงแจ้งเตือน</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Atmosphere Photo Gallery */}
      <section id="atmosphere-gallery">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal reducedMotion={reducedMotion}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium text-[#B4632A] mb-2">
                  01. บรรยากาศภายในร้าน
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181411]">
                  แสงเช้า กลิ่นกาแฟคั่ว และพื้นที่แห่งความสงบ
                </h2>
              </div>
              <p className="text-sm text-[#5C534A] max-w-md">
                คลิกที่ภาพแต่ละมุมเพื่อรับชมรายละเอียดพื้นที่นั่ง สโลว์บาร์ และโซนโรงคั่วของเรา
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {atmospherePhotos.map((photo, idx) => (
              <ScrollReveal key={photo.id} delayMs={idx * 70} reducedMotion={reducedMotion}>
                <article className="group card-editorial bg-white rounded-2xl overflow-hidden border border-[#181411]/8 h-full flex flex-col">
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`ดูภาพขนาดใหญ่: ${photo.title}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7DF] cursor-pointer text-left"
                  >
                    <SafeImage
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </button>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs text-[#8A7F74] mb-2">
                      {photo.area} · 0{idx + 1}
                    </p>
                    <h3 className="text-base font-semibold text-[#181411] mb-2">
                      {photo.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5C534A] flex-1">
                      {photo.caption}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Verified Customer Reviews */}
      <section className="py-16 bg-[#F3F0EA] border-y border-[#181411]/8">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal reducedMotion={reducedMotion}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium text-[#B4632A] mb-2">
                  02. รีวิวจากผู้มาเยือน
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181411]">
                  เสียงตอบรับจากคนรักกาแฟ
                </h2>
              </div>
              <p className="text-sm text-[#5C534A] tabular-nums">
                รีวิวทั้งหมด {reviews.length} รายการ · คะแนนเฉลี่ย {avgStar} / 5.0
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, idx) => (
              <ScrollReveal key={rev.id} delayMs={idx * 70} reducedMotion={reducedMotion}>
                <article className="bg-white rounded-2xl p-6 sm:p-7 border border-[#181411]/8 h-full flex flex-col justify-between">
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#B4632A] mb-4"
                      aria-label={`คะแนน ${rev.rating} จาก 5 ดาว`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="w-4 h-4"
                          fill={starIdx < rev.rating ? 'currentColor' : 'none'}
                          strokeWidth={1.6}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#181411]">
                      “{rev.comment}”
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#181411]/8 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-semibold text-[#181411]">{rev.authorName}</p>
                      <p className="text-[#6E6359]">{rev.authorRole}</p>
                    </div>
                    <span className="text-[#8A7F74] shrink-0">{rev.visitDate}</span>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Shop Story & Contact Information */}
      <section id="contact-info">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal reducedMotion={reducedMotion}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#B4632A] mb-2">
                  03. แนะนำร้านและข้อมูลติดต่อ
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#181411] mb-4">
                  แวะมาจิบกาแฟหรือสั่งล่วงหน้าได้เลย
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#5C534A] mb-8">
                  ไม่ว่าคุณจะมานั่งพักผ่อนที่ร้าน หรือสั่งกาแฟและเมล็ดกาแฟคั่วสดผ่านระบบออนไลน์
                  เราพร้อมดูแลทุกแก้วด้วยความใส่ใจ พร้อมบริการแจ้งเตือนเมื่อผลิตเสร็จทันที
                </p>

                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#B4632A] mt-1 shrink-0" />
                    <div>
                      <dt className="font-medium text-[#181411]">ที่ตั้งร้าน</dt>
                      <dd className="text-[#5C534A]">{shopInfo.address}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#B4632A] mt-1 shrink-0" />
                    <div>
                      <dt className="font-medium text-[#181411]">เวลาเปิดทำการ</dt>
                      <dd className="text-[#5C534A]">{shopInfo.hours}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#B4632A] mt-1 shrink-0" />
                    <div>
                      <dt className="font-medium text-[#181411]">โทรศัพท์</dt>
                      <dd className="text-[#5C534A] tabular-nums">{shopInfo.phone}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#B4632A] mt-1 shrink-0" />
                    <div>
                      <dt className="font-medium text-[#181411]">อีเมล &amp; โซเชียล</dt>
                      <dd className="text-[#5C534A]">
                        {shopInfo.email} · IG: {shopInfo.instagram}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6 bg-[#181411] text-[#FAF9F6] rounded-2xl p-8 sm:p-10">
                <p className="text-xs tracking-[0.18em] text-[#D89A6A] mb-3">
                  MEMBER ORDERING EXPERIENCE
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold mb-4">
                  สั่งซื้อง่าย ครบจบใน 4 ขั้นตอน
                </h3>
                <ol className="space-y-4 text-sm text-[#DDD5CB]">
                  <li className="flex gap-3">
                    <span className="font-semibold text-[#D89A6A] tabular-nums">01.</span>
                    <span>ลงทะเบียนและยืนยันตัวตนด้วยบัญชี Gmail พร้อมกำหนดรหัสผ่านด้วยตนเอง</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-[#D89A6A] tabular-nums">02.</span>
                    <span>เลือกสั่งเมนูกาแฟสดหรือสแกน QR ประจำโต๊ะ แล้วชำระเงินพร้อมแนบสลิป</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-[#D89A6A] tabular-nums">03.</span>
                    <span>คำสั่งซื้อวิ่งตรงไปยังคนทำกาแฟทันที เพื่อชงตามออร์เดอร์และเสิร์ฟ</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-semibold text-[#D89A6A] tabular-nums">04.</span>
                    <span>รับเสียงแจ้งเตือนทันทีเมื่อสินค้าพร้อมรับหรือกำลังจัดส่ง พร้อมประเมินความพึงพอใจ 0–10</span>
                  </li>
                </ol>

                <div className="mt-8">
                  {currentUser ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('coffee')}
                      className="h-11 px-6 rounded-lg bg-[#D89A6A] text-[#181411] text-sm font-semibold hover:bg-[#E5B084] transition-colors cursor-pointer"
                    >
                      ไปที่หน้าเมนูกาแฟเลย
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="h-11 px-6 rounded-lg bg-[#D89A6A] text-[#181411] text-sm font-semibold hover:bg-[#E5B084] transition-colors cursor-pointer"
                    >
                      สมัครสมาชิก / เข้าสู่ระบบ Gmail
                    </button>
                  )}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Lightbox Modal for Atmosphere Gallery */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-[#FAF9F6] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl animate-fade-in-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#181411]">
              <SafeImage
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="ปิดหน้าต่างดูภาพ"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#B4632A] mb-1">{lightboxPhoto.area}</p>
              <h3 className="text-lg font-semibold text-[#181411] mb-2">
                {lightboxPhoto.title}
              </h3>
              <p className="text-sm text-[#5C534A] leading-relaxed">
                {lightboxPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
