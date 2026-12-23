import React from 'react';
import { Bell, CheckCircle2, PackageCheck, Store, Truck, Volume2 } from 'lucide-react';
import type { AppView, Order, UserAccount } from '../types/coffee';
import { formatBaht, getOrderStatusMeta } from '../utils/coffeeLogic';
import { playOrderReadyChime } from '../utils/sound';

interface OrdersViewProps {
  orders: Order[];
  currentUser: UserAccount | null;
  onConfirmOrder: (orderId: string) => void;
  onConfirmReceived: (order: Order) => void;
  onOpenSatisfaction: (order: Order) => void;
  onNavigate: (view: AppView) => void;
}

const STEPS_PICKUP = ['รอยืนยัน', 'ส่งให้พนักงาน', 'กำลังผลิต', 'พร้อมรับที่ร้าน'];
const STEPS_DELIVERY = ['รอยืนยัน', 'ส่งให้พนักงาน', 'เตรียมสินค้า', 'กำลังจัดส่ง'];

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  currentUser,
  onConfirmOrder,
  onConfirmReceived,
  onOpenSatisfaction,
  onNavigate,
}) => {
  if (!currentUser) return null;

  const myOrders =
    currentUser.role === 'admin'
      ? orders
      : orders.filter(
          (o) =>
            o.userId === currentUser.id ||
            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
        );

  const readyAlerts = myOrders.filter(
    (o) => o.status === 'ready_pickup' || o.status === 'out_for_delivery'
  );

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-2">
              ORDER TRACKING · {currentUser.email}
            </p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
              หน้าเมนูคำสั่งซื้อและสถานะออร์เดอร์
            </h1>
            <p className="text-sm text-[#5C534A] mt-2">
              ยืนยันออร์เดอร์หลังชำระเงิน QR Code ติดตามการผลิต และรับเสียงแจ้งเตือนทันทีเมื่อสินค้าพร้อม
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('coffee')}
            className="h-11 px-5 rounded-lg border border-[#181411]/20 text-sm font-medium text-[#181411] hover:border-[#181411] whitespace-nowrap shrink-0 cursor-pointer"
          >
            สั่งซื้อเพิ่มเติม
          </button>
        </div>

        {/* Highlighted Audio Alert Banner when Staff finishes producing */}
        {readyAlerts.map((alertOrder) => (
          <div
            key={`alert-${alertOrder.id}`}
            role="alert"
            className="p-5 sm:p-6 rounded-2xl bg-[#181411] text-[#FAF9F6] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#D89A6A]/20 text-[#D89A6A] flex items-center justify-center shrink-0 animate-chime-ring">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#D89A6A] font-medium">
                  เสียงแจ้งเตือนจากเคาน์เตอร์ · หมายเลขออร์เดอร์ {alertOrder.orderNumber}
                </p>
                <p className="text-base font-semibold mt-0.5">
                  {alertOrder.status === 'ready_pickup'
                    ? 'สินค้าของคุณผลิตเสร็จแล้ว เชิญรับที่หน้าร้านได้เลย!'
                    : 'เตรียมสินค้าเสร็จแล้ว — สถานะ: กำลังจัดส่งถึงคุณ'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  playOrderReadyChime(alertOrder.fulfillmentType, alertOrder.orderNumber)
                }
                className="h-10 px-3.5 rounded-lg border border-white/25 text-xs font-medium text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>เล่นเสียงเตือน</span>
              </button>
              <button
                type="button"
                onClick={() => onConfirmReceived(alertOrder)}
                className="h-10 px-4 rounded-lg bg-[#D89A6A] text-[#181411] text-xs font-semibold hover:bg-[#E5B084] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>ยืนยันได้รับสินค้าแล้ว</span>
              </button>
            </div>
          </div>
        ))}

        {myOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#181411]/8 p-12 text-center space-y-4">
            <p className="text-base font-medium text-[#181411]">ยังไม่มีรายการคำสั่งซื้อ</p>
            <p className="text-sm text-[#5C534A]">
              เลือกสั่งเมนูกาแฟหรือเมล็ดกาแฟแล้วชำระผ่าน QR Code เพื่อเริ่มออร์เดอร์แรกของคุณ
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('coffee')}
                className="h-11 px-5 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] cursor-pointer"
              >
                ไปที่เมนูกาแฟ
              </button>
              <button
                type="button"
                onClick={() => onNavigate('beans')}
                className="h-11 px-5 rounded-lg border border-[#181411]/20 text-sm font-medium text-[#181411] cursor-pointer"
              >
                ไปที่เมล็ดกาแฟ
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {myOrders.map((order) => {
              const meta = getOrderStatusMeta(order.status);
              const steps = order.fulfillmentType === 'pickup' ? STEPS_PICKUP : STEPS_DELIVERY;

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#181411]/10 p-6 sm:p-7 space-y-5"
                >
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#181411]/8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6359]">
                        <span className="font-semibold text-[#181411] tabular-nums">
                          {order.status === 'pending_payment'
                            ? 'รอออกหมายเลขออร์เดอร์'
                            : `หมายเลขออร์เดอร์ ${order.orderNumber}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          {order.fulfillmentType === 'pickup' ? (
                            <>
                              <Store className="w-3.5 h-3.5" />
                              {order.tableCode
                                ? `สแกน QR · ${order.tableCode}`
                                : 'รับที่ร้าน'}
                            </>
                          ) : (
                            <>
                              <Truck className="w-3.5 h-3.5" />
                              จัดส่ง ({order.deliveryPhone})
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#B4632A] mt-1">{meta.label}</p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-lg font-semibold text-[#181411] tabular-nums">
                        {formatBaht(order.total)}
                      </p>
                      <p className="text-xs text-[#8A7F74]">
                        {order.paymentSlipUrl ? 'แนบสลิปและชำระเงินแล้ว' : 'ชำระเงินผ่าน QR Code แล้ว'}
                      </p>
                    </div>
                  </div>

                  {/* 4-Step Visual Timeline */}
                  <div className="grid grid-cols-4 gap-2">
                    {steps.map((stepLabel, idx) => {
                      const reached = meta.stepIndex >= idx;
                      return (
                        <div key={stepLabel} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached ? 'bg-[#B4632A]' : 'bg-[#E8E2D9]'
                            }`}
                          />
                          <p
                            className={`text-[11px] sm:text-xs ${
                              reached ? 'text-[#181411] font-medium' : 'text-[#8A7F74]'
                            }`}
                          >
                            {stepLabel}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Item List */}
                  <ul className="divide-y divide-[#181411]/6 text-sm">
                    {order.items.map((it) => (
                      <li key={it.id} className="py-2 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-medium text-[#181411]">
                            {it.name} × {it.quantity}
                          </span>
                          {it.optionLabel && (
                            <span className="block text-xs text-[#6E6359]">{it.optionLabel}</span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[#181411] tabular-nums shrink-0">
                          {formatBaht(it.price * it.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.deliveryAddress && (
                    <p className="text-xs text-[#5C534A] bg-[#FAF9F6] p-3 rounded-lg">
                      ที่อยู่จัดส่ง: {order.deliveryAddress}
                    </p>
                  )}

                  {/* Contextual Action Footer */}
                  <div className="pt-3 border-t border-[#181411]/8 flex flex-wrap items-center justify-between gap-3">
                    {order.status === 'pending_payment' && (
                      <>
                        <p className="text-xs text-[#5C534A]">
                          กรุณากดยืนยันออร์เดอร์เพื่อออกหมายเลขและส่งคำสั่งซื้อให้พนักงาน
                        </p>
                        <button
                          type="button"
                          onClick={() => onConfirmOrder(order.id)}
                          className="h-11 px-5 rounded-lg bg-[#B4632A] text-white text-sm font-medium hover:bg-[#964E1E] transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>ยืนยันออร์เดอร์และส่งให้พนักงาน</span>
                        </button>
                      </>
                    )}

                    {(order.status === 'confirmed' || order.status === 'preparing') && (
                      <p className="text-xs text-[#5C534A]">
                        หมายเลขออร์เดอร์ <strong className="text-[#181411]">{order.orderNumber}</strong>{' '}
                        {order.tableCode ? `(${order.tableCode}) ` : ''}
                        ส่งตรงไปยังคนทำกาแฟเรียบร้อยแล้ว ระบบจะส่งเสียงแจ้งเตือนทันทีเมื่อพร้อมเสิร์ฟ
                      </p>
                    )}

                    {(order.status === 'ready_pickup' || order.status === 'out_for_delivery') && (
                      <>
                        <p className="text-xs font-medium text-[#2B6E4A]">
                          {order.status === 'ready_pickup'
                            ? 'สินค้าพร้อมรับที่เคาน์เตอร์แล้ว กรุณากดยืนยันเมื่อได้รับสินค้า'
                            : 'สินค้ากำลังจัดส่งถึงคุณ กรุณากดยืนยันเมื่อได้รับสินค้าเรียบร้อย'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onConfirmReceived(order)}
                          className="h-11 px-5 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <PackageCheck className="w-4 h-4" />
                          <span>ยืนยันได้รับสินค้าแล้ว</span>
                        </button>
                      </>
                    )}

                    {order.status === 'completed' && (
                      <div className="w-full flex flex-wrap items-center justify-between gap-3">
                        {order.satisfactionScore !== undefined ? (
                          <p className="text-xs text-[#5C534A]">
                            ส่งผลประเมินความพึงพอใจแล้ว:{' '}
                            <strong className="text-[#B4632A] tabular-nums">
                              {order.satisfactionScore} / 10
                            </strong>
                            {order.satisfactionComment ? ` · “${order.satisfactionComment}”` : ''}
                          </p>
                        ) : (
                          <>
                            <p className="text-xs text-[#5C534A]">
                              ได้รับสินค้าเรียบร้อยแล้ว ร่วมประเมินความพึงพอใจให้ร้านค้าได้ทันที
                            </p>
                            <button
                              type="button"
                              onClick={() => onOpenSatisfaction(order)}
                              className="h-10 px-4 rounded-lg bg-[#B4632A] text-white text-xs font-medium hover:bg-[#964E1E] cursor-pointer"
                            >
                              ให้คะแนนความพึงพอใจ 0–10
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
