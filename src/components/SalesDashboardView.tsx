import React, { useMemo, useState } from 'react';
import {
  Coffee,
  Download,
  FileImage,
  Package,
  QrCode,
  Receipt,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Order } from '../types/coffee';
import {
  buildSalesReport,
  formatBaht,
  formatSalesReportCsv,
  getOrderStatusMeta,
  type SalesReportPeriod,
} from '../utils/coffeeLogic';
import { SafeImage } from './SafeImage';

interface SalesDashboardViewProps {
  orders: Order[];
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const THAI_MONTH_OPTIONS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export const SalesDashboardView: React.FC<SalesDashboardViewProps> = ({ orders }) => {
  const [period, setPeriod] = useState<SalesReportPeriod>('daily');
  const [referenceDate, setReferenceDate] = useState<string>(() => getTodayIsoDate());
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [slipPreviewOrder, setSlipPreviewOrder] = useState<Order | null>(null);

  const report = useMemo(
    () => buildSalesReport(orders, period, referenceDate),
    [orders, period, referenceDate]
  );

  const maxChartRevenue = useMemo(
    () => Math.max(100, ...report.chartSeries.map((pt) => pt.revenue)),
    [report.chartSeries]
  );

  const activePoint =
    report.chartSeries.find((p) => p.key === hoveredKey) ??
    report.chartSeries.reduce(
      (best, cur) => (cur.revenue > best.revenue ? cur : best),
      report.chartSeries[0]
    );

  const refYear = Number(referenceDate.slice(0, 4)) || new Date().getFullYear();
  const refMonth = referenceDate.slice(0, 7);

  const coffeeShare =
    report.coffeeRevenue + report.beanRevenue > 0
      ? Math.round((report.coffeeRevenue / (report.coffeeRevenue + report.beanRevenue)) * 100)
      : 0;
  const beanShare = report.coffeeRevenue + report.beanRevenue > 0 ? 100 - coffeeShare : 0;

  const yearOptions = useMemo(() => {
    const years = new Set<number>([new Date().getFullYear()]);
    for (const ord of orders) {
      const y = new Date(ord.createdAt).getFullYear();
      if (!Number.isNaN(y)) years.add(y);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [orders]);

  const periodHeading = useMemo(() => {
    if (period === 'daily') {
      const dt = new Date(`${referenceDate}T12:00:00`);
      return dt.toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    if (period === 'monthly') {
      const dt = new Date(`${referenceDate}T12:00:00`);
      return `${THAI_MONTH_OPTIONS[dt.getMonth()]} ${dt.getFullYear() + 543}`;
    }
    return `ปี ${refYear + 543} (${refYear})`;
  }, [period, referenceDate, refYear]);

  const handleExportCsv = () => {
    const csv = `\uFEFF${formatSalesReportCsv(report.orders)}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zuzacoffee-sales-${period}-${referenceDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Control Bar: Period Switch + Date/Month/Year Picker + CSV Export */}
      <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="ช่วงเวลาสรุปรายงานยอดขาย"
            className="inline-flex gap-1 p-1 bg-[#EFECE6] rounded-xl"
          >
            {(
              [
                { id: 'daily', label: 'ประจำวัน' },
                { id: 'monthly', label: 'ประจำเดือน' },
                { id: 'yearly', label: 'ประจำปี' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={period === opt.id}
                onClick={() => {
                  setPeriod(opt.id);
                  setHoveredKey(null);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  period === opt.id
                    ? 'bg-white text-[#181411] shadow-sm'
                    : 'text-[#5C534A] hover:text-[#181411]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {period === 'daily' && (
            <label className="inline-flex items-center gap-2 text-xs text-[#5C534A]">
              <span className="sr-only">เลือกวันที่สรุปยอดขาย</span>
              <input
                type="date"
                aria-label="เลือกวันที่สรุปยอดขาย"
                value={referenceDate}
                onChange={(e) => {
                  if (e.target.value) setReferenceDate(e.target.value);
                }}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs sm:text-sm text-[#181411] tabular-nums"
              />
            </label>
          )}

          {period === 'monthly' && (
            <label className="inline-flex items-center gap-2 text-xs text-[#5C534A]">
              <span className="sr-only">เลือกเดือนสรุปยอดขาย</span>
              <input
                type="month"
                aria-label="เลือกเดือนสรุปยอดขาย"
                value={refMonth}
                onChange={(e) => {
                  if (e.target.value) setReferenceDate(`${e.target.value}-01`);
                }}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs sm:text-sm text-[#181411] tabular-nums"
              />
            </label>
          )}

          {period === 'yearly' && (
            <select
              aria-label="เลือกปีสรุปยอดขาย"
              value={refYear}
              onChange={(e) => setReferenceDate(`${e.target.value}-01-01`)}
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs sm:text-sm text-[#181411] tabular-nums"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  ปี {y + 543} ({y})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-[#6E6359]">
            กำลังแสดงข้อมูล: <strong className="text-[#181411]">{periodHeading}</strong>
          </span>
          <button
            type="button"
            disabled={report.orders.length === 0}
            onClick={handleExportCsv}
            className="h-10 px-4 rounded-lg border border-[#181411]/15 text-xs font-medium text-[#181411] hover:border-[#B4632A] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ส่งออกรายงาน CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Flat Single-Elevation KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#6E6359]">
            <span>ยอดขายรวม</span>
            <TrendingUp className="w-4 h-4 text-[#B4632A]" />
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
            {formatBaht(report.totalRevenue)}
          </p>
          <p className="text-[11px] text-[#6E6359]">
            {period === 'daily'
              ? 'สรุปรายได้ประจำวัน'
              : period === 'monthly'
                ? 'สรุปรายได้สะสมทั้งเดือน'
                : 'สรุปรายได้สะสมทั้งปี'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#6E6359]">
            <span>จำนวนออร์เดอร์</span>
            <Receipt className="w-4 h-4 text-[#B4632A]" />
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
            {report.orderCount}
          </p>
          <p className="text-[11px] text-[#6E6359] tabular-nums inline-flex items-center gap-1">
            <QrCode className="w-3 h-3 text-[#B4632A]" />
            <span>สั่งผ่านสแกน QR {report.qrScanOrders} บิล</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#6E6359]">
            <span>ยอดเฉลี่ยต่อบิล</span>
            <Coffee className="w-4 h-4 text-[#B4632A]" />
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
            {formatBaht(report.averageOrderValue)}
          </p>
          <p className="text-[11px] text-[#6E6359]">คำนวณจากบิลที่มีการชำระเงินจริง</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#6E6359]">
            <span>จำนวนสินค้าที่ขายได้</span>
            <Package className="w-4 h-4 text-[#B4632A]" />
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#181411] tabular-nums">
            {report.itemsSold}
          </p>
          <p className="text-[11px] text-[#6E6359]">รวมแก้วกาแฟสดและถุงเมล็ดกาแฟ</p>
        </div>
      </div>

      {/* Main Chart + Revenue Split & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#B4632A]">SALES TREND</p>
              <h2 className="text-lg font-semibold text-[#181411]">
                {period === 'daily'
                  ? 'กราฟยอดขายรายชั่วโมง (07:00 – 19:00)'
                  : period === 'monthly'
                    ? 'กราฟยอดขายรายวันประจำเดือน'
                    : 'กราฟยอดขายรายเดือนประจำปี (ม.ค. – ธ.ค.)'}
              </h2>
            </div>

            {activePoint && (
              <div className="text-left sm:text-right text-xs">
                <p className="text-[#6E6359]">
                  ช่วงเวลา <strong className="text-[#181411]">{activePoint.label}</strong>
                </p>
                <p className="text-sm font-semibold text-[#B4632A] tabular-nums">
                  {formatBaht(activePoint.revenue)} ({activePoint.orders} บิล)
                </p>
              </div>
            )}
          </div>

          <div
            className="flex items-end gap-1.5 sm:gap-2 h-56 pt-6 pb-2 border-b border-[#181411]/10 overflow-x-auto"
            onMouseLeave={() => setHoveredKey(null)}
          >
            {report.chartSeries.map((pt) => {
              const heightPct =
                pt.revenue > 0 ? Math.max(8, Math.round((pt.revenue / maxChartRevenue) * 100)) : 0;
              const isHighlighted = activePoint?.key === pt.key && pt.revenue > 0;
              const showLabel =
                period !== 'monthly' ||
                Number(pt.key) === 1 ||
                Number(pt.key) % 5 === 0 ||
                Number(pt.key) === report.chartSeries.length;

              return (
                <button
                  key={pt.key}
                  type="button"
                  onMouseEnter={() => setHoveredKey(pt.key)}
                  onFocus={() => setHoveredKey(pt.key)}
                  aria-label={`${pt.label}: ${formatBaht(pt.revenue)} จำนวน ${pt.orders} บิล`}
                  className="flex-1 min-w-[18px] h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none"
                >
                  <div className="w-full flex-1 flex items-end bg-[#F3F0EA]/70 rounded-t-md overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md transition-all duration-200 ${
                        isHighlighted
                          ? 'bg-[#B4632A]'
                          : pt.revenue > 0
                            ? 'bg-[#181411] group-hover:bg-[#B4632A]'
                            : 'bg-transparent'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] tabular-nums whitespace-nowrap ${
                      showLabel ? 'text-[#6E6359]' : 'text-transparent select-none'
                    }`}
                  >
                    {period === 'daily' ? pt.label.slice(0, 2) : pt.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#8A7F74]">
            <span>เลื่อนเมาส์หรือแตะที่แท่งกราฟเพื่อดูยอดขายแต่ละช่วงเวลา</span>
            <span>ข้อมูลอัปเดตสดจากรายการสั่งซื้อ</span>
          </div>
        </div>

        {/* Side Column: Category Split & Top Products */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#181411]">สัดส่วนยอดขายตามหมวดสินค้า</h3>
            <div className="h-3 rounded-full bg-[#EFECE6] overflow-hidden flex">
              <div
                style={{ width: `${coffeeShare}%` }}
                className="h-full bg-[#181411] transition-all"
              />
              <div
                style={{ width: `${beanShare}%` }}
                className="h-full bg-[#B4632A] transition-all"
              />
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#5C534A]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#181411]" />
                  เมนูกาแฟสด
                </span>
                <span className="font-semibold text-[#181411] tabular-nums">
                  {formatBaht(report.coffeeRevenue)} ({coffeeShare}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#5C534A]">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#B4632A]" />
                  เมล็ดกาแฟคั่ว
                </span>
                <span className="font-semibold text-[#181411] tabular-nums">
                  {formatBaht(report.beanRevenue)} ({beanShare}%)
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#181411]/10 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#181411]">เมนูขายดีในช่วงนี้</h3>
            {report.topProducts.length === 0 ? (
              <p className="text-xs text-[#8A7F74] py-4 text-center">
                ยังไม่มีรายการขายในช่วงเวลาที่เลือก
              </p>
            ) : (
              <ul className="divide-y divide-[#181411]/6 text-xs">
                {report.topProducts.map((prod, idx) => (
                  <li key={prod.productId} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-[#181411] truncate">
                        {idx + 1}. {prod.name}
                      </p>
                      <p className="text-[11px] text-[#8A7F74] tabular-nums">
                        {prod.type === 'coffee' ? 'กาแฟสด' : 'เมล็ดกาแฟ'} · {prod.quantity} ชิ้น
                      </p>
                    </div>
                    <span className="font-semibold text-[#B4632A] tabular-nums shrink-0">
                      {formatBaht(prod.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Ledger Table of Orders in Selected Period */}
      <div className="bg-white rounded-2xl border border-[#181411]/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#181411]/8 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#181411]">
              รายการขาย ({periodHeading})
            </h3>
            <p className="text-xs text-[#6E6359] tabular-nums">
              พบ {report.orderCount} ออร์เดอร์ · ยอดรวม {formatBaht(report.totalRevenue)}
            </p>
          </div>
        </div>

        {report.orders.length === 0 ? (
          <div className="p-10 text-center space-y-3 text-xs text-[#8A7F74]">
            <p>
              ไม่พบรายการขายในช่วงเวลา {periodHeading} ลองเลือกวัน เดือน หรือปีอื่นเพื่อดูรายงานย้อนหลัง
            </p>
            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const latest = [...orders].sort(
                    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                  )[0];
                  if (latest) {
                    const dt = new Date(latest.createdAt);
                    const y = dt.getFullYear();
                    const m = String(dt.getMonth() + 1).padStart(2, '0');
                    const d = String(dt.getDate()).padStart(2, '0');
                    setReferenceDate(`${y}-${m}-${d}`);
                  }
                }}
                className="h-9 px-4 rounded-lg border border-[#181411]/15 text-xs font-medium text-[#181411] hover:border-[#B4632A] cursor-pointer"
              >
                ไปยังวันที่มีรายการขายล่าสุด
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] text-[#6E6359] border-b border-[#181411]/8">
                <tr>
                  <th className="py-3 px-5 font-medium whitespace-nowrap">เลขที่ออร์เดอร์</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">วัน-เวลา</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">ลูกค้า</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">ช่องทาง / โต๊ะ</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">สลิปโอนเงิน</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">สถานะ</th>
                  <th className="py-3 px-5 font-medium text-right whitespace-nowrap">ยอดสุทธิ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181411]/6">
                {report.orders.map((ord) => {
                  const meta = getOrderStatusMeta(ord.status);
                  const dateLabel = new Date(ord.createdAt).toLocaleString('th-TH', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <tr key={ord.id} className="hover:bg-[#FAF9F6]/70 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#181411] tabular-nums whitespace-nowrap">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 text-[#5C534A] tabular-nums whitespace-nowrap">
                        {dateLabel}
                      </td>
                      <td className="py-3.5 px-4 text-[#181411] whitespace-nowrap">
                        {ord.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-[#5C534A] whitespace-nowrap">
                        {ord.orderSource === 'qr_scan'
                          ? `สแกน QR (${ord.tableCode || 'โต๊ะร้าน'})`
                          : ord.fulfillmentType === 'delivery'
                            ? 'เว็บ · จัดส่ง'
                            : 'เว็บ · รับที่ร้าน'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {ord.paymentSlipUrl ? (
                          <button
                            type="button"
                            onClick={() => setSlipPreviewOrder(ord)}
                            className="inline-flex items-center gap-1 text-[#B4632A] font-medium hover:underline cursor-pointer"
                          >
                            <FileImage className="w-3.5 h-3.5" />
                            <span>ดูสลิป</span>
                          </button>
                        ) : (
                          <span className="text-[#8A7F74]">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#5C534A] whitespace-nowrap">
                        {meta.shortLabel}
                      </td>
                      <td className="py-3.5 px-5 text-right font-semibold text-[#181411] tabular-nums whitespace-nowrap">
                        {formatBaht(ord.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slip Zoom Modal */}
      {slipPreviewOrder && slipPreviewOrder.paymentSlipUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`สลิปโอนเงินออร์เดอร์ ${slipPreviewOrder.orderNumber}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSlipPreviewOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#181411]/10 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#B4632A] font-medium">หลักฐานการชำระเงิน</p>
                <p className="text-sm font-semibold text-[#181411] tabular-nums">
                  {slipPreviewOrder.orderNumber} · {formatBaht(slipPreviewOrder.total)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlipPreviewOrder(null)}
                aria-label="ปิดหน้าต่างดูสลิป"
                className="w-8 h-8 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#FAF9F6]">
              <SafeImage
                src={slipPreviewOrder.paymentSlipUrl}
                alt={`สลิปออร์เดอร์ ${slipPreviewOrder.orderNumber}`}
                className="w-full max-h-[65vh] object-contain rounded-xl border border-[#181411]/10 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
