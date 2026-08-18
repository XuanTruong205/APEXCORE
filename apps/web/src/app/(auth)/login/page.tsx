'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuthStore } from '../../../stores/use-auth-store';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/account/profile';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const login = useAuthStore((s) => s.login);

  const completeLogin = async (
    credentials: { email: string; password: string },
    options?: { isDemo?: boolean; destination?: string },
  ) => {
    if (!credentials.email || !credentials.password) {
      const message = 'Vui lòng nhập cả email và mật khẩu';
      setFormError(message);
      toast.error(message);
      return;
    }

    setFormError(null);
    setIsLoading(true);
    const toastId = toast.loading(
      options?.isDemo ? 'Đang đăng nhập tài khoản mẫu...' : 'Đang xác thực thông tin đăng nhập...',
    );
    const res = await login(credentials.email, credentials.password);
    setIsLoading(false);

    if (res.success) {
      const isAdministrator = ['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(res.user?.role || '');
      const destination = options?.destination || (
        redirect === '/account/profile' && isAdministrator ? '/admin/dashboard' : redirect
      );
      toast.success(
        options?.isDemo
          ? `Đăng nhập mẫu thành công. Đang chuyển đến ${isAdministrator ? 'trang quản trị' : 'tài khoản của bạn'}...`
          : 'Đăng nhập thành công. Chào mừng bạn quay lại APEXCORE!',
        { id: toastId },
      );
      router.replace(destination);
    } else {
      const message = res.message || 'Thông tin đăng nhập không hợp lệ';
      setFormError(message);
      toast.error(message, { id: toastId });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await completeLogin({ email, password });
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string, destination: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    await completeLogin(
      { email: demoEmail, password: demoPass },
      { isDemo: true, destination },
    );
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <span className="font-black text-2xl tracking-tighter uppercase text-foreground">
            APEX<span className="text-foreground-muted font-normal">CORE</span>
          </span>
          <h1 className="text-2xl font-black uppercase tracking-tight text-foreground">
            ĐĂNG NHẬP TÀI KHOẢN
          </h1>
          <p className="text-xs text-foreground-muted">
            Xem đơn hàng, địa chỉ đã lưu và danh sách yêu thích của bạn.
          </p>
        </div>

        {/* Demo Fast Login Bar */}
        <div className="p-4 rounded-card bg-bg-secondary border border-border space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-foreground-muted text-center">
            Đăng nhập nhanh tài khoản mẫu
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('customer@apexcore.com', 'Customer@123456', redirect)}
              disabled={isLoading}
              className="px-3 py-2 rounded-btn bg-surface border border-border text-xs font-semibold text-foreground hover:border-black flex items-center justify-center gap-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserCheck className="w-3.5 h-3.5" /> Khách hàng mẫu
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin@apexcore.com', 'Admin@123456', '/admin/dashboard')}
              disabled={isLoading}
              className="px-3 py-2 rounded-btn bg-surface border border-border text-xs font-semibold text-foreground hover:border-black flex items-center justify-center gap-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Quản trị mẫu
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Địa chỉ email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="athlete@apexcore.com"
          />

          <Input
            label="Mật khẩu"
            type="password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="••••••••"
          />

          {formError && (
            <p className="text-sm font-medium text-status-error" role="alert">
              {formError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            aria-busy={isLoading}
            className="w-full text-xs uppercase tracking-wider font-bold h-12"
          >
            Đăng nhập <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="text-center text-xs text-foreground-muted pt-2">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-bold text-foreground hover:underline">
            Tạo tài khoản
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Đang tải trang đăng nhập...</div>}>
      <LoginContent />
    </Suspense>
  );
}
