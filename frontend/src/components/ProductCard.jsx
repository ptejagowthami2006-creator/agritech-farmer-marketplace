import { Link } from 'react-router-dom';
import { useState } from 'react';
import { MapPin, ShoppingCart, Tag, AlertCircle, Star, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { resolveImageUrl } from '../services/api';
import {
  formatCurrency,
  formatLocation,
  getProductFallbackImage,
} from '../utils/constants';

const ProductCard = ({ product }) => {
  const { addToCart, setIsOpen } = useCart();
  const toast = useToast();

  const hasOffer =
    product.specialOffer?.isActive &&
    product.specialOffer.discountPercent > 0 &&
    (!product.specialOffer.validUntil || new Date(product.specialOffer.validUntil) > new Date());

  const finalPrice = product.discountedPrice ?? product.price;
  const inStock = product.isAvailable && product.quantity > 0;
  const isLowStock = inStock && product.quantity <= (product.lowStockThreshold || 10);
  const displayFarmer =
    product.farmerName || product.seller?.organizationName || product.seller?.name || 'Local Farmer';
  const rating = product.rating ? Number(product.rating).toFixed(1) : null;

  const [productImgSrc, setProductImgSrc] = useState(
    resolveImageUrl(product.images?.[0], getProductFallbackImage(product.category))
  );
  const onProductImgError = () =>
    setProductImgSrc(resolveImageUrl('', getProductFallbackImage(product.category)));

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inStock) return;
    addToCart(product, 1);
    toast.success(`Added ${product.name} to cart`);
    setIsOpen(true);
  };

  return (
    <Link
      to={`/marketplace/${product._id}`}
      className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
          <img
            src={productImgSrc}
            alt={product.name}
            loading="lazy"
            onError={onProductImgError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-forest-800 shadow-sm backdrop-blur">
            {product.category}
          </span>
          {hasOffer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-harvest-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Tag className="h-3 w-3" /> {product.specialOffer.discountPercent}% OFF
            </span>
          )}
        </div>
        {rating && (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-forest-950/80 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur">
            <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {rating}
          </div>
        )}
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-forest-950/50 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-rose-700">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-bold text-forest-950 group-hover:text-forest-700">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs text-forest-900/60">{product.description}</p>

        <div className="mt-2.5 space-y-1 text-xs text-forest-800/75">
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 shrink-0 text-harvest-600" />
            <span className="truncate font-medium">{displayFarmer}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-forest-600" />
            <span className="truncate">{formatLocation(product.location)}</span>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-forest-900/55">
            Stock: <strong className="text-forest-900">{product.quantity}</strong> {product.unit}
          </span>
          {isLowStock && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              <AlertCircle className="h-3 w-3" /> Low
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-forest-50 pt-3.5">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-forest-900">
                {formatCurrency(finalPrice)}
              </span>
              <span className="text-xs font-medium text-forest-800/60">/ {product.unit}</span>
            </div>
            {hasOffer && (
              <span className="text-xs text-forest-900/40 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={!inStock}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
