import React from 'react';
import { ShoppingCart, Heart, Eye, Star, AlertCircle } from 'lucide-react';
import { Product } from '../../types';
import { formatBDT, getStockStatus, getStockStatusBadgeClass } from '../../utils/helpers';
import { useApp } from '../../context/AppContext';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onQuickBuy?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useApp();
  const isWishlisted = isInWishlist(product.id);
  const stockStatus = getStockStatus(product);
  const isOutOfStock = stockStatus === 'OUT OF STOCK';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product.id, 1);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      onClick={() => onViewDetails(product)}
      className="group bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer relative"
    >
      {/* Image Container with Badges */}
      <div className="relative w-full pt-[85%] bg-slate-50 overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          category={product.category}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Wishlist button */}
        <button
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all shadow-xs ${
            isWishlisted
              ? 'bg-rose-50 text-rose-600 scale-110 shadow-md'
              : 'bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
          title={isWishlisted ? 'In Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-rose-500' : ''}`} />
        </button>

        {/* Discount Badge */}
        {product.discount && product.discount > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow-md">
            -{product.discount}% OFF
          </div>
        )}

        {/* Stock Status Badge */}
        <div className="absolute bottom-2.5 left-2.5">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border backdrop-blur-md uppercase tracking-wide ${getStockStatusBadgeClass(
              stockStatus
            )}`}
          >
            {stockStatus === 'OUT OF STOCK'
              ? 'OUT OF STOCK'
              : stockStatus === 'LOW STOCK'
              ? `LOW STOCK (${product.stock} left)`
              : `IN STOCK (${product.stock})`}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Brand */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
            <span className="font-semibold text-indigo-600 uppercase text-[10px] tracking-wider truncate max-w-[130px]">
              {product.category}
            </span>
            <span className="text-slate-500 font-medium text-[11px] truncate">{product.brand}</span>
          </div>

          {/* Product Name */}
          <h3 className="font-semibold text-sm text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-xs font-bold text-slate-700">{product.rating.toFixed(1)}</span>
            {product.ratingCount && (
              <span className="text-[11px] text-slate-400">({product.ratingCount})</span>
            )}
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-base sm:text-lg font-black text-slate-900 leading-tight">
              {formatBDT(product.price)}
            </div>
            {product.oldPrice && product.oldPrice > product.price && (
              <div className="text-xs text-slate-400 line-through">
                {formatBDT(product.oldPrice)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={e => {
                e.stopPropagation();
                onViewDetails(product);
              }}
              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
              title="Quick View Details"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-indigo-600/20'
              }`}
              title={isOutOfStock ? 'Product Out of Stock' : 'Add to Shopping Cart'}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
