'use client';

import { useState, useEffect } from 'react';
import { Star, CheckCircle2, XCircle, Search, Trash2 } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { formatDate } from '../../../lib/utils';
import { RatingStars } from '../../../components/ui/rating-stars';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadReviews() {
    setIsLoading(true);
    const res = await api.get<any[]>('/reviews/admin/all');
    if (res.success && res.data) {
      setReviews(res.data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadReviews();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await api.patch(`/reviews/admin/${id}/status`, { status });
    if (res.success) {
      toast.success(`Đã cập nhật trạng thái đánh giá thành ${status === 'APPROVED' ? 'đã duyệt' : 'đã ẩn'}`);
      loadReviews();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa vĩnh viễn đánh giá này?')) return;
    const res = await api.delete(`/reviews/admin/${id}`);
    if (res.success) {
      toast.success('Đã xóa đánh giá');
      loadReviews();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
          ĐÁNH GIÁ & PHẢN HỒI CỦA KHÁCH HÀNG
        </h1>
        <p className="text-xs text-foreground-muted">
          Kiểm duyệt đánh giá đã xác thực và xếp hạng chất lượng từ khách hàng.
        </p>
      </div>

      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Sản phẩm</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Đánh giá</th>
                <th className="p-4">Tiêu đề & phản hồi</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4 text-right">Thao tác kiểm duyệt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reviews.map((r) => (
                <tr key={r.id} className="hover:bg-bg-secondary/50 transition-colors">
                  <td className="p-4 font-bold text-foreground max-w-[160px] truncate">
                    {r.product?.name}
                  </td>
                  <td className="p-4">
                    <span className="font-semibold block">{r.user?.fullName}</span>
                    {r.isVerifiedPurchase && (
                      <span className="text-[10px] text-status-success font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Đã xác thực
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <RatingStars rating={r.rating} size="sm" />
                    <span className="text-[10px] text-foreground-muted block mt-0.5">
                      {formatDate(r.createdAt)}
                    </span>
                  </td>
                  <td className="p-4 max-w-sm">
                    <span className="font-bold text-foreground block">{r.title}</span>
                    <p className="text-foreground-secondary text-[11px] line-clamp-2 mt-0.5">
                      {r.comment}
                    </p>
                  </td>
                  <td className="p-4">
                    <Badge variant={r.status === 'APPROVED' ? 'success' : 'secondary'}>
                      {r.status === 'APPROVED' ? 'Đã duyệt' : r.status === 'REJECTED' ? 'Đã ẩn' : r.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {r.status !== 'APPROVED' && (
                      <button
                        onClick={() => handleUpdateStatus(r.id, 'APPROVED')}
                        className="text-status-success font-bold hover:underline"
                      >
                        Duyệt
                      </button>
                    )}
                    {r.status !== 'REJECTED' && (
                      <button
                        onClick={() => handleUpdateStatus(r.id, 'REJECTED')}
                        className="text-foreground-muted font-bold hover:underline"
                      >
                        Ẩn
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="text-status-error font-bold hover:underline ml-2"
                    >
                      Xóa
                    </button>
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
