'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Search, Trash2, Edit2, Package, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Product, Category, Brand, SportCategory, Gender, ProductStatus } from '@apexcore/types';
import { formatVND, formatDate } from '../../../lib/utils';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Create product modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    brandId: '',
    categoryId: '',
    sport: SportCategory.RUNNING,
    gender: Gender.UNISEX,
    description: '',
    details: '',
    materials: '',
    basePrice: 2500000,
    salePrice: undefined as number | undefined,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=85',
  });

  async function loadData() {
    setIsLoading(true);
    const [prodRes, catRes, brandRes] = await Promise.all([
      api.get<Product[]>('/products?limit=50'),
      api.get<Category[]>('/categories'),
      api.get<Brand[]>('/brands'),
    ]);

    if (prodRes.success && prodRes.data) setProducts(prodRes.data);
    if (catRes.success && catRes.data) {
      const cats = catRes.data;
      setCategories(cats);
      if (cats.length > 0) setFormData((f) => ({ ...f, categoryId: cats[0].id }));
    }
    if (brandRes.success && brandRes.data) {
      const brs = brandRes.data;
      setBrands(brs);
      if (brs.length > 0) setFormData((f) => ({ ...f, brandId: brs[0].id }));
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug || !formData.brandId || !formData.categoryId) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      const res = await api.post('/products', {
        ...formData,
        images: [{ url: formData.imageUrl, isPrimary: true, displayOrder: 0 }],
      });

      if (res.success) {
        toast.success(`Product '${formData.name}' created!`);
        setIsModalOpen(false);
        loadData();
      } else {
        toast.error(res.message || 'Failed to create product');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete '${name}'?`)) return;
    const res = await api.delete(`/products/${id}`);
    if (res.success) {
      toast.success('Product deleted');
      loadData();
    } else {
      toast.error(res.message || 'Cannot delete product with existing orders');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sport.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            PRODUCT MANAGEMENT
          </h1>
          <p className="text-xs text-foreground-muted">
            Create, update, and manage athletic shoes, apparel, and specifications.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} size="sm" className="text-xs font-bold uppercase gap-1.5">
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      {/* Search Filter Bar */}
      <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
        <Search className="w-4 h-4 text-foreground-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter products by name, brand, or sport discipline..."
          className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
        />
      </div>

      {/* Products Table */}
      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Product Details</th>
                <th className="p-4">Discipline</th>
                <th className="p-4">Price</th>
                <th className="p-4">Variants / Stock</th>
                <th className="p-4">Rating</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product) => {
                const img = product.images[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80';
                const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) || 0;

                return (
                  <tr key={product.id} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-input overflow-hidden bg-bg-secondary flex-shrink-0">
                          <Image src={img} alt={product.name} fill className="object-cover" />
                        </div>
                        <div>
                          <span className="font-bold text-foreground block">{product.name}</span>
                          <span className="text-foreground-muted text-[11px]">
                            {product.brand?.name} • {product.gender}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold uppercase text-[11px] text-foreground-secondary">
                      {product.sport}
                    </td>
                    <td className="p-4">
                      <span className="font-black text-foreground block">
                        {formatVND(product.salePrice ?? product.basePrice)}
                      </span>
                      {product.salePrice && (
                        <span className="text-[10px] text-foreground-muted line-through">
                          {formatVND(product.basePrice)}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`font-bold ${totalStock <= 5 ? 'text-status-error' : 'text-foreground'}`}>
                        {totalStock} units
                      </span>
                      <span className="text-[11px] text-foreground-muted block">
                        ({product.variants?.length || 0} variants)
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold">{product.avgRating?.toFixed(1) || '5.0'} ★</span>
                      <span className="text-[11px] text-foreground-muted block">
                        ({product.reviewCount || 0} reviews)
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="text-status-error hover:underline font-semibold p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative z-10 w-full max-w-2xl bg-surface rounded-modal p-6 shadow-modal border border-border max-h-[90vh] overflow-y-auto space-y-6">
            <h3 className="text-lg font-bold uppercase text-foreground">Create New Product</h3>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Product Name"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      name: e.target.value,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    });
                  }}
                  placeholder="Apex Pro Court Runner"
                />
                <Input
                  label="URL Slug"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="font-bold uppercase tracking-wider block mb-1">Brand</label>
                  <select
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full h-11 px-3 rounded-input border border-border bg-surface font-semibold"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider block mb-1">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full h-11 px-3 rounded-input border border-border bg-surface font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider block mb-1">Sport</label>
                  <select
                    value={formData.sport}
                    onChange={(e) => setFormData({ ...formData, sport: e.target.value as any })}
                    className="w-full h-11 px-3 rounded-input border border-border bg-surface font-semibold"
                  >
                    {Object.values(SportCategory).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold uppercase tracking-wider block mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full h-11 px-3 rounded-input border border-border bg-surface font-semibold"
                  >
                    {Object.values(Gender).map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Base Price (VND)"
                  type="number"
                  required
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                />
                <Input
                  label="Sale Price (VND, optional)"
                  type="number"
                  value={formData.salePrice || ''}
                  onChange={(e) => setFormData({ ...formData, salePrice: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>

              <Input
                label="Product Image URL"
                required
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />

              <div>
                <label className="font-bold uppercase tracking-wider block mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Engineered features and athlete performance description..."
                  className="w-full p-3 rounded-input border border-border bg-surface"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  Create Product
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
