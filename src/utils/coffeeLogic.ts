import type {
  CartItem,
  FulfillmentType,
  Order,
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
  if (current === 'ready_pickup' || current === 'out_for_delivery') {
    return 'completed';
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
        label: 'ชำระเงินพร้อมสลิปแล้ว — ส่งถึงบาริสต้า',
        shortLabel: 'รอคนทำกาแฟรับออร์เดอร์',
        stepIndex: 1,
        tone: 'copper',
      };
    case 'preparing':
      return {
        label: 'บาริสต้ากำลังชงกาแฟ / เตรียมสินค้า',
        shortLabel: 'กำลังทำตามออร์เดอร์',
        stepIndex: 2,
        tone: 'copper',
      };
    case 'ready_pickup':
      return {
        label: 'ทำเสร็จสิ้น — พร้อมเสิร์ฟ / รับที่เคาน์เตอร์',
        shortLabel: 'พร้อมเสิร์ฟ',
        stepIndex: 3,
        tone: 'emerald',
      };
    case 'out_for_delivery':
      return {
        label: 'เตรียมเสร็จสิ้น — กำลังจัดส่งถึงคุณ',
        shortLabel: 'กำลังจัดส่ง',
        stepIndex: 3,
        tone: 'emerald',
      };
    case 'completed':
      return {
        label: 'เสิร์ฟ / รับสินค้าเรียบร้อยแล้ว',
        shortLabel: 'เสิร์ฟแล้ว',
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

export type SalesReportPeriod = 'daily' | 'monthly' | 'yearly';

export interface SalesChartPoint {
  key: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface TopProductStat {
  productId: string;
  name: string;
  type: 'coffee' | 'bean';
  quantity: number;
  revenue: number;
}

export interface SalesReportSummary {
  period: SalesReportPeriod;
  referenceDate: string; // YYYY-MM-DD
  orders: Order[];
  totalRevenue: number;
  orderCount: number;
  itemsSold: number;
  averageOrderValue: number;
  coffeeRevenue: number;
  beanRevenue: number;
  qrScanOrders: number;
  chartSeries: SalesChartPoint[];
  topProducts: TopProductStat[];
}

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function filterOrdersByPeriod(
  orders: Order[],
  period: SalesReportPeriod,
  referenceDate: string
): Order[] {
  const ref = new Date(`${referenceDate}T12:00:00`);
  const refYear = ref.getFullYear();
  const refMonth = ref.getMonth();
  const refDay = ref.getDate();

  return orders.filter((order) => {
    const dt = new Date(order.createdAt);
    if (Number.isNaN(dt.getTime())) return false;
    if (period === 'daily') {
      return (
        dt.getFullYear() === refYear &&
        dt.getMonth() === refMonth &&
        dt.getDate() === refDay
      );
    }
    if (period === 'monthly') {
      return dt.getFullYear() === refYear && dt.getMonth() === refMonth;
    }
    return dt.getFullYear() === refYear;
  });
}

export function buildSalesReport(
  allOrders: Order[],
  period: SalesReportPeriod,
  referenceDate: string
): SalesReportSummary {
  const filtered = filterOrdersByPeriod(allOrders, period, referenceDate).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  let totalRevenue = 0;
  let itemsSold = 0;
  let coffeeRevenue = 0;
  let beanRevenue = 0;
  let qrScanOrders = 0;

  const productMap = new Map<string, TopProductStat>();

  for (const ord of filtered) {
    totalRevenue += ord.total;
    if (ord.orderSource === 'qr_scan') qrScanOrders += 1;

    for (const item of ord.items) {
      const lineTotal = item.price * item.quantity;
      itemsSold += item.quantity;
      if (item.type === 'coffee') {
        coffeeRevenue += lineTotal;
      } else {
        beanRevenue += lineTotal;
      }

      const prev = productMap.get(item.productId);
      if (prev) {
        prev.quantity += item.quantity;
        prev.revenue += lineTotal;
      } else {
        productMap.set(item.productId, {
          productId: item.productId,
          name: item.name,
          type: item.type,
          quantity: item.quantity,
          revenue: lineTotal,
        });
      }
    }
  }

  const orderCount = filtered.length;
  const averageOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  let chartSeries: SalesChartPoint[] = [];

  if (period === 'daily') {
    const bucket = new Map<number, { revenue: number; orders: number }>();
    for (let h = 7; h <= 19; h++) {
      bucket.set(h, { revenue: 0, orders: 0 });
    }
    for (const ord of filtered) {
      const h = Math.min(19, Math.max(7, new Date(ord.createdAt).getHours()));
      const entry = bucket.get(h)!;
      entry.revenue += ord.total;
      entry.orders += 1;
    }
    chartSeries = Array.from(bucket.entries()).map(([h, val]) => ({
      key: String(h),
      label: `${String(h).padStart(2, '0')}:00`,
      revenue: val.revenue,
      orders: val.orders,
    }));
  } else if (period === 'monthly') {
    const ref = new Date(`${referenceDate}T12:00:00`);
    const daysInMonth = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    const bucket = new Map<number, { revenue: number; orders: number }>();
    for (let d = 1; d <= daysInMonth; d++) {
      bucket.set(d, { revenue: 0, orders: 0 });
    }
    for (const ord of filtered) {
      const d = new Date(ord.createdAt).getDate();
      const entry = bucket.get(d);
      if (entry) {
        entry.revenue += ord.total;
        entry.orders += 1;
      }
    }
    chartSeries = Array.from(bucket.entries()).map(([d, val]) => ({
      key: String(d),
      label: String(d),
      revenue: val.revenue,
      orders: val.orders,
    }));
  } else {
    const bucket = new Map<number, { revenue: number; orders: number }>();
    for (let m = 0; m < 12; m++) {
      bucket.set(m, { revenue: 0, orders: 0 });
    }
    for (const ord of filtered) {
      const m = new Date(ord.createdAt).getMonth();
      const entry = bucket.get(m)!;
      entry.revenue += ord.total;
      entry.orders += 1;
    }
    chartSeries = Array.from(bucket.entries()).map(([m, val]) => ({
      key: String(m + 1),
      label: THAI_MONTHS_SHORT[m],
      revenue: val.revenue,
      orders: val.orders,
    }));
  }

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);

  return {
    period,
    referenceDate,
    orders: filtered,
    totalRevenue,
    orderCount,
    itemsSold,
    averageOrderValue,
    coffeeRevenue,
    beanRevenue,
    qrScanOrders,
    chartSeries,
    topProducts,
  };
}

export function formatSalesReportCsv(orders: Order[]): string {
  const escape = (v: string | number | undefined) =>
    `"${String(v ?? '').replace(/"/g, '""')}"`;

  const header = [
    'Order Number',
    'Date Time',
    'Customer',
    'Source',
    'Table',
    'Fulfillment',
    'Items',
    'Status',
    'Total THB',
  ].join(',');

  const rows = orders.map((o) =>
    [
      escape(o.orderNumber),
      escape(o.createdAt),
      escape(o.customerName),
      escape(o.orderSource === 'qr_scan' ? 'QR Scan' : 'Web'),
      escape(o.tableCode || '-'),
      escape(o.fulfillmentType),
      escape(o.items.map((i) => `${i.name} x${i.quantity}`).join('; ')),
      escape(o.status),
      o.total,
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
