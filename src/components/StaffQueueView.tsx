import React, { useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Coffee,
  FileImage,
  QrCode,
  Store,
  Truck,
  X,
} from 'lucide-react';
import type { Order, OrderStatus } from '../types/coffee';
import { formatBaht, getNextStaffStatus, getOrderStatusMeta } from '../utils/coffeeLogic';
import { SafeImage } from './SafeImage';

interface StaffQueueViewProps {
  orders: Order[];
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

export const StaffQueueView: React.FC<StaffQueueViewProps> = ({
  orders,
  onAdvanceOrderStatus,
}) => {
  const [slipModalOrder, setSlipModalOrder] = useState<Order | null>(null);

  const incomingOrders = orders.filter((o) => o.status === 'confirmed');
  const preparingOrders = orders.filter((o) => o.status === 'preparing');
  const readyOrders = orders.filter(
    (o) => o.status === 'ready_pickup' || o.status === 'out_for_delivery'
  );
  const completedOrders = orders
    .filter((o) => o.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.servedAt || b.receivedAt || b.createdAt).getTime() -
        new Date(a.servedAt || a.receivedAt || a.createdAt).getTime()
    )
    .slice(0, 8);

  const renderOrderCard = (order: Order) => {
    const nextStatus = getNextStaffStatus(order.status, order.fulfillmentType);
    const meta = getOrderStatusMeta(order.status);

    return (
      <article
        key={order.id}
        className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xl font-semibold text-[#181411] tabular-nums">
              {order.orderNumber}
            </p>
            <p className="text-xs text-[#6E6359] mt-0.5">{order.customerName}</p>
            {order.orderSource === 'qr_scan' && (
              <p className="text-xs font-medium text-[#B4632A] mt-1 inline-flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5" />
                <span>สแกน QR · {order.tableCode || 'โต๊ะร้าน'}</span>
              </p>
            )}
          </div>
          <div className="text-right text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-[#181411]">
              {order.fulfillmentType === 'pickup' ? (
                <>
                  <Store className="w-3.5 h-3.5 text-[#B4632A]" />
                  {order.tableCode ? `เสิร์ฟ ${order.tableCode}` : 'รับที่ร้าน'}
                </>
              ) : (
                <>
                  <Truck className="w-3.5 h-3.5 text-[#B4632A]" />
                  จัดส่ง
                </>
              )}
            </span>
            <p className="font-semibold text-[#181411] tabular-nums mt-0.5">
              {formatBaht(order.total)}
            </p>
          </div>
        </div>

        <ul className="space-y-1.5 text-sm py-3 border-y border-[#181411]/8">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <span className="text-[#181411]">
                <strong>{item.quantity}×</strong> {item.name}
                {item.optionLabel ? (
                  <span className="block text-xs text-[#6E6359]">{item.optionLabel}</span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>

        {/* Payment Slip Thumbnail & Verification */}
        {order.paymentSlipUrl ? (
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#181411]/8">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setSlipModalOrder(order)}
                className="w-10 h-10 rounded-lg overflow-hidden border border-[#181411]/12 bg-white shrink-0 cursor-pointer"
                aria-label={`ดูสลิปโอนเงินออร์เดอร์ ${order.orderNumber}`}
              >
                <SafeImage
                  src={order.paymentSlipUrl}
                  alt={`สลิป ${order.orderNumber}`}
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#2B6E4A]">แนบสลิปชำระเงินแล้ว</p>
                <p className="text-[11px] text-[#6E6359]">ตรวจสอบยอดโอนก่อนเริ่มชง</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSlipModalOrder(order)}
              className="text-xs font-medium text-[#B4632A] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <FileImage className="w-3.5 h-3.5" />
              <span>ดูสลิป</span>
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-[#8A7F74] bg-[#FAF9F6] p-2.5 rounded-lg">
            รายการเดิมในระบบ (ไม่มีไฟล์แนบสลิป)
          </p>
        )}

        {order.deliveryAddress && (
          <p className="text-xs text-[#5C534A] bg-[#FAF9F6] p-2.5 rounded-lg">
            จัดส่งที่: {order.deliveryAddress} (โทร {order.deliveryPhone})
          </p>
        )}

        <div className="pt-1">
          {nextStatus === 'preparing' && (
            <button
              type="button"
              onClick={() => onAdvanceOrderStatus(order.id, 'preparing')}
              className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs sm:text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              <span>กดรับออร์เดอร์และเริ่มทำกาแฟ</span>
            </button>
          )}

          {nextStatus === 'ready_pickup' && (
            <button
              type="button"
              onClick={() => onAdvanceOrderStatus(order.id, 'ready_pickup')}
              className="w-full h-11 rounded-lg bg-[#B4632A] text-white text-xs sm:text-sm font-medium hover:bg-[#964E1E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <BellRing className="w-4 h-4" />
              <span>ทำเสร็จแล้ว — พร้อมเสิร์ฟ / แจ้งเตือนลูกค้า</span>
            </button>
          )}

          {nextStatus === 'out_for_delivery' && (
            <button
              type="button"
              onClick={() => onAdvanceOrderStatus(order.id, 'out_for_delivery')}
              className="w-full h-11 rounded-lg bg-[#B4632A] text-white text-xs sm:text-sm font-medium hover:bg-[#964E1E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <BellRing className="w-4 h-4" />
              <span>เตรียมเสร็จสิ้น — ส่งเสียงเตือน &amp; กำลังจัดส่ง</span>
            </button>
          )}

          {nextStatus === 'completed' && (
            <div className="space-y-2">
              <p className="text-[11px] text-[#2B6E4A] font-medium flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>{meta.shortLabel} — แจ้งเตือนเสียงลูกค้าแล้ว</span>
              </p>
              <button
                type="button"
                onClick={() => onAdvanceOrderStatus(order.id, 'completed')}
                className="w-full h-11 rounded-lg bg-[#2B6E4A] text-white text-xs sm:text-sm font-medium hover:bg-[#22583B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>เสิร์ฟสินค้าเรียบร้อย</span>
              </button>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <p className="text-xs font-medium text-[#B4632A] mb-2">
            BARISTA &amp; FULFILLMENT QUEUE
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
            หน้าจอคิวออร์เดอร์สำหรับคนทำกาแฟ
          </h1>
          <p className="text-sm text-[#5C534A] mt-2">
            ออร์เดอร์ที่ลูกค้าสแกน QR ชำระเงินและแนบสลิปแล้วจะวิ่งเข้ามาที่นี่ทันที กดรับทำ แจ้งเตือน และเสิร์ฟให้ครบทุกแก้ว
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Incoming Confirmed Orders */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#181411]/12">
              <h2 className="text-sm font-semibold text-[#181411]">
                ออร์เดอร์เข้าใหม่ (ชำระพร้อมสลิปแล้ว)
              </h2>
              <span className="text-xs font-semibold text-[#B4632A] tabular-nums">
                {incomingOrders.length}
              </span>
            </div>
            {incomingOrders.length === 0 ? (
              <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-6 border border-[#181411]/8 text-center">
                ยังไม่มีออร์เดอร์ใหม่รอรับ
              </p>
            ) : (
              incomingOrders.map(renderOrderCard)
            )}
          </div>

          {/* Column 2: Preparing */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#181411]/12">
              <h2 className="text-sm font-semibold text-[#181411]">กำลังทำตามออร์เดอร์</h2>
              <span className="text-xs font-semibold text-[#B4632A] tabular-nums">
                {preparingOrders.length}
              </span>
            </div>
            {preparingOrders.length === 0 ? (
              <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-6 border border-[#181411]/8 text-center">
                ยังไม่มีออร์เดอร์ที่กำลังทำ
              </p>
            ) : (
              preparingOrders.map(renderOrderCard)
            )}
          </div>

          {/* Column 3: Ready / Out for Delivery */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#181411]/12">
              <h2 className="text-sm font-semibold text-[#181411]">
                พร้อมเสิร์ฟ / กำลังจัดส่ง
              </h2>
              <span className="text-xs font-semibold text-[#2B6E4A] tabular-nums">
                {readyOrders.length}
              </span>
            </div>
            {readyOrders.length === 0 ? (
              <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-6 border border-[#181411]/8 text-center">
                ยังไม่มีออร์เดอร์ที่รอเสิร์ฟ
              </p>
            ) : (
              readyOrders.map(renderOrderCard)
            )}
          </div>
        </div>

        {/* Served / Completed History */}
        <div className="space-y-4 pt-4 border-t border-[#181411]/10">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#181411]">
              เสิร์ฟแล้ว / ประวัติล่าสุด
            </h2>
            <span className="text-xs text-[#6E6359] tabular-nums">
              {completedOrders.length} รายการล่าสุด
            </span>
          </div>

          {completedOrders.length === 0 ? (
            <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-5 border border-[#181411]/8">
              ยังไม่มีรายการที่เสิร์ฟแล้ว
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {completedOrders.map((ord) => {
                const servedTime = new Date(
                  ord.servedAt || ord.receivedAt || ord.createdAt
                ).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-xl border border-[#181411]/8 p-4 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#181411] tabular-nums">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[#2B6E4A] font-medium tabular-nums">
                        เสิร์ฟ {servedTime}
                      </span>
                    </div>
                    <p className="text-[#5C534A] truncate">
                      {ord.customerName}
                      {ord.tableCode ? ` · ${ord.tableCode}` : ''}
                    </p>
                    <p className="text-[#8A7F74] tabular-nums">
                      {ord.items.reduce((s, i) => s + i.quantity, 0)} รายการ · {formatBaht(ord.total)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Slip Lightbox Modal */}
      {slipModalOrder && slipModalOrder.paymentSlipUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ตรวจสอบสลิป ${slipModalOrder.orderNumber}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSlipModalOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#181411]/10 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#B4632A] font-medium">ตรวจสอบสลิปโอนเงิน</p>
                <p className="text-sm font-semibold text-[#181411] tabular-nums">
                  {slipModalOrder.orderNumber} · {formatBaht(slipModalOrder.total)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlipModalOrder(null)}
                aria-label="ปิดหน้าต่างสลิป"
                className="w-8 h-8 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#FAF9F6]">
              <SafeImage
                src={slipModalOrder.paymentSlipUrl}
                alt={`สลิปโอนเงินออร์เดอร์ ${slipModalOrder.orderNumber}`}
                className="w-full max-h-[65vh] object-contain rounded-xl border border-[#181411]/10 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
