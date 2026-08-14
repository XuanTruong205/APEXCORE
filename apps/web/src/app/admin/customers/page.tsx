'use client';

import { useState, useEffect } from 'react';
import { Users, Search, UserCheck, ShieldAlert } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { User, Role } from '@apexcore/types';
import { formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  async function loadUsers() {
    setIsLoading(true);
    const res = await api.get<User[]>('/users');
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
    const res = await api.patch(`/users/${user.id}`, { isActive: nextStatus });
    if (res.success) {
      toast.success(`User ${user.fullName} is now ${nextStatus ? 'Active' : 'Disabled'}`);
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
          CUSTOMER ACCOUNTS & ATHLETES
        </h1>
        <p className="text-xs text-foreground-muted">
          Manage registered customer profiles, roles, and account statuses.
        </p>
      </div>

      <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
        <Search className="w-4 h-4 text-foreground-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by full name or email address..."
          className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
        />
      </div>

      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Role</th>
                <th className="p-4">Registered Date</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-bg-secondary/50 transition-colors">
                  <td className="p-4">
                    <span className="font-bold text-foreground block">{u.fullName}</span>
                    <span className="text-foreground-muted text-[11px]">{u.email}</span>
                  </td>
                  <td className="p-4 text-foreground-secondary">{u.phone || '—'}</td>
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
                    {u.role !== Role.ADMIN && (
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`text-[11px] font-bold hover:underline ${
                          u.isActive ? 'text-status-error' : 'text-status-success'
                        }`}
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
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
