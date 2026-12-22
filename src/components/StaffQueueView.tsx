import React from 'react';
import { BellRing, Check, Coffee, Store, Truck } from 'lucide-react';
import type { Order, OrderStatus } from '../types/coffee';
import { formatBaht, getNextStaffStatus, getOrderStatusMeta } from '../utils/coffeeLogic';

interface StaffQueueViewProps {
  orders: Order[];
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

export const StaffQueueView: React.FC<StaffQueueViewProps> = ({
  orders,
  onAdvanceOrderStatus,
}) => {
  const incomingOrders = orders.filter((o) => o.status === 'confirmed');
  const preparingOrders = orders.filter((o) => o.status === 'preparing');
  const readyOrders = orders.filter(
    (o) => o.status === 'ready_pickup' || o.status === 'out_for_delivery'
  );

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
            <p className="text-xs text-[#6E6359] mt-0.5">
              {order.customerName} · {order.customerEmail}
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="inline-flex items-center gap-1 font-medium text-[#B4632A]">
              {order.fulfillmentType === 'pickup' ? (
                <>
                  <Store className="w-3.5 h-3.5" />
                  รับที่ร้าน
                </>
              ) : (
                <>
                  <Truck className="w-3.5 h-3.5" />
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
              <span>กดรับออร์เดอร์และเริ่มผลิตสินค้า</span>
            </button>
          )}

          {nextStatus === 'ready_pickup' && (
            <button
              type="button"
              onClick={() => onAdvanceOrderStatus(order.id, 'ready_pickup')}
              className="w-full h-11 rounded-lg bg-[#B4632A] text-white text-xs sm:text-sm font-medium hover:bg-[#964E1E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <BellRing className="w-4 h-4" />
              <span>ผลิตเสร็จสิ้น — ส่งเสียงแจ้งเตือนผู้รับสินค้า</span>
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

          {!nextStatus && (
            <p className="text-xs text-[#2B6E4A] font-medium flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              <span>{meta.shortLabel} — ส่งเสียงแจ้งเตือนลูกค้าแล้ว รอลูกค้ากดรับสินค้า</span>
            </p>
          )}
        </div>
      </article>
    );
  };

  return (
    <section className="py-10 sm:py-14 pb-24">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-medium text-[#B4632A] mb-2">BARISTA &amp; FULFILLMENT QUEUE</p>
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#181411]">
            หน้าจอคิวออร์เดอร์สำหรับพนักงาน
          </h1>
          <p className="text-sm text-[#5C534A] mt-2">
            รับหมายเลขออร์เดอร์จากลูกค้า กดเริ่มผลิต และส่งเสียงแจ้งเตือนเมื่อพร้อมรับหรือเริ่มจัดส่ง
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Incoming Confirmed Orders */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#181411]/12">
              <h2 className="text-sm font-semibold text-[#181411]">
                ออร์เดอร์เข้าใหม่ (รอรับ)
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
              <h2 className="text-sm font-semibold text-[#181411]">กำลังผลิต / เตรียมสินค้า</h2>
              <span className="text-xs font-semibold text-[#B4632A] tabular-nums">
                {preparingOrders.length}
              </span>
            </div>
            {preparingOrders.length === 0 ? (
              <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-6 border border-[#181411]/8 text-center">
                ยังไม่มีออร์เดอร์ที่กำลังผลิต
              </p>
            ) : (
              preparingOrders.map(renderOrderCard)
            )}
          </div>

          {/* Column 3: Ready / Out for Delivery */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#181411]/12">
              <h2 className="text-sm font-semibold text-[#181411]">
                แจ้งเตือนแล้ว (พร้อมรับ / กำลังจัดส่ง)
              </h2>
              <span className="text-xs font-semibold text-[#2B6E4A] tabular-nums">
                {readyOrders.length}
              </span>
            </div>
            {readyOrders.length === 0 ? (
              <p className="text-xs text-[#8A7F74] bg-white rounded-xl p-6 border border-[#181411]/8 text-center">
                ยังไม่มีออร์เดอร์ที่พร้อมส่งมอบ
              </p>
            ) : (
              readyOrders.map(renderOrderCard)
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
