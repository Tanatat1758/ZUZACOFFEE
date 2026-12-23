import { supabase } from './supabase';
import {
  INITIAL_ATMOSPHERE_PHOTOS,
  INITIAL_COFFEE_BEANS,
  INITIAL_COFFEE_MENU,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_SATISFACTION_RATINGS,
  INITIAL_SHOP_INFO,
  INITIAL_USERS,
} from '../data/seedData';
import type {
  AtmospherePhoto,
  CoffeeBeanItem,
  CoffeeMenuItem,
  Order,
  SatisfactionRating,
  ShopInfo,
  ShopReview,
  UserAccount,
} from '../types/coffee';

const STORAGE_KEY = 'zuzacoffee_state_v1';

export interface AppPersistedState {
  shopInfo: ShopInfo;
  atmospherePhotos: AtmospherePhoto[];
  reviews: ShopReview[];
  coffeeMenu: CoffeeMenuItem[];
  coffeeBeans: CoffeeBeanItem[];
  users: UserAccount[];
  orders: Order[];
  satisfactionRatings: SatisfactionRating[];
  currentUserId: string | null;
}

export function getDefaultState(): AppPersistedState {
  return {
    shopInfo: INITIAL_SHOP_INFO,
    atmospherePhotos: INITIAL_ATMOSPHERE_PHOTOS,
    reviews: INITIAL_REVIEWS,
    coffeeMenu: INITIAL_COFFEE_MENU,
    coffeeBeans: INITIAL_COFFEE_BEANS,
    users: INITIAL_USERS,
    orders: INITIAL_ORDERS,
    satisfactionRatings: INITIAL_SATISFACTION_RATINGS,
    currentUserId: null,
  };
}

export function loadLocalState(): AppPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppPersistedState>;
    const defaults = getDefaultState();
    return {
      shopInfo: parsed.shopInfo ?? defaults.shopInfo,
      atmospherePhotos: parsed.atmospherePhotos ?? defaults.atmospherePhotos,
      reviews: parsed.reviews ?? defaults.reviews,
      coffeeMenu: parsed.coffeeMenu ?? defaults.coffeeMenu,
      coffeeBeans: parsed.coffeeBeans ?? defaults.coffeeBeans,
      users: parsed.users ?? defaults.users,
      orders: parsed.orders ?? defaults.orders,
      satisfactionRatings: parsed.satisfactionRatings ?? defaults.satisfactionRatings,
      currentUserId: parsed.currentUserId ?? null,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveLocalState(state: AppPersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

let supabaseTablesAvailable = false;

export function setSupabaseTablesAvailable(available: boolean): void {
  supabaseTablesAvailable = available;
}

/**
 * Check Supabase REST OpenAPI spec cleanly (zero 404s) and hydrate tables if they exist.
 * Never throws or blocks the UI if tables haven't been created yet.
 */
export async function hydrateFromSupabase(
  fallback: AppPersistedState
): Promise<Partial<AppPersistedState>> {
  const updates: Partial<AppPersistedState> = {};

  try {
    const sbUrl =
      import.meta.env.VITE_SUPABASE_URL || 'https://hhqtjuezqbwwuqoinfuk.supabase.co';
    const sbKey =
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      'sb_publishable_M1MMn4Spt51bvXwo6DNRfQ_z9bc3sM8';

    // Query PostgREST root OpenAPI descriptor cleanly with apikey header
    const specRes = await fetch(`${sbUrl}/rest/v1/`, {
      headers: { apikey: sbKey },
    });
    if (!specRes.ok) return fallback;
    const spec = (await specRes.json()) as { paths?: Record<string, unknown> };
    const paths = spec.paths || {};
    const hasCoreTables = Boolean(paths['/coffee_menu'] && paths['/orders']);
    supabaseTablesAvailable = hasCoreTables;
    if (!hasCoreTables) {
      return {};
    }

    const [shopRes, atmRes, revRes, cofRes, beanRes, usrRes, ordRes, satRes] =
      await Promise.all([
        supabase.from('shop_info').select('*').limit(1),
        supabase.from('atmosphere_photos').select('*').order('order_index', { ascending: true }),
        supabase.from('shop_reviews').select('*'),
        supabase.from('coffee_menu').select('*'),
        supabase.from('coffee_beans').select('*'),
        supabase.from('app_users').select('*'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('satisfaction_ratings').select('*').order('created_at', { ascending: false }),
      ]);

    if (!shopRes.error && shopRes.data && shopRes.data.length > 0 && shopRes.data[0].data) {
      updates.shopInfo = shopRes.data[0].data as ShopInfo;
    }

    if (!atmRes.error && atmRes.data && atmRes.data.length > 0) {
      updates.atmospherePhotos = atmRes.data.map((row) => ({
        id: row.id,
        title: row.title,
        caption: row.caption || '',
        area: row.area || 'Cafe Space',
        imageUrl: row.image_url,
        orderIndex: row.order_index ?? 0,
      }));
    }

    if (!revRes.error && revRes.data && revRes.data.length > 0) {
      updates.reviews = revRes.data.map((row) => ({
        id: row.id,
        authorName: row.author_name,
        authorRole: row.author_role || 'ลูกค้าประจำ',
        rating: Number(row.rating) || 5,
        comment: row.comment,
        visitDate: row.visit_date || '',
        featured: Boolean(row.featured),
      }));
    }

    if (!cofRes.error && cofRes.data && cofRes.data.length > 0) {
      updates.coffeeMenu = cofRes.data.map((row) => ({
        id: row.id,
        name: row.name,
        englishName: row.english_name || '',
        category: row.category,
        price: Number(row.price),
        description: row.description || '',
        tastingNotes: row.tasting_notes || '',
        imageUrl: row.image_url,
        available: row.available !== false,
      }));
    }

    if (!beanRes.error && beanRes.data && beanRes.data.length > 0) {
      updates.coffeeBeans = beanRes.data.map((row) => ({
        id: row.id,
        name: row.name,
        variety: row.variety,
        origin: row.origin,
        roastLevel: row.roast_level,
        packSize: row.pack_size,
        price: Number(row.price),
        tastingNotes: row.tasting_notes || '',
        imageUrl: row.image_url,
        inStock: row.in_stock !== false,
      }));
    }

    if (!usrRes.error && usrRes.data && usrRes.data.length > 0) {
      updates.users = usrRes.data.map((row) => ({
        id: row.id,
        email: row.email,
        name: row.name,
        role: row.role,
        verified: Boolean(row.verified),
        createdAt: row.created_at || new Date().toISOString(),
      }));
    }

    if (!ordRes.error && ordRes.data && ordRes.data.length > 0) {
      updates.orders = ordRes.data.map((row) => ({
        id: row.id,
        orderNumber: row.order_number,
        userId: row.user_id,
        customerEmail: row.customer_email,
        customerName: row.customer_name,
        items: row.items || [],
        fulfillmentType: row.fulfillment_type,
        deliveryAddress: row.delivery_address || undefined,
        deliveryPhone: row.delivery_phone || undefined,
        subtotal: Number(row.subtotal),
        deliveryFee: Number(row.delivery_fee),
        total: Number(row.total),
        paymentSlipUrl: row.payment_slip_url || undefined,
        paymentPaidAt: row.payment_paid_at || row.created_at,
        status: row.status,
        orderSource: row.order_source === 'qr_scan' ? 'qr_scan' : 'web',
        tableCode: row.table_code || undefined,
        servedAt: row.served_at || undefined,
        alertTriggeredAt: row.alert_triggered_at || undefined,
        receivedAt: row.received_at || undefined,
        satisfactionScore: row.satisfaction_score ?? undefined,
        satisfactionComment: row.satisfaction_comment || undefined,
        createdAt: row.created_at,
      }));
    }

    if (!satRes.error && satRes.data && satRes.data.length > 0) {
      updates.satisfactionRatings = satRes.data.map((row) => ({
        id: row.id,
        orderId: row.order_id,
        orderNumber: row.order_number,
        customerEmail: row.customer_email,
        customerName: row.customer_name,
        score: Number(row.score),
        comment: row.comment || '',
        createdAt: row.created_at,
      }));
    }
  } catch {
    return fallback;
  }

  return updates;
}

// Fire-and-forget Supabase mirror sync helpers (runs automatically once tables are provisioned)
export async function syncShopInfoToSupabase(shopInfo: ShopInfo): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('shop_info').upsert({
      id: shopInfo.id,
      data: shopInfo,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncAtmosphereUpsert(photo: AtmospherePhoto): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('atmosphere_photos').upsert({
      id: photo.id,
      title: photo.title,
      caption: photo.caption,
      area: photo.area,
      image_url: photo.imageUrl,
      order_index: photo.orderIndex,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncAtmosphereDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('atmosphere_photos').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncReviewUpsert(review: ShopReview): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('shop_reviews').upsert({
      id: review.id,
      author_name: review.authorName,
      author_role: review.authorRole,
      rating: review.rating,
      comment: review.comment,
      visit_date: review.visitDate,
      featured: review.featured,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncReviewDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('shop_reviews').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncCoffeeUpsert(item: CoffeeMenuItem): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('coffee_menu').upsert({
      id: item.id,
      name: item.name,
      english_name: item.englishName,
      category: item.category,
      price: item.price,
      description: item.description,
      tasting_notes: item.tastingNotes,
      image_url: item.imageUrl,
      available: item.available,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncCoffeeDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('coffee_menu').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncBeanUpsert(bean: CoffeeBeanItem): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('coffee_beans').upsert({
      id: bean.id,
      name: bean.name,
      variety: bean.variety,
      origin: bean.origin,
      roast_level: bean.roastLevel,
      pack_size: bean.packSize,
      price: bean.price,
      tasting_notes: bean.tastingNotes,
      image_url: bean.imageUrl,
      in_stock: bean.inStock,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncBeanDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('coffee_beans').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncUserUpsert(user: UserAccount): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('app_users').upsert({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      created_at: user.createdAt,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncUserDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('app_users').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncOrderUpsert(order: Order): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('orders').upsert({
      id: order.id,
      order_number: order.orderNumber,
      user_id: order.userId,
      customer_email: order.customerEmail,
      customer_name: order.customerName,
      items: order.items,
      fulfillment_type: order.fulfillmentType,
      delivery_address: order.deliveryAddress ?? null,
      delivery_phone: order.deliveryPhone ?? null,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total: order.total,
      payment_slip_url: order.paymentSlipUrl ?? null,
      payment_paid_at: order.paymentPaidAt,
      status: order.status,
      order_source: order.orderSource ?? 'web',
      table_code: order.tableCode ?? null,
      served_at: order.servedAt ?? null,
      alert_triggered_at: order.alertTriggeredAt ?? null,
      received_at: order.receivedAt ?? null,
      satisfaction_score: order.satisfactionScore ?? null,
      satisfaction_comment: order.satisfactionComment ?? null,
      created_at: order.createdAt,
    });
  } catch {
    // Graceful silent fallback
  }
}

export async function syncOrderDelete(id: string): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('orders').delete().eq('id', id);
  } catch {
    // Graceful silent fallback
  }
}

export async function syncSatisfactionUpsert(rating: SatisfactionRating): Promise<void> {
  if (!supabaseTablesAvailable) return;
  try {
    await supabase.from('satisfaction_ratings').upsert({
      id: rating.id,
      order_id: rating.orderId,
      order_number: rating.orderNumber,
      customer_email: rating.customerEmail,
      customer_name: rating.customerName,
      score: rating.score,
      comment: rating.comment,
      created_at: rating.createdAt,
    });
  } catch {
    // Graceful silent fallback
  }
}
