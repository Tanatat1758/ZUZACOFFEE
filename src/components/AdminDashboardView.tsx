import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Edit3,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  SUPABASE_SCHEMA_SQL,
  SUPABASE_URL,
  testSupabaseConnection,
  type SupabaseSyncStatus,
} from '../lib/supabase';
import { setSupabaseTablesAvailable } from '../lib/coffeeStore';
import type {
  AtmospherePhoto,
  CoffeeBeanItem,
  CoffeeCategory,
  CoffeeMenuItem,
  Order,
  OrderStatus,
  RoastLevel,
  SatisfactionRating,
  ShopInfo,
  ShopReview,
  UserAccount,
  UserRole,
} from '../types/coffee';
import {
  calculateSatisfactionStats,
  formatBaht,
  getOrderStatusMeta,
  isValidGmail,
} from '../utils/coffeeLogic';
import { ImageUploadField } from './ImageUploadField';
import { SafeImage } from './SafeImage';
import { SalesDashboardView } from './SalesDashboardView';

interface AdminDashboardViewProps {
  shopInfo: ShopInfo;
  atmospherePhotos: AtmospherePhoto[];
  reviews: ShopReview[];
  coffeeMenu: CoffeeMenuItem[];
  coffeeBeans: CoffeeBeanItem[];
  users: UserAccount[];
  orders: Order[];
  satisfactionRatings: SatisfactionRating[];
  onSaveShopInfo: (info: ShopInfo) => void;
  onUpsertAtmosphere: (photo: AtmospherePhoto) => void;
  onDeleteAtmosphere: (id: string) => void;
  onUpsertReview: (review: ShopReview) => void;
  onDeleteReview: (id: string) => void;
  onUpsertCoffee: (item: CoffeeMenuItem) => void;
  onDeleteCoffee: (id: string) => void;
  onUpsertBean: (bean: CoffeeBeanItem) => void;
  onDeleteBean: (id: string) => void;
  onUpsertUser: (user: UserAccount) => void;
  onDeleteUser: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
}

type AdminTab = 'dashboard' | 'shop' | 'coffee' | 'beans' | 'users' | 'orders' | 'supabase';

const COFFEE_CATEGORIES: CoffeeCategory[] = ['Signature', 'Espresso', 'Slow Bar', 'Non-Coffee'];
const ROAST_LEVELS: RoastLevel[] = [
  'คั่วอ่อน (Light)',
  'คั่วกลาง (Medium)',
  'คั่วกลาง-เข้ม (Med-Dark)',
  'คั่วเข้ม (Dark)',
];
const ORDER_STATUSES: OrderStatus[] = [
  'pending_payment',
  'confirmed',
  'preparing',
  'ready_pickup',
  'out_for_delivery',
  'completed',
];

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  shopInfo,
  atmospherePhotos,
  reviews,
  coffeeMenu,
  coffeeBeans,
  users,
  orders,
  satisfactionRatings,
  onSaveShopInfo,
  onUpsertAtmosphere,
  onDeleteAtmosphere,
  onUpsertReview,
  onDeleteReview,
  onUpsertCoffee,
  onDeleteCoffee,
  onUpsertBean,
  onDeleteBean,
  onUpsertUser,
  onDeleteUser,
  onUpdateOrderStatus,
  onDeleteOrder,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [toast, setToast] = useState<string | null>(null);

  // Shop info form state
  const [shopDraft, setShopDraft] = useState<ShopInfo>(shopInfo);
  useEffect(() => {
    setShopDraft(shopInfo);
  }, [shopInfo]);

  // Atmosphere form state
  const [atmDraft, setAtmDraft] = useState<AtmospherePhoto>({
    id: '',
    title: '',
    caption: '',
    area: 'Main Espresso Bar',
    imageUrl: '',
    orderIndex: atmospherePhotos.length + 1,
  });

  // Review form state
  const [revDraft, setRevDraft] = useState<ShopReview>({
    id: '',
    authorName: '',
    authorRole: 'ลูกค้าประจำ',
    rating: 5,
    comment: '',
    visitDate: new Date().toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    featured: true,
  });

  // Coffee form state
  const [coffeeDraft, setCoffeeDraft] = useState<CoffeeMenuItem>({
    id: '',
    name: '',
    englishName: '',
    category: 'Signature',
    price: 135,
    description: '',
    tastingNotes: '',
    imageUrl: '',
    available: true,
  });

  // Bean form state
  const [beanDraft, setBeanDraft] = useState<CoffeeBeanItem>({
    id: '',
    name: '',
    variety: '',
    origin: '',
    roastLevel: 'คั่วกลาง (Medium)',
    packSize: '250g',
    price: 390,
    tastingNotes: '',
    imageUrl: '',
    inStock: true,
  });

  // User form state
  const [userDraft, setUserDraft] = useState<UserAccount>({
    id: '',
    email: '',
    name: '',
    role: 'customer',
    verified: true,
    createdAt: new Date().toISOString(),
  });
  const [userFormError, setUserFormError] = useState<string | null>(null);

  // Supabase connection state
  const [sbStatus, setSbStatus] = useState<SupabaseSyncStatus | null>(null);
  const [checkingSb, setCheckingSb] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const runSupabaseCheck = async () => {
    setCheckingSb(true);
    const res = await testSupabaseConnection();
    setSupabaseTablesAvailable(res.tablesReady);
    setSbStatus(res);
    setCheckingSb(false);
  };

  useEffect(() => {
    if (activeTab === 'supabase' && !sbStatus) {
      void runSupabaseCheck();
    }
  }, [activeTab, sbStatus]);

  const satStats = calculateSatisfactionStats(satisfactionRatings);

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'dashboard', label: 'แดชบอร์ดยอดขาย' },
    { id: 'coffee', label: `เมนูกาแฟ (${coffeeMenu.length})` },
    { id: 'beans', label: `เมล็ดกาแฟ (${coffeeBeans.length})` },
    { id: 'shop', label: 'บรรยากาศ รีวิว & ร้าน' },
    { id: 'users', label: `สมาชิก Gmail (${users.length})` },
    { id: 'orders', label: `ออร์เดอร์ & ประเมิน (${orders.length})` },
    { id: 'supabase', label: 'เชื่อมต่อ Supabase' },
  ];

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-2">ADMIN MANAGEMENT CONSOLE</p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
              ศูนย์จัดการระบบร้านค้าครบวงจร
            </h1>
            <p className="text-sm text-[#5C534A] mt-2">
              เพิ่ม ลบ แก้ไข ภาพบรรยากาศ รีวิว เมนูกาแฟ เมล็ดกาแฟ สมาชิก Gmail ออร์เดอร์ และอัปโหลดรูปภาพผ่านหน้าเว็บได้ทันที
            </p>
          </div>

          {toast && (
            <div
              role="status"
              className="px-4 py-2.5 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium animate-fade-in-scale"
            >
              {toast}
            </div>
          )}
        </div>

        {/* Admin Navigation Tabs */}
        <div
          role="tablist"
          aria-label="หมวดหมู่การจัดการระบบแอดมิน"
          className="flex flex-wrap gap-1 p-1 bg-[#EFECE6] rounded-xl"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white text-[#181411] shadow-sm'
                  : 'text-[#5C534A] hover:text-[#181411]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB: SALES DASHBOARD (DAILY / MONTHLY / YEARLY) */}
        {activeTab === 'dashboard' && <SalesDashboardView orders={orders} />}

        {/* TAB: COFFEE MENU CRUD */}
        {activeTab === 'coffee' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!coffeeDraft.name.trim()) return;
                const payload: CoffeeMenuItem = {
                  ...coffeeDraft,
                  id: coffeeDraft.id || `cof-${Date.now()}`,
                  price: Number(coffeeDraft.price) || 0,
                };
                onUpsertCoffee(payload);
                notify(coffeeDraft.id ? 'แก้ไขเมนูกาแฟเรียบร้อยแล้ว' : 'เพิ่มเมนูกาแฟใหม่เรียบร้อยแล้ว');
                setCoffeeDraft({
                  id: '',
                  name: '',
                  englishName: '',
                  category: 'Signature',
                  price: 135,
                  description: '',
                  tastingNotes: '',
                  imageUrl: '',
                  available: true,
                });
              }}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#181411]">
                  {coffeeDraft.id ? 'แก้ไขเมนูกาแฟ' : 'เพิ่มเมนูกาแฟใหม่'}
                </h2>
                {coffeeDraft.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setCoffeeDraft({
                        id: '',
                        name: '',
                        englishName: '',
                        category: 'Signature',
                        price: 135,
                        description: '',
                        tastingNotes: '',
                        imageUrl: '',
                        available: true,
                      })
                    }
                    className="text-xs text-[#6E6359] hover:text-[#181411] cursor-pointer"
                  >
                    ยกเลิกการแก้ไข
                  </button>
                )}
              </div>

              <ImageUploadField
                label="รูปภาพเมนูกาแฟ"
                value={coffeeDraft.imageUrl}
                folder="coffee-menu"
                onChange={(url) => setCoffeeDraft((p) => ({ ...p, imageUrl: url }))}
              />

              <div>
                <label htmlFor="adm-cof-name" className="block text-xs font-medium mb-1">
                  ชื่อเมนู (ภาษาไทย)
                </label>
                <input
                  id="adm-cof-name"
                  required
                  value={coffeeDraft.name}
                  onChange={(e) => setCoffeeDraft((p) => ({ ...p, name: e.target.value }))}
                  placeholder="เช่น ซูซ่า ลาเต้เย็น"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-cof-en" className="block text-xs font-medium mb-1">
                    ชื่อภาษาอังกฤษ
                  </label>
                  <input
                    id="adm-cof-en"
                    value={coffeeDraft.englishName}
                    onChange={(e) => setCoffeeDraft((p) => ({ ...p, englishName: e.target.value }))}
                    placeholder="Iced ZUZA Latte"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adm-cof-price" className="block text-xs font-medium mb-1">
                    ราคา (บาท)
                  </label>
                  <input
                    id="adm-cof-price"
                    type="number"
                    min={0}
                    required
                    value={coffeeDraft.price}
                    onChange={(e) =>
                      setCoffeeDraft((p) => ({ ...p, price: Number(e.target.value) }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-cof-cat" className="block text-xs font-medium mb-1">
                    หมวดหมู่
                  </label>
                  <select
                    id="adm-cof-cat"
                    value={coffeeDraft.category}
                    onChange={(e) =>
                      setCoffeeDraft((p) => ({
                        ...p,
                        category: e.target.value as CoffeeCategory,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  >
                    {COFFEE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={coffeeDraft.available}
                      onChange={(e) =>
                        setCoffeeDraft((p) => ({ ...p, available: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#B4632A]"
                    />
                    <span>เปิดขาย (พร้อมเสิร์ฟ)</span>
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="adm-cof-notes" className="block text-xs font-medium mb-1">
                  Tasting Notes
                </label>
                <input
                  id="adm-cof-notes"
                  value={coffeeDraft.tastingNotes}
                  onChange={(e) => setCoffeeDraft((p) => ({ ...p, tastingNotes: e.target.value }))}
                  placeholder="Caramel · Roasted Nut"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <div>
                <label htmlFor="adm-cof-desc" className="block text-xs font-medium mb-1">
                  รายละเอียดเมนู
                </label>
                <textarea
                  id="adm-cof-desc"
                  rows={3}
                  value={coffeeDraft.description}
                  onChange={(e) => setCoffeeDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="คำอธิบายรสชาติและวัตถุดิบ..."
                  className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{coffeeDraft.id ? 'บันทึกการแก้ไขเมนูกาแฟ' : 'เพิ่มเมนูกาแฟ'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {coffeeMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#181411]/10 p-4 flex items-center gap-4"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#ECE7DF] shrink-0">
                    <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#181411] truncate">{item.name}</p>
                    <p className="text-xs text-[#6E6359]">
                      {item.category} ·{' '}
                      <span className="font-semibold text-[#B4632A] tabular-nums">
                        {formatBaht(item.price)}
                      </span>{' '}
                      · {item.available ? 'เปิดขาย' : 'หมดชั่วคราว'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCoffeeDraft(item)}
                      aria-label={`แก้ไขเมนู ${item.name}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:border-[#B4632A] flex items-center justify-center text-[#181411] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCoffee(item.id);
                        notify(`ลบเมนู ${item.name} แล้ว`);
                      }}
                      aria-label={`ลบเมนู ${item.name}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:border-[#9E2828] hover:text-[#9E2828] flex items-center justify-center text-[#5C534A] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: COFFEE BEANS CRUD */}
        {activeTab === 'beans' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!beanDraft.name.trim()) return;
                const payload: CoffeeBeanItem = {
                  ...beanDraft,
                  id: beanDraft.id || `bean-${Date.now()}`,
                  price: Number(beanDraft.price) || 0,
                };
                onUpsertBean(payload);
                notify(beanDraft.id ? 'แก้ไขข้อมูลเมล็ดกาแฟแล้ว' : 'เพิ่มเมล็ดกาแฟใหม่แล้ว');
                setBeanDraft({
                  id: '',
                  name: '',
                  variety: '',
                  origin: '',
                  roastLevel: 'คั่วกลาง (Medium)',
                  packSize: '250g',
                  price: 390,
                  tastingNotes: '',
                  imageUrl: '',
                  inStock: true,
                });
              }}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#181411]">
                  {beanDraft.id ? 'แก้ไขเมล็ดกาแฟ' : 'เพิ่มเมล็ดกาแฟใหม่'}
                </h2>
                {beanDraft.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setBeanDraft({
                        id: '',
                        name: '',
                        variety: '',
                        origin: '',
                        roastLevel: 'คั่วกลาง (Medium)',
                        packSize: '250g',
                        price: 390,
                        tastingNotes: '',
                        imageUrl: '',
                        inStock: true,
                      })
                    }
                    className="text-xs text-[#6E6359] hover:text-[#181411] cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                )}
              </div>

              <ImageUploadField
                label="รูปภาพถุงเมล็ดกาแฟ"
                value={beanDraft.imageUrl}
                folder="coffee-beans"
                onChange={(url) => setBeanDraft((p) => ({ ...p, imageUrl: url }))}
              />

              <div>
                <label htmlFor="adm-bean-name" className="block text-xs font-medium mb-1">
                  ชื่อสินค้าเมล็ดกาแฟ
                </label>
                <input
                  id="adm-bean-name"
                  required
                  value={beanDraft.name}
                  onChange={(e) => setBeanDraft((p) => ({ ...p, name: e.target.value }))}
                  placeholder="เช่น Kenya AA Nyeri"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-bean-variety" className="block text-xs font-medium mb-1">
                    ชนิดเมล็ดกาแฟ
                  </label>
                  <input
                    id="adm-bean-variety"
                    required
                    value={beanDraft.variety}
                    onChange={(e) => setBeanDraft((p) => ({ ...p, variety: e.target.value }))}
                    placeholder="Arabica SL28"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adm-bean-origin" className="block text-xs font-medium mb-1">
                    แหล่งผลิต
                  </label>
                  <input
                    id="adm-bean-origin"
                    required
                    value={beanDraft.origin}
                    onChange={(e) => setBeanDraft((p) => ({ ...p, origin: e.target.value }))}
                    placeholder="Nyeri · Kenya"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="adm-bean-roast" className="block text-xs font-medium mb-1">
                    ระดับการคั่ว
                  </label>
                  <select
                    id="adm-bean-roast"
                    value={beanDraft.roastLevel}
                    onChange={(e) =>
                      setBeanDraft((p) => ({ ...p, roastLevel: e.target.value as RoastLevel }))
                    }
                    className="w-full h-10 px-2 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs"
                  >
                    {ROAST_LEVELS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-bean-size" className="block text-xs font-medium mb-1">
                    ขนาดบรรจุ
                  </label>
                  <input
                    id="adm-bean-size"
                    required
                    value={beanDraft.packSize}
                    onChange={(e) => setBeanDraft((p) => ({ ...p, packSize: e.target.value }))}
                    placeholder="250g"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adm-bean-price" className="block text-xs font-medium mb-1">
                    ราคา (บาท)
                  </label>
                  <input
                    id="adm-bean-price"
                    type="number"
                    min={0}
                    required
                    value={beanDraft.price}
                    onChange={(e) =>
                      setBeanDraft((p) => ({ ...p, price: Number(e.target.value) }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adm-bean-notes" className="block text-xs font-medium mb-1">
                  Tasting Notes
                </label>
                <input
                  id="adm-bean-notes"
                  value={beanDraft.tastingNotes}
                  onChange={(e) => setBeanDraft((p) => ({ ...p, tastingNotes: e.target.value }))}
                  placeholder="Blackcurrant · Grapefruit · Brown Sugar"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={beanDraft.inStock}
                  onChange={(e) => setBeanDraft((p) => ({ ...p, inStock: e.target.checked }))}
                  className="w-4 h-4 accent-[#B4632A]"
                />
                <span>มีสินค้าพร้อมส่ง</span>
              </label>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{beanDraft.id ? 'บันทึกการแก้ไขเมล็ดกาแฟ' : 'เพิ่มเมล็ดกาแฟ'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {coffeeBeans.map((bean) => (
                <div
                  key={bean.id}
                  className="bg-white rounded-2xl border border-[#181411]/10 p-4 flex items-center gap-4"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#ECE7DF] shrink-0">
                    <SafeImage src={bean.imageUrl} alt={bean.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#181411] truncate">{bean.name}</p>
                    <p className="text-xs text-[#6E6359] truncate">
                      {bean.variety} · {bean.origin}
                    </p>
                    <p className="text-xs text-[#6E6359]">
                      {bean.roastLevel} · {bean.packSize} ·{' '}
                      <span className="font-semibold text-[#B4632A] tabular-nums">
                        {formatBaht(bean.price)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setBeanDraft(bean)}
                      aria-label={`แก้ไขเมล็ด ${bean.name}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:border-[#B4632A] flex items-center justify-center cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteBean(bean.id);
                        notify(`ลบเมล็ดกาแฟ ${bean.name} แล้ว`);
                      }}
                      aria-label={`ลบเมล็ด ${bean.name}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:border-[#9E2828] hover:text-[#9E2828] flex items-center justify-center text-[#5C534A] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: SHOP INFO, ATMOSPHERE GALLERY & REVIEWS */}
        {activeTab === 'shop' && (
          <div className="space-y-10">
            {/* Shop Info Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSaveShopInfo(shopDraft);
                notify('บันทึกข้อมูลร้านและข้อมูลติดต่อแล้ว');
              }}
              className="bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-5"
            >
              <h2 className="text-base font-semibold text-[#181411]">
                แก้ไขข้อมูลแนะนำร้าน ช่องทางติดต่อ และบัญชี QR PromptPay
              </h2>

              <ImageUploadField
                label="ภาพปกหน้าร้าน (Hero Image)"
                value={shopDraft.heroImage}
                folder="shop-hero"
                onChange={(url) => setShopDraft((p) => ({ ...p, heroImage: url }))}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="shop-name" className="block text-xs font-medium mb-1">
                    ชื่อร้าน
                  </label>
                  <input
                    id="shop-name"
                    value={shopDraft.name}
                    onChange={(e) => setShopDraft((p) => ({ ...p, name: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="shop-sub" className="block text-xs font-medium mb-1">
                    หัวข้อหลักหน้าแรก
                  </label>
                  <input
                    id="shop-sub"
                    value={shopDraft.subtitle}
                    onChange={(e) => setShopDraft((p) => ({ ...p, subtitle: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="shop-hours" className="block text-xs font-medium mb-1">
                    เวลาเปิดทำการ
                  </label>
                  <input
                    id="shop-hours"
                    value={shopDraft.hours}
                    onChange={(e) => setShopDraft((p) => ({ ...p, hours: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="shop-phone" className="block text-xs font-medium mb-1">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    id="shop-phone"
                    value={shopDraft.phone}
                    onChange={(e) => setShopDraft((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="shop-pp" className="block text-xs font-medium mb-1">
                    หมายเลขพร้อมเพย์ QR Code
                  </label>
                  <input
                    id="shop-pp"
                    value={shopDraft.promptPayId}
                    onChange={(e) => setShopDraft((p) => ({ ...p, promptPayId: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="shop-pp-name" className="block text-xs font-medium mb-1">
                    ชื่อบัญชีพร้อมเพย์
                  </label>
                  <input
                    id="shop-pp-name"
                    value={shopDraft.promptPayAccountName}
                    onChange={(e) =>
                      setShopDraft((p) => ({ ...p, promptPayAccountName: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="shop-addr" className="block text-xs font-medium mb-1">
                  ที่อยู่ร้าน
                </label>
                <input
                  id="shop-addr"
                  value={shopDraft.address}
                  onChange={(e) => setShopDraft((p) => ({ ...p, address: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <div>
                <label htmlFor="shop-story" className="block text-xs font-medium mb-1">
                  เรื่องราวแนะนำร้าน
                </label>
                <textarea
                  id="shop-story"
                  rows={3}
                  value={shopDraft.storyBody}
                  onChange={(e) => setShopDraft((p) => ({ ...p, storyBody: e.target.value }))}
                  className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-6 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors cursor-pointer"
              >
                บันทึกข้อมูลร้านค้า
              </button>
            </form>

            {/* Atmosphere Gallery CRUD */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!atmDraft.title.trim()) return;
                  onUpsertAtmosphere({
                    ...atmDraft,
                    id: atmDraft.id || `atm-${Date.now()}`,
                  });
                  notify(atmDraft.id ? 'แก้ไขภาพบรรยากาศแล้ว' : 'เพิ่มภาพบรรยากาศใหม่แล้ว');
                  setAtmDraft({
                    id: '',
                    title: '',
                    caption: '',
                    area: 'Main Espresso Bar',
                    imageUrl: '',
                    orderIndex: atmospherePhotos.length + 2,
                  });
                }}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-[#181411]">
                  {atmDraft.id ? 'แก้ไขภาพบรรยากาศร้าน' : 'เพิ่มภาพบรรยากาศร้าน'}
                </h3>
                <ImageUploadField
                  label="อัปโหลดภาพบรรยากาศ"
                  value={atmDraft.imageUrl}
                  folder="atmosphere"
                  onChange={(url) => setAtmDraft((p) => ({ ...p, imageUrl: url }))}
                />
                <input
                  required
                  aria-label="หัวข้อภาพบรรยากาศ"
                  value={atmDraft.title}
                  onChange={(e) => setAtmDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="ชื่อมุม/บรรยากาศ"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
                <input
                  aria-label="โซนภายในร้าน"
                  value={atmDraft.area}
                  onChange={(e) => setAtmDraft((p) => ({ ...p, area: e.target.value }))}
                  placeholder="โซน เช่น Garden Seating"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
                <textarea
                  rows={2}
                  aria-label="คำบรรยายบรรยากาศ"
                  value={atmDraft.caption}
                  onChange={(e) => setAtmDraft((p) => ({ ...p, caption: e.target.value }))}
                  placeholder="คำบรรยายบรรยากาศมุมนี้..."
                  className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium hover:bg-[#B4632A] cursor-pointer"
                >
                  {atmDraft.id ? 'บันทึกภาพบรรยากาศ' : 'เพิ่มภาพบรรยากาศ'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {atmospherePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="bg-white rounded-2xl border border-[#181411]/10 p-4 flex items-center gap-4"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#ECE7DF] shrink-0">
                      <SafeImage src={photo.imageUrl} alt={photo.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#181411] truncate">{photo.title}</p>
                      <p className="text-xs text-[#6E6359] truncate">{photo.area}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setAtmDraft(photo)}
                        aria-label={`แก้ไขภาพ ${photo.title}`}
                        className="w-9 h-9 rounded-lg border border-[#181411]/12 flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAtmosphere(photo.id);
                          notify('ลบภาพบรรยากาศแล้ว');
                        }}
                        aria-label={`ลบภาพ ${photo.title}`}
                        className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:text-[#9E2828] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shop Reviews CRUD */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!revDraft.authorName.trim() || !revDraft.comment.trim()) return;
                  onUpsertReview({
                    ...revDraft,
                    id: revDraft.id || `rev-${Date.now()}`,
                  });
                  notify(revDraft.id ? 'แก้ไขรีวิวแล้ว' : 'เพิ่มรีวิวร้านแล้ว');
                  setRevDraft({
                    id: '',
                    authorName: '',
                    authorRole: 'ลูกค้าประจำ',
                    rating: 5,
                    comment: '',
                    visitDate: new Date().toLocaleDateString('th-TH', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }),
                    featured: true,
                  });
                }}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-[#181411]">
                  {revDraft.id ? 'แก้ไขรีวิวร้าน' : 'เพิ่มรีวิวจากผู้มาเยือน'}
                </h3>
                <input
                  required
                  aria-label="ชื่อผู้รีวิว"
                  value={revDraft.authorName}
                  onChange={(e) => setRevDraft((p) => ({ ...p, authorName: e.target.value }))}
                  placeholder="ชื่อผู้รีวิว"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    aria-label="บทบาทผู้รีวิว"
                    value={revDraft.authorRole}
                    onChange={(e) => setRevDraft((p) => ({ ...p, authorRole: e.target.value }))}
                    placeholder="เช่น นักออกแบบ"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  />
                  <select
                    aria-label="คะแนนดาวรีวิว"
                    value={revDraft.rating}
                    onChange={(e) =>
                      setRevDraft((p) => ({ ...p, rating: Number(e.target.value) }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} ดาว
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  aria-label="ข้อความรีวิว"
                  value={revDraft.comment}
                  onChange={(e) => setRevDraft((p) => ({ ...p, comment: e.target.value }))}
                  placeholder="ข้อความรีวิวบรรยากาศและรสชาติ..."
                  className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium hover:bg-[#B4632A] cursor-pointer"
                >
                  {revDraft.id ? 'บันทึกรีวิว' : 'เพิ่มรีวิวร้าน'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl border border-[#181411]/10 p-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#181411]">
                        {rev.authorName} · {rev.rating}/5 ดาว
                      </p>
                      <p className="text-xs text-[#5C534A] mt-1">{rev.comment}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setRevDraft(rev)}
                        aria-label={`แก้ไขรีวิวของ ${rev.authorName}`}
                        className="w-9 h-9 rounded-lg border border-[#181411]/12 flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteReview(rev.id);
                          notify('ลบรีวิวเรียบร้อยแล้ว');
                        }}
                        aria-label={`ลบรีวิวของ ${rev.authorName}`}
                        className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:text-[#9E2828] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: USERS & GMAIL ACCOUNTS CRUD */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setUserFormError(null);
                const normalized = userDraft.email.trim().toLowerCase();
                if (!isValidGmail(normalized)) {
                  setUserFormError('บัญชีสมาชิกต้องใช้อีเมล @gmail.com เท่านั้น');
                  return;
                }
                if (!userDraft.name.trim()) {
                  setUserFormError('กรุณากรอกชื่อผู้ใช้');
                  return;
                }
                onUpsertUser({
                  ...userDraft,
                  id: userDraft.id || `usr-${Date.now()}`,
                  email: normalized,
                });
                notify(userDraft.id ? 'แก้ไขข้อมูลสมาชิกแล้ว' : 'เพิ่มสมาชิก Gmail ใหม่แล้ว');
                setUserDraft({
                  id: '',
                  email: '',
                  name: '',
                  role: 'customer',
                  verified: true,
                  createdAt: new Date().toISOString(),
                });
              }}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#181411]">
                {userDraft.id ? 'แก้ไขบัญชีสมาชิก Gmail' : 'เพิ่มสมาชิก Gmail ใหม่'}
              </h2>
              {userFormError && (
                <p role="alert" className="text-xs text-[#9E2828] bg-[#FCEEEE] p-2.5 rounded-lg">
                  {userFormError}
                </p>
              )}
              <div>
                <label htmlFor="adm-usr-name" className="block text-xs font-medium mb-1">
                  ชื่อ-นามสกุล
                </label>
                <input
                  id="adm-usr-name"
                  required
                  value={userDraft.name}
                  onChange={(e) => setUserDraft((p) => ({ ...p, name: e.target.value }))}
                  placeholder="ชื่อสมาชิก"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-usr-email" className="block text-xs font-medium mb-1">
                  บัญชี Gmail
                </label>
                <input
                  id="adm-usr-email"
                  type="email"
                  required
                  value={userDraft.email}
                  onChange={(e) => setUserDraft((p) => ({ ...p, email: e.target.value }))}
                  placeholder="member@gmail.com"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="adm-usr-role" className="block text-xs font-medium mb-1">
                    บทบาท
                  </label>
                  <select
                    id="adm-usr-role"
                    value={userDraft.role}
                    onChange={(e) =>
                      setUserDraft((p) => ({ ...p, role: e.target.value as UserRole }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-sm"
                  >
                    <option value="customer">ลูกค้า (Customer)</option>
                    <option value="staff">พนักงาน (Staff)</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={userDraft.verified}
                      onChange={(e) =>
                        setUserDraft((p) => ({ ...p, verified: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#B4632A]"
                    />
                    <span>ยืนยันลิงก์ Gmail แล้ว</span>
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] cursor-pointer"
              >
                {userDraft.id ? 'บันทึกการแก้ไขสมาชิก' : 'เพิ่มสมาชิก Gmail'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="bg-white rounded-2xl border border-[#181411]/10 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#181411] truncate">{u.name}</p>
                    <p className="text-xs text-[#6E6359] truncate">
                      {u.email} · {u.role} ·{' '}
                      {u.verified ? 'ยืนยันอีเมลแล้ว' : 'รอยืนยันลิงก์ Gmail'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setUserDraft(u)}
                      aria-label={`แก้ไขผู้ใช้ ${u.email}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 flex items-center justify-center cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteUser(u.id);
                        notify(`ลบผู้ใช้ ${u.email} แล้ว`);
                      }}
                      aria-label={`ลบผู้ใช้ ${u.email}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:text-[#9E2828] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ORDERS & SATISFACTION 0-10 ANALYTICS */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            {/* Satisfaction 0-10 Analytics Summary */}
            <div className="bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#B4632A] mb-1">
                    CUSTOMER SATISFACTION (0 – 10)
                  </p>
                  <h2 className="text-lg font-semibold text-[#181411]">
                    สรุปผลประเมินความพึงพอใจจากลูกค้าที่รับสินค้าแล้ว
                  </h2>
                </div>
                <div className="flex items-baseline gap-6 tabular-nums">
                  <div>
                    <span className="text-3xl font-semibold text-[#181411]">
                      {satStats.average}
                    </span>
                    <span className="text-xs text-[#6E6359]"> / 10 เฉลี่ย</span>
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-[#2B6E4A]">
                      {satStats.highSatisfactionRate}%
                    </span>
                    <span className="text-xs text-[#6E6359]"> พึงพอใจสูง (8–10)</span>
                  </div>
                </div>
              </div>

              {/* Distribution bars 0-10 */}
              <div className="grid grid-cols-11 gap-2 items-end h-28 pt-4 border-t border-[#181411]/8">
                {Array.from({ length: 11 }, (_, score) => {
                  const count = satStats.distribution[score] || 0;
                  const maxCount = Math.max(1, ...Object.values(satStats.distribution));
                  const pct = Math.round((count / maxCount) * 100);
                  return (
                    <div key={score} className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[10px] text-[#6E6359] tabular-nums">{count}</span>
                      <div className="w-full bg-[#EFECE6] rounded-t h-16 flex items-end overflow-hidden">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full transition-all ${
                            score >= 8 ? 'bg-[#B4632A]' : 'bg-[#7D6C5D]'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-medium text-[#181411] tabular-nums">
                        {score}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Recent satisfaction responses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {satisfactionRatings.map((sat) => (
                  <div
                    key={sat.id}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-[#181411]/8 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#181411]">
                        {sat.customerName} · {sat.orderNumber}
                      </span>
                      <span className="font-semibold text-[#B4632A] tabular-nums">
                        {sat.score} / 10
                      </span>
                    </div>
                    <p className="text-[#5C534A]">{sat.comment || 'ไม่มีข้อความเพิ่มเติม'}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order CRUD list */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-[#181411]">จัดการคำสั่งซื้อทั้งหมด</h3>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-[#181411]/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#181411] tabular-nums">
                      {ord.orderNumber} · {ord.customerName} ({ord.customerEmail})
                    </p>
                    <p className="text-xs text-[#6E6359] mt-0.5">
                      {ord.fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'จัดส่ง'} ·{' '}
                      {formatBaht(ord.total)} · {getOrderStatusMeta(ord.status).shortLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`เปลี่ยนสถานะออร์เดอร์ ${ord.orderNumber}`}
                      value={ord.status}
                      onChange={(e) => {
                        onUpdateOrderStatus(ord.id, e.target.value as OrderStatus);
                        notify(`อัปเดตสถานะ ${ord.orderNumber} แล้ว`);
                      }}
                      className="h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {getOrderStatusMeta(st).shortLabel}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteOrder(ord.id);
                        notify(`ลบออร์เดอร์ ${ord.orderNumber} แล้ว`);
                      }}
                      aria-label={`ลบออร์เดอร์ ${ord.orderNumber}`}
                      className="w-9 h-9 rounded-lg border border-[#181411]/12 hover:text-[#9E2828] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: SUPABASE CONNECTION & SCHEMA */}
        {activeTab === 'supabase' && (
          <div className="bg-white rounded-2xl border border-[#181411]/10 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-[#B4632A] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-base font-semibold text-[#181411]">
                    การเชื่อมต่อ Supabase Project
                  </h2>
                  <p className="text-xs text-[#6E6359] mt-0.5 break-all">{SUPABASE_URL}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={checkingSb}
                onClick={runSupabaseCheck}
                className="h-10 px-4 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium hover:bg-[#B4632A] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingSb ? 'animate-spin' : ''}`} />
                <span>ทดสอบการเชื่อมต่อ</span>
              </button>
            </div>

            {sbStatus && (
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#181411]/10 text-xs text-[#181411]">
                <p className="font-semibold mb-1">
                  สถานะ: {sbStatus.tablesReady ? 'พร้อมซิงก์ฐานข้อมูลเต็มรูปแบบ' : 'เชื่อมต่อแล้ว (พร้อมใช้งานโหมดสำรองอัตโนมัติ)'}
                </p>
                <p className="text-[#5C534A]">{sbStatus.message}</p>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#181411]">
                  SQL สำหรับสร้างตารางและ Storage Bucket ใน Supabase SQL Editor
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(SUPABASE_SCHEMA_SQL);
                    setCopiedSql(true);
                    window.setTimeout(() => setCopiedSql(false), 2400);
                  }}
                  className="h-9 px-3.5 rounded-lg border border-[#181411]/15 text-xs font-medium hover:border-[#B4632A] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-[#2B6E4A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'คัดลอก SQL แล้ว' : 'คัดลอก SQL Schema'}</span>
                </button>
              </div>

              <pre className="p-4 rounded-xl bg-[#181411] text-[#E6DDD3] text-xs overflow-x-auto max-h-72 leading-relaxed">
                {SUPABASE_SCHEMA_SQL}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
