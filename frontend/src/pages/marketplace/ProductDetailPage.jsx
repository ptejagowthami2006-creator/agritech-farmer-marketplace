import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  ShoppingCart,
  Tag,
  PackageCheck,
  User,
  Minus,
  Plus,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import api, { resolveImageUrl } from '../../services/api';
import {
  formatCurrency,
  formatLocation,
  formatDate,
  getProductFallbackImage,
  ROLE_META,
} from '../../utils/constants';

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addToCart, setIsOpen } = useCart();
  const toast = useToast();

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <PublicLayout>
        <LoadingSpinner message="Loading product details..." />
      </PublicLayout>
    );
  }

  if (!product) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            title="Product not found"
            description="This listing may have been removed or is no longer available."
            action={
              <Link to="/marketplace" className="btn-primary">
                Back to Marketplace
              </Link>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images.map((img) => resolveImageUrl(img))
      : [getProductFallbackImage(product.category)];

  const hasOffer =
    product.specialOffer?.isActive &&
    product.specialOffer.discountPercent > 0 &&
    (!product.specialOffer.validUntil || new Date(product.specialOffer.validUntil) > new Date());

  const finalPrice = product.discountedPrice ?? product.price;
  const inStock = product.isAvailable && product.quantity > 0;

  const handleAdd = () => {
    if (!inStock) return;
    addToCart(product, qty);
    toast.success(`Added ${qty} ${product.unit} of ${product.name} to cart`);
    setIsOpen(true);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/marketplace"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Marketplace
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Images */}
          <div className="lg:col-span-6">
            <div className="card overflow-hidden bg-cream-100">
              <img
                src={images[selectedImg]}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((src, idx) => (
                  <button
                    key={src + idx}
                    onClick={() => setSelectedImg(idx)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedImg === idx ? 'border-forest-600' : 'border-transparent opacity-75'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-forest-100 text-forest-800">{product.category}</span>
                {hasOffer && (
                  <span className="badge bg-harvest-500 text-white">
                    <Tag className="h-3 w-3" />{' '}
                    {product.specialOffer.type === 'weekly' ? 'Weekly' : 'Daily'} Offer •{' '}
                    {product.specialOffer.discountPercent}% OFF
                  </span>
                )}
                <span
                  className={`badge ${
                    inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-2 flex items-center gap-2 text-sm text-forest-800/75">
                <MapPin className="h-4 w-4 text-forest-600" />
                <span>{formatLocation(product.location)}</span>
              </div>
            </div>

            <div className="card bg-cream-100/70 p-5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-forest-950">
                  {formatCurrency(finalPrice)}
                </span>
                <span className="text-sm font-medium text-forest-800/70">/ {product.unit}</span>
                {hasOffer && (
                  <span className="text-base text-forest-900/40 line-through">
                    {formatCurrency(product.price)}
                  </span>
                )}
              </div>
              {hasOffer && product.specialOffer.label && (
                <p className="mt-1 text-xs font-semibold text-harvest-700">
                  {product.specialOffer.label}
                  {product.specialOffer.validUntil
                    ? ` • Valid until ${formatDate(product.specialOffer.validUntil)}`
                    : ''}
                </p>
              )}
              <div className="mt-3 flex items-center gap-2 text-sm text-forest-900/80">
                <PackageCheck className="h-4 w-4 text-forest-600" />
                <span>
                  Available Quantity: <strong>{product.quantity}</strong> {product.unit}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-forest-800/70">
                Description
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-forest-900/80">{product.description}</p>
            </div>

            {/* Order Quantity + Add */}
            {inStock && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-forest-200 bg-white p-1.5">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="rounded-lg p-1.5 text-forest-800 hover:bg-forest-50"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.quantity}
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Math.min(product.quantity, Number(e.target.value) || 1)))
                    }
                    className="w-16 text-center text-sm font-bold text-forest-950 focus:outline-none"
                  />
                  <button
                    onClick={() => setQty((q) => Math.min(product.quantity, q + 1))}
                    className="rounded-lg p-1.5 text-forest-800 hover:bg-forest-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button onClick={handleAdd} className="btn-primary flex-1 py-3.5 text-base">
                  <ShoppingCart className="h-5 w-5" /> Add to Cart •{' '}
                  {formatCurrency(finalPrice * qty)}
                </button>
              </div>
            )}

            {/* Seller Card */}
            {product.seller && (
              <div className="card p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700/70">
                  Sold Directly By
                </p>
                <div className="mt-3 flex items-start gap-3.5">
                  {product.seller.profilePhoto ? (
                    <img
                      src={resolveImageUrl(product.seller.profilePhoto)}
                      alt={product.seller.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
                      <User className="h-6 w-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-forest-950">
                        {product.farmerName || product.seller.organizationName || product.seller.name}
                      </h4>
                      <span
                        className={`badge ${ROLE_META[product.seller.role]?.color || 'bg-forest-100 text-forest-800'}`}
                      >
                        {ROLE_META[product.seller.role]?.label || product.seller.role}
                      </span>
                      {product.rating && (
                        <span className="badge bg-amber-50 text-amber-800">
                          ★ {Number(product.rating).toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-forest-900/60">
                      {formatLocation(product.seller.location)}
                      {product.seller.farmSize ? ` • Farm Size: ${product.seller.farmSize}` : ''}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-forest-800">
                      {product.seller.phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-forest-600" /> {product.seller.phone}
                        </span>
                      )}
                      {product.seller.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-forest-600" /> {product.seller.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default ProductDetailPage;
