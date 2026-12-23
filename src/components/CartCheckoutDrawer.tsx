import React, { useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  QrCode,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, FulfillmentType, ShopInfo } from '../types/coffee';
import { calculateCartSummary, formatBaht } from '../utils/coffeeLogic';
import { DeterministicQrSvg } from './DeterministicQrSvg';
import { ImageUploadField } from './ImageUploadField';
import { QR_TABLE_PRESETS } from './QrOrderModal';
import { SafeImage } from './SafeImage';

export interface QrOrderContext {
  orderSource: 'web' | 'qr_scan';
  tableCode?: string;
}

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  shopInfo: ShopInfo;
  orderContext?: QrOrderContext;
  onSetOrderContext?: (ctx: QrOrderContext) => void;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onCompleteQrPayment: (payload: {
    fulfillmentType: FulfillmentType;
    deliveryAddress?: string;
    deliveryPhone?: string;
    paymentSlipUrl: string;
    orderSource: 'web' | 'qr_scan';
    tableCode?: string;
  }) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  items,
  shopInfo,
  orderContext,
  onSetOrderContext,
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
  const [slipError, setSlipError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isQrScan = orderContext?.orderSource === 'qr_scan';
  const tableCode = orderContext?.tableCode;
  const summary = calculateCartSummary(items, fulfillmentType);

  const handleProceedToQr = () => {
    setValidationError(null);
    setSlipError(null);
    if (items.length === 0) return;

    if (fulfillmentType === 'delivery') {
      if (!deliveryPhone.trim() || !deliveryAddress.trim()) {
        setValidationError('กรุณากรอกเบอร์โทรศัพท์และที่อยู่สำหรับจัดส่งให้ครบถ้วน');
        return;
      }
    }
    setStep('qr');
  };

  const handleConfirmPaidAndSendToBarista = () => {
    if (!paymentSlipUrl.trim()) {
      setSlipError('กรุณาแนบสลิปการโอนเงินก่อนยืนยันชำระเงิน เพื่อส่งออร์เดอร์ให้บาริสต้า');
      return;
    }

    setSlipError(null);
    onCompleteQrPayment({
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : undefined,
      deliveryPhone: fulfillmentType === 'delivery' ? deliveryPhone.trim() : undefined,
      paymentSlipUrl: paymentSlipUrl.trim(),
      orderSource: isQrScan ? 'qr_scan' : 'web',
      tableCode: fulfillmentType === 'pickup' ? tableCode : undefined,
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
              {step === 'cart'
                ? 'ขั้นตอนที่ 1 / 2 · ตะกร้าสินค้า'
                : 'ขั้นตอนที่ 2 / 2 · ชำระเงิน & แนบสลิป'}
            </p>
            <h2 className="text-lg font-semibold text-[#181411]">
              {step === 'cart'
                ? `รายการสั่งซื้อ (${summary.itemCount})`
                : 'สแกน QR และแนบสลิปชำระเงิน'}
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
              {/* Active QR / Table Context Banner */}
              {isQrScan && (
                <div className="p-3.5 rounded-xl bg-[#181411] text-[#FAF9F6] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <QrCode className="w-4 h-4 text-[#D89A6A] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        สั่งซื้อผ่านสแกน QR · {tableCode || 'ประจำโต๊ะ'}
                      </p>
                      <p className="text-[11px] text-white/70">
                        ชำระพร้อมสลิป ออร์เดอร์ส่งตรงให้บาริสต้าทันที
                      </p>
                    </div>
                  </div>
                  {onSetOrderContext && (
                    <button
                      type="button"
                      onClick={() => onSetOrderContext({ orderSource: 'web', tableCode: undefined })}
                      className="text-[11px] text-[#D89A6A] underline underline-offset-2 shrink-0 cursor-pointer"
                    >
                      ล้างโต๊ะ
                    </button>
                  )}
                </div>
              )}

              {/* Fulfillment Switch: Pickup/Dine-in vs Delivery */}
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
                    <p className="text-xs font-semibold">ทานที่ร้าน / รับเอง</p>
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

              {/* Optional table selector when dining in / pickup */}
              {fulfillmentType === 'pickup' && onSetOrderContext && (
                <div>
                  <label
                    htmlFor="checkout-table-select"
                    className="block text-xs font-medium text-[#181411] mb-1.5"
                  >
                    หมายเลขโต๊ะสำหรับเสิร์ฟ (ถ้าทานที่ร้าน)
                  </label>
                  <select
                    id="checkout-table-select"
                    value={tableCode || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        onSetOrderContext({ orderSource: 'web', tableCode: undefined });
                      } else {
                        onSetOrderContext({ orderSource: 'qr_scan', tableCode: val });
                      }
                    }}
                    className="w-full h-10 px-3 rounded-lg bg-white border border-[#181411]/12 text-xs text-[#181411] focus:outline-none focus:border-[#B4632A]"
                  >
                    <option value="">ไม่ระบุโต๊ะ (มารับที่เคาน์เตอร์เอง)</option>
                    {QR_TABLE_PRESETS.map((t) => (
                      <option key={t.slug} value={t.code}>
                        {t.code} — {t.zone}
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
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
            /* Step 2: Immediate QR Code Payment + REQUIRED Slip Upload */
            <div className="space-y-5">
              <div className="bg-white rounded-2xl p-6 border border-[#181411]/10 text-center space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B4632A]">
                  <QrCode className="w-4 h-4" />
                  <span>PromptPay QR Payment</span>
                </div>

                <DeterministicQrSvg
                  value={`${shopInfo.promptPayId}-${summary.total}-${tableCode || 'web'}`}
                  label={`QR Code ชำระเงินจำนวน ${formatBaht(summary.total)}`}
                />

                <div className="space-y-1">
                  <p className="text-2xl font-semibold text-[#181411] tabular-nums">
                    {formatBaht(summary.total)}
                  </p>
                  <p className="text-xs text-[#5C534A]">{shopInfo.promptPayAccountName}</p>
                  <p className="text-xs text-[#8A7F74] tabular-nums">
                    พร้อมเพย์: {shopInfo.promptPayId} ·{' '}
                    {fulfillmentType === 'delivery'
                      ? 'จัดส่งตามที่อยู่'
                      : tableCode
                        ? `เสิร์ฟที่ ${tableCode}`
                        : 'รับที่เคาน์เตอร์ร้าน'}
                  </p>
                </div>
              </div>

              <div
                className={`bg-white rounded-xl p-4 border space-y-2 ${
                  slipError ? 'border-[#9E2828]' : 'border-[#181411]/10'
                }`}
              >
                <ImageUploadField
                  label="แนบสลิปการโอนเงิน (จำเป็น *)"
                  value={paymentSlipUrl}
                  folder="payment-slips"
                  onChange={(url) => {
                    setPaymentSlipUrl(url);
                    if (url) setSlipError(null);
                  }}
                />
                {slipError && (
                  <p role="alert" className="text-xs text-[#9E2828] bg-[#FCEEEE] p-2.5 rounded-lg">
                    {slipError}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#F3F0EA] text-xs leading-relaxed text-[#5C534A]">
                เมื่อโอนเงินและ <strong>แนบสลิปเรียบร้อยแล้ว</strong> กดปุ่มยืนยันด้านล่าง
                คำสั่งซื้อจะถูกส่งตรงไปยังหน้าจอ <strong>คนทำกาแฟ (บาริสต้า)</strong> ทันทีพร้อมเสียงแจ้งเตือน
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
                  ค่าจัดส่ง ({fulfillmentType === 'pickup' ? 'ทานที่ร้าน / รับเอง' : 'เดลิเวอรี่'})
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
                <span>ชำระเงินด้วย QR Code &amp; แนบสลิป</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleConfirmPaidAndSendToBarista}
                  className="w-full h-12 rounded-lg bg-[#B4632A] text-white text-xs sm:text-sm font-medium hover:bg-[#964E1E] transition-colors cursor-pointer"
                >
                  ยืนยันชำระเงินพร้อมสลิป — ส่งออร์เดอร์ให้บาริสต้าทันที
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    setSlipError(null);
                  }}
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
