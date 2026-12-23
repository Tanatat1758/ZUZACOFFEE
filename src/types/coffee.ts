export type UserRole = 'customer' | 'staff' | 'admin';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verified: boolean;
  passwordHash?: string; // Stored client-side only for demo fallback; never emailed
  createdAt: string;
}

export interface ShopInfo {
  id: string;
  name: string;
  subtitle: string;
  storyTitle: string;
  storyBody: string;
  heroImage: string;
  address: string;
  hours: string;
  phone: string;
  email: string;
  instagram: string;
  promptPayId: string;
  promptPayAccountName: string;
}

export interface AtmospherePhoto {
  id: string;
  title: string;
  caption: string;
  area: string;
  imageUrl: string;
  orderIndex: number;
}

export interface ShopReview {
  id: string;
  authorName: string;
  authorRole: string;
  rating: number; // 1-5 stars for cafe review
  comment: string;
  visitDate: string;
  featured: boolean;
}

export type CoffeeCategory = 'Signature' | 'Espresso' | 'Slow Bar' | 'Non-Coffee';

export interface CoffeeMenuItem {
  id: string;
  name: string;
  englishName: string;
  category: CoffeeCategory;
  price: number;
  description: string;
  tastingNotes: string;
  imageUrl: string;
  available: boolean;
}

export type RoastLevel = 'คั่วอ่อน (Light)' | 'คั่วกลาง (Medium)' | 'คั่วกลาง-เข้ม (Med-Dark)' | 'คั่วเข้ม (Dark)';

export interface CoffeeBeanItem {
  id: string;
  name: string;
  variety: string; // ชนิดเมล็ดกาแฟ
  origin: string; // แหล่งผลิต
  roastLevel: RoastLevel; // ระดับการคั่ว
  packSize: string; // ขนาดบรรจุ เช่น 200g, 500g
  price: number;
  tastingNotes: string;
  imageUrl: string;
  inStock: boolean;
}

export type CartItemType = 'coffee' | 'bean';

export interface CartItem {
  id: string;
  productId: string;
  type: CartItemType;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  optionLabel?: string; // e.g., "เย็น · หวาน 50%" or "200g · เมล็ดเต็ม"
}

export type FulfillmentType = 'pickup' | 'delivery';

export type OrderStatus =
  | 'pending_payment' // ลูกค้าชำระ QR แล้ว รอกดยืนยันออร์เดอร์ในหน้าคำสั่งซื้อ
  | 'confirmed' // ยืนยันออร์เดอร์และออกหมายเลขออร์เดอร์ ส่งไปให้พนักงานแล้ว
  | 'preparing' // พนักงานกดรับออร์เดอร์และกำลังผลิต/เตรียมสินค้า
  | 'ready_pickup' // ผลิตเสร็จแล้ว (รับที่ร้าน) + ส่งเสียงแจ้งเตือน
  | 'out_for_delivery' // ผลิตเสร็จแล้ว (จัดส่ง) + ส่งเสียงแจ้งเตือน + กำลังจัดส่ง
  | 'completed'; // ลูกค้ากดรับสินค้าแล้ว

export interface Order {
  id: string;
  orderNumber: string; // e.g., ZUZA-1001 (shown once confirmed)
  userId: string;
  customerEmail: string;
  customerName: string;
  items: CartItem[];
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  deliveryPhone?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentSlipUrl?: string;
  paymentPaidAt: string;
  orderSource?: 'web' | 'qr_scan';
  tableCode?: string;
  status: OrderStatus;
  alertTriggeredAt?: string;
  servedAt?: string;
  receivedAt?: string;
  satisfactionScore?: number; // 0 - 10
  satisfactionComment?: string;
  createdAt: string;
}

export interface SatisfactionRating {
  id: string;
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  score: number; // 0 - 10
  comment: string;
  createdAt: string;
}

export type AppView = 'home' | 'coffee' | 'beans' | 'orders' | 'staff' | 'admin';
