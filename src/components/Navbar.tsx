import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView, UserAccount } from '../types/coffee';

interface NavbarProps {
  shopName: string;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentUser: UserAccount | null;
  cartCount: number;
  pendingStaffOrdersCount: number;
  readyCustomerOrdersCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  shopName,
  activeView,
  onNavigate,
  currentUser,
  cartCount,
  pendingStaffOrdersCount,
  readyCustomerOrdersCount,
  onOpenCart,
  onOpenAuth,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppView; label: string; count?: number }[] = [
    { id: 'home', label: 'บรรยากาศร้าน' },
    { id: 'coffee', label: 'เมนูกาแฟ' },
    { id: 'beans', label: 'เมล็ดกาแฟ' },
  ];

  if (currentUser) {
    navItems.push({
      id: 'orders',
      label: 'คำสั่งซื้อ',
      count: readyCustomerOrdersCount > 0 ? readyCustomerOrdersCount : undefined,
    });
  }

  if (currentUser?.role === 'staff' || currentUser?.role === 'admin') {
    navItems.push({
      id: 'staff',
      label: 'คิวพนักงาน',
      count: pendingStaffOrdersCount > 0 ? pendingStaffOrdersCount : undefined,
    });
  }

  if (currentUser?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'จัดการร้าน' });
  }

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#181411]/10">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="text-base sm:text-lg font-semibold tracking-tight text-[#181411] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#B4632A] transition-colors"
        >
          {shopName}
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#181411] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:bg-[#B4632A]'
                    : 'text-[#5C534A] hover:text-[#181411]'
                }`}
              >
                {item.label}
                {item.count ? (
                  <span className="ml-1.5 text-xs font-semibold text-[#B4632A] tabular-nums">
                    ({item.count})
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action Area */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`เปิดตะกร้าสินค้า (${cartCount} รายการ)`}
                className="relative h-10 px-3.5 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium hover:bg-[#2F2721] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                <span>ตะกร้า</span>
                <span className="tabular-nums font-semibold text-[#E8B185]">{cartCount}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:inline-flex text-xs font-medium text-[#5C534A] hover:text-[#181411] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                ออกจากระบบ
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-10 px-4 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs sm:text-sm font-medium hover:bg-[#B4632A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              เข้าสู่ระบบ Gmail
            </button>
          )}

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            aria-expanded={mobileOpen}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-lg border border-[#181411]/12 text-[#181411] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#181411]/10 bg-[#FAF9F6] px-4 py-4 space-y-1">
          {currentUser && (
            <div className="pb-3 mb-2 border-b border-[#181411]/10 flex items-center justify-between text-xs text-[#5C534A]">
              <span className="truncate">{currentUser.email}</span>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="text-[#B4632A] font-medium shrink-0 ml-3 cursor-pointer"
              >
                ออกจากระบบ
              </button>
            </div>
          )}
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium flex items-center justify-between cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#181411] text-[#FAF9F6]'
                  : 'text-[#181411] hover:bg-[#EFECE6]'
              }`}
            >
              <span>{item.label}</span>
              {item.count ? (
                <span className="text-xs font-semibold tabular-nums">{item.count}</span>
              ) : null}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
