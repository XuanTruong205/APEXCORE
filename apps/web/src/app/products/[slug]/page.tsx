'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Heart,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronDown,
  Star,
  CheckCircle2,
  AlertCircle,
  Share2,
} from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Product, ProductVariant } from '@apexcore/types';
import { formatVND, calculateDiscount, cn, formatDate } from '../../../lib/utils';
import { useCartStore } from '../../../stores/use-cart-store';
import { useWishlistStore } from '../../../stores/use-wishlist-store';
import { useAuthStore } from '../../../stores/use-auth-store';
import { useTranslation } from '../../../stores/use-language-store';
import { Button } from '../../../components/ui/button';
import { RatingStars } from '../../../components/ui/rating-stars';
import { ProductCard } from '../../../components/ui/product-card';
import { toast } from 'sonner';
import { SPORT_LABELS } from '../../../lib/product-labels';

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState<string | null>(null);
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string>('desc');
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const isWishlisted = useWishlistStore((s) => (product ? s.isWishlisted(product.id) : false));
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setIsLoading(true);
      try {
        const [prodRes, relRes] = await Promise.all([
          api.get<any>(`/products/${slug}`),
          api.get<Product[]>(`/products/${slug}/related?limit=4`),
        ]);

        if (prodRes.success && prodRes.data) {
          const p = prodRes.data;
          setProduct(p);

          // Select first available color & size
          if (p.variants && p.variants.length > 0) {
            const firstInStock = p.variants.find((v: ProductVariant) => v.stock > 0) || p.variants[0];
            setSelectedColorId(firstInStock.colorId);
            setSelectedSizeId(firstInStock.sizeId);
          }
        }
        if (relRes.success && relRes.data) {
          setRelatedProducts(relRes.data);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  if (isLoading || !product) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-square bg-zinc-100 rounded-card" />
          <div className="lg:col-span-5 space-y-6">
            <div className="h-6 bg-zinc-100 rounded w-1/3" />
            <div className="h-10 bg-zinc-100 rounded w-3/4" />
            <div className="h-8 bg-zinc-100 rounded w-1/4" />
            <div className="h-32 bg-zinc-100 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Extract unique colors & sizes
  const uniqueColors = Array.from(
    new Map(product.variants.map((v: any) => [v.color.id, v.color])).values(),
  ) as any[];

  // Sizes available for the selected color
  const variantsForColor = product.variants.filter(
    (v: any) => v.colorId === selectedColorId,
  );

  const selectedVariant = product.variants.find(
    (v: any) => v.colorId === selectedColorId && v.sizeId === selectedSizeId,
  );

  const availableStock = selectedVariant ? selectedVariant.stock - selectedVariant.reservedStock : 0;
  const isOutOfStock = availableStock <= 0;

  const discount = calculateDiscount(product.basePrice, product.salePrice);
  const displayPrice = selectedVariant?.priceOverride ?? product.salePrice ?? product.basePrice;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Đăng nhập để thêm sản phẩm vào giỏ hàng');
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    if (!selectedVariant) {
      toast.error('Vui lòng chọn cỡ còn hàng');
      return;
    }
    if (isOutOfStock) {
      toast.error(t('pdp.outOfStock'));
      return;
    }

    setIsAdding(true);
    const res = await addItem(selectedVariant.id, quantity);
    setIsAdding(false);

    if (res.success) {
      toast.success(`Đã thêm ${product.name} vào giỏ hàng`);
    } else {
      toast.error(res.message || 'Không thể thêm sản phẩm');
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.info('Đăng nhập để tiếp tục mua hàng');
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    if (!selectedVariant || isOutOfStock) {
      toast.error('Vui lòng chọn cỡ còn hàng');
      return;
    }
    setIsAdding(true);
    const res = await addItem(selectedVariant.id, quantity);
    setIsAdding(false);
    if (res.success) {
      router.push('/checkout');
    } else {
      toast.error(res.message || 'Không thể thêm sản phẩm để thanh toán');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Đã sao chép liên kết sản phẩm!');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để gửi đánh giá');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });

      if (res.success) {
        toast.success('Cảm ơn bạn! Đánh giá đã xác thực của bạn đã được gửi.');
        setIsReviewModalOpen(false);
        setReviewTitle('');
        setReviewComment('');
        // Refresh product reviews
        const refresh = await api.get<any>(`/products/${slug}`);
        if (refresh.success && refresh.data) setProduct(refresh.data);
      } else {
        toast.error(res.message || 'Không thể gửi đánh giá');
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const toggleAccordion = (section: string) => {
    setOpenAccordion((prev) => (prev === section ? '' : section));
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-medium text-foreground-muted">
        <Link href="/" className="hover:text-black">Trang chủ</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category?.slug}`} className="hover:text-black capitalize">
          {product.category?.name}
        </Link>
        <span>/</span>
        <span className="text-foreground truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[560px] pb-2 md:pb-0">
              {product.images.map((img: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'relative w-16 h-16 sm:w-20 sm:h-20 rounded-card overflow-hidden bg-bg-secondary flex-shrink-0 border-2 transition-all',
                    selectedImageIdx === idx ? 'border-black' : 'border-transparent hover:border-border',
                  )}
                >
                  <Image
                    src={img.url}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="(min-width: 640px) 80px, 64px"
                    className="object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Large Image */}
          <div className="relative flex-1 aspect-square rounded-card overflow-hidden bg-bg-secondary border border-border">
            <Image
              src={product.images[selectedImageIdx]?.url || product.images[0]?.url}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              priority
              className="object-cover object-center"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-primary text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                -{discount}% GIẢM
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Meta & Purchase Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-foreground-muted">
                {product.brand?.name} • {SPORT_LABELS[product.sport as import('@apexcore/types').SportCategory]}
              </span>
              <button
                onClick={handleShare}
                aria-label="Chia sẻ sản phẩm"
                className="text-foreground-muted hover:text-black transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
              {product.name}
            </h1>

            {/* Rating & Review Jump */}
            <div className="flex items-center gap-3 mt-2">
              <RatingStars rating={product.avgRating ?? 0} />
              <span className="text-xs font-bold text-foreground">
                {product.avgRating?.toFixed(1) || '5.0'}
              </span>
              <span className="text-xs text-foreground-muted">
                ({product.reviewCount || 0} đánh giá)
              </span>
            </div>

            {/* Pricing */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-black text-foreground">
                {formatVND(displayPrice)}
              </span>
              {product.salePrice && (
                <span className="text-base text-foreground-muted line-through">
                  {formatVND(product.basePrice)}
                </span>
              )}
            </div>
          </div>

          {/* Color Selector */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold uppercase tracking-wider text-foreground">{t('pdp.color')}</span>
              <span className="text-foreground-muted font-medium">
                {uniqueColors.find((c) => c.id === selectedColorId)?.name}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              {uniqueColors.map((color: any) => (
                <button
                  key={color.id}
                  onClick={() => {
                    setSelectedColorId(color.id);
                    // Reset selected size if not in new color
                    const availableInColor = product.variants.filter((v: any) => v.colorId === color.id);
                    if (!availableInColor.some((v: any) => v.sizeId === selectedSizeId)) {
                      setSelectedSizeId(availableInColor[0]?.sizeId || null);
                    }
                  }}
                  className={cn(
                    'w-8 h-8 rounded-full border-2 transition-all p-0.5 flex items-center justify-center',
                    selectedColorId === color.id ? 'border-black scale-110' : 'border-border hover:border-zinc-400',
                  )}
                >
                  <span
                    className="w-full h-full rounded-full border border-black/10 block"
                    style={{ backgroundColor: color.hexCode }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold uppercase tracking-wider text-foreground">{t('pdp.selectSize')}</span>
              <span className="text-foreground-muted font-medium cursor-pointer hover:underline">
                {t('pdp.sizeGuide')}
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {variantsForColor.map((variant: any) => {
                const stock = variant.stock - variant.reservedStock;
                const isOutOf = stock <= 0;
                const isSelected = selectedSizeId === variant.size.id;

                return (
                  <button
                    key={variant.id}
                    disabled={isOutOf}
                    onClick={() => setSelectedSizeId(variant.size.id)}
                    className={cn(
                      'py-3 text-xs font-bold rounded-input border transition-all relative overflow-hidden',
                      isSelected
                        ? 'bg-black text-white border-black shadow-sm'
                        : isOutOf
                          ? 'border-border bg-bg-soft text-foreground-muted/40 cursor-not-allowed opacity-40 line-through'
                          : 'border-border bg-surface text-foreground hover:border-black',
                    )}
                  >
                    {variant.size.name.replace(' EU', '')}
                  </button>
                );
              })}
            </div>

            {/* Realtime Stock Feedback */}
            <div className="text-xs font-medium pt-1">
              {isOutOfStock ? (
                <span className="text-status-error font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> {t('pdp.outOfStock')}
                </span>
              ) : availableStock <= 5 ? (
                <span className="text-amber-600 font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> {t('pdp.lowStock', { count: availableStock })}
                </span>
              ) : (
                <span className="text-status-success font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {t('pdp.inStock')}
                </span>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-4">
            <div className="flex gap-3">
              <Button
                onClick={handleAddToCart}
                isLoading={isAdding}
                disabled={isOutOfStock}
                size="lg"
                className="flex-1 text-xs uppercase tracking-wider font-bold h-12"
              >
                {t('pdp.addToBag')}
              </Button>

              <button
                onClick={async () => {
                  const res = await toggleWishlist(product.id);
                  if (res.success) {
                    toast.success(res.added ? 'Đã thêm vào danh sách yêu thích' : 'Đã xóa khỏi danh sách yêu thích');
                  } else {
                    toast.error(res.message || 'Không thể cập nhật danh sách yêu thích');
                  }
                }}
                aria-label="Thay đổi danh sách yêu thích"
                className={cn(
                  'w-12 h-12 rounded-btn border border-border flex items-center justify-center transition-all hover:bg-bg-soft',
                  isWishlisted ? 'text-brand fill-brand border-brand' : 'text-foreground',
                )}
              >
                <Heart className={cn('w-5 h-5', isWishlisted && 'fill-current text-brand')} />
              </button>
            </div>

            <Button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              variant="outline"
              size="lg"
              className="w-full text-xs uppercase tracking-wider font-bold h-12"
            >
              {t('pdp.buyNow')}
            </Button>
          </div>

          {/* Delivery & Guarantees */}
          <div className="space-y-2.5 pt-4 border-t border-border text-xs text-foreground-secondary">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-black flex-shrink-0" />
              <span>Miễn phí giao hàng cho đơn từ 500.000đ</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4 text-black flex-shrink-0" />
              <span>Chính sách đổi trả trong 30 ngày</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-black flex-shrink-0" />
              <span>100% trang bị thể thao chính hãng đã xác minh</span>
            </div>
          </div>

          {/* Accordion Sections */}
          <div className="pt-4 border-t border-border divide-y divide-border">
            {/* Description */}
            <div className="py-3">
              <button
                onClick={() => toggleAccordion('desc')}
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-foreground"
              >
                {t('pdp.productDesc')}
                <ChevronDown className={cn('w-4 h-4 transition-transform', openAccordion === 'desc' && 'rotate-180')} />
              </button>
              {openAccordion === 'desc' && (
                <div className="pt-3 text-xs text-foreground-secondary leading-relaxed space-y-2 animate-fade-in">
                  <p>{product.description}</p>
                </div>
              )}
            </div>

            {/* Technical Details */}
            {product.details && (
              <div className="py-3">
                <button
                  onClick={() => toggleAccordion('details')}
                  className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-foreground"
                >
                  {t('pdp.techSpecs')}
                  <ChevronDown className={cn('w-4 h-4 transition-transform', openAccordion === 'details' && 'rotate-180')} />
                </button>
                {openAccordion === 'details' && (
                  <div className="pt-3 text-xs text-foreground-secondary leading-relaxed animate-fade-in">
                    <p>{product.details}</p>
                  </div>
                )}
              </div>
            )}

            {/* Materials */}
            {product.materials && (
              <div className="py-3">
                <button
                  onClick={() => toggleAccordion('materials')}
                  className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-foreground"
                >
                  {t('pdp.materials')}
                  <ChevronDown className={cn('w-4 h-4 transition-transform', openAccordion === 'materials' && 'rotate-180')} />
                </button>
                {openAccordion === 'materials' && (
                  <div className="pt-3 text-xs text-foreground-secondary leading-relaxed animate-fade-in">
                    <p>{product.materials}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews & Breakdown Section */}
      <section className="pt-12 border-t border-border space-y-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
              PHẢN HỒI TỪ VẬN ĐỘNG VIÊN
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight text-foreground mt-1">
              {t('pdp.reviews')} ({product.reviewCount || 0})
            </h2>
          </div>

          <Button
            onClick={() => setIsReviewModalOpen(true)}
            variant="outline"
            size="sm"
            className="text-xs font-bold uppercase tracking-wider"
          >
            {t('pdp.writeReview')}
          </Button>
        </div>

        {/* Rating Breakdown Bars */}
        {product.ratingSummary && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 rounded-card bg-bg-secondary border border-border items-center">
            <div className="md:col-span-4 text-center md:text-left space-y-1">
              <div className="text-4xl font-black text-foreground">
                {product.ratingSummary.avgRating.toFixed(1)} <span className="text-lg text-foreground-muted font-normal">/ 5</span>
              </div>
              <RatingStars rating={product.ratingSummary.avgRating} size="md" />
              <p className="text-xs text-foreground-muted mt-1">
                {t('pdp.basedOnReviews', { count: product.ratingSummary.totalReviews })}
              </p>
            </div>

            <div className="md:col-span-8 space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => {
                const pct = product.ratingSummary.percentages[stars] || 0;
                const cnt = product.ratingSummary.breakdown[stars] || 0;
                return (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-semibold">{stars} ★</span>
                    <div className="flex-1 bg-zinc-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-black h-full rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-12 text-right font-medium text-foreground-muted">{cnt} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="divide-y divide-border">
          {product.reviews?.length === 0 ? (
            <div className="py-12 text-center text-xs text-foreground-muted">
              {t('pdp.noReviews')}
            </div>
          ) : (
            product.reviews?.map((review: any) => (
              <div key={review.id} className="py-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {review.user?.fullName || 'Vận động viên đã xác thực'}
                    </span>
                    {review.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-success bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                        <CheckCircle2 className="w-3 h-3" /> {t('pdp.verifiedPurchase')}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-foreground-muted">{formatDate(review.createdAt)}</span>
                </div>

                <RatingStars rating={review.rating} size="sm" />
                <h4 className="text-sm font-bold text-foreground">{review.title}</h4>
                <p className="text-xs text-foreground-secondary leading-relaxed">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsReviewModalOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <h3 className="text-lg font-bold uppercase text-foreground">{t('pdp.writeReview')}</h3>
            <p className="text-xs text-foreground-muted">
              Chia sẻ nhận xét của bạn về độ vừa vặn, sự thoải mái và hiệu năng của {product.name}.
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider block mb-1.5">Đánh giá</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={cn(
                          'w-6 h-6',
                          star <= reviewRating ? 'fill-current text-zinc-900' : 'text-zinc-300',
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider block mb-1.5">Tiêu đề đánh giá</label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Ví dụ: Giày chạy marathon tuyệt vời"
                  className="w-full h-11 px-4 text-xs font-medium rounded-input border border-border bg-surface focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider block mb-1.5">Nhận xét & phản hồi</label>
                <textarea
                  required
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Sản phẩm hoạt động thế nào trong buổi tập hoặc trận đấu?"
                  className="w-full p-4 text-xs font-medium rounded-input border border-border bg-surface focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsReviewModalOpen(false)}>
                  Hủy
                </Button>
                <Button type="submit" isLoading={isSubmittingReview}>
                  Gửi đánh giá
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* You May Also Like */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-border space-y-8">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
              {t('pdp.recommended')}
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight text-foreground mt-1">
              {t('pdp.youMayAlsoLike')}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Add to Cart Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-md border-t border-border p-3 flex items-center justify-between gap-4 lg:hidden">
        <div>
          <span className="text-xs text-foreground-muted block line-clamp-1">{product.name}</span>
          <span className="text-sm font-black text-foreground">{formatVND(displayPrice)}</span>
        </div>
        <Button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          size="sm"
          className="text-xs uppercase tracking-wider font-bold px-6"
        >
          {t('pdp.addToBag')}
        </Button>
      </div>
    </div>
  );
}
