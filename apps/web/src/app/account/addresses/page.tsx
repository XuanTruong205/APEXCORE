'use client';

import { useState, useEffect } from 'react';
import { Plus, MapPin, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Address } from '@apexcore/types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    province: 'Thành phố Hồ Chí Minh',
    district: 'Quận 1',
    ward: 'Phường Bến Nghé',
    addressLine: '',
    isDefault: false,
  });

  async function loadAddresses() {
    setIsLoading(true);
    const res = await api.get<Address[]>('/addresses');
    if (res.success && res.data) {
      setAddresses(res.data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.post('/addresses', formData);
      if (res.success) {
        toast.success('Đã thêm địa chỉ giao hàng!');
        setIsModalOpen(false);
        setFormData({
          fullName: '',
          phone: '',
          province: 'Thành phố Hồ Chí Minh',
          district: 'Quận 1',
          ward: 'Phường Bến Nghé',
          addressLine: '',
          isDefault: false,
        });
        loadAddresses();
      } else {
        toast.error(res.message || 'Không thể tạo địa chỉ');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    const res = await api.patch(`/addresses/${id}/default`);
    if (res.success) {
      toast.success('Đã cập nhật địa chỉ mặc định');
      loadAddresses();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await api.delete(`/addresses/${id}`);
    if (res.success) {
      toast.success('Đã xóa địa chỉ');
      loadAddresses();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
            Địa chỉ giao hàng đã lưu ({addresses.length})
          </h2>
          <p className="text-xs text-foreground-muted">
            Quản lý nhiều địa chỉ giao hàng để thanh toán nhanh hơn.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} size="sm" className="text-xs font-bold uppercase gap-1.5">
          <Plus className="w-4 h-4" /> Thêm địa chỉ
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`p-6 rounded-card border bg-surface flex flex-col justify-between space-y-4 ${
              addr.isDefault ? 'border-black shadow-subtle' : 'border-border'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-bold text-foreground">{addr.fullName}</span>
                {addr.isDefault ? (
                  <span className="text-[10px] font-bold bg-black text-white px-2 py-0.5 rounded-full">
                    Mặc định
                  </span>
                ) : (
                  <button
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[11px] font-semibold text-foreground-muted hover:text-black"
                  >
                    Đặt làm mặc định
                  </button>
                )}
              </div>
              <p className="text-xs text-foreground-secondary">{addr.phone}</p>
              <p className="text-xs text-foreground-muted mt-2 leading-relaxed">
                {addr.addressLine}, {addr.ward}, {addr.district}, {addr.province}
              </p>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <button
                onClick={() => handleDelete(addr.id)}
                className="text-xs font-semibold text-status-error hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Address Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-lg bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <h3 className="text-lg font-bold uppercase text-foreground">Thêm địa chỉ mới</h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Họ và tên"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
                <Input
                  label="Số điện thoại"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Tỉnh / Thành phố"
                  required
                  value={formData.province}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                />
                <Input
                  label="Quận / Huyện"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                />
                <Input
                  label="Phường / Xã"
                  required
                  value={formData.ward}
                  onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                />
              </div>

              <Input
                label="Địa chỉ chi tiết"
                required
                value={formData.addressLine}
                onChange={(e) => setFormData({ ...formData, addressLine: e.target.value })}
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="def"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="def" className="text-xs font-medium text-foreground cursor-pointer">
                  Đặt làm địa chỉ giao hàng mặc định
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  Lưu địa chỉ
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
