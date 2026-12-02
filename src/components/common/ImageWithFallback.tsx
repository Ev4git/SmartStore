import React, { useState } from 'react';
import { Package, Smartphone, Laptop, Tv, Shirt, Sparkles, Home, Dumbbell, BookOpen, ShoppingBag, Watch } from 'lucide-react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  category?: string;
  className?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  category = '',
  className = '',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);

  // Category specific fallback icon
  const renderCategoryIcon = () => {
    const cat = category.toLowerCase();
    const iconClass = 'w-10 h-10 text-slate-400 group-hover:scale-110 transition-transform';

    if (cat.includes('mobile')) return <Smartphone className={iconClass} />;
    if (cat.includes('computer') || cat.includes('laptop')) return <Laptop className={iconClass} />;
    if (cat.includes('electronic') || cat.includes('tv')) return <Tv className={iconClass} />;
    if (cat.includes('fashion')) return <Shirt className={iconClass} />;
    if (cat.includes('beauty')) return <Sparkles className={iconClass} />;
    if (cat.includes('home')) return <Home className={iconClass} />;
    if (cat.includes('sport') || cat.includes('fitness')) return <Dumbbell className={iconClass} />;
    if (cat.includes('book') || cat.includes('stationery')) return <BookOpen className={iconClass} />;
    if (cat.includes('grocery')) return <ShoppingBag className={iconClass} />;
    if (cat.includes('accessories')) return <Watch className={iconClass} />;
    return <Package className={iconClass} />;
  };

  if (hasError || !src) {
    return (
      <div className={`bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center p-4 text-center select-none ${className}`}>
        {renderCategoryIcon()}
        <span className="text-xs font-medium text-slate-500 mt-2 line-clamp-1 px-1">
          {alt || category || 'Product item'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
      {...props}
    />
  );
};
