import React, { useRef, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import { uploadImageFile } from '../lib/supabase';
import { SafeImage } from './SafeImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
  id?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  folder,
  onChange,
  id,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusNote(null);
    try {
      const result = await uploadImageFile(file, folder);
      onChange(result.url);
      setStatusNote(
        result.source === 'supabase'
          ? 'อัปโหลดไปยัง Supabase Storage สำเร็จ'
          : 'อัปโหลดรูปภาพเรียบร้อยแล้ว'
      );
    } catch {
      setStatusNote('ไม่สามารถอัปโหลดรูปภาพได้ กรุณาลองใหม่');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const fieldId = id || `img-upload-${folder}-${label.replace(/\s+/g, '-')}`;

  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className="block text-xs font-medium text-[#181411]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F3F0EA] border border-dashed border-[#181411]/18 shrink-0 flex items-center justify-center">
          {value ? (
            <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <ImagePlus className="w-6 h-6 text-[#8A7F74]" strokeWidth={1.6} aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              id={fieldId}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="h-10 px-4 rounded-lg bg-[#181411] text-[#FAF9F6] text-xs font-medium hover:bg-[#B4632A] disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปภาพจากเครื่อง'}</span>
            </button>
            {statusNote && <span className="text-xs text-[#2B6E4A]">{statusNote}</span>}
          </div>

          <input
            type="text"
            aria-label={`ลิงก์รูปภาพสำหรับ ${label}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="หรือวาง URL รูปภาพ..."
            className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#181411]/12 text-xs text-[#181411] focus:outline-none focus:border-[#B4632A]"
          />
        </div>
      </div>
    </div>
  );
};
