'use client';

import { useState, useEffect } from 'react';
import { Boxes, Search, PlusCircle, AlertTriangle, ArrowUpDown, History } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { toast } from 'sonner';

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Adjustment modal
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantityDelta, setQuantityDelta] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState('RESTOCK');
  const [isAdjusting, setIsAdjusting] = useState(false);

  async function loadInventory() {
    setIsLoading(true);
    const res = await api.get<any>('/inventory/variants');
    if (res.success && res.data) {
      setVariants(res.data);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariant) return;

    setIsAdjusting(true);
    try {
      const res = await api.post('/inventory/adjust', {
        variantId: selectedVariant.id,
        quantity: quantityDelta,
        reason: adjustReason,
      });

      if (res.success) {
        toast.success(`Stock adjusted for SKU ${selectedVariant.sku}`);
        setSelectedVariant(null);
        loadInventory();
      } else {
        toast.error(res.message || 'Failed to adjust stock');
      }
    } finally {
      setIsAdjusting(false);
    }
  };

  const filteredVariants = variants.filter(
    (v) =>
      v.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.product?.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            INVENTORY AUDIT & STOCK CONTROL
          </h1>
          <p className="text-xs text-foreground-muted">
            Track variant SKUs, reserved orders, and restock logs.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
        <Search className="w-4 h-4 text-foreground-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by SKU or product name..."
          className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
        />
      </div>

      {/* Table */}
      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">SKU / Identifier</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Specification</th>
                <th className="p-4">Total Stock</th>
                <th className="p-4">Reserved</th>
                <th className="p-4">Available</th>
                <th className="p-4 text-right">Stock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredVariants.map((v) => {
                const available = v.stock - v.reservedStock;
                const isLow = available <= 5;

                return (
                  <tr key={v.id} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{v.sku}</td>
                    <td className="p-4 font-semibold text-foreground">{v.product?.name}</td>
                    <td className="p-4 text-foreground-secondary">
                      {v.color?.name} • {v.size?.name}
                    </td>
                    <td className="p-4 font-bold">{v.stock}</td>
                    <td className="p-4 text-foreground-muted">{v.reservedStock}</td>
                    <td className="p-4">
                      <span
                        className={`font-black flex items-center gap-1.5 ${
                          available <= 0
                            ? 'text-status-error'
                            : isLow
                              ? 'text-amber-600'
                              : 'text-status-success'
                        }`}
                      >
                        {available <= 0 && <AlertTriangle className="w-3.5 h-3.5" />}
                        {available} units
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantityDelta(10);
                        }}
                        className="px-3 py-1.5 rounded-btn bg-black text-white hover:bg-zinc-800 text-[11px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1"
                      >
                        <PlusCircle className="w-3 h-3" /> Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      {selectedVariant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelectedVariant(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-md bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <h3 className="text-base font-bold uppercase text-foreground">
              Adjust Stock: {selectedVariant.sku}
            </h3>
            <p className="text-xs text-foreground-muted">
              {selectedVariant.product?.name} ({selectedVariant.color?.name} / {selectedVariant.size?.name})
            </p>

            <form onSubmit={handleAdjustStock} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider block mb-1">
                  Stock Delta (+ to add, - to deduct)
                </label>
                <input
                  type="number"
                  required
                  value={quantityDelta}
                  onChange={(e) => setQuantityDelta(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-input border border-border bg-surface font-bold text-sm"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider block mb-1">
                  Reason for Audit
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full h-11 px-3 rounded-input border border-border bg-surface font-bold"
                >
                  <option value="RESTOCK">Supplier Restock Shipment</option>
                  <option value="INVENTORY_COUNT">Physical Inventory Audit Adjustment</option>
                  <option value="DAMAGED">Damaged / Defective Stock Write-off</option>
                  <option value="RETURN">Customer Return Restock</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setSelectedVariant(null)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isAdjusting}>
                  Save Adjustment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
