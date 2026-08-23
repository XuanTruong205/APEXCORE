'use client';

import { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Coupon, CouponType } from '@apexcore/types';
import { formatVND, formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';
import { COUPON_TYPE_LABELS } from '../../../lib/product-labels';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    type: CouponType.PERCENTAGE,
    value: 15,
    minimumOrder: 500000,
    maximumDiscount: 300000,
    usageLimit: 100,
    startAt: new Date().toISOString().split('T')[0],
    expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  async function loadCoupons() {
    setIsLoading(true);
    const res = await api.get<Coupon[]>('/coupons');
    if (res.success && res.data) {
      setCoupons(res.data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code) {
      toast.error('Vui lòng nhập mã giảm giá');
      return;
    }

    setIsSaving(true);
    try {
      const res = await api.post('/coupons', {
        ...formData,
        code: formData.code.toUpperCase(),
        startAt: new Date(formData.startAt).toISOString(),
        expiredAt: new Date(formData.expiredAt).toISOString(),
      });

      if (res.success) {
        toast.success(`Đã tạo mã giảm giá '${formData.code}'!`);
        setIsModalOpen(false);
        setFormData({
          code: '',
          type: CouponType.PERCENTAGE,
          value: 15,
          minimumOrder: 500000,
          maximumDiscount: 300000,
          usageLimit: 100,
          startAt: new Date().toISOString().split('T')[0],
          expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
        loadCoupons();
      } else {
        toast.error(res.message || 'Không thể tạo mã giảm giá');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Xóa mã khuyến mãi '${code}'?`)) return;
    const res = await api.delete(`/coupons/${id}`);
    if (res.success) {
      toast.success('Đã xóa mã giảm giá');
      loadCoupons();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            MÃ KHUYẾN MÃI & PHIẾU GIẢM GIÁ
          </h1>
          <p className="text-xs text-foreground-muted">
            Thiết lập mức giảm, giá trị đơn tối thiểu và giới hạn số lượt dùng mã.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} size="sm" className="text-xs font-bold uppercase gap-1.5">
          <Plus className="w-4 h-4" /> Tạo mã giảm giá
        </Button>
      </div>

      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Mã giảm giá</th>
                <th className="p-4">Loại</th>
                <th className="p-4">Giá trị giảm</th>
                <th className="p-4">Chi tiêu tối thiểu</th>
                <th className="p-4">Lượt sử dụng</th>
                <th className="p-4">Thời hạn</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-bg-secondary/50 transition-colors">
                  <td className="p-4">
                    <span className="font-mono font-bold text-foreground text-sm block">
                      {c.code}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-[11px]">{COUPON_TYPE_LABELS[c.type]}</td>
                  <td className="p-4 font-bold text-foreground">
                    {c.type === CouponType.PERCENTAGE
                      ? `Giảm ${c.value}%`
                      : c.type === CouponType.FREE_SHIPPING
                        ? 'Miễn phí vận chuyển'
                        : formatVND(c.value)}
                  </td>
                  <td className="p-4 text-foreground-muted">
                    {c.minimumOrder ? formatVND(c.minimumOrder) : 'Không yêu cầu'}
                  </td>
                  <td className="p-4 font-medium">
                    {c.usedCount} / {c.usageLimit || '∞'}
                  </td>
                  <td className="p-4 text-foreground-muted text-[11px]">
                    {formatDate(c.startAt)} - {formatDate(c.expiredAt)}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(c.id, c.code)}
                      className="text-status-error hover:underline p-1 font-semibold"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-md bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <h3 className="text-base font-bold uppercase text-foreground">Tạo mã giảm giá</h3>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <Input
                label="Mã giảm giá"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="Ví dụ: RUN2026"
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-bold uppercase tracking-wider block mb-1">Loại</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full h-11 px-3 rounded-input border border-border bg-surface font-semibold"
                  >
                    <option value={CouponType.PERCENTAGE}>Phần trăm (%)</option>
                    <option value={CouponType.FIXED_AMOUNT}>Số tiền cố định (VND)</option>
                    <option value={CouponType.FREE_SHIPPING}>Miễn phí vận chuyển</option>
                  </select>
                </div>

                <Input
                  label="Giá trị giảm"
                  type="number"
                  required
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Giá trị đơn tối thiểu (VNĐ)"
                  type="number"
                  value={formData.minimumOrder}
                  onChange={(e) => setFormData({ ...formData, minimumOrder: Number(e.target.value) })}
                />
                <Input
                  label="Giới hạn lượt dùng"
                  type="number"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  Lưu mã giảm giá
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
