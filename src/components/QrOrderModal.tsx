import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Printer,
  QrCode,
  ScanLine,
  Upload,
  X,
} from 'lucide-react';
import { DeterministicQrSvg } from './DeterministicQrSvg';

export const QR_TABLE_PRESETS = [
  { code: 'โต๊ะ 01', slug: 'table-01', zone: 'โซนหน้าบาร์' },
  { code: 'โต๊ะ 02', slug: 'table-02', zone: 'โซนหน้าบาร์' },
  { code: 'โต๊ะ 03', slug: 'table-03', zone: 'โซนหน้าต่างแสงเช้า' },
  { code: 'โต๊ะ 04', slug: 'table-04', zone: 'โซนหน้าต่างแสงเช้า' },
  { code: 'โต๊ะ 05', slug: 'table-05', zone: 'โซนสวนกลางร้าน' },
  { code: 'โต๊ะ 06', slug: 'table-06', zone: 'โซนสวนกลางร้าน' },
  { code: 'เคาน์เตอร์รับเอง', slug: 'counter', zone: 'Counter Pickup' },
];

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

interface QrOrderModalProps {
  isOpen: boolean;
  shopName: string;
  activeTableCode?: string;
  onClose: () => void;
  onSelectQrTable: (tableCode: string) => void;
}

export const QrOrderModal: React.FC<QrOrderModalProps> = ({
  isOpen,
  shopName,
  activeTableCode,
  onClose,
  onSelectQrTable,
}) => {
  const [tab, setTab] = useState<'scan' | 'print'>('scan');
  const [scanError, setScanError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleClose = () => {
    stopCamera();
    setScanError(null);
    onClose();
  };

  const resolveTableFromText = (raw: string): string => {
    const cleaned = raw.trim();
    const matchBySlug = QR_TABLE_PRESETS.find((t) =>
      cleaned.toLowerCase().includes(t.slug)
    );
    if (matchBySlug) return matchBySlug.code;

    const queryMatch = cleaned.match(/[?&](?:qr|table)=([^&#]+)/i);
    if (queryMatch) {
      const decoded = decodeURIComponent(queryMatch[1]);
      const preset = QR_TABLE_PRESETS.find(
        (t) => t.slug.toLowerCase() === decoded.toLowerCase()
      );
      return preset ? preset.code : decoded;
    }

    return cleaned;
  };

  const handleStartCameraScan = async () => {
    setScanError(null);
    const detectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
      }
    ).BarcodeDetector;

    if (!navigator.mediaDevices?.getUserMedia || !detectorCtor) {
      setScanError(
        'เบราว์เซอร์นี้ไม่รองรับการสแกน QR ผ่านกล้องโดยตรง กรุณาอัปโหลดภาพ QR หรือเลือกโต๊ะด้านล่าง'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const detector = new detectorCtor({ formats: ['qr_code'] });
      const scanTick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes.length > 0 && codes[0].rawValue) {
            const table = resolveTableFromText(codes[0].rawValue);
            stopCamera();
            onSelectQrTable(table);
            return;
          }
        } catch {
          // Keep waiting for a readable frame
        }
        window.setTimeout(scanTick, 450);
      };
      void scanTick();
    } catch {
      setScanError('ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตสิทธิ์กล้อง หรือเลือกโต๊ะจากรายการด้านล่าง');
      stopCamera();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setScanError(null);

    const detectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
      }
    ).BarcodeDetector;

    if (!detectorCtor || typeof createImageBitmap !== 'function') {
      setScanError(
        'อุปกรณ์นี้ไม่รองรับการอ่านไฟล์ QR อัตโนมัติ กรุณากรอกรหัสโต๊ะหรือกดเลือกโต๊ะด้านล่าง'
      );
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new detectorCtor({ formats: ['qr_code'] });
      const codes = await detector.detect(bitmap);
      if (codes.length > 0 && codes[0].rawValue) {
        onSelectQrTable(resolveTableFromText(codes[0].rawValue));
      } else {
        setScanError('ไม่พบ QR Code ในรูปภาพนี้ กรุณาลองภาพที่คมชัดขึ้นหรือเลือกโต๊ะโดยตรง');
      }
    } catch {
      setScanError('ไม่สามารถอ่านรูปภาพ QR ได้ กรุณาลองใหม่อีกครั้งหรือเลือกโต๊ะด้านล่าง');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) {
      setScanError('กรุณากรอกรหัสโต๊ะหรือวางลิงก์ QR Code');
      return;
    }
    onSelectQrTable(resolveTableFromText(manualCode));
  };

  const getTableUrl = (slug: string) => {
    if (typeof window === 'undefined') return `?qr=${slug}`;
    return `${window.location.origin}${window.location.pathname}?qr=${slug}`;
  };

  const handleCopyUrl = (slug: string) => {
    void navigator.clipboard?.writeText(getTableUrl(slug));
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="สแกน QR Code เพื่อสั่งกาแฟ"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-[#FAF9F6] rounded-2xl border border-[#181411]/12 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#181411]/10 flex items-start justify-between gap-4 bg-white">
          <div>
            <p className="text-xs font-medium text-[#B4632A] inline-flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5" />
              <span>QR TABLE &amp; COUNTER ORDERING</span>
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-[#181411] mt-1">
              สแกน QR Code สั่งกาแฟและชำระเงินแนบสลิป
            </h2>
            <p className="text-xs text-[#6E6359] mt-0.5">
              ชำระเงินพร้อมแนบสลิปแล้ว ออร์เดอร์จะวิ่งตรงไปยังบาริสต้าทันที
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="ปิดหน้าต่างสแกน QR Code"
            className="w-9 h-9 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center text-[#5C534A] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="px-6 pt-4 pb-2 bg-[#FAF9F6] flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex gap-1 p-1 bg-[#EFECE6] rounded-xl">
            <button
              type="button"
              onClick={() => setTab('scan')}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'scan'
                  ? 'bg-white text-[#181411] shadow-sm'
                  : 'text-[#5C534A] hover:text-[#181411]'
              }`}
            >
              สแกน / เลือกโต๊ะสั่งกาแฟ
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setTab('print');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'print'
                  ? 'bg-white text-[#181411] shadow-sm'
                  : 'text-[#5C534A] hover:text-[#181411]'
              }`}
            >
              QR Code ประจำโต๊ะ (สำหรับพิมพ์วางโต๊ะ)
            </button>
          </div>

          {activeTableCode && (
            <span className="text-xs font-medium text-[#B4632A]">
              กำลังสั่งจาก: {activeTableCode}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'scan' ? (
            <>
              {/* Camera / Image Scan Actions */}
              <div className="bg-white rounded-2xl border border-[#181411]/10 p-5 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={cameraActive ? stopCamera : handleStartCameraScan}
                    className="h-11 px-5 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs sm:text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    {cameraActive ? (
                      <>
                        <X className="w-4 h-4" />
                        <span>หยุดกล้องสแกน</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4" />
                        <span>เปิดกล้องสแกน QR Code</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-11 px-4 rounded-lg border border-[#181411]/15 text-xs sm:text-sm font-medium text-[#181411] hover:border-[#B4632A] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>อัปโหลดรูปภาพ QR Code</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>

                {cameraActive && (
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-h-60">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      playsInline
                      muted
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-40 h-40 border-2 border-[#D89A6A] rounded-2xl flex items-center justify-center">
                        <ScanLine className="w-8 h-8 text-[#D89A6A]" />
                      </div>
                    </div>
                  </div>
                )}

                {scanError && (
                  <p role="alert" className="text-xs text-[#9E2828] bg-[#FCEEEE] p-3 rounded-lg">
                    {scanError}
                  </p>
                )}

                <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#181411]/8">
                  <label htmlFor="manual-qr-code" className="sr-only">
                    กรอกรหัสโต๊ะหรือวางลิงก์ QR Code
                  </label>
                  <input
                    id="manual-qr-code"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="กรอกรหัสโต๊ะ เช่น โต๊ะ 07 หรือวางลิงก์ QR"
                    className="flex-1 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs sm:text-sm focus:outline-none focus:border-[#B4632A]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#B4632A] text-white text-xs font-medium hover:bg-[#964E1E] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    เริ่มสั่งจากรหัสนี้
                  </button>
                </form>
              </div>

              {/* Quick Table Selection Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#181411]">
                    หรือเลือกหมายเลขโต๊ะเพื่อเริ่มสั่งซื้อทันที
                  </h3>
                  <span className="text-xs text-[#6E6359]">ระบบจะแนบหมายเลขโต๊ะส่งให้บาริสต้า</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {QR_TABLE_PRESETS.map((table) => {
                    const selected = activeTableCode === table.code;
                    return (
                      <button
                        key={table.slug}
                        type="button"
                        onClick={() => onSelectQrTable(table.code)}
                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#181411] text-[#FAF9F6] border-[#181411]'
                            : 'bg-white text-[#181411] border-[#181411]/12 hover:border-[#B4632A]'
                        }`}
                      >
                        <QrCode
                          className={`w-4 h-4 mb-2 ${
                            selected ? 'text-[#D89A6A]' : 'text-[#B4632A]'
                          }`}
                        />
                        <p className="text-sm font-semibold">{table.code}</p>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            selected ? 'text-white/75' : 'text-[#6E6359]'
                          }`}
                        >
                          {table.zone}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <p className="text-xs text-[#5C534A]">
                  พิมพ์ QR Code เหล่านี้ไปวางที่โต๊ะหรือเคาน์เตอร์ เมื่อลูกค้าสแกนจะเปิดหน้าสั่งซื้อพร้อมระบุหมายเลขโต๊ะอัตโนมัติ
                </p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-9 px-3.5 rounded-lg border border-[#181411]/15 text-xs font-medium text-[#181411] hover:border-[#B4632A] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>พิมพ์การ์ด QR</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {QR_TABLE_PRESETS.map((table) => {
                  const url = getTableUrl(table.slug);
                  const isCopied = copiedSlug === table.slug;
                  return (
                    <div
                      key={table.slug}
                      className="bg-white rounded-2xl border border-[#181411]/10 p-5 text-center space-y-3"
                    >
                      <p className="text-[11px] font-medium tracking-[0.14em] text-[#B4632A]">
                        {shopName}
                      </p>
                      <DeterministicQrSvg
                        value={url}
                        label={`QR Code สำหรับสั่งกาแฟ ${table.code}`}
                        className="w-32 h-32 mx-auto bg-white p-2 rounded-xl border border-[#181411]/12"
                      />
                      <div>
                        <p className="text-base font-semibold text-[#181411]">{table.code}</p>
                        <p className="text-[11px] text-[#6E6359]">{table.zone}</p>
                      </div>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(table.slug)}
                          className="h-8 px-3 rounded-lg border border-[#181411]/12 text-[11px] font-medium hover:border-[#B4632A] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-[#2B6E4A]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{isCopied ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectQrTable(table.code)}
                          className="h-8 px-3 rounded-lg bg-[#181411] text-[#FAF9F6] text-[11px] font-medium hover:bg-[#B4632A] cursor-pointer"
                        >
                          ทดลองสั่ง
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
