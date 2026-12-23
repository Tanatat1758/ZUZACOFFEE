import React, { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';
import { BeansMenuView } from './components/BeansMenuView';
import { CartCheckoutDrawer, type QrOrderContext } from './components/CartCheckoutDrawer';
import { CoffeeMascot } from './components/CoffeeMascot';
import { CoffeeMenuView } from './components/CoffeeMenuView';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { OpeningSplash } from './components/OpeningSplash';
import { OrdersView } from './components/OrdersView';
import { QR_TABLE_PRESETS, QrOrderModal } from './components/QrOrderModal';
import { SatisfactionModal } from './components/SatisfactionModal';
import { StaffQueueView } from './components/StaffQueueView';
import {
  hydrateFromSupabase,
  loadLocalState,
  saveLocalState,
  syncAtmosphereDelete,
  syncAtmosphereUpsert,
  syncBeanDelete,
  syncBeanUpsert,
  syncCoffeeDelete,
  syncCoffeeUpsert,
  syncOrderDelete,
  syncOrderUpsert,
  syncReviewDelete,
  syncReviewUpsert,
  syncSatisfactionUpsert,
  syncShopInfoToSupabase,
  syncUserDelete,
  syncUserUpsert,
  type AppPersistedState,
} from './lib/coffeeStore';
import type {
  AppView,
  AtmospherePhoto,
  CartItem,
  CoffeeBeanItem,
  CoffeeMenuItem,
  FulfillmentType,
  Order,
  OrderStatus,
  SatisfactionRating,
  ShopInfo,
  ShopReview,
  UserAccount,
} from './types/coffee';
import { calculateCartSummary, generateOrderNumber } from './utils/coffeeLogic';
import { playNewOrderAlert, playOrderReadyChime } from './utils/sound';

export function App() {
  const [state, setState] = useState<AppPersistedState>(() => loadLocalState());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrOrderContext, setQrOrderContext] = useState<QrOrderContext>({
    orderSource: 'web',
    tableCode: undefined,
  });
  const [satisfactionOrder, setSatisfactionOrder] = useState<Order | null>(null);
  const [mascotNote, setMascotNote] = useState<string | undefined>(undefined);
  const [splashDone, setSplashDone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Persist local state whenever it changes
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  // Hydrate from Supabase tables on mount if available
  useEffect(() => {
    let active = true;
    void hydrateFromSupabase(state).then((remote) => {
      if (!active || Object.keys(remote).length === 0) return;
      setState((prev) => ({ ...prev, ...remote }));
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Detect ?qr= or ?table= URL parameter when a customer scans a table QR code
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qrParam = params.get('qr') || params.get('table');
    if (!qrParam) return;
    const preset = QR_TABLE_PRESETS.find(
      (t) => t.slug.toLowerCase() === qrParam.toLowerCase()
    );
    const tableCode = preset ? preset.code : qrParam;
    setQrOrderContext({ orderSource: 'qr_scan', tableCode });
    setMascotNote(`สแกน QR สำเร็จ! กำลังสั่งกาแฟสำหรับ ${tableCode} ครับ`);
    if (state.currentUserId) {
      setActiveView('coffee');
    } else {
      setAuthOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const cartItemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const pendingStaffOrdersCount = state.orders.filter(
    (o) => o.status === 'confirmed' || o.status === 'preparing'
  ).length;

  const readyCustomerOrdersCount = currentUser
    ? state.orders.filter(
        (o) =>
          (o.userId === currentUser.id ||
            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()) &&
          (o.status === 'ready_pickup' ||
            o.status === 'out_for_delivery' ||
            o.status === 'pending_payment')
      ).length
    : 0;

  const showMascotTip = useCallback((text: string) => {
    setMascotNote(text);
  }, []);

  // Auth handlers
  const handleLoginSuccess = (user: UserAccount) => {
    setState((prev) => {
      const exists = prev.users.some((u) => u.id === user.id);
      const nextUsers = exists
        ? prev.users.map((u) => (u.id === user.id ? user : u))
        : [...prev.users, user];
      return { ...prev, users: nextUsers, currentUserId: user.id };
    });
    void syncUserUpsert(user);
    showMascotTip(`ยินดีต้อนรับคุณ ${user.name}! พร้อมรับออร์เดอร์กาแฟสดแล้วครับ`);
    if (user.role === 'staff') {
      setActiveView('staff');
    } else if (user.role === 'admin') {
      setActiveView('admin');
    } else if (activeView === 'home') {
      setActiveView('coffee');
    }
  };

  const handleRegisterUser = (user: UserAccount) => {
    setState((prev) => {
      const exists = prev.users.some((u) => u.id === user.id);
      const nextUsers = exists
        ? prev.users.map((u) => (u.id === user.id ? user : u))
        : [...prev.users, user];
      return { ...prev, users: nextUsers };
    });
    void syncUserUpsert(user);
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setCart([]);
    setActiveView('home');
    showMascotTip('ออกจากระบบแล้วครับ แวะกลับมาจิบกาแฟได้เสมอนะครับ');
  };

  // Cart handlers
  const handleAddCoffeeToCart = (item: CoffeeMenuItem, optionLabel: string) => {
    const key = `coffee-${item.id}-${optionLabel}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === key);
      if (existing) {
        return prev.map((c) => (c.id === key ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          id: key,
          productId: item.id,
          type: 'coffee',
          name: item.name,
          price: item.price,
          quantity: 1,
          imageUrl: item.imageUrl,
          optionLabel,
        },
      ];
    });
    showMascotTip(`เพิ่ม “${item.name}” ลงตะกร้าแล้วครับ!`);
  };

  const handleAddBeanToCart = (bean: CoffeeBeanItem, optionLabel: string) => {
    const key = `bean-${bean.id}-${optionLabel}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === key);
      if (existing) {
        return prev.map((c) => (c.id === key ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          id: key,
          productId: bean.id,
          type: 'bean',
          name: bean.name,
          price: bean.price,
          quantity: 1,
          imageUrl: bean.imageUrl,
          optionLabel,
        },
      ];
    });
    showMascotTip(`เพิ่มเมล็ด “${bean.name}” ลงตะกร้าแล้วครับ!`);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== cartItemId));
  };

  // Checkout QR Payment + Slip -> Flows directly to Barista Queue (confirmed) with incoming alert chime
  const handleCompleteQrPayment = (payload: {
    fulfillmentType: FulfillmentType;
    deliveryAddress?: string;
    deliveryPhone?: string;
    paymentSlipUrl: string;
    orderSource: 'web' | 'qr_scan';
    tableCode?: string;
  }) => {
    if (!currentUser || cart.length === 0) return;
    const summary = calculateCartSummary(cart, payload.fulfillmentType);
    const nextOrderNumber = generateOrderNumber(state.orders.length + 1);
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: nextOrderNumber,
      userId: currentUser.id,
      customerEmail: currentUser.email,
      customerName: currentUser.name,
      items: cart,
      fulfillmentType: payload.fulfillmentType,
      deliveryAddress: payload.deliveryAddress,
      deliveryPhone: payload.deliveryPhone,
      subtotal: summary.subtotal,
      deliveryFee: summary.deliveryFee,
      total: summary.total,
      paymentSlipUrl: payload.paymentSlipUrl,
      paymentPaidAt: now,
      status: 'confirmed',
      orderSource: payload.orderSource,
      tableCode: payload.tableCode,
      createdAt: now,
    };

    setState((prev) => ({ ...prev, orders: [newOrder, ...prev.orders] }));
    void syncOrderUpsert(newOrder);
    playNewOrderAlert(nextOrderNumber, payload.tableCode);
    setCart([]);
    setActiveView('orders');
    showMascotTip(
      payload.tableCode
        ? `ชำระเงินพร้อมสลิปแล้ว! ส่งออร์เดอร์ ${nextOrderNumber} (${payload.tableCode}) ให้บาริสต้าทันทีครับ`
        : `ชำระเงินพร้อมสลิปแล้ว! ส่งออร์เดอร์ ${nextOrderNumber} ให้บาริสต้าทันทีครับ`
    );
  };

  const handleSelectQrTable = (tableCode: string) => {
    setQrOrderContext({ orderSource: 'qr_scan', tableCode });
    setQrModalOpen(false);
    showMascotTip(`พร้อมรับออร์เดอร์จาก ${tableCode} แล้วครับ! เลือกเมนูกาแฟได้เลย`);
    if (currentUser) {
      setActiveView('coffee');
    } else {
      setAuthOpen(true);
    }
  };

  // Step 2 & 3: Customer confirms order -> issues Order Number & sends to Staff
  const handleConfirmOrder = (orderId: string) => {
    let confirmedOrder: Order | undefined;
    setState((prev) => {
      const nextOrders = prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        confirmedOrder = { ...ord, status: 'confirmed' };
        return confirmedOrder;
      });
      return { ...prev, orders: nextOrders };
    });
    if (confirmedOrder) {
      void syncOrderUpsert(confirmedOrder);
      showMascotTip(
        `ออกหมายเลขออร์เดอร์ ${confirmedOrder.orderNumber} และส่งให้พนักงานเรียบร้อยแล้วครับ!`
      );
    }
  };

  // Step 4 & 5: Staff accepts, produces, and finishes -> triggers sound alert!
  const handleAdvanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    let updatedOrder: Order | undefined;
    const now = new Date().toISOString();

    setState((prev) => {
      const nextOrders = prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        updatedOrder = {
          ...ord,
          status: nextStatus,
          alertTriggeredAt:
            nextStatus === 'ready_pickup' || nextStatus === 'out_for_delivery'
              ? now
              : ord.alertTriggeredAt,
          servedAt: nextStatus === 'completed' ? now : ord.servedAt,
        };
        return updatedOrder;
      });
      return { ...prev, orders: nextOrders };
    });

    if (updatedOrder) {
      void syncOrderUpsert(updatedOrder);
      if (nextStatus === 'ready_pickup' || nextStatus === 'out_for_delivery') {
        playOrderReadyChime(updatedOrder.fulfillmentType, updatedOrder.orderNumber);
        showMascotTip(
          nextStatus === 'ready_pickup'
            ? `ติ๊งหน่อง! ออร์เดอร์ ${updatedOrder.orderNumber} พร้อมเสิร์ฟแล้วครับ`
            : `ติ๊งหน่อง! ออร์เดอร์ ${updatedOrder.orderNumber} กำลังจัดส่งถึงคุณแล้วครับ`
        );
      } else if (nextStatus === 'preparing') {
        showMascotTip(`บาริสต้ากำลังชงออร์เดอร์ ${updatedOrder.orderNumber} อย่างตั้งใจครับ`);
      } else if (nextStatus === 'completed') {
        showMascotTip(`เสิร์ฟออร์เดอร์ ${updatedOrder.orderNumber} เรียบร้อยแล้วครับ!`);
      }
    }
  };

  // Customer confirms receipt -> opens 0-10 Satisfaction Popup automatically!
  const handleConfirmReceived = (order: Order) => {
    const now = new Date().toISOString();
    const completedOrder: Order = { ...order, status: 'completed', receivedAt: now };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === order.id ? completedOrder : o)),
    }));
    void syncOrderUpsert(completedOrder);
    setSatisfactionOrder(completedOrder);
  };

  // Submit 0-10 Satisfaction Rating to Store
  const handleSubmitSatisfaction = (orderId: string, score: number, comment: string) => {
    const targetOrder = state.orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const updatedOrder: Order = {
      ...targetOrder,
      satisfactionScore: score,
      satisfactionComment: comment,
    };

    const newRating: SatisfactionRating = {
      id: `sat-${Date.now()}`,
      orderId: targetOrder.id,
      orderNumber: targetOrder.orderNumber,
      customerEmail: targetOrder.customerEmail,
      customerName: targetOrder.customerName,
      score,
      comment,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
      satisfactionRatings: [newRating, ...prev.satisfactionRatings],
    }));

    void syncOrderUpsert(updatedOrder);
    void syncSatisfactionUpsert(newRating);
    setSatisfactionOrder(null);
    showMascotTip(`ขอบคุณสำหรับคะแนนความพึงพอใจ ${score}/10 ครับ! แล้วพบกันใหม่ครับ`);
  };

  // Admin CRUD Handlers
  const handleSaveShopInfo = (info: ShopInfo) => {
    setState((prev) => ({ ...prev, shopInfo: info }));
    void syncShopInfoToSupabase(info);
  };

  const handleUpsertAtmosphere = (photo: AtmospherePhoto) => {
    setState((prev) => {
      const exists = prev.atmospherePhotos.some((p) => p.id === photo.id);
      return {
        ...prev,
        atmospherePhotos: exists
          ? prev.atmospherePhotos.map((p) => (p.id === photo.id ? photo : p))
          : [...prev.atmospherePhotos, photo],
      };
    });
    void syncAtmosphereUpsert(photo);
  };

  const handleDeleteAtmosphere = (id: string) => {
    setState((prev) => ({
      ...prev,
      atmospherePhotos: prev.atmospherePhotos.filter((p) => p.id !== id),
    }));
    void syncAtmosphereDelete(id);
  };

  const handleUpsertReview = (review: ShopReview) => {
    setState((prev) => {
      const exists = prev.reviews.some((r) => r.id === review.id);
      return {
        ...prev,
        reviews: exists
          ? prev.reviews.map((r) => (r.id === review.id ? review : r))
          : [review, ...prev.reviews],
      };
    });
    void syncReviewUpsert(review);
  };

  const handleDeleteReview = (id: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== id),
    }));
    void syncReviewDelete(id);
  };

  const handleUpsertCoffee = (item: CoffeeMenuItem) => {
    setState((prev) => {
      const exists = prev.coffeeMenu.some((c) => c.id === item.id);
      return {
        ...prev,
        coffeeMenu: exists
          ? prev.coffeeMenu.map((c) => (c.id === item.id ? item : c))
          : [item, ...prev.coffeeMenu],
      };
    });
    void syncCoffeeUpsert(item);
  };

  const handleDeleteCoffee = (id: string) => {
    setState((prev) => ({
      ...prev,
      coffeeMenu: prev.coffeeMenu.filter((c) => c.id !== id),
    }));
    void syncCoffeeDelete(id);
  };

  const handleUpsertBean = (bean: CoffeeBeanItem) => {
    setState((prev) => {
      const exists = prev.coffeeBeans.some((b) => b.id === bean.id);
      return {
        ...prev,
        coffeeBeans: exists
          ? prev.coffeeBeans.map((b) => (b.id === bean.id ? bean : b))
          : [bean, ...prev.coffeeBeans],
      };
    });
    void syncBeanUpsert(bean);
  };

  const handleDeleteBean = (id: string) => {
    setState((prev) => ({
      ...prev,
      coffeeBeans: prev.coffeeBeans.filter((b) => b.id !== id),
    }));
    void syncBeanDelete(id);
  };

  const handleUpsertUser = (user: UserAccount) => {
    setState((prev) => {
      const exists = prev.users.some((u) => u.id === user.id);
      return {
        ...prev,
        users: exists
          ? prev.users.map((u) => (u.id === user.id ? user : u))
          : [...prev.users, user],
      };
    });
    void syncUserUpsert(user);
  };

  const handleDeleteUser = (id: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
      currentUserId: prev.currentUserId === id ? null : prev.currentUserId,
    }));
    void syncUserDelete(id);
  };

  const handleDeleteOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
    void syncOrderDelete(orderId);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF9F6] text-[#181411] ${reducedMotion ? 'reduced-motion' : ''}`}>
      {!splashDone && (
        <OpeningSplash
          shopName={state.shopInfo.name}
          reducedMotion={reducedMotion}
          onComplete={() => setSplashDone(true)}
        />
      )}

      <Navbar
        shopName={state.shopInfo.name}
        activeView={activeView}
        onNavigate={setActiveView}
        currentUser={currentUser}
        cartCount={cartItemCount}
        pendingStaffOrdersCount={pendingStaffOrdersCount}
        readyCustomerOrdersCount={readyCustomerOrdersCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            shopInfo={state.shopInfo}
            atmospherePhotos={state.atmospherePhotos}
            reviews={state.reviews}
            satisfactionRatings={state.satisfactionRatings}
            currentUser={currentUser}
            reducedMotion={reducedMotion}
            onNavigate={setActiveView}
            onOpenAuth={() => setAuthOpen(true)}
            onOpenQrModal={() => setQrModalOpen(true)}
          />
        )}

        {activeView === 'coffee' && (
          <CoffeeMenuView
            items={state.coffeeMenu}
            currentUser={currentUser}
            reducedMotion={reducedMotion}
            onOpenAuth={() => setAuthOpen(true)}
            onAddToCart={handleAddCoffeeToCart}
            activeTableCode={qrOrderContext.tableCode}
            onOpenQrModal={() => setQrModalOpen(true)}
          />
        )}

        {activeView === 'beans' && (
          <BeansMenuView
            beans={state.coffeeBeans}
            currentUser={currentUser}
            reducedMotion={reducedMotion}
            onOpenAuth={() => setAuthOpen(true)}
            onAddToCart={handleAddBeanToCart}
            activeTableCode={qrOrderContext.tableCode}
            onOpenQrModal={() => setQrModalOpen(true)}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={state.orders}
            currentUser={currentUser}
            onConfirmOrder={handleConfirmOrder}
            onConfirmReceived={handleConfirmReceived}
            onOpenSatisfaction={(ord) => setSatisfactionOrder(ord)}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'staff' && (currentUser?.role === 'staff' || currentUser?.role === 'admin') && (
          <StaffQueueView
            orders={state.orders}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
          />
        )}

        {activeView === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboardView
            shopInfo={state.shopInfo}
            atmospherePhotos={state.atmospherePhotos}
            reviews={state.reviews}
            coffeeMenu={state.coffeeMenu}
            coffeeBeans={state.coffeeBeans}
            users={state.users}
            orders={state.orders}
            satisfactionRatings={state.satisfactionRatings}
            onSaveShopInfo={handleSaveShopInfo}
            onUpsertAtmosphere={handleUpsertAtmosphere}
            onDeleteAtmosphere={handleDeleteAtmosphere}
            onUpsertReview={handleUpsertReview}
            onDeleteReview={handleDeleteReview}
            onUpsertCoffee={handleUpsertCoffee}
            onDeleteCoffee={handleDeleteCoffee}
            onUpsertBean={handleUpsertBean}
            onDeleteBean={handleDeleteBean}
            onUpsertUser={handleUpsertUser}
            onDeleteUser={handleDeleteUser}
            onUpdateOrderStatus={handleAdvanceOrderStatus}
            onDeleteOrder={handleDeleteOrder}
          />
        )}
      </main>

      {/* Clean Editorial Footer with Reduced-Motion Accessibility Toggle */}
      <footer className="border-t border-[#181411]/10 bg-[#F3F0EA] py-10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C534A]">
          <div>
            <p className="font-semibold text-[#181411]">{state.shopInfo.name}</p>
            <p className="mt-1">
              {state.shopInfo.address} · {state.shopInfo.hours}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setReducedMotion((v) => !v)}
              aria-pressed={reducedMotion}
              className="text-xs font-medium text-[#181411] underline underline-offset-4 hover:text-[#B4632A] cursor-pointer"
            >
              {reducedMotion ? 'เปิดอนิเมชันปกติ' : 'ลดการเคลื่อนไหว (Reduced Motion)'}
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="text-xs font-medium text-[#B4632A] hover:underline cursor-pointer"
              >
                เข้าสู่ระบบพนักงาน / แอดมิน
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Interactive Cartoon Mascot Tracking Mouse */}
      <CoffeeMascot
        reducedMotion={reducedMotion}
        contextualMessage={mascotNote}
      />

      {/* Modals & Drawers */}
      <AuthModal
        isOpen={authOpen}
        users={state.users}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onRegisterUser={handleRegisterUser}
      />

      <CartCheckoutDrawer
        isOpen={cartOpen}
        items={cart}
        shopInfo={state.shopInfo}
        orderContext={qrOrderContext}
        onSetOrderContext={setQrOrderContext}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCompleteQrPayment={handleCompleteQrPayment}
      />

      <QrOrderModal
        isOpen={qrModalOpen}
        shopName={state.shopInfo.name}
        activeTableCode={qrOrderContext.tableCode}
        onClose={() => setQrModalOpen(false)}
        onSelectQrTable={handleSelectQrTable}
      />

      <SatisfactionModal
        order={satisfactionOrder}
        onClose={() => setSatisfactionOrder(null)}
        onSubmit={handleSubmitSatisfaction}
      />
    </div>
  );
}

export default App;
