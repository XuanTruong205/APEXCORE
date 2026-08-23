'use client';

import { useState, useEffect } from 'react';
import { Users, Search, UserCheck, ShieldAlert } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { User, Role } from '@apexcore/types';
import { formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';
import { useAuthStore } from '../../../stores/use-auth-store';

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const currentUser = useAuthStore((state) => state.user);

  async function loadUsers() {
    setIsLoading(true);
    const res = await api.get<User[]>('/admin/customers?limit=100');
    if (res.success && res.data) {
      setUsers(res.data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleStatus = async (user: User) => {
    const nextStatus = !user.isActive;
    const res = await api.patch(`/admin/customers/${user.id}/status`, {
      isActive: nextStatus,
    });
    if (res.success) {
      toast.success(`Người dùng ${user.fullName} hiện ${nextStatus ? 'đang hoạt động' : 'đã bị vô hiệu hóa'}`);
      loadUsers();
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
          TÀI KHOẢN KHÁCH HÀNG & VẬN ĐỘNG VIÊN
        </h1>
        <p className="text-xs text-foreground-muted">
          Quản lý hồ sơ khách hàng đã đăng ký, vai trò và trạng thái tài khoản.
        </p>
      </div>

      <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
        <Search className="w-4 h-4 text-foreground-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm theo họ tên hoặc địa chỉ email..."
          className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
        />
      </div>

      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Số điện thoại</th>
                <th className="p-4">Vai trò</th>
                <th className="p-4">Ngày đăng ký</th>
                <th className="p-4">Trạng thái tài khoản</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-bg-secondary/50 transition-colors">
                  <td className="p-4">
                    <span className="font-bold text-foreground block">{u.fullName}</span>
                    <span className="text-foreground-muted text-[11px]">{u.email}</span>
                  </td>
                  <td className="p-4 text-foreground-secondary">{u.phone || 'Chưa cập nhật'}</td>
                  <td className="p-4">
                    <span className="font-mono font-bold uppercase text-[11px]">{u.role}</span>
                  </td>
                  <td className="p-4 text-foreground-muted">{formatDate(u.createdAt)}</td>
                  <td className="p-4">
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'ACTIVE' : 'SUSPENDED'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    {currentUser?.role === Role.ADMIN && u.role !== Role.ADMIN && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`text-[11px] font-bold hover:underline ${
                          u.isActive ? 'text-status-error' : 'text-status-success'
                        }`}
                      >
                        {u.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
