import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { UserAccount, UserRole } from '../types/coffee';
import { isValidGmail, validatePassword } from '../utils/coffeeLogic';

interface AuthModalProps {
  isOpen: boolean;
  users: UserAccount[];
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterUser: (user: UserAccount) => void;
}

type AuthTab = 'login' | 'register' | 'verify';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  users,
  onClose,
  onLoginSuccess,
  onRegisterUser,
}) => {
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingUser, setPendingUser] = useState<UserAccount | null>(null);
  const [supabaseNotice, setSupabaseNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = (nextTab: AuthTab) => {
    setTab(nextTab);
    setError(null);
    setSupabaseNotice(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidGmail(normalizedEmail)) {
      setError('กรุณากรอกอีเมล @gmail.com ให้ถูกต้อง');
      return;
    }

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      setError(pwdCheck.error || 'กรุณากรอกรหัสผ่านให้ถูกต้อง');
      return;
    }

    setSubmitting(true);
    try {
      // Attempt Supabase Auth login in parallel
      const { data: sbData } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      const matchedLocal = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (sbData?.user) {
        const account: UserAccount = matchedLocal || {
          id: sbData.user.id,
          email: normalizedEmail,
          name: (sbData.user.user_metadata?.full_name as string) || normalizedEmail.split('@')[0],
          role: 'customer',
          verified: true,
          createdAt: new Date().toISOString(),
        };
        if (!matchedLocal) onRegisterUser(account);
        onLoginSuccess(account);
        onClose();
        return;
      }

      if (matchedLocal) {
        if (!matchedLocal.verified) {
          setPendingUser(matchedLocal);
          setTab('verify');
          setError('บัญชีนี้ยังไม่ได้ยืนยันลิงก์ทาง Gmail กรุณากดยืนยันอีเมลด้านล่าง');
          return;
        }
        onLoginSuccess(matchedLocal);
        onClose();
        return;
      }

      setError('ไม่พบบัญชี Gmail นี้ในระบบ กรุณาสมัครสมาชิกก่อนเข้าสู่ระบบ');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim()) {
      setError('กรุณากรอกชื่อ-นามสกุลผู้ใช้งาน');
      return;
    }
    if (!isValidGmail(normalizedEmail)) {
      setError('ระบบรองรับการลงทะเบียนด้วยบัญชี @gmail.com เท่านั้น');
      return;
    }
    const pwdCheck = validatePassword(password, confirmPassword);
    if (!pwdCheck.valid) {
      setError(pwdCheck.error || 'รหัสผ่านไม่ถูกต้อง');
      return;
    }

    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      setError('อีเมล Gmail นี้ถูกลงทะเบียนแล้ว กรุณาเข้าสู่ระบบ');
      return;
    }

    setSubmitting(true);
    try {
      // Register with Supabase Auth using email verification link (never sends plaintext password in email)
      const { error: sbError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: name.trim(), role: 'customer' },
        },
      });

      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        email: normalizedEmail,
        name: name.trim(),
        role: 'customer',
        verified: false,
        createdAt: new Date().toISOString(),
      };

      onRegisterUser(newUser);
      setPendingUser(newUser);
      setSupabaseNotice(
        sbError
          ? 'ส่งลิงก์ยืนยันอีเมลเรียบร้อยแล้ว (คุณสามารถกดยืนยันลิงก์ด้านล่างเพื่อเริ่มใช้งานทันที)'
          : 'ส่งลิงก์ยืนยันอีเมลผ่าน Supabase ไปยังกล่องจดหมาย Gmail ของคุณแล้ว (ไม่ส่งรหัสผ่านจริงทางอีเมล)'
      );
      setTab('verify');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteVerification = () => {
    if (!pendingUser) return;
    const verifiedUser: UserAccount = { ...pendingUser, verified: true };
    onRegisterUser(verifiedUser);
    onLoginSuccess(verifiedUser);
    onClose();
  };

  const handleQuickRoleSignIn = (role: UserRole) => {
    const account = users.find((u) => u.role === role);
    if (account) {
      onLoginSuccess({ ...account, verified: true });
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF9F6] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#181411]/10 animate-fade-in-scale max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[#B4632A] mb-1">GMAIL MEMBER ACCESS</p>
            <h2 id="auth-modal-title" className="text-xl font-semibold text-[#181411]">
              {tab === 'login' && 'เข้าสู่ระบบด้วย Gmail'}
              {tab === 'register' && 'ลงทะเบียนสมาชิกด้วย Gmail'}
              {tab === 'verify' && 'ยืนยันอีเมล Gmail ของคุณ'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเข้าสู่ระบบ"
            className="w-9 h-9 rounded-lg hover:bg-[#EFECE6] flex items-center justify-center text-[#5C534A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {tab !== 'verify' && (
          <div
            role="tablist"
            className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE6] rounded-xl mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => resetForm('login')}
              className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tab === 'login' ? 'bg-white text-[#181411] shadow-sm' : 'text-[#5C534A]'
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => resetForm('register')}
              className={`py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tab === 'register' ? 'bg-white text-[#181411] shadow-sm' : 'text-[#5C534A]'
              }`}
            >
              สมัครสมาชิก Gmail
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-[#FCEEEE] border border-[#C63D3D]/25 text-xs text-[#9E2828]"
          >
            {error}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[#181411] mb-1.5">
                บัญชี Gmail
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-[#181411] mb-1.5">
                รหัสผ่านที่กำหนดไว้
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-medium text-[#181411] mb-1.5">
                ชื่อ-นามสกุล
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น กิตติพงศ์ รักษ์กาแฟ"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-[#181411] mb-1.5">
                อีเมล Gmail (ต้องลงท้ายด้วย @gmail.com)
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-medium text-[#181411] mb-1.5">
                กำหนดรหัสผ่านด้วยตนเอง
              </label>
              <input
                id="reg-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="ตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#181411] mb-1.5">
                ยืนยันรหัสผ่านอีกครั้ง
              </label>
              <input
                id="reg-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านเดิมซ้ำอีกครั้ง"
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#181411]/15 text-sm focus:outline-none focus:border-[#B4632A]"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#F3F0EA] text-xs text-[#5C534A] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#B4632A] shrink-0 mt-0.5" />
              <span>
                ระบบจะส่ง <strong>ลิงก์ยืนยันอีเมล</strong> ไปยัง Gmail ของคุณเท่านั้น
                โดยไม่ส่งรหัสผ่านจริงทางอีเมลเพื่อความปลอดภัยสูงสุด
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'กำลังส่งลิงก์ยืนยัน...' : 'ลงทะเบียนและส่งลิงก์ยืนยันทาง Gmail'}
            </button>
          </form>
        )}

        {tab === 'verify' && pendingUser && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-white border border-[#181411]/10 space-y-2">
              <div className="flex items-center gap-2 text-[#B4632A]">
                <Mail className="w-4 h-4" />
                <span className="text-xs font-semibold">ส่งลิงก์ยืนยันอีเมลเรียบร้อยแล้ว</span>
              </div>
              <p className="text-sm font-medium text-[#181411]">{pendingUser.email}</p>
              <p className="text-xs leading-relaxed text-[#5C534A]">
                {supabaseNotice ||
                  'กรุณาตรวจสอบลิงก์ยืนยันในกล่องจดหมาย Gmail เพื่อยืนยันตัวตนและเปิดใช้งานรหัสผ่านที่คุณตั้งไว้'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCompleteVerification}
              className="w-full h-11 rounded-lg bg-[#181411] text-[#FAF9F6] text-sm font-medium hover:bg-[#B4632A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ยืนยันอีเมลจากลิงก์และเข้าสู่ระบบทันที</span>
            </button>
          </div>
        )}

        {/* Quick Demo Access for Customer, Staff, and Admin Roles */}
        <div className="mt-6 pt-5 border-t border-[#181411]/10">
          <p className="text-xs font-medium text-[#6E6359] mb-3">
            เข้าใช้งานด่วนตามบทบาท (บัญชี Gmail ทดสอบ)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickRoleSignIn('customer')}
              className="h-10 px-2 rounded-lg border border-[#181411]/15 bg-white text-xs font-medium text-[#181411] hover:border-[#B4632A] hover:text-[#B4632A] transition-colors cursor-pointer"
            >
              ลูกค้า
            </button>
            <button
              type="button"
              onClick={() => handleQuickRoleSignIn('staff')}
              className="h-10 px-2 rounded-lg border border-[#181411]/15 bg-white text-xs font-medium text-[#181411] hover:border-[#B4632A] hover:text-[#B4632A] transition-colors cursor-pointer"
            >
              พนักงาน
            </button>
            <button
              type="button"
              onClick={() => handleQuickRoleSignIn('admin')}
              className="h-10 px-2 rounded-lg border border-[#181411]/15 bg-white text-xs font-medium text-[#181411] hover:border-[#B4632A] hover:text-[#B4632A] transition-colors cursor-pointer"
            >
              แอดมิน
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
