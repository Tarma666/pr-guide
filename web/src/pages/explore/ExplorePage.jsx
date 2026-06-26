import React, { useState, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import BrochureCard from '../../components/features/brochure/BrochureCard';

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
  }
];

export default function ExplorePage() {
  const { t } = useTranslation();
  const [items, setItems] = useState(DUMMY_DATA);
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

  return (
    <div className="flex flex-col min-h-screen bg-background pb-10">


      {/* 4. 카드 그리드 (BrochureCard 컴포넌트) */}
      <div className="px-4 mt-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-8">
          {items.map((item) => (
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
        <span className="text-gray-400 text-sm">추가 목록 불러오는 중...</span>
      </div>

    </div>
  );
}
