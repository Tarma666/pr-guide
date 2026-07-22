import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import BrochureCard from '../../components/features/brochure/BrochureCard';
import { BROCHURE_THEMES } from '../../constants/themes';
import { useThemeFilterStore } from '../../stores/useThemeFilterStore';
import { useWishlistStore } from '../../stores/useWishlistStore';

const MIN_BROCHURES_FOR_THEME_SECTION = 2;

import { DUMMY_DATA } from '../../mocks/brochuresData';

export default function ExplorePage() {
  const { t } = useTranslation();
  const [items, setItems] = useState(DUMMY_DATA);
  const { 
    appliedThemes, 
    appliedRegion, 
    appliedDays, 
    appliedMode, 
    appliedLanguage, 
    applyThemeImmediately 
  } = useThemeFilterStore();
  const { isWishlisted, toggleWishlist } = useWishlistStore();
  const gridRef = useRef(null);

  const { ref, inView } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    if (inView) {
      // 무한 스크롤: 스크롤이 하단에 닿으면 더미 데이터를 계속 추가
      const timeout = setTimeout(() => {
        setItems(prev => [
          ...prev, 
          ...DUMMY_DATA.map(item => ({ ...item, id: prev.length + item.id }))
        ]);
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [inView]);

  const handleSeeAll = (theme) => {
    if (!appliedThemes.includes(theme)) {
      applyThemeImmediately(theme);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check if any filter criteria (including region, duration, mode, language, or themes) is applied
  const isFilterActive = 
    appliedThemes.length > 0 || 
    appliedRegion || 
    appliedDays || 
    (appliedMode.online && !appliedMode.offline) || 
    (!appliedMode.online && appliedMode.offline) || 
    appliedLanguage;

  const filteredItems = items.filter(item => {
    // 1. Region filter
    if (appliedRegion && !(item.region.includes(appliedRegion) || appliedRegion.includes(item.region))) return false;

    // 2. Days filter
    if (appliedDays) {
      const dayCount = item.itinerary ? Object.keys(item.itinerary).length : 0;
      if (appliedDays === '4plus' && dayCount < 4) return false;
      if (appliedDays !== '4plus' && dayCount !== appliedDays) return false;
    }

    // 3. Mode filter
    if (appliedMode.online && !appliedMode.offline) {
      if (!item.onlineAvailable) return false;
    }
    if (!appliedMode.online && appliedMode.offline) {
      if (!item.offlineAvailable) return false;
    }

    // 4. Language filter
    if (appliedLanguage) {
      if (!item.languages.some(lang => lang.name === appliedLanguage)) return false;
    }

    // 5. Themes filter
    if (appliedThemes.length > 0) {
      if (!appliedThemes.some(t => item.themes.includes(t))) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col min-h-screen bg-background pb-10">

      {/* 1. 테마별 추천 섹션 */}
      {!isFilterActive && (
        <div className="flex flex-col gap-10 mt-6">
          {BROCHURE_THEMES.map(theme => {
            const themeItems = items.filter(item => item.themes.includes(theme)).slice(0, 5);
            if (themeItems.length < MIN_BROCHURES_FOR_THEME_SECTION) return null;
            return (
              <section key={theme} className="flex flex-col gap-4">
                <div className="flex items-center justify-between px-4">
                  <h2 className="text-xl font-bold text-gray-900">{theme}</h2>
                  <button 
                    onClick={() => handleSeeAll(theme)}
                    className="flex items-center text-sm font-semibold text-gray-500 hover:text-gray-800"
                  >
                    전체보기 <ChevronRight size={16} />
                  </button>
                </div>
                {/* 모든 브로셔 래퍼와 동일한 그리드 적용 */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-8 px-4 pb-4">
                  {themeItems.slice(0, 4).map(item => (
                    <BrochureCard 
                      key={item.id}
                      thumbnail={item.thumbnail}
                      profileImage={item.profileImage}
                      guideName={item.guideName}
                      guideId={item.guideId}
                      rating={item.rating}
                      region={item.region}
                      onlineAvailable={item.onlineAvailable}
                      offlineAvailable={item.offlineAvailable}
                      languages={item.languages}
                      onlinePrice={item.onlinePrice}
                      offlinePrice={item.offlinePrice}
                      status={item.status || 'active'}
                      isWishlisted={isWishlisted(item.id)}
                      onWishlistToggle={() => toggleWishlist(item.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 2. 카드 그리드 (BrochureCard 컴포넌트) */}
      <div className={`px-4 ${isFilterActive ? 'mt-6' : 'mt-10 border-t border-gray-100 pt-8'}`} ref={gridRef}>
        {!isFilterActive && (
          <h2 className="text-xl font-bold text-gray-900 mb-6">모든 브로셔</h2>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-8">
          {filteredItems.map((item) => (
            <BrochureCard 
              key={item.id}
              thumbnail={item.thumbnail}
              profileImage={item.profileImage}
              guideName={item.guideName}
              guideId={item.guideId}
              rating={item.rating}
              region={item.region}
              onlineAvailable={item.onlineAvailable}
              offlineAvailable={item.offlineAvailable}
              languages={item.languages}
              onlinePrice={item.onlinePrice}
              offlinePrice={item.offlinePrice}
              status={item.status || 'active'}
              isWishlisted={isWishlisted(item.id)}
              onWishlistToggle={() => toggleWishlist(item.id)}
            />
          ))}
        </div>
      </div>

      {/* Infinite Scroll Trigger */}
      <div ref={ref} className="h-20 flex items-center justify-center mt-6">
        {filteredItems.length > 0 ? (
          <span className="text-gray-400 text-sm">추가 목록 불러오는 중...</span>
        ) : (
          <span className="text-gray-400 text-sm">조건에 맞는 브로셔가 없습니다.</span>
        )}
      </div>

    </div>
  );
}
