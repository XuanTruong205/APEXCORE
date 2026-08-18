'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../stores/use-auth-store';
import { api } from '../../../lib/api-client';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const res = await api.patch<any>('/users/me', { fullName, phone });
      if (res.success && res.data) {
        updateUser(res.data);
        toast.success('Cập nhật thông tin hồ sơ thành công!');
      } else {
        toast.error(res.message || 'Không thể cập nhật hồ sơ');
      }
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await api.patch('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (res.success) {
        toast.success('Đổi mật khẩu thành công!');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        toast.error(res.message || 'Mật khẩu hiện tại không đúng');
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Profile Form */}
      <section className="p-6 rounded-card border border-border bg-surface space-y-6">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
            Thông tin cá nhân
          </h2>
          <p className="text-xs text-foreground-muted">
            Quản lý thông tin tài khoản và tùy chọn liên hệ của bạn.
          </p>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
          <Input
            label="Địa chỉ email"
            disabled
            value={user?.email || ''}
            helperText="Email là thông tin đăng nhập duy nhất của bạn"
          />

          <Input
            label="Họ và tên"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label="Số điện thoại"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+84 987 654 321"
          />

          <Button type="submit" isLoading={isUpdatingProfile} size="md">
            Lưu thay đổi hồ sơ
          </Button>
        </form>
      </section>

      {/* Security Form */}
      <section className="p-6 rounded-card border border-border bg-surface space-y-6">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
            Bảo mật tài khoản
          </h2>
          <p className="text-xs text-foreground-muted">
            Cập nhật mật khẩu để giữ an toàn cho đơn hàng và tài khoản.
          </p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <Input
            label="Mật khẩu hiện tại"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <Input
            label="Mật khẩu mới"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
          />

          <Button type="submit" variant="outline" isLoading={isChangingPassword} size="md">
            Cập nhật mật khẩu
          </Button>
        </form>
      </section>
    </div>
  );
}
