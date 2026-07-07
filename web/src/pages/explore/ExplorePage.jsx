import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import BrochureCard from '../../components/features/brochure/BrochureCard';
import { BROCHURE_THEMES } from '../../constants/themes';
import { useThemeFilterStore } from '../../stores/useThemeFilterStore';

const MIN_BROCHURES_FOR_THEME_SECTION = 2;

const DUMMY_DATA = [
  {
    id: 1,
    thumbnail: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=1',
    guideName: '김타르마',
    rating: 4.8,
    region: '서울 강남구',
    onlineAvailable: true,
    offlineAvailable: false,
    languages: [{ name: '영어', level: 5 }, { name: '일본어', level: 2 }],
    onlinePrice: 20000,
    offlinePrice: null,
    themes: ['맛집/로컬푸드', '야경/사진'],
    itinerary: { 1: [] }
  },
  {
    id: 2,
    thumbnail: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=2',
    guideName: '이동네',
    rating: 4.5,
    region: '부산 해운대구',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '중국어', level: 3 }],
    onlinePrice: null,
    offlinePrice: 35000,
    themes: ['맛집/로컬푸드', '골목길/동네산책'],
    itinerary: { 1: [], 2: [] }
  },
  {
    id: 3,
    thumbnail: 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=3',
    guideName: '박로컬',
    rating: 5.0,
    region: '제주 서귀포시',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '영어', level: 4 }],
    onlinePrice: 25000,
    offlinePrice: 30000,
    themes: ['자연/아웃도어', '카페/디저트'],
    itinerary: { 1: [], 2: [], 3: [] }
  },
  {
    id: 4,
    thumbnail: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=4',
    guideName: '정가이드',
    rating: 4.2,
    region: '서울 마포구',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '일본어', level: 5 }],
    onlinePrice: 15000,
    offlinePrice: 20000,
    themes: ['골목길/동네산책', '카페/디저트'],
    itinerary: { 1: [], 2: [], 3: [], 4: [] }
  },
  {
    id: 5,
    thumbnail: 'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=5',
    guideName: '최오사카',
    rating: 4.9,
    region: '일본 오사카',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '일본어', level: 5 }],
    onlinePrice: null,
    offlinePrice: 40000,
    themes: ['전통시장', '쇼핑'],
    itinerary: { 1: [] }
  },
  {
    id: 6,
    thumbnail: 'https://images.unsplash.com/photo-1533050487297-09b450131914?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=6',
    guideName: 'Kim NewYork',
    rating: 4.7,
    region: '미국 뉴욕',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '영어', level: 5 }, { name: '스페인어', level: 2 }],
    onlinePrice: 30000,
    offlinePrice: 50000,
    themes: ['야경/사진', '역사/전통'],
    itinerary: { 1: [], 2: [], 3: [] }
  },
  {
    id: 7,
    thumbnail: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=7',
    guideName: '이방콕',
    rating: 4.6,
    region: '태국 방콕',
    onlineAvailable: true,
    offlineAvailable: false,
    languages: [{ name: '태국어', level: 4 }],
    onlinePrice: 18000,
    offlinePrice: null,
    themes: ['전통시장', '자연/아웃도어'],
    itinerary: { 1: [], 2: [] }
  },
  {
    id: 8,
    thumbnail: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=8',
    guideName: '조파리',
    rating: 4.3,
    region: '프랑스 파리',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '프랑스어', level: 3 }, { name: '영어', level: 4 }],
    onlinePrice: null,
    offlinePrice: 45000,
    themes: ['역사/전통', 'K-컬처'],
    itinerary: { 1: [], 2: [], 3: [], 4: [], 5: [] }
  },
  {
    id: 9,
    thumbnail: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=9',
    guideName: '홍길동',
    rating: 4.8,
    region: '서울 종로구',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '영어', level: 4 }],
    onlinePrice: 20000,
    offlinePrice: 30000,
    themes: ['K-컬처', '쇼핑'],
    itinerary: { 1: [] }
  },
  {
    id: 10,
    thumbnail: 'https://images.unsplash.com/photo-1444723121867-7a241cbca8a1?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=10',
    guideName: '강호동',
    rating: 4.6,
    region: '부산 중구',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '일본어', level: 4 }],
    onlinePrice: null,
    offlinePrice: 25000,
    themes: ['야경/사진', '맛집/로컬푸드'],
    itinerary: { 1: [], 2: [] }
  },
  {
    id: 11,
    thumbnail: 'https://images.unsplash.com/photo-1549420078-7b9c9f6a7cfb?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=11',
    guideName: '유재석',
    rating: 4.9,
    region: '제주 제주시',
    onlineAvailable: true,
    offlineAvailable: false,
    languages: [{ name: '영어', level: 5 }],
    onlinePrice: 20000,
    offlinePrice: null,
    themes: ['자연/아웃도어', '전통시장'],
    itinerary: { 1: [], 2: [], 3: [] }
  },
  {
    id: 12,
    thumbnail: 'https://images.unsplash.com/photo-1490604001847-b712b0c2f967?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=12',
    guideName: '신동엽',
    rating: 4.5,
    region: '인천 연수구',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '중국어', level: 3 }],
    onlinePrice: 15000,
    offlinePrice: 35000,
    themes: ['카페/디저트', '골목길/동네산책'],
    itinerary: { 1: [], 2: [], 3: [], 4: [] }
  },
  {
    id: 13,
    thumbnail: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=13',
    guideName: '김수현',
    rating: 4.7,
    region: '대구 수성구',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '영어', level: 2 }],
    onlinePrice: null,
    offlinePrice: 40000,
    themes: ['역사/전통', 'K-컬처'],
    itinerary: { 1: [] }
  },
  {
    id: 14,
    thumbnail: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=14',
    guideName: '송중기',
    rating: 4.9,
    region: '서울 용산구',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '일본어', level: 5 }, { name: '영어', level: 3 }],
    onlinePrice: 30000,
    offlinePrice: 50000,
    themes: ['쇼핑', '골목길/동네산책'],
    itinerary: { 1: [], 2: [], 3: [] }
  },
  {
    id: 15,
    thumbnail: 'https://images.unsplash.com/photo-1513622470522-26c31154f3b7?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=15',
    guideName: '박보검',
    rating: 4.8,
    region: '광주 동구',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '프랑스어', level: 4 }],
    onlinePrice: null,
    offlinePrice: 30000,
    themes: ['전통시장', '자연/아웃도어'],
    itinerary: { 1: [], 2: [] }
  }
];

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
    if (appliedRegion && !item.region.includes(appliedRegion)) return false;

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
                      rating={item.rating}
                      region={item.region}
                      onlineAvailable={item.onlineAvailable}
                      offlineAvailable={item.offlineAvailable}
                      languages={item.languages}
                      onlinePrice={item.onlinePrice}
                      offlinePrice={item.offlinePrice}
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
              rating={item.rating}
              region={item.region}
              onlineAvailable={item.onlineAvailable}
              offlineAvailable={item.offlineAvailable}
              languages={item.languages}
              onlinePrice={item.onlinePrice}
              offlinePrice={item.offlinePrice}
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
