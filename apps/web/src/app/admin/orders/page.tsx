'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ShoppingBag, Search, Edit3, CheckCircle2, Truck, XCircle, ArrowRight } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Order, OrderStatus } from '@apexcore/types';
import { formatVND, formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../../../lib/product-labels';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Status transition modal
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>(OrderStatus.CONFIRMED);
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
    const res = await api.get<any>(`/orders/admin/all${query}`);
    if (res.success && res.data) {
      setOrders(res.data);
    }
    setIsLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setIsUpdating(true);
    try {
      const res = await api.patch(`/orders/admin/${selectedOrder.id}/status`, {
        status: newStatus,
        note: statusNote,
      });

      if (res.success) {
        toast.success(`Đơn #${selectedOrder.orderNumber} đã chuyển sang trạng thái ${ORDER_STATUS_LABELS[newStatus]}`);
        setSelectedOrder(null);
        setStatusNote('');
        loadOrders();
      } else {
        toast.error(res.message || 'Chuyển trạng thái không hợp lệ');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const getValidTransitions = (status: OrderStatus): OrderStatus[] => {
    switch (status) {
      case OrderStatus.PENDING:
        return [OrderStatus.CONFIRMED, OrderStatus.CANCELLED];
      case OrderStatus.CONFIRMED:
        return [OrderStatus.PROCESSING, OrderStatus.CANCELLED];
      case OrderStatus.PROCESSING:
        return [OrderStatus.READY_TO_SHIP, OrderStatus.CANCELLED];
      case OrderStatus.READY_TO_SHIP:
        return [OrderStatus.SHIPPING, OrderStatus.CANCELLED];
      case OrderStatus.SHIPPING:
        return [OrderStatus.DELIVERED, OrderStatus.CANCELLED];
      case OrderStatus.DELIVERED:
        return [OrderStatus.COMPLETED, OrderStatus.RETURN_REQUESTED];
      default:
        return [];
    }
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user?.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            XỬ LÝ ĐƠN HÀNG & GIAO VẬN
          </h1>
          <p className="text-xs text-foreground-muted">
            Quản lý luồng gửi hàng, trạng thái đơn và theo dõi đơn vị vận chuyển.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-card bg-surface border border-border">
          {['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'CANCELLED'].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-btn text-xs font-bold uppercase tracking-wider transition-colors ${
                  statusFilter === st
                    ? 'bg-black text-white'
                    : 'text-foreground-secondary hover:text-black'
                }`}
              >
                {st === 'ALL' ? 'Tất cả' : ORDER_STATUS_LABELS[st as OrderStatus]}
              </button>
            ),
          )}
        </div>

        <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
          <Search className="w-4 h-4 text-foreground-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo mã đơn #APX-..., tên khách hàng hoặc email..."
            className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Mã đơn</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Sản phẩm / Tổng tiền</th>
                <th className="p-4">Thanh toán</th>
                <th className="p-4">Trạng thái xử lý</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.map((order) => {
                const transitions = getValidTransitions(order.status);
                return (
                  <tr key={order.id} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">
                      #{order.orderNumber}
                      <span className="text-[10px] text-foreground-muted block font-sans">
                        {formatDate(order.createdAt)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-foreground block">{order.user?.fullName}</span>
                      <span className="text-[11px] text-foreground-muted">{order.user?.email}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-black text-foreground block">
                        {formatVND(order.total)}
                      </span>
                      <span className="text-[11px] text-foreground-muted">
                        {order.items?.length || 0} sản phẩm
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold block">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          order.paymentStatus === 'PAID' ? 'text-status-success' : 'text-amber-600'
                        }`}
                      >
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                      </span>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={
                          order.status === 'DELIVERED'
                            ? 'success'
                            : order.status === 'CANCELLED'
                              ? 'danger'
                              : 'secondary'
                        }
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      {transitions.length > 0 ? (
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setNewStatus(transitions[0]);
                          }}
                          className="px-3 py-1.5 rounded-btn bg-black text-white hover:bg-zinc-800 text-[11px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Cập nhật trạng thái
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-foreground-muted">
                          Trạng thái cuối
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelectedOrder(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-md bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <h3 className="text-base font-bold uppercase text-foreground">
              Chuyển trạng thái đơn #{selectedOrder.orderNumber}
            </h3>
            <p className="text-xs text-foreground-muted">
              Trạng thái hiện tại: <strong className="text-black">{ORDER_STATUS_LABELS[selectedOrder.status as OrderStatus]}</strong>
            </p>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider block mb-1">
                  Trạng thái tiếp theo
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full h-11 px-3 rounded-input border border-border bg-surface font-bold"
                >
                  {getValidTransitions(selectedOrder.status).map((st) => (
                    <option key={st} value={st}>{ORDER_STATUS_LABELS[st]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider block mb-1">
                  Ghi chú nội bộ
                </label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Ví dụ: Đã gửi kèm mã theo dõi của đơn vị vận chuyển"
                  className="w-full h-11 px-3 rounded-input border border-border bg-surface font-medium"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setSelectedOrder(null)}>
                  Hủy
                </Button>
                <Button type="submit" isLoading={isUpdating}>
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
