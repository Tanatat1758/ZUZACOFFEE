import type {
  CartItem,
  FulfillmentType,
  OrderStatus,
  SatisfactionRating,
} from '../types/coffee';

export const DELIVERY_FEE_THB = 35;
export const FREE_DELIVERY_THRESHOLD_THB = 500;

export function isValidGmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return /^[a-z0-9._%+-]+@gmail\.com$/i.test(normalized);
}

export function validatePassword(
  password: string,
  confirmPassword?: string
): { valid: boolean; error?: string } {
  if (!password || password.length < 6) {
    return { valid: false, error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร' };
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return { valid: false, error: 'รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน' };
  }
  return { valid: true };
}

export function calculateCartSummary(
  items: CartItem[],
  fulfillmentType: FulfillmentType
): {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
} {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );

  if (fulfillmentType === 'pickup' || subtotal === 0) {
    return {
      itemCount,
      subtotal,
      deliveryFee: 0,
      total: subtotal,
      freeDeliveryRemaining: 0,
    };
  }

  const isFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD_THB;
  const deliveryFee = isFreeDelivery ? 0 : DELIVERY_FEE_THB;
  const freeDeliveryRemaining = isFreeDelivery
    ? 0
    : FREE_DELIVERY_THRESHOLD_THB - subtotal;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    freeDeliveryRemaining,
  };
}

export function generateOrderNumber(sequenceNumber: number): string {
  const safeSeq = Math.max(1, Math.floor(sequenceNumber));
  return `ZUZA-${String(1000 + safeSeq).padStart(4, '0')}`;
}

export function canTransitionOrder(
  current: OrderStatus,
  next: OrderStatus,
  fulfillmentType: FulfillmentType
): boolean {
  if (current === 'pending_payment' && next === 'confirmed') return true;
  if (current === 'confirmed' && next === 'preparing') return true;
  if (current === 'preparing') {
    if (fulfillmentType === 'pickup' && next === 'ready_pickup') return true;
    if (fulfillmentType === 'delivery' && next === 'out_for_delivery') return true;
  }
  if ((current === 'ready_pickup' || current === 'out_for_delivery') && next === 'completed') {
    return true;
  }
  return false;
}

export function getNextStaffStatus(
  current: OrderStatus,
  fulfillmentType: FulfillmentType
): OrderStatus | null {
  if (current === 'confirmed') return 'preparing';
  if (current === 'preparing') {
    return fulfillmentType === 'pickup' ? 'ready_pickup' : 'out_for_delivery';
  }
  return null;
}

export function getOrderStatusMeta(status: OrderStatus): {
  label: string;
  shortLabel: string;
  stepIndex: number;
  tone: 'neutral' | 'amber' | 'copper' | 'emerald';
} {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'ชำระเงินแล้ว — รอยืนยันออร์เดอร์',
        shortLabel: 'รอยืนยันออร์เดอร์',
        stepIndex: 0,
        tone: 'amber',
      };
    case 'confirmed':
      return {
        label: 'ยืนยันออร์เดอร์แล้ว — ส่งให้พนักงาน',
        shortLabel: 'ส่งให้พนักงานแล้ว',
        stepIndex: 1,
        tone: 'copper',
      };
    case 'preparing':
      return {
        label: 'พนักงานรับออร์เดอร์ — กำลังผลิตสินค้า',
        shortLabel: 'กำลังผลิตสินค้า',
        stepIndex: 2,
        tone: 'copper',
      };
    case 'ready_pickup':
      return {
        label: 'ผลิตเสร็จสิ้น — พร้อมรับสินค้าที่หน้าร้าน',
        shortLabel: 'พร้อมรับที่ร้าน',
        stepIndex: 3,
        tone: 'emerald',
      };
    case 'out_for_delivery':
      return {
        label: 'ผลิตเสร็จสิ้น — กำลังจัดส่งถึงคุณ',
        shortLabel: 'กำลังจัดส่ง',
        stepIndex: 3,
        tone: 'emerald',
      };
    case 'completed':
      return {
        label: 'ลูกค้ารับสินค้าเรียบร้อยแล้ว',
        shortLabel: 'เสร็จสมบูรณ์',
        stepIndex: 4,
        tone: 'neutral',
      };
  }
}

export function validateSatisfactionScore(score: number): boolean {
  return Number.isInteger(score) && score >= 0 && score <= 10;
}

export function calculateSatisfactionStats(ratings: SatisfactionRating[]): {
  count: number;
  average: number;
  distribution: Record<number, number>;
  highSatisfactionRate: number; // % of scores >= 8
} {
  const distribution: Record<number, number> = {};
  for (let i = 0; i <= 10; i++) {
    distribution[i] = 0;
  }

  const validRatings = ratings.filter((r) => validateSatisfactionScore(r.score));
  const count = validRatings.length;

  if (count === 0) {
    return { count: 0, average: 0, distribution, highSatisfactionRate: 0 };
  }

  let sum = 0;
  let highCount = 0;
  for (const r of validRatings) {
    sum += r.score;
    distribution[r.score] += 1;
    if (r.score >= 8) highCount += 1;
  }

  return {
    count,
    average: Number((sum / count).toFixed(1)),
    distribution,
    highSatisfactionRate: Math.round((highCount / count) * 100),
  };
}

export function formatBaht(amount: number): string {
  return `฿${Math.round(amount).toLocaleString('th-TH')}`;
}
