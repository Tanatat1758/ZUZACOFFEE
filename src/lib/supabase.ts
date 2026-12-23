import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://hhqtjuezqbwwuqoinfuk.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_M1MMn4Spt51bvXwo6DNRfQ_z9bc3sM8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface SupabaseSyncStatus {
  connected: boolean;
  tablesReady: boolean;
  lastSyncedAt?: string;
  message: string;
}

export async function testSupabaseConnection(): Promise<SupabaseSyncStatus> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
    });
    if (!res.ok) {
      return {
        connected: false,
        tablesReady: false,
        message: 'ไม่สามารถเชื่อมต่อ Supabase REST API ได้ในขณะนี้ — ระบบใช้โหมดสำรองอัตโนมัติ',
      };
    }
    const spec = (await res.json()) as { paths?: Record<string, unknown> };
    const paths = spec.paths || {};
    const ready = Boolean(paths['/coffee_menu'] && paths['/orders']);
    if (ready) {
      return {
        connected: true,
        tablesReady: true,
        lastSyncedAt: new Date().toISOString(),
        message: 'เชื่อมต่อ Supabase สำเร็จ และพบตารางข้อมูลพร้อมซิงก์แบบเรียลไทม์',
      };
    }
    return {
      connected: true,
      tablesReady: false,
      lastSyncedAt: new Date().toISOString(),
      message:
        'เชื่อมต่อโปรเจกต์ Supabase สำเร็จ (กำลังใช้โหมดสำรองอัตโนมัติ — คัดลอก SQL ด้านล่างไปรันใน Supabase เพื่อเปิดซิงก์ฐานข้อมูล)',
    };
  } catch {
    return {
      connected: false,
      tablesReady: false,
      message: 'ทำงานในโหมดออฟไลน์/สำรองอัตโนมัติ (ตรวจสอบเครือข่ายเพื่อซิงก์ Supabase)',
    };
  }
}

/**
 * Upload an image file to Supabase Storage bucket `coffee-images`.
 * Falls back gracefully to a compressed browser Data URL if bucket/policies are not created yet,
 * so Admin image uploads always work seamlessly right on the web page.
 */
export async function uploadImageFile(file: File, folder: string): Promise<{ url: string; source: 'supabase' | 'local' }> {
  const safeExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from('coffee-images')
      .upload(filePath, file, { upsert: true });

    if (!uploadError) {
      const { data } = supabase.storage.from('coffee-images').getPublicUrl(filePath);
      if (data?.publicUrl) {
        return { url: data.publicUrl, source: 'supabase' };
      }
    }
  } catch {
    // Fallback to client compressed DataURL
  }

  const dataUrl = await compressImageToDataUrl(file, 1100, 0.82);
  return { url: dataUrl, source: 'local' };
}

function compressImageToDataUrl(file: File, maxWidth: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const SUPABASE_SCHEMA_SQL = `-- ZUZACOFFEE — Supabase Database Schema
-- คัดลอกไปวางและกด Run ใน Supabase Dashboard -> SQL Editor

create table if not exists public.shop_info (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.atmosphere_photos (
  id text primary key,
  title text not null,
  caption text,
  area text,
  image_url text not null,
  order_index int default 0,
  created_at timestamptz default now()
);

create table if not exists public.shop_reviews (
  id text primary key,
  author_name text not null,
  author_role text,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  visit_date text,
  featured boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.coffee_menu (
  id text primary key,
  name text not null,
  english_name text,
  category text not null,
  price numeric not null,
  description text,
  tasting_notes text,
  image_url text not null,
  available boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.coffee_beans (
  id text primary key,
  name text not null,
  variety text not null,
  origin text not null,
  roast_level text not null,
  pack_size text not null,
  price numeric not null,
  tasting_notes text,
  image_url text not null,
  in_stock boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.app_users (
  id text primary key,
  email text unique not null,
  name text not null,
  role text not null check (role in ('customer', 'staff', 'admin')),
  verified boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.orders (
  id text primary key,
  order_number text not null,
  user_id text not null,
  customer_email text not null,
  customer_name text not null,
  items jsonb not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text,
  delivery_phone text,
  subtotal numeric not null,
  delivery_fee numeric not null,
  total numeric not null,
  payment_slip_url text,
  payment_paid_at timestamptz,
  order_source text default 'web',
  table_code text,
  status text not null,
  alert_triggered_at timestamptz,
  served_at timestamptz,
  received_at timestamptz,
  satisfaction_score int check (satisfaction_score between 0 and 10),
  satisfaction_comment text,
  created_at timestamptz default now()
);

create table if not exists public.satisfaction_ratings (
  id text primary key,
  order_id text not null,
  order_number text not null,
  customer_email text not null,
  customer_name text not null,
  score int not null check (score between 0 and 10),
  comment text,
  created_at timestamptz default now()
);

-- Views สำหรับสรุปรายงานยอดขาย ประจำวัน / เดือน / ปี ในฐานข้อมูล Supabase
create or replace view public.sales_daily_summary as
select
  date_trunc('day', created_at)::date as sale_date,
  count(*) as order_count,
  sum(total) as total_revenue,
  round(avg(total), 2) as avg_order_value,
  count(*) filter (where order_source = 'qr_scan') as qr_scan_orders
from public.orders
where status <> 'pending_payment'
group by 1
order by 1 desc;

create or replace view public.sales_monthly_summary as
select
  date_trunc('month', created_at)::date as sale_month,
  count(*) as order_count,
  sum(total) as total_revenue,
  round(avg(total), 2) as avg_order_value,
  count(*) filter (where order_source = 'qr_scan') as qr_scan_orders
from public.orders
where status <> 'pending_payment'
group by 1
order by 1 desc;

create or replace view public.sales_yearly_summary as
select
  extract(year from created_at)::int as sale_year,
  count(*) as order_count,
  sum(total) as total_revenue,
  round(avg(total), 2) as avg_order_value,
  count(*) filter (where order_source = 'qr_scan') as qr_scan_orders
from public.orders
where status <> 'pending_payment'
group by 1
order by 1 desc;

-- สร้าง Storage Bucket สำหรับอัปโหลดรูปภาพและสลิปโอนเงิน
insert into storage.buckets (id, name, public)
values ('coffee-images', 'coffee-images', true)
on conflict (id) do nothing;
`;
