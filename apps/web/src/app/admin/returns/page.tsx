'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw, Search, X } from 'lucide-react';
import { ReturnRequest, ReturnStatus, type Order, type User } from '@apexcore/types';
import { api } from '../../../lib/api-client';
import { formatDate, formatVND } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Skeleton } from '../../../components/ui/skeleton';
import { toast } from 'sonner';
import { RETURN_STATUS_LABELS } from '../../../lib/product-labels';

type AdminReturn = Omit<ReturnRequest, 'order'> & {
  order: Order;
  user: Pick<User, 'id' | 'fullName' | 'email' | 'phone'>;
  refundAmount?: number | null;
  items?: Array<{
    id: string;
    quantity: number;
    restockable?: boolean | null;
    orderItem: { productName: string; sku: string };
  }>;
};

const statusFilters = ['ALL', ...Object.values(ReturnStatus)] as const;

const transitions: Record<ReturnStatus, ReturnStatus[]> = {
  [ReturnStatus.REQUESTED]: [ReturnStatus.APPROVED, ReturnStatus.REJECTED],
  [ReturnStatus.APPROVED]: [ReturnStatus.RECEIVED, ReturnStatus.CLOSED],
  [ReturnStatus.REJECTED]: [ReturnStatus.CLOSED],
  [ReturnStatus.RECEIVED]: [ReturnStatus.REFUNDED, ReturnStatus.CLOSED],
  [ReturnStatus.REFUNDED]: [ReturnStatus.CLOSED],
  [ReturnStatus.CLOSED]: [],
};

function badgeVariant(status: ReturnStatus): 'secondary' | 'success' | 'danger' | 'outline' {
  if (status === ReturnStatus.REJECTED) return 'danger';
  if (status === ReturnStatus.APPROVED || status === ReturnStatus.REFUNDED) return 'success';
  if (status === ReturnStatus.CLOSED) return 'outline';
  return 'secondary';
}

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<AdminReturn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<(typeof statusFilters)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [selectedReturn, setSelectedReturn] = useState<AdminReturn | null>(null);
  const [nextStatus, setNextStatus] = useState<ReturnStatus | ''>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [inspection, setInspection] = useState<Record<string, boolean>>({});
  const [refundReference, setRefundReference] = useState('');
  const [refundAmount, setRefundAmount] = useState('');

  async function loadReturns() {
    setIsLoading(true);
    setError(null);
    const response = await api.get<AdminReturn[]>('/returns/admin/all');
    if (response.success && response.data) {
      setReturns(response.data);
    } else {
      setError(response.message || 'Không thể tải yêu cầu đổi trả.');
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadReturns();
  }, []);

  const filteredReturns = useMemo(() => {
    const query = search.trim().toLowerCase();
    return returns.filter((request) => {
      const matchesStatus = statusFilter === 'ALL' || request.status === statusFilter;
      const matchesSearch = !query || [
        request.order?.orderNumber,
        request.user?.fullName,
        request.user?.email,
        request.reason,
      ].some((value) => value?.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [returns, search, statusFilter]);

  function openTransition(request: AdminReturn) {
    const valid = transitions[request.status] || [];
    if (valid.length === 0) return;
    setSelectedReturn(request);
    setNextStatus(valid[0]);
    setInspection(
      Object.fromEntries((request.items || []).map((item) => [item.id, Boolean(item.restockable)])),
    );
    setRefundReference('');
    setRefundAmount('');
  }

  async function handleTransition(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedReturn || !nextStatus) return;

    setIsUpdating(true);
    const payload: Record<string, unknown> = { status: nextStatus };
    if (nextStatus === ReturnStatus.RECEIVED) {
      payload.items = (selectedReturn.items || []).map((item) => ({
        returnItemId: item.id,
        restockable: Boolean(inspection[item.id]),
      }));
    }
    if (nextStatus === ReturnStatus.REFUNDED) {
      payload.refundReference = refundReference.trim();
      if (refundAmount.trim()) payload.refundAmount = Number(refundAmount);
    }

    const response = await api.patch<AdminReturn>(
      `/returns/admin/${selectedReturn.id}/status`,
      payload,
    );
    setIsUpdating(false);

    if (!response.success) {
      toast.error(response.message || 'Không thể cập nhật trạng thái đổi trả.');
      return;
    }

    toast.success(`Yêu cầu đổi trả đã chuyển sang ${RETURN_STATUS_LABELS[nextStatus]}`);
    setSelectedReturn(null);
    setNextStatus('');
    await loadReturns();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black uppercase tracking-tight text-foreground sm:text-2xl">
          Đổi trả và hoàn tiền
        </h1>
        <p className="text-xs text-foreground-muted">
          Xem yêu cầu, kiểm soát chuyển trạng thái hợp lệ và lưu vết quyết định xử lý.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5 rounded-card border border-border bg-surface p-1">
          {statusFilters.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-btn px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors active:scale-[0.98] ${
                statusFilter === status ? 'bg-black text-white' : 'text-foreground-secondary hover:bg-bg-soft hover:text-black'
              }`}
            >
              {status === 'ALL' ? 'Tất cả' : RETURN_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-card border border-border bg-surface p-3">
          <Search className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
          <span className="sr-only">Tìm yêu cầu đổi trả</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm theo đơn hàng, khách hàng, email hoặc lý do"
            className="w-full bg-transparent text-xs font-medium text-foreground outline-none placeholder:text-foreground-muted"
          />
        </label>
      </div>

      {isLoading ? (
        <div className="space-y-3 rounded-card border border-border bg-surface p-5" aria-label="Đang tải yêu cầu đổi trả">
          {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-14 w-full rounded-input" />)}
        </div>
      ) : error ? (
        <div className="rounded-card border border-border-strong bg-surface-subtle p-6 text-sm text-status-error" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
            <div>
              <h2 className="font-bold">Yêu cầu đổi trả hiện không khả dụng</h2>
              <p className="mt-1 text-status-error">{error}</p>
              <button type="button" onClick={loadReturns} className="mt-3 font-bold underline underline-offset-4">
                Thử lại
              </button>
            </div>
          </div>
        </div>
      ) : filteredReturns.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong bg-surface p-10 text-center">
          <RotateCcw className="mx-auto h-7 w-7 text-foreground-muted" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-black uppercase">Không có yêu cầu đổi trả phù hợp</h2>
          <p className="mt-1 text-xs text-foreground-muted">Hãy thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="border-b border-border bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted">
                <tr>
                  <th className="p-4">Yêu cầu</th>
                  <th className="p-4">Khách hàng</th>
                  <th className="p-4">Lý do</th>
                  <th className="p-4">Sản phẩm và tổng đơn</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredReturns.map((request) => {
                  const validTransitions = transitions[request.status] || [];
                  return (
                    <tr key={request.id} className="align-top transition-colors hover:bg-bg-secondary/50">
                      <td className="p-4">
                        <span className="block font-mono font-bold">#{request.order?.orderNumber || request.orderId.slice(0, 8)}</span>
                        <span className="mt-1 block text-[10px] text-foreground-muted">{formatDate(request.requestedAt)}</span>
                      </td>
                      <td className="p-4">
                        <span className="block font-bold">{request.user?.fullName || 'Khách hàng không xác định'}</span>
                        <span className="mt-0.5 block text-[11px] text-foreground-muted">{request.user?.email}</span>
                      </td>
                      <td className="max-w-[240px] p-4">
                        <span className="block font-semibold">{request.reason}</span>
                        {request.description && <span className="mt-1 block line-clamp-2 text-[11px] leading-relaxed text-foreground-muted">{request.description}</span>}
                      </td>
                      <td className="p-4">
                        <span className="block font-black">{formatVND(request.order?.total || 0)}</span>
                        <span className="mt-0.5 block text-[11px] text-foreground-muted">{request.order?.items?.length || 0} dòng sản phẩm</span>
                      </td>
                      <td className="p-4"><Badge variant={badgeVariant(request.status)}>{RETURN_STATUS_LABELS[request.status]}</Badge></td>
                      <td className="p-4 text-right">
                        {validTransitions.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => openTransition(request)}
                            className="rounded-btn bg-black px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-zinc-800 active:scale-[0.98]"
                          >
                            Cập nhật trạng thái
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-foreground-muted">Hoàn tất</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="return-dialog-title">
          <button className="fixed inset-0 bg-black/60" onClick={() => setSelectedReturn(null)} aria-label="Đóng hộp thoại trạng thái" />
          <div className="relative z-10 w-full max-w-md rounded-modal border border-border bg-surface p-6 shadow-modal">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="return-dialog-title" className="text-base font-black uppercase">Cập nhật trạng thái đổi trả</h2>
                <p className="mt-1 text-xs text-foreground-muted">Đơn hàng #{selectedReturn.order?.orderNumber}</p>
              </div>
              {nextStatus === ReturnStatus.RECEIVED && (
                <fieldset className="space-y-2">
                  <legend className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Kiểm tra và quyết định nhập lại kho
                  </legend>
                  {(selectedReturn.items || []).map((item) => (
                    <label key={item.id} className="flex items-center justify-between gap-3 rounded-input border border-border p-3 text-xs">
                      <span>
                        <span className="block font-bold">{item.orderItem?.productName || 'Sản phẩm'}</span>
                        <span className="text-foreground-muted">{item.orderItem?.sku || 'SKU'} · Số lượng {item.quantity}</span>
                      </span>
                      <span className="flex items-center gap-2 font-bold">
                        <input
                          type="checkbox"
                          checked={Boolean(inspection[item.id])}
                          onChange={(event) => setInspection((current) => ({ ...current, [item.id]: event.target.checked }))}
                        />
                        Nhập lại kho
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}
              {nextStatus === ReturnStatus.REFUNDED && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="refund-reference" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">Mã tham chiếu hoàn tiền</label>
                    <input
                      id="refund-reference"
                      required
                      value={refundReference}
                      onChange={(event) => setRefundReference(event.target.value)}
                      placeholder="Giao dịch cổng thanh toán hoặc biên nhận thủ công"
                      className="h-11 w-full rounded-input border border-border-strong bg-surface px-3 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                    />
                  </div>
                  <div>
                    <label htmlFor="refund-amount" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">Số tiền hoàn (VND, không bắt buộc)</label>
                    <input
                      id="refund-amount"
                      type="number"
                      min="0"
                      step="1"
                      value={refundAmount}
                      onChange={(event) => setRefundAmount(event.target.value)}
                      placeholder="Tính từ sản phẩm đổi trả"
                      className="h-11 w-full rounded-input border border-border-strong bg-surface px-3 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
                    />
                  </div>
                </div>
              )}
              <button type="button" onClick={() => setSelectedReturn(null)} className="rounded-input p-2 hover:bg-bg-soft" aria-label="Đóng">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleTransition} className="mt-6 space-y-5">
              <div>
                <label htmlFor="return-status" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">Trạng thái hợp lệ tiếp theo</label>
                <select
                  id="return-status"
                  value={nextStatus}
                  onChange={(event) => setNextStatus(event.target.value as ReturnStatus)}
                  className="h-11 w-full rounded-input border border-border-strong bg-surface px-3 text-sm font-bold outline-none focus:border-black focus:ring-1 focus:ring-black"
                >
                  {transitions[selectedReturn.status].map((status) => <option key={status} value={status}>{RETURN_STATUS_LABELS[status]}</option>)}
                </select>
              </div>
              <p className="rounded-input bg-bg-secondary p-3 text-xs leading-relaxed text-foreground-secondary">
                Chuyển từ <strong>{RETURN_STATUS_LABELS[selectedReturn.status]}</strong> sang <strong>{nextStatus ? RETURN_STATUS_LABELS[nextStatus] : ''}</strong>. Các thay đổi về tồn kho và thanh toán được máy chủ kiểm soát.
              </p>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setSelectedReturn(null)}>Hủy</Button>
                <Button
                  type="submit"
                  isLoading={isUpdating}
                  disabled={
                    !nextStatus ||
                    (nextStatus === ReturnStatus.RECEIVED && !(selectedReturn.items || []).length) ||
                    (nextStatus === ReturnStatus.REFUNDED && !refundReference.trim())
                  }
                >
                  Xác nhận chuyển trạng thái
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
