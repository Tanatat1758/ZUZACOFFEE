import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { Order } from '../types/coffee';

interface SatisfactionModalProps {
  order: Order | null;
  onClose: () => void;
  onSubmit: (orderId: string, score: number, comment: string) => void;
}

const SCORE_LABELS: Record<number, string> = {
  0: 'ควรปรับปรุงเร่งด่วน',
  1: 'ไม่พึงพอใจอย่างยิ่ง',
  2: 'ไม่พึงพอใจ',
  3: 'ค่อนข้างไม่พอใจ',
  4: 'ต่ำกว่ามาตรฐานเล็กน้อย',
  5: 'ปานกลาง',
  6: 'พอใช้ได้',
  7: 'ดี',
  8: 'ดีมาก',
  9: 'ประทับใจมาก',
  10: 'ยอดเยี่ยมที่สุด (10/10)',
};

export const SatisfactionModal: React.FC<SatisfactionModalProps> = ({
  order,
  onClose,
  onSubmit,
}) => {
  const [selectedScore, setSelectedScore] = useState<number | null>(10);
  const [comment, setComment] = useState('');

  if (!order) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedScore === null) return;
    onSubmit(order.id, selectedScore, comment.trim());
    setComment('');
    setSelectedScore(10);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="satisfaction-modal-title"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF9F6] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#181411]/10 animate-fade-in-scale">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-1">
              แบบประเมินความพึงพอใจ · ออร์เดอร์ {order.orderNumber}
            </p>
            <h2 id="satisfaction-modal-title" className="text-xl font-semibold text-[#181411]">
              คุณพึงพอใจกับกาแฟและบริการระดับใด?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดแบบประเมินความพึงพอใจ"
            className="w-9 h-9 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center text-[#5C534A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-[#6E6359] mb-2.5">
              <span>0 = น้อยที่สุด</span>
              <span>10 = มากที่สุด</span>
            </div>

            <div
              role="radiogroup"
              aria-label="คะแนนความพึงพอใจ 0 ถึง 10"
              className="grid grid-cols-6 sm:grid-cols-11 gap-1.5"
            >
              {Array.from({ length: 11 }, (_, score) => {
                const isSelected = selectedScore === score;
                return (
                  <button
                    key={score}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`ให้คะแนน ${score} เต็ม 10`}
                    onClick={() => setSelectedScore(score)}
                    className={`h-11 rounded-lg text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#B4632A] text-white shadow-md scale-105'
                        : 'bg-white border border-[#181411]/12 text-[#181411] hover:border-[#B4632A]'
                    }`}
                  >
                    {score}
                  </button>
                );
              })}
            </div>

            {selectedScore !== null && (
              <p className="mt-3 text-center text-sm font-medium text-[#181411]">
                คะแนนที่เลือก: <span className="text-[#B4632A] tabular-nums">{selectedScore} / 10</span> ·{' '}
                {SCORE_LABELS[selectedScore]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="sat-comment" className="block text-xs font-medium text-[#181411] mb-1.5">
              ข้อเสนอแนะเพิ่มเติมถึงร้านค้า (ไม่บังคับ)
            </label>
            <textarea
              id="sat-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="บอกเล่าความประทับใจเกี่ยวกับรสชาติกาแฟ ความรวดเร็ว หรือการบริการ..."
              className="w-full p-3.5 rounded-xl bg-white border border-[#181411]/12 text-sm text-[#181411] focus:outline-none focus:border-[#B4632A]"
            />
          </div>

          <button
            type="submit"
            disabled={selectedScore === null}
            className="w-full h-12 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>ส่งผลประเมินความพึงพอใจให้ร้านค้า</span>
          </button>
        </form>
      </div>
    </div>
  );
};
