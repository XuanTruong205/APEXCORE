'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { api } from '../../lib/api-client';
import { Product } from '@apexcore/types';
import { formatVND } from '../../lib/utils';
import { SPORT_LABELS } from '../../lib/product-labels';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const popularTags = [
    'Giày chạy marathon tấm carbon',
    'Giày đinh bóng đá sân cỏ tự nhiên',
    'Giày bóng rổ',
    'Áo nén cơ',
    'Áo hoodie rộng tập gym',
    'Nike',
    'Adidas',
  ];

  useEffect(() => {
    let focusTimer: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      focusTimer = setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setSearchTerm('');
      setResults([]);
    }
    return () => {
      if (focusTimer) clearTimeout(focusTimer);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const controller = new AbortController();

    if (!searchTerm.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await api.get<Product[]>(`/products?search=${encodeURIComponent(searchTerm)}&limit=6`, {
          signal: controller.signal,
        });
        if (!controller.signal.aborted && res.success && res.data) {
          setResults(res.data);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [searchTerm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-start items-center">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-primary/60 backdrop-blur-md transition-opacity duration-200 animate-fade-in"
      />

      {/* Search Container */}
      <div className="relative z-10 w-full max-w-3xl bg-surface rounded-modal mt-12 md:mt-20 mx-4 shadow-modal border border-border overflow-hidden animate-scale-in">
        {/* Input Bar */}
        <div className="p-4 md:p-6 border-b border-border flex items-center gap-3">
          <Search className="w-6 h-6 text-foreground-muted flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm giày, trang phục, thương hiệu hoặc phụ kiện..."
            className="flex-1 text-base md:text-lg font-medium text-foreground bg-transparent placeholder:text-foreground-muted focus:outline-none"
          />
          {isLoading && <Loader2 className="w-5 h-5 text-foreground-muted animate-spin" />}
          <button
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-bg-soft text-foreground-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="max-h-[65vh] overflow-y-auto p-6">
          {searchTerm.trim() ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground-muted">
                  Sản phẩm ({results.length})
                </span>
                {results.length > 0 && (
                  <Link
                    href={`/products?search=${encodeURIComponent(searchTerm)}`}
                    onClick={onClose}
                    className="text-xs font-semibold text-foreground hover:underline flex items-center gap-1"
                  >
                    Xem tất cả kết quả <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {results.length === 0 && !isLoading ? (
                <div className="text-center py-10">
                  <p className="text-sm font-semibold text-foreground">
                    Không tìm thấy sản phẩm phù hợp với &quot;{searchTerm}&quot;
                  </p>
                  <p className="text-xs text-foreground-muted mt-1">
                    Hãy thử tìm Nike, Adidas, chạy bộ, bóng đá hoặc giày đinh.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {results.map((product) => {
                    const img =
                      product.images[0]?.url ||
                      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80';
                    const price = product.salePrice ?? product.basePrice;

                    return (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-3 p-2.5 rounded-card hover:bg-bg-secondary transition-colors border border-transparent hover:border-border"
                      >
                        <div className="relative w-14 h-14 rounded-input overflow-hidden bg-bg-soft flex-shrink-0">
                          <Image
                            src={img}
                            alt={product.name}
                            fill
                            className="object-cover object-center"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[11px] font-semibold text-foreground-muted uppercase tracking-wider block">
                            {product.brand?.name} • {SPORT_LABELS[product.sport]}
                          </span>
                          <h4 className="text-xs font-bold text-foreground truncate">
                            {product.name}
                          </h4>
                          <span className="text-xs font-semibold text-foreground mt-0.5 block">
                            {formatVND(price)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-foreground-muted mb-3">
                Tìm kiếm thịnh hành
              </p>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchTerm(tag)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-bg-soft hover:bg-primary hover:text-white transition-all duration-150 border border-border"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
