// Synthesized warm specialty-cafe chime + optional Thai voice notification
// Works reliably across browsers with zero external audio dependencies

export function playOrderReadyChime(mode: 'pickup' | 'delivery', orderNumber: string): void {
  if (typeof window === 'undefined') return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Warm three-note major ninth acoustic bell progression (C5 - E5 - G5 - B5)
      const notes = mode === 'pickup' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 739.99, 880, 1174.66];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);

        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.75);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.8);
      });
    }
  } catch {
    // Ignore autoplay blocks gracefully
  }

  // Optional Thai voice alert if Web Speech API is supported
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const message =
        mode === 'pickup'
          ? `ออร์เดอร์หมายเลข ${orderNumber} ผลิตเสร็จแล้วค่ะ เชิญรับสินค้าที่เคาน์เตอร์ได้เลยค่ะ`
          : `ออร์เดอร์หมายเลข ${orderNumber} เตรียมสินค้าเสร็จแล้ว กำลังจัดส่งถึงคุณค่ะ`;
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'th-TH';
      utterance.rate = 0.98;
      utterance.volume = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  } catch {
    // Ignore speech synthesis errors gracefully
  }
}

export function playNewOrderAlert(orderNumber: string, tableCode?: string): void {
  if (typeof window === 'undefined') return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [659.25, 880, 1174.66];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.5);
      });
    }
  } catch {
    // Ignore autoplay restrictions
  }

  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const tableNote = tableCode ? ` จาก${tableCode}` : '';
      const message = `มีออร์เดอร์ใหม่หมายเลข ${orderNumber}${tableNote} ชำระเงินแล้วค่ะ`;
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'th-TH';
      utterance.rate = 1.02;
      utterance.volume = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  } catch {
    // Ignore speech synthesis errors
  }
}
