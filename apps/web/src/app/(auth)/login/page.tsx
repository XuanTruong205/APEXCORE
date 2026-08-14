'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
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

  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    const res = await login(email, password);
    setIsLoading(false);

    if (res.success) {
      toast.success('Welcome back to APEXCORE!');
      router.push(redirect);
    } else {
      toast.error(res.message || 'Invalid credentials');
    }
  };

  const handleFillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    toast.info(`Filled credentials for ${demoEmail}`);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <span className="font-black text-2xl tracking-tighter uppercase text-foreground">
            APEX<span className="text-foreground-muted font-normal">CORE</span>
          </span>
          <h1 className="text-2xl font-black uppercase tracking-tight text-foreground">
            SIGN IN TO YOUR ACCOUNT
          </h1>
          <p className="text-xs text-foreground-muted">
            Access your orders, saved addresses, and athlete wishlist.
          </p>
        </div>

        {/* Demo Fast Login Bar */}
        <div className="p-4 rounded-card bg-bg-secondary border border-border space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-foreground-muted text-center">
            Quick Portfolio Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleFillDemo('customer@apexcore.com', 'Customer@123456')}
              className="px-3 py-2 rounded-btn bg-surface border border-border text-xs font-semibold text-foreground hover:border-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" /> Customer Demo
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('admin@apexcore.com', 'Admin@123456')}
              className="px-3 py-2 rounded-btn bg-surface border border-border text-xs font-semibold text-foreground hover:border-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Demo
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="athlete@apexcore.com"
          />

          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="w-full text-xs uppercase tracking-wider font-bold h-12"
          >
            Sign In <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="text-center text-xs text-foreground-muted pt-2">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-foreground hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading login...</div>}>
      <LoginContent />
    </Suspense>
  );
}
