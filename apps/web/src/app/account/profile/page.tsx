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
        toast.success('Profile information updated successfully!');
      } else {
        toast.error(res.message || 'Failed to update profile');
      }
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await api.patch('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (res.success) {
        toast.success('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
      } else {
        toast.error(res.message || 'Incorrect current password');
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
            Personal Details
          </h2>
          <p className="text-xs text-foreground-muted">
            Manage your athlete identity and communication preferences.
          </p>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
          <Input
            label="Email Address"
            disabled
            value={user?.email || ''}
            helperText="Your email is your unique login credential"
          />

          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+84 987 654 321"
          />

          <Button type="submit" isLoading={isUpdatingProfile} size="md">
            Save Profile Changes
          </Button>
        </form>
      </section>

      {/* Security Form */}
      <section className="p-6 rounded-card border border-border bg-surface space-y-6">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
            Account Security
          </h2>
          <p className="text-xs text-foreground-muted">
            Update your password to keep your orders and account safe.
          </p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <Input
            label="New Password"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />

          <Button type="submit" variant="outline" isLoading={isChangingPassword} size="md">
            Update Password
          </Button>
        </form>
      </section>
    </div>
  );
}
