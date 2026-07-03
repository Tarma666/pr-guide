import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Grid, X, ChevronLeft, ChevronRight } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';

export default function BrochureGallery({ 
  thumbnail, 
  images = [], 
  isWishlisted, 
  onWishlistToggle 
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isModalOpen);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);

  // 썸네일을 포함한 전체 이미지 리스트
  const allImages = [thumbnail, ...images];
  
  // 최대 표시할 우측 이미지 수 (데스크탑 2x2 기준)
  const displayImages = images.slice(0, 4);
  const remainingCount = images.length > 4 ? images.length - 4 : 0;

  // 데스크탑 모달 열기
  const openModal = (index = 0) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (isModalOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
    } else {
      setIsAnimating(false);
    }
  }, [isModalOpen]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isModalOpen) setShouldRender(false);
  };

  // 모바일 스크롤 위치 감지하여 인디케이터 업데이트
  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const width = scrollRef.current.clientWidth;
      const newIndex = Math.round(scrollLeft / width);
      setCurrentIndex(newIndex);
    }
  };

  // 갤러리 모달 이전/다음 버튼
  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {/* =========================================
          1. 데스크탑 뷰 (lg: 1024px~)
      ========================================= */}
      <div className="hidden lg:block relative w-full h-[450px] mb-8 group">
        <div className="grid grid-cols-4 gap-2 h-full rounded-2xl overflow-hidden">
          {/* 좌측 대형 썸네일 */}
          <div className="col-span-2 h-full relative cursor-pointer" onClick={() => openModal(0)}>
            <img 
              src={thumbnail} 
              alt="Main Thumbnail" 
              className="w-full h-full object-cover hover:opacity-90 transition-opacity" 
            />
          </div>
          
          {/* 우측 2x2 그리드 */}
          <div className="col-span-1 grid grid-rows-2 gap-2 h-full">
            {displayImages[0] && (
              <div className="relative h-full cursor-pointer" onClick={() => openModal(1)}>
                <img src={displayImages[0]} alt="Gallery 1" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
              </div>
            )}
            {displayImages[1] && (
              <div className="relative h-full cursor-pointer" onClick={() => openModal(2)}>
                <img src={displayImages[1]} alt="Gallery 2" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
              </div>
            )}
          </div>
          
          <div className="col-span-1 grid grid-rows-2 gap-2 h-full">
            {displayImages[2] && (
              <div className="relative h-full cursor-pointer" onClick={() => openModal(3)}>
                <img src={displayImages[2]} alt="Gallery 3" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
              </div>
            )}
            {displayImages[3] && (
              <div className="relative h-full cursor-pointer" onClick={() => openModal(4)}>
                <img src={displayImages[3]} alt="Gallery 4" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
                
                {/* 남은 사진이 있을 경우 표시 */}
                {remainingCount > 0 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                    <span className="text-white font-bold text-xl">+{remainingCount}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 데스크탑 위시리스트 버튼 */}
        <button 
          onClick={onWishlistToggle}
          className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow hover:scale-105 transition-transform"
        >
          <Heart 
            className={`w-5 h-5 ${isWishlisted ? 'fill-[#FF3B30] text-[#FF3B30]' : 'text-gray-800'}`} 
            strokeWidth={1.5}
          />
        </button>

        {/* 데스크탑 "사진 모두 보기" 버튼 */}
        <button 
          onClick={() => openModal(0)}
          className="absolute bottom-4 right-4 z-10 px-4 py-2 bg-white text-gray-900 text-sm font-bold rounded-lg shadow border border-gray-200 flex items-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <Grid className="w-4 h-4" />
          사진 모두 보기
        </button>
      </div>

      {/* =========================================
          2. 모바일 뷰 (~1024px)
      ========================================= */}
      <div className="lg:hidden relative w-full h-[280px] sm:h-[350px]">
        {/* 가로 스크롤 컨테이너 */}
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
        >
          {allImages.map((src, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
              <img src={src} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>

        {/* 모바일 하트 버튼 */}
        <button 
          onClick={onWishlistToggle}
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 rounded-full backdrop-blur-md"
        >
          <Heart 
            className={`w-5 h-5 ${isWishlisted ? 'fill-[#FF3B30] text-[#FF3B30]' : 'text-white'}`} 
            strokeWidth={1.5}
          />
        </button>

        {/* 모바일 인디케이터 */}
        <div className="absolute bottom-4 right-4 z-10 px-3 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-bold rounded-full">
          {currentIndex + 1} / {allImages.length}
        </div>
      </div>

      {/* =========================================
          3. 풀스크린 갤러리 모달
      ========================================= */}
      {shouldRender && createPortal(
        <div 
          className={`fixed inset-0 z-[200] flex flex-col pointer-events-auto transition-colors duration-300
            ${isAnimating ? 'bg-black' : 'bg-transparent'}
          `}
          onClick={closeModal}
          onTransitionEnd={handleTransitionEnd}
        >
          {/* 모달 콘텐츠 (페이드인) */}
          <div 
            className={`flex flex-col w-full h-full transition-opacity duration-300
              ${isAnimating ? 'opacity-100' : 'opacity-0'}
            `}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모달 헤더 */}
            <div className="flex items-center justify-between p-4 shrink-0 text-white">
              <div className="text-sm font-medium">
                {currentIndex + 1} / {allImages.length}
              </div>
              <div className="flex items-center gap-4">
                <button onClick={onWishlistToggle} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Heart 
                    className={`w-6 h-6 ${isWishlisted ? 'fill-[#FF3B30] text-[#FF3B30]' : 'text-white'}`} 
                    strokeWidth={1.5}
                  />
                </button>
                <button onClick={closeModal} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

          {/* 모달 이미지 뷰어 */}
          <div className="flex-1 relative flex items-center justify-center p-4">
            <img 
              src={allImages[currentIndex]} 
              alt={`Fullscreen view ${currentIndex + 1}`} 
              className="max-w-full max-h-full object-contain"
            />
            
            {/* 이전 버튼 */}
            <button 
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            
            {/* 다음 버튼 */}
            <button 
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
