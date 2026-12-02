import React from 'react';
import { Heart, ShoppingCart, Trash2, ArrowLeft, Package } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBDT, getStockStatus } from '../../utils/helpers';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { Product } from '../../types';

interface WishlistViewProps {
  onBackToShopping: () => void;
  onViewProduct: (product: Product) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  onBackToShopping,
  onViewProduct,
}) => {
  const { wishlist, products, toggleWishlist, addToCart } = useApp();

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  const handleMoveToCart = (product: Product) => {
    addToCart(product.id, 1);
    toggleWishlist(product.id); // remove from wishlist after moving to cart
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-current" />
            <span>My Wishlist ({wishlistedProducts.length})</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Saved items you want to keep track of or purchase later</p>
        </div>

        <button
          onClick={onBackToShopping}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors w-fit"
        >
          ← Continue Shopping
        </button>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">Your wishlist is empty</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Save items you love by tapping the heart icon on any product card in the store.
            </p>
          </div>
          <button
            onClick={onBackToShopping}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlistedProducts.map(product => {
            const stockStatus = getStockStatus(product);
            const isOutOfStock = stockStatus === 'OUT OF STOCK';

            return (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all flex flex-col overflow-hidden"
              >
                <div
                  onClick={() => onViewProduct(product)}
                  className="relative w-full pt-[85%] bg-slate-50 overflow-hidden cursor-pointer"
                >
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    category={product.category}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/80 hover:bg-rose-50 text-rose-500 shadow-xs transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">
                      {product.category}
                    </span>
                    <h3
                      onClick={() => onViewProduct(product)}
                      className="font-semibold text-xs text-slate-800 line-clamp-2 mt-1 hover:text-indigo-600 cursor-pointer"
                    >
                      {product.name}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-black text-slate-900">
                        {formatBDT(product.price)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Stock: {product.stock} {product.unit}
                      </div>
                    </div>

                    <button
                      onClick={() => handleMoveToCart(product)}
                      disabled={isOutOfStock}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                        isOutOfStock
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs active:scale-95'
                      }`}
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>{isOutOfStock ? 'Sold Out' : 'Move to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
