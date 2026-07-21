import React from 'react';
import { Star, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useUiStore } from '../../../stores/uiStore';
import { useAuthStore } from '../../../stores/authStore';
import ImageWithFallback from '../../common/ImageWithFallback';
import GuideLicenseBadge from '../guide/GuideLicenseBadge';

export default function BrochureCard({
  id = 1,
  thumbnail = 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=600&auto=format&fit=crop',
  profileImage = 'https://i.pravatar.cc/150?u=1',
  guideName = '김타르마',
  guideId,
  rating = 4.8,
  region = '서울 강남구',
  onlineAvailable = true,
  offlineAvailable = false,
  languages = [
    { name: '영어', level: 5 },
    { name: '일본어', level: 2 },
  ],
  themes = ['맛집/로컬푸드', '나만의골목투어'],
  onlinePrice = 20000,
  offlinePrice = null,
  isWishlisted = false,
  status = 'active',
  onWishlistToggle,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const { openModal } = useUiStore();

  const handleHeartClick = (e) => {
    e.stopPropagation(); // 카드 클릭(상세 이동) 방지
    if (!isLoggedIn) {
      openModal('auth', { mode: 'login' });
      return;
    }
    if (onWishlistToggle) {
      onWishlistToggle();
    }
  };

  const handleCardClick = () => {
    if (status === 'inactive') return;
    navigate(`/explore/${id}`);
  };

  // 4. 언어 레벨에 따른 점 색상 (Hex 코드 기준)
  const getLanguageDotColor = (level) => {
    if (level <= 2) return 'bg-[#f97316]'; // 주황색
    if (level === 3) return 'bg-[#eab308]'; // 노란색
    return 'bg-[#22c55e]'; // 초록색
  };

  // 5. 가격 표시 로직 (온라인 우선)
  const displayPrice = onlineAvailable && onlinePrice != null ? onlinePrice : offlinePrice;

  return (
    <div 
      onClick={handleCardClick} 
      className={`flex flex-col gap-2 group ${status === 'inactive' ? 'opacity-50 cursor-default' : 'cursor-pointer'}`}
    >
      {/* 1. 썸네일 & 지역 배지 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-100">
        <ImageWithFallback
          src={thumbnail}
          fallbackType="thumbnail"
          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm">
          {region}
        </div>
        {status === 'inactive' && (
          <div className="absolute bottom-2 right-2 bg-gray-600 text-white text-xs px-2 py-1 rounded-md font-medium backdrop-blur-sm">
            현재 예약 불가
          </div>
        )}
        
        {/* 하트(위시리스트) 버튼 */}
        <button 
          onClick={handleHeartClick}
          className="absolute top-3 right-3 z-10 p-1 hover:scale-110 active:scale-95 transition-transform"
        >
          <Heart 
            className={`w-6 h-6 ${
              isWishlisted 
                ? 'fill-[#FF3B30] text-[#FF3B30]' 
                : 'fill-black/30 text-white'
            }`} 
            strokeWidth={1.5}
          />
        </button>
      </div>

      {/* 2. 프로필 & 이름 & 별점 */}
      <div className="flex flex-col mt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <ImageWithFallback
              src={profileImage}
              alt={guideName}
              fallbackType="avatar"
              className="w-6 h-6 rounded-full object-cover bg-gray-200 shrink-0"
            />
            <span className="font-medium text-sm truncate">{guideName}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-4 h-4 fill-[#F5A623] text-[#F5A623]" />
            <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
          </div>
        </div>
        <div className="mt-1">
          <GuideLicenseBadge userId={guideId} className="scale-90 origin-left" />
        </div>
      </div>

      {/* 3. 온라인/오프라인 배지 */}
      <div className="flex flex-wrap items-center gap-2 mt-1">
        {onlineAvailable && (
          <span className="bg-[#FFF4E0] text-[#B86E0A] text-[10px] font-bold px-2 py-0.5 rounded-sm">
            {t('badge.online')}
          </span>
        )}
        {offlineAvailable && (
          <span className="bg-[#F7EDD8] text-[#2C2010] text-[10px] font-bold px-2 py-0.5 rounded-sm">
            {t('badge.offline')}
          </span>
        )}
      </div>

      {/* 4. 언어 태그 */}
      {languages && languages.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-0.5">
          {languages.map((lang, idx) => (
            <div key={idx} className="flex items-center gap-1 text-xs text-gray-600">
              <span className={`w-1.5 h-1.5 rounded-full ${getLanguageDotColor(lang.level)}`}></span>
              {lang.name}
            </div>
          ))}
        </div>
      )}

      {/* 5. 테마 태그 */}
      {themes && themes.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {themes.slice(0, 3).map((theme, idx) => (
            <span 
              key={idx} 
              className="bg-[#F7EDD8] text-[#2C2010] text-[12px] px-2 py-1 rounded-full"
            >
              {theme}
            </span>
          ))}
        </div>
      )}

      {/* 6. 가격 */}
      <div className="mt-1">
        <span className="font-bold text-lg">
          ₩{displayPrice?.toLocaleString() || 0}
        </span>
        <span className="text-sm font-normal text-gray-500"> / 시간~</span>
      </div>
    </div>
  );
}
