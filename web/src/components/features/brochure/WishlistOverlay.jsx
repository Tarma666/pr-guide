import React, { useEffect } from 'react';
import { useUiStore } from '../../../stores/uiStore';
import { useWishlistStore } from '../../../stores/useWishlistStore';
import { DUMMY_DATA } from '../../../mocks/brochuresData';
import BrochureCard from './BrochureCard';
import { X, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function WishlistOverlay() {
  const { modal, closeModal } = useUiStore();
  const { wishlistedBrochureIds, toggleWishlist, isWishlisted } = useWishlistStore();
  const navigate = useNavigate();

  // Handle ESC to close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    if (modal.isOpen && modal.type === 'wishlist') {
      window.addEventListener('keydown', handleEsc);
      // body scroll lock
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'auto';
    };
  }, [modal.isOpen, modal.type, closeModal]);

  if (!modal.isOpen || modal.type !== 'wishlist') return null;

  // 더미 데이터에서 찜한 브로셔만 필터링
  // 최신순 정렬은 실제 API 연동 시 createdAt으로 정렬되겠지만 현재는 저장된 순서를 최신이라고 가정하고 reverse
  const wishlistedItems = DUMMY_DATA.filter(item => wishlistedBrochureIds.includes(item.id))
    .sort((a, b) => wishlistedBrochureIds.indexOf(b.id) - wishlistedBrochureIds.indexOf(a.id));

  return (
    <div className="fixed inset-0 z-[100] flex justify-end lg:justify-center lg:items-center bg-black/40 backdrop-blur-sm transition-opacity">
      {/* 백그라운드 클릭 시 닫기 (PC에서만 적용) */}
      <div className="absolute inset-0 hidden lg:block" onClick={closeModal} />
      
      {/* 오버레이 패널 */}
      <div className="relative w-full h-full lg:h-[85vh] lg:max-h-[800px] lg:max-w-[960px] bg-white lg:rounded-2xl shadow-2xl flex flex-col transform transition-transform duration-300 translate-x-0">
        
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            {/* 모바일 뒤로가기 */}
            <button onClick={closeModal} className="lg:hidden p-1 -ml-1">
              <ChevronLeft className="w-6 h-6 text-gray-800" />
            </button>
            <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
              찜한 브로셔 <span className="text-[#F5A623]">{wishlistedItems.length}</span>개
            </h2>
          </div>
          
          {/* PC 닫기 버튼 */}
          <button 
            onClick={closeModal}
            className="hidden lg:flex p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* 컨텐츠 영역 */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 bg-[#fcfcfc]">
          {wishlistedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center pb-20">
              <p className="text-gray-500 font-medium mb-6 text-lg">아직 찜한 브로셔가 없어요.<br/>마음에 드는 브로셔를 찜해보세요.</p>
              <button 
                onClick={() => {
                  closeModal();
                  navigate('/explore');
                }}
                className="bg-[#F5A623] hover:bg-orange-500 text-white px-6 py-3 rounded-xl font-bold transition-colors"
              >
                브로셔 탐색하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 gap-y-8">
              {wishlistedItems.map(item => (
                <BrochureCard 
                  key={item.id}
                  id={item.id}
                  thumbnail={item.thumbnail}
                  profileImage={item.profileImage}
                  guideName={item.guideName}
                  rating={item.rating}
                  region={item.region}
                  onlineAvailable={item.onlineAvailable}
                  offlineAvailable={item.offlineAvailable}
                  languages={item.languages}
                  themes={item.themes}
                  onlinePrice={item.onlinePrice}
                  offlinePrice={item.offlinePrice}
                  status={item.status || 'active'}
                  isWishlisted={isWishlisted(item.id)}
                  onWishlistToggle={() => toggleWishlist(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
