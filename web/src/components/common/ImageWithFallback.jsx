import React, { useState } from 'react';
import { User, Image as ImageIcon } from 'lucide-react';

export default function ImageWithFallback({ src, alt, fallbackType = 'thumbnail', className = '', initial = '' }) {
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    setHasError(true);
  };

  if (!src || hasError) {
    if (fallbackType === 'avatar') {
      return (
        <div className={`flex items-center justify-center bg-gray-200 rounded-full ${className}`}>
          {initial ? (
            <span className="font-bold text-gray-500 opacity-70" style={{ fontSize: 'inherit' }}>{initial.charAt(0).toUpperCase()}</span>
          ) : (
            <User className="w-1/2 h-1/2 text-gray-400" />
          )}
        </div>
      );
    }
    
    // thumbnail
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <ImageIcon className="w-8 h-8 text-gray-300" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={handleError}
      className={className}
    />
  );
}
