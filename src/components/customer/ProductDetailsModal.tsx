import React, { useState } from 'react';
import {
  X,
  Star,
  ShoppingCart,
  Heart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Product } from '../../types';
import { formatBDT, getStockStatus, getStockStatusBadgeClass } from '../../utils/helpers';
import { useApp } from '../../context/AppContext';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenProduct: (product: Product) => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  onOpenProduct,
  onBuyNow,
}) => {
  const { products, addToCart, toggleWishlist, isInWishlist } = useApp();
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs'>('desc');

  if (!product) return null;

  const stockStatus = getStockStatus(product);
  const isOutOfStock = stockStatus === 'OUT OF STOCK';
  const isWishlisted = isInWishlist(product.id);

  // Related products from same category, excluding current product
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleIncrement = () => {
    if (selectedQuantity < product.stock) {
      setSelectedQuantity(prev => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (selectedQuantity > 1) {
      setSelectedQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product.id, selectedQuantity);
  };

  const handleBuyNowClick = () => {
    if (isOutOfStock) return;
    onBuyNow(product, selectedQuantity);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-3 sm:p-4 text-center">
        <div className="relative w-full max-w-4xl transform rounded-3xl bg-white text-left shadow-2xl transition-all overflow-hidden my-8 animate-in zoom-in-95 duration-200">
          
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close product modal"
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/90 hover:bg-slate-100 text-slate-500 hover:text-slate-800 shadow-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Body */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Product Image Section (5 cols) */}
              <div className="md:col-span-5 space-y-4">
                <div className="relative w-full pt-[100%] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shadow-inner">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    category={product.category}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {product.discount && product.discount > 0 && (
                    <div className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
                      SAVE {product.discount}%
                    </div>
                  )}
                </div>

                {/* Stock highlights */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">SKU / Item ID:</span>
                    <span className="font-mono text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">
                      {product.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Inventory Status:</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${getStockStatusBadgeClass(
                        stockStatus
                      )}`}
                    >
                      {stockStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Available Warehouse Stock:</span>
                    <span className="font-bold text-slate-900">
                      {product.stock} {product.unit}
                    </span>
                  </div>
                </div>
              </div>

              {/* Product Info Section (7 cols) */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  {/* Category & Brand tags */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {product.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                      Brand: {product.brand}
                    </span>
                  </div>

                  {/* Title */}
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                    {product.name}
                  </h1>

                  {/* Rating */}
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(product.rating) ? 'fill-current' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-slate-800">{product.rating.toFixed(1)} / 5.0</span>
                    <span className="text-xs text-slate-400 font-medium">
                      ({product.ratingCount || 45} customer reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-baseline gap-3">
                    <span className="text-3xl font-black text-slate-900">
                      {formatBDT(product.price)}
                    </span>
                    {product.oldPrice && product.oldPrice > product.price && (
                      <span className="text-base text-slate-400 line-through">
                        {formatBDT(product.oldPrice)}
                      </span>
                    )}
                    {product.discount && (
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        ৳{(product.oldPrice! - product.price).toLocaleString()} Savings
                      </span>
                    )}
                  </div>

                  {/* Tabs: Description vs Specifications */}
                  <div className="mt-6 border-b border-slate-200 flex gap-6">
                    <button
                      onClick={() => setActiveTab('desc')}
                      className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
                        activeTab === 'desc'
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Description
                    </button>
                    <button
                      onClick={() => setActiveTab('specs')}
                      className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
                        activeTab === 'specs'
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Technical Specifications
                    </button>
                  </div>

                  {/* Tab content */}
                  <div className="py-4">
                    {activeTab === 'desc' ? (
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {product.description}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {product.specifications && Object.keys(product.specifications).length > 0 ? (
                          <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
                            {Object.entries(product.specifications).map(([key, val], idx) => (
                              <div
                                key={key}
                                className={`flex px-3 py-2 ${
                                  idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                                }`}
                              >
                                <span className="w-1/3 font-semibold text-slate-600">{key}</span>
                                <span className="w-2/3 text-slate-800 font-medium">{val}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">Specifications not detailed.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quantity & Action Controls */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  {/* Quantity selector */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Quantity:
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden bg-slate-50">
                        <button
                          onClick={handleDecrement}
                          disabled={selectedQuantity <= 1 || isOutOfStock}
                          className="p-2 text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-bold text-slate-800 min-w-[2.5rem] text-center">
                          {selectedQuantity}
                        </span>
                        <button
                          onClick={handleIncrement}
                          disabled={selectedQuantity >= product.stock || isOutOfStock}
                          className="p-2 text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                          title="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">
                        (Max: {product.stock})
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <button
                      onClick={handleAddToCart}
                      disabled={isOutOfStock}
                      className={`sm:col-span-5 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                        isOutOfStock
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 active:scale-98'
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                    </button>

                    <button
                      onClick={handleBuyNowClick}
                      disabled={isOutOfStock}
                      className={`sm:col-span-5 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                        isOutOfStock
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25 active:scale-98'
                      }`}
                    >
                      <span>Buy Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`sm:col-span-2 py-3 px-3 rounded-xl border flex items-center justify-center transition-colors ${
                        isWishlisted
                          ? 'bg-rose-50 text-rose-600 border-rose-200'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                      title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current text-rose-500' : ''}`} />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Related Products Section */}
            {relatedProducts.length > 0 && (
              <div className="mt-12 pt-8 border-t border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base text-slate-900">
                    Related in {product.category}
                  </h3>
                  <span className="text-xs text-slate-400">Same Department</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {relatedProducts.map(rel => (
                    <div
                      key={rel.id}
                      onClick={() => {
                        onOpenProduct(rel);
                        setSelectedQuantity(1);
                      }}
                      className="group p-3 rounded-xl border border-slate-200 hover:border-indigo-300 bg-white hover:shadow-md transition-all cursor-pointer text-left"
                    >
                      <div className="relative pt-[80%] rounded-lg overflow-hidden bg-slate-50 mb-2">
                        <ImageWithFallback
                          src={rel.image}
                          alt={rel.name}
                          category={rel.category}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 line-clamp-1 group-hover:text-indigo-600">
                        {rel.name}
                      </h4>
                      <p className="text-xs font-extrabold text-slate-900 mt-1">
                        {formatBDT(rel.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};
