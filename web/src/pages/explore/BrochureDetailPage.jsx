import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { Star, MapPin, MessageCircle, CalendarCheck, Share, Heart, ChevronLeft } from 'lucide-react';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import BrochureCard from '../../components/features/brochure/BrochureCard';
import BrochureGallery from '../../components/features/brochure/BrochureGallery';
import BrochureCTA from '../../components/features/brochure/BrochureCTA';
import ReviewListOverlay from '../../components/features/review/ReviewListOverlay';
import { useUiStore } from '../../stores/uiStore';
import BookingRequestSheet from '../../components/features/chat/BookingRequestSheet';
import GuideLicenseBadge from '../../components/features/guide/GuideLicenseBadge';
import { DUMMY_DATA as BROCHURES_DATA } from '../../mocks/brochuresData';

// 더미 데이터
const DUMMY_DATA_1 = {
  id: 1,
  title: '서울 강남 현지인 투어',
  region: '서울 강남구',
  thumbnail: 'https://picsum.photos/id/1040/800/600',
  images: [
    'https://picsum.photos/id/1015/600/400',
    'https://picsum.photos/id/1039/600/400',
    'https://picsum.photos/id/1044/600/400',
    'https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&q=80',
  ],
  onlineAvailable: true,
  offlineAvailable: true,
  onlinePrice: 50000,
  offlinePrice: 80000,
  responseHoursNote: '보통 밤 10시 이후엔 응답이 어려워요',
  content: `안녕하세요! 서울 강남 현지인 가이드입니다.
10년 거주 경험을 바탕으로 맛집과 핫플을 소개해 드립니다.

여행 스타일에 맞게 코스를 유동적으로 조율할 수 있습니다.
언제든 편하게 메시지 주세요!`,
  brochureRating: 4.8,
  brochureReviewCount: 24,
  guideRating: 4.5,
  guide: {
    id: 1,
    name: 'Tarma',
    profileImage: 'invalid-url',
    languages: [
      { name: '일본어', level: 5 },
      { name: '영어', level: 3 },
    ],
  },
  reviews: [
    // 검증용 - C3 moderation, 검증 후 정리
    {
      id: 1,
      type: 'brochure',
      reviewerName: '여행자1',
      reviewerImage: 'https://i.pravatar.cc/150?u=10',
      date: '2025.06.01',
      comment: '정말 좋았어요! 친절한 안내 감사합니다.',
      ratings: { 소통: 5, 친절도: 5, '정보 유용성': 4, '시간 준수': 5 },
      moderationStatus: 'reported',
    },
    // 검증용 - C3 moderation, 검증 후 정리
    {
      id: 2,
      type: 'brochure',
      reviewerName: 'TourLove',
      reviewerImage: 'https://i.pravatar.cc/150?u=11',
      date: '2025.05.28',
      comment: '알찬 시간이었습니다.',
      ratings: { 소통: 5, 친절도: 4, '정보 유용성': 5, '시간 준수': 5 },
      moderationStatus: 'blinded',
    }
  ]
};

const DUMMY_DATA_999 = {
  ...DUMMY_DATA_1,
  id: 999,
  title: '검증용 - 내 브로셔',
  guide: { // 검증용 - C1 배지, 검증 후 정리
    ...DUMMY_DATA_1.guide,
    id: 204,
    name: '가이드D',
  }
};

const RECOMMENDED_BROCHURES = [
  {
    id: 1,
    thumbnail: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=4',
    guideName: '정가이드',
    rating: 4.2,
    region: '서울 강남구',
    onlineAvailable: true,
    offlineAvailable: true,
    languages: [{ name: '일본어', level: 5 }],
    onlinePrice: 15000,
    offlinePrice: 20000,
  },
  {
    id: 102,
    thumbnail: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=600&auto=format&fit=crop',
    profileImage: 'https://i.pravatar.cc/150?u=2',
    guideName: '이동네',
    rating: 4.5,
    region: '서울 강남구',
    onlineAvailable: false,
    offlineAvailable: true,
    languages: [{ name: '중국어', level: 3 }],
    onlinePrice: null,
    offlinePrice: 35000,
  }
];

export default function BrochureDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { openModal } = useUiStore();

  const DUMMY_DATA = id === '999' ? DUMMY_DATA_999 : DUMMY_DATA_1;

  const guardBrochure = id === '999' 
    ? DUMMY_DATA_999 
    : (id === '1' ? DUMMY_DATA_1 : BROCHURES_DATA.find(b => String(b.id) === String(id)));

  const [activeTab, setActiveTab] = useState('overview');
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const [isReviewOverlayOpen, setIsReviewOverlayOpen] = useState(false);
  const [activeReviewTab, setActiveReviewTab] = useState('brochure');
  
  // 섹션 참조용 refs
  const overviewRef = useRef(null);
  const reviewRef = useRef(null);
  const locationRef = useRef(null);
  const guideRef = useRef(null);

  // 갤러리 섹션 inView 감지용 (서브네비 표시 기준)
  const { ref: galleryRef, inView: galleryInView } = useInView({
    threshold: 0,
    rootMargin: "-80px 0px 0px 0px" // 헤더 높이 등을 고려한 마진
  });

  useEffect(() => {
    if (!guardBrochure || guardBrochure.status === 'inactive') {
      alert('현재 볼 수 없는 브로셔입니다.');
      navigate('/explore', { replace: true });
    }
  }, [guardBrochure, navigate]);

  const scrollToSection = (sectionId, ref) => {
    setActiveTab(sectionId);
    if (ref.current) {
      // sticky header(64) + sub-nav(60) = 대략 120~130px 오프셋
      const yOffset = -130; 
      const y = ref.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const navItems = [
    { id: 'overview', label: '개요', ref: overviewRef },
    { id: 'reviews', label: '후기', ref: reviewRef },
    { id: 'location', label: '위치', ref: locationRef },
    { id: 'guide', label: '가이드', ref: guideRef },
  ];

  if (!guardBrochure || guardBrochure.status === 'inactive') return null;

  return (
    <div className="min-h-screen bg-white pb-32 lg:pb-12">
      {/* 0. 모바일 로컬 헤더 (Mobile Only) */}
      <div className={`lg:hidden fixed top-0 left-0 right-0 z-50 px-4 pt-safe h-14 flex items-center justify-between transition-colors duration-300 ${
        !galleryInView ? 'bg-white shadow-sm' : 'bg-transparent'
      }`}>
        <button onClick={() => navigate(-1)} className={`p-2 rounded-full transition-colors ${!galleryInView ? 'text-gray-900 hover:bg-gray-100' : 'bg-black/20 text-white backdrop-blur-sm'}`}>
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <button className={`p-2 rounded-full transition-colors ${!galleryInView ? 'text-gray-900 hover:bg-gray-100' : 'bg-black/20 text-white backdrop-blur-sm'}`}>
            <Share className="w-5 h-5" />
          </button>
          <button onClick={() => setIsWishlisted(!isWishlisted)} className={`p-2 rounded-full transition-colors ${!galleryInView ? 'text-gray-900 hover:bg-gray-100' : 'bg-black/20 text-white backdrop-blur-sm'}`}>
            <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`} strokeWidth={isWishlisted && !galleryInView ? 0 : 1.5} />
          </button>
        </div>
      </div>

      {/* 1. 이미지 갤러리 */}
      <div className="w-full max-w-7xl mx-auto lg:px-8 lg:pt-6" ref={galleryRef}>
        <BrochureGallery 
          thumbnail={DUMMY_DATA.thumbnail}
          images={DUMMY_DATA.images}
          isWishlisted={isWishlisted}
          onWishlistToggle={() => setIsWishlisted(!isWishlisted)}
        />
      </div>

      {/* 2. 서브 네비게이션 (Sticky) */}
      <div className={`sticky top-[56px] lg:top-[72px] z-40 bg-white border-b border-gray-200 transition-all duration-300 ${!galleryInView ? 'opacity-100 translate-y-0' : 'opacity-100 translate-y-0 lg:opacity-0 lg:-translate-y-4 lg:pointer-events-none'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id, item.ref)}
                className={`py-4 px-1 whitespace-nowrap text-sm font-bold border-b-2 transition-colors ${
                  activeTab === item.id ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-black'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. 메인 레이아웃 (좌측 컨텐츠 + 우측 CTA) */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 flex flex-col lg:flex-row gap-12 relative">
        
        {/* 좌측 콘텐츠 영역 */}
        <div className="flex-1 lg:max-w-[65%] w-full">
          {/* 타이틀 및 헤더 영역 */}
          <div className="mb-8" ref={overviewRef}>
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight pr-4">{DUMMY_DATA.title}</h1>
              <div className="flex items-center gap-2 lg:hidden shrink-0">
                <button className="p-2 bg-gray-50 rounded-full hover:bg-gray-100"><Share className="w-5 h-5 text-gray-700" /></button>
                <button onClick={() => setIsWishlisted(!isWishlisted)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100">
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#FF3B30] text-[#FF3B30]' : 'text-gray-700'}`} />
                </button>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 font-medium">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-[#F5A623] fill-[#F5A623]" />
                <span className="text-gray-900 font-bold">{DUMMY_DATA.brochureRating}</span>
                <span className="underline cursor-pointer hover:text-gray-900">후기 {DUMMY_DATA.brochureReviewCount}개</span>
              </div>
              <span>·</span>
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span className="underline cursor-pointer hover:text-gray-900">{DUMMY_DATA.region}</span>
              </div>
              <span>·</span>
              <button
                onClick={() => openModal('report', { subjectType: 'brochure', subjectId: id || DUMMY_DATA.id })}
                className="text-xs text-gray-400 hover:text-red-500 underline transition-colors"
              >
                부적절 요청 신고
              </button>
            </div>
          </div>

          <hr className="my-8 border-gray-100" />

          {/* 가이드 요약 영역 */}
          <div 
            className="flex items-center gap-4 mb-8 cursor-pointer hover:bg-gray-50 p-2 -ml-2 rounded-xl transition-colors w-fit"
            onClick={() => navigate(`/users/${DUMMY_DATA.guide.id}`)}
          >
            <ImageWithFallback src={DUMMY_DATA.guide.profileImage} alt={DUMMY_DATA.guide.name} fallbackType="avatar" initial={DUMMY_DATA.guide.name} className="w-14 h-14 rounded-full object-cover bg-gray-100" />
            <div>
              <div className="flex flex-col items-start gap-1">
                <h3 className="font-bold text-lg text-gray-900">{DUMMY_DATA.guide.name} 가이드</h3>
                <GuideLicenseBadge userId={DUMMY_DATA.guide.id} />
              </div>
              <div className="text-sm text-gray-500 mt-1">
                언어: {DUMMY_DATA.guide.languages.map(l => l.name).join(', ')}
              </div>
            </div>
          </div>

          <hr className="my-8 border-gray-100" />

          {/* 소개 영역 */}
          <div className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4">브로셔 소개</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {DUMMY_DATA.content}
            </p>
          </div>

          <hr className="my-8 border-gray-100" />

          {/* 후기 섹션 */}
          <div className="mb-12" ref={reviewRef}>
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-6 h-6 text-[#F5A623] fill-[#F5A623]" />
              <h2 className="text-2xl font-bold text-gray-900">
                {DUMMY_DATA.brochureRating} · 후기 {DUMMY_DATA.brochureReviewCount}개
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {DUMMY_DATA.reviews.map(review => (
                <div key={review.id} className="flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <ImageWithFallback src={review.reviewerImage} alt={review.reviewerName} fallbackType="avatar" initial={review.reviewerName} className="w-10 h-10 rounded-full" />
                    <div>
                      <div className="font-bold text-gray-900">{review.reviewerName}</div>
                      <div className="text-xs text-gray-500">{review.date}</div>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
            <button 
              onClick={() => {
                setActiveReviewTab('brochure');
                setIsReviewOverlayOpen(true);
              }}
              className="px-6 py-3 border border-black rounded-xl font-bold hover:bg-gray-50 transition-colors w-full md:w-auto"
            >
              후기 모두 보기
            </button>
          </div>

          <hr className="my-8 border-gray-100" />

          {/* 위치 섹션 */}
          <div className="mb-12" ref={locationRef}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">위치</h2>
            <div className="w-full h-[300px] bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 mb-4 font-medium border border-gray-200">
              지도 API 연동 영역
            </div>
            <h3 className="font-bold text-gray-900">{DUMMY_DATA.region}</h3>
            <p className="text-gray-600 text-sm mt-1">상세 미팅 위치는 예약 후 호스트와 조율할 수 있습니다.</p>
          </div>

          <hr className="my-8 border-gray-100" />

          {/* 가이드 섹션 */}
          <div className="mb-12" ref={guideRef}>
            <h2 className="text-xl font-bold text-gray-900 mb-6">가이드 소개</h2>
            <div className="flex items-center gap-4 mb-6">
              <ImageWithFallback src={DUMMY_DATA.guide.profileImage} alt={DUMMY_DATA.guide.name} fallbackType="avatar" initial={DUMMY_DATA.guide.name} className="w-16 h-16 rounded-full object-cover bg-gray-100" />
              <div>
                <h2 className="text-xl font-bold text-gray-900">{DUMMY_DATA.guide.name}</h2>
                <div className="text-gray-500 text-sm mt-1">
                  가입일: 2024년 1월
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6 mb-6 text-gray-900">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#F5A623] fill-[#F5A623]" />
                <span className="font-bold">{DUMMY_DATA.guideRating}</span>
                <span className="text-sm text-gray-600">(리뷰 42개)</span>
              </div>
            </div>
            <button 
              onClick={() => navigate(`/users/${DUMMY_DATA.guide.id}`)}
              className="px-6 py-3 border border-black rounded-xl font-bold hover:bg-gray-50 transition-colors w-full md:w-auto"
            >
              가이드 프로필 보기
            </button>
          </div>

        </div>

        {/* 우측 CTA 위젯 영역 (Desktop Sticky) */}
        <BrochureCTA 
          brochureId={id || DUMMY_DATA.id}
          guideId={DUMMY_DATA.guide.id}
          onlineAvailable={DUMMY_DATA.onlineAvailable}
          offlineAvailable={DUMMY_DATA.offlineAvailable}
          onlinePrice={DUMMY_DATA.onlinePrice}
          offlinePrice={DUMMY_DATA.offlinePrice}
          responseHoursNote={DUMMY_DATA.responseHoursNote}
        />
      </div>

      {/* 4. 같은 지역 추천 브로셔 */}
      <div className="bg-gray-50 py-12 mt-8 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">{DUMMY_DATA.region}의 다른 추천 투어</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-10">
            {RECOMMENDED_BROCHURES.map(brochure => (
              <BrochureCard 
                key={brochure.id}
                thumbnail={brochure.thumbnail}
                profileImage={brochure.profileImage}
                guideName={brochure.guideName}
                rating={brochure.rating}
                region={brochure.region}
                onlineAvailable={brochure.onlineAvailable}
                offlineAvailable={brochure.offlineAvailable}
                languages={brochure.languages}
                onlinePrice={brochure.onlinePrice}
                offlinePrice={brochure.offlinePrice}
              />
            ))}
          </div>
        </div>
      </div>
      
      {/* 5. 후기 전체보기 오버레이 */}
      <ReviewListOverlay 
        isOpen={isReviewOverlayOpen}
        onClose={() => setIsReviewOverlayOpen(false)}
        initialTab={activeReviewTab}
        brochureId={id || DUMMY_DATA.id}
        subjectType="brochure"
        subjectId={id || DUMMY_DATA.id}
      />
    </div>
  );
}
