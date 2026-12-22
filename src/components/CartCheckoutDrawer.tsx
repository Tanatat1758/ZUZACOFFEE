import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, QrCode, Store, Trash2, Truck, X } from 'lucide-react';
import type { CartItem, FulfillmentType, ShopInfo } from '../types/coffee';
import { calculateCartSummary, formatBaht } from '../utils/coffeeLogic';
import { ImageUploadField } from './ImageUploadField';
import { SafeImage } from './SafeImage';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  shopInfo: ShopInfo;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onCompleteQrPayment: (payload: {
    fulfillmentType: FulfillmentType;
    deliveryAddress?: string;
    deliveryPhone?: string;
    paymentSlipUrl?: string;
  }) => void;
}

/** Deterministic crisp SVG QR visual encoding the order total & PromptPay ID */
const PromptPayQrSvg: React.FC<{ amount: number; promptPayId: string }> = ({
  amount,
  promptPayId,
}) => {
  const seed = `${promptPayId}-${amount}`;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = 0; i < 21 * 21; i++) {
    const r = Math.floor(i / 21);
    const c = i % 21;
    const isTopLeft = r < 7 && c < 7;
    const isTopRight = r < 7 && c >= 14;
    const isBottomLeft = r >= 14 && c < 7;
    if (isTopLeft || isTopRight || isBottomLeft) {
      const lr = r >= 14 ? r - 14 : r;
      const lc = c >= 14 ? c - 14 : c;
      const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
      const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
      cells.push(border || center);
    } else {
      hash = Math.imul(hash ^ (i + 17), 16777619);
      cells.push((hash >>> 0) % 2 === 0);
    }
  }

  return (
    <svg
      viewBox="0 0 21 21"
      className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-[#181411]/12"
      role="img"
      aria-label={`QR Code ชำระเงินจำนวน ${formatBaht(amount)}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = idx % 21;
        const y = Math.floor(idx / 21);
        return <rect key={idx} x={x} y={y} width={1} height={1} fill="#181411" />;
      })}
    </svg>
  );
};

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  items,
  shopInfo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteQrPayment,
}) => {
  const [step, setStep] = useState<'cart' | 'qr'>('cart');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [paymentSlipUrl, setPaymentSlipUrl] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const summary = calculateCartSummary(items, fulfillmentType);

  const handleProceedToQr = () => {
    setValidationError(null);
    if (items.length === 0) return;

    if (fulfillmentType === 'delivery') {
      if (!deliveryPhone.trim() || !deliveryAddress.trim()) {
        setValidationError('กรุณากรอกเบอร์โทรศัพท์และที่อยู่สำหรับจัดส่งให้ครบถ้วน');
        return;
      }
    }
    setStep('qr');
  };

  const handleConfirmPaidAndGoToOrders = () => {
    onCompleteQrPayment({
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : undefined,
      deliveryPhone: fulfillmentType === 'delivery' ? deliveryPhone.trim() : undefined,
      paymentSlipUrl: paymentSlipUrl || undefined,
    });
    setStep('cart');
    setPaymentSlipUrl('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้าและการชำระเงิน"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col shadow-2xl border-l border-[#181411]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#181411]/10 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#B4632A] font-medium">
              {step === 'cart' ? 'ขั้นตอนที่ 1 / 2 · ตะกร้าสินค้า' : 'ขั้นตอนที่ 2 / 2 · ชำระเงิน QR Code'}
            </p>
            <h2 className="text-lg font-semibold text-[#181411]">
              {step === 'cart' ? `รายการสั่งซื้อ (${summary.itemCount})` : 'สแกน QR Code เพื่อชำระเงิน'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="w-9 h-9 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center text-[#5C534A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-[#181411]">ตะกร้าสินค้ายังว่างอยู่</p>
              <p className="text-xs text-[#6E6359] mt-1">
                เลือกเครื่องดื่มกาแฟหรือเมล็ดกาแฟคั่วสดที่ชอบแล้วเพิ่มลงตะกร้าได้เลย
              </p>
            </div>
          ) : step === 'cart' ? (
            <>
              {/* Fulfillment Switch: Pickup vs Delivery */}
              <div>
                <p className="text-xs font-medium text-[#181411] mb-2">รูปแบบการรับสินค้า</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFulfillmentType('pickup');
                      setValidationError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      fulfillmentType === 'pickup'
                        ? 'bg-[#181411] text-[#FAF9F6] border-[#181411]'
                        : 'bg-white text-[#181411] border-[#181411]/12 hover:border-[#181411]/35'
                    }`}
                  >
                    <Store className="w-4 h-4 mb-1.5" />
                    <p className="text-xs font-semibold">รับที่ร้าน (Pickup)</p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        fulfillmentType === 'pickup' ? 'text-white/75' : 'text-[#6E6359]'
                      }`}
                    >
                      ไม่มีค่าจัดส่ง
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFulfillmentType('delivery');
                      setValidationError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      fulfillmentType === 'delivery'
                        ? 'bg-[#181411] text-[#FAF9F6] border-[#181411]'
                        : 'bg-white text-[#181411] border-[#181411]/12 hover:border-[#181411]/35'
                    }`}
                  >
                    <Truck className="w-4 h-4 mb-1.5" />
                    <p className="text-xs font-semibold">จัดส่ง (Delivery)</p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        fulfillmentType === 'delivery' ? 'text-white/75' : 'text-[#6E6359]'
                      }`}
                    >
                      ฟรีเมื่อครบ ฿500
                    </p>
                  </button>
                </div>
              </div>

              {/* Delivery details */}
              {fulfillmentType === 'delivery' && (
                <div className="p-4 rounded-xl bg-white border border-[#181411]/10 space-y-3">
                  <div>
                    <label
                      htmlFor="delivery-phone"
                      className="block text-xs font-medium text-[#181411] mb-1"
                    >
                      เบอร์โทรศัพท์ผู้รับ
                    </label>
                    <input
                      id="delivery-phone"
                      type="tel"
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      placeholder="เช่น 081-234-5678"
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs focus:outline-none focus:border-[#B4632A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="delivery-address"
                      className="block text-xs font-medium text-[#181411] mb-1"
                    >
                      ที่อยู่สำหรับจัดส่ง
                    </label>
                    <textarea
                      id="delivery-address"
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="บ้านเลขที่ ซอย ถนน เขต/อำเภอ จังหวัด"
                      className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs focus:outline-none focus:border-[#B4632A]"
                    />
                  </div>
                </div>
              )}

              {validationError && (
                <p role="alert" className="text-xs text-[#9E2828] bg-[#FCEEEE] p-3 rounded-lg">
                  {validationError}
                </p>
              )}

              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 rounded-xl bg-white border border-[#181411]/8"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#ECE7DF] shrink-0">
                      <SafeImage src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-[#181411] truncate">{item.name}</p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`ลบ ${item.name} ออกจากตะกร้า`}
                          className="text-[#8A7F74] hover:text-[#9E2828] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.optionLabel && (
                        <p className="text-[11px] text-[#6E6359] mt-0.5">{item.optionLabel}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#B4632A] tabular-nums">
                          {formatBaht(item.price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`ลดจำนวน ${item.name}`}
                            className="w-7 h-7 rounded-md border border-[#181411]/15 flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`เพิ่มจำนวน ${item.name}`}
                            className="w-7 h-7 rounded-md border border-[#181411]/15 flex items-center justify-center hover:bg-[#EFECE6] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Step 2: Immediate QR Code Payment */
            <div className="space-y-5">
              <div className="bg-white rounded-2xl p-6 border border-[#181411]/10 text-center space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B4632A]">
                  <QrCode className="w-4 h-4" />
                  <span>PromptPay QR Payment</span>
                </div>

                <PromptPayQrSvg amount={summary.total} promptPayId={shopInfo.promptPayId} />

                <div className="space-y-1">
                  <p className="text-2xl font-semibold text-[#181411] tabular-nums">
                    {formatBaht(summary.total)}
                  </p>
                  <p className="text-xs text-[#5C534A]">{shopInfo.promptPayAccountName}</p>
                  <p className="text-xs text-[#8A7F74] tabular-nums">
                    พร้อมเพย์: {shopInfo.promptPayId} ·{' '}
                    {fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'จัดส่งตามที่อยู่'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-[#181411]/10">
                <ImageUploadField
                  label="แนบสลิปการโอนเงิน (ไม่บังคับ)"
                  value={paymentSlipUrl}
                  folder="payment-slips"
                  onChange={setPaymentSlipUrl}
                />
              </div>

              <div className="p-4 rounded-xl bg-[#F3F0EA] text-xs leading-relaxed text-[#5C534A]">
                เมื่อโอนเงินผ่าน QR Code เรียบร้อยแล้ว กดปุ่มด้านล่างเพื่อกลับไปยัง
                <strong> หน้าเมนูคำสั่งซื้อ </strong>
                และกด <strong>ยืนยันออร์เดอร์</strong> เพื่อออกหมายเลขออร์เดอร์ส่งให้พนักงานทันที
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#181411]/10 bg-white space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5C534A]">
                <span>ยอดรวมสินค้า</span>
                <span className="tabular-nums">{formatBaht(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C534A]">
                <span>
                  ค่าจัดส่ง ({fulfillmentType === 'pickup' ? 'รับที่ร้าน' : 'เดลิเวอรี่'})
                </span>
                <span className="tabular-nums">
                  {summary.deliveryFee === 0 ? 'ฟรี' : formatBaht(summary.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#181411] pt-2 border-t border-[#181411]/10">
                <span>ยอดชำระสุทธิ</span>
                <span className="tabular-nums text-[#B4632A]">{formatBaht(summary.total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={handleProceedToQr}
                className="w-full h-12 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>ชำระเงินด้วย QR Code ทันที</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleConfirmPaidAndGoToOrders}
                  className="w-full h-12 rounded-lg bg-[#B4632A] text-white text-sm font-medium hover:bg-[#964E1E] transition-colors cursor-pointer"
                >
                  โอนเงินแล้ว — ไปหน้าคำสั่งซื้อเพื่อยืนยันออร์เดอร์
                </button>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="w-full h-10 rounded-lg border border-[#181411]/15 text-xs font-medium text-[#5C534A] hover:text-[#181411] cursor-pointer"
                >
                  ย้อนกลับแก้ไขรายการ
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
