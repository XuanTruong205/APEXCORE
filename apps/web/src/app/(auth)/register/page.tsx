'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../../stores/use-auth-store';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const register = useAuthStore((s) => s.register);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    const res = await register({ fullName, email, phone, password });
    setIsLoading(false);

    if (res.success) {
      toast.success('Account created successfully! Welcome to APEXCORE.');
      router.push('/account/profile');
    } else {
      toast.error(res.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <span className="font-black text-2xl tracking-tighter uppercase text-foreground">
            APEX<span className="text-foreground-muted font-normal">CORE</span>
          </span>
          <h1 className="text-2xl font-black uppercase tracking-tight text-foreground">
            CREATE ATHLETE ACCOUNT
          </h1>
          <p className="text-xs text-foreground-muted">
            Unlock exclusive drops, fast checkout, and personalized recommendations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="David Nguyen"
          />

          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="athlete@apexcore.com"
          />

          <Input
            label="Phone Number (Optional)"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+84 987 654 321"
          />

          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="w-full text-xs uppercase tracking-wider font-bold h-12"
          >
            Create Account <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <div className="text-center text-xs text-foreground-muted pt-2">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-foreground hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
