import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useInView } from 'react-intersection-observer';
import { ChevronLeft, X, Star } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';
import ImageWithFallback from '../../common/ImageWithFallback';
import { useUiStore } from '../../../stores/uiStore';
import { isBlinded, isRemoved, canReport } from '../../../utils/reviewModeration';

// --- 더미 데이터 생성기 ---
export const generateDummyReviews = (type, count) => {
  const names = ['김여행', '박투어', '이설렘', '최행복', '정가이드바라기', 'TourLove', 'HappyTraveler', 'Wanderlust', 'JejuLover', 'BusanFan'];
  const comments = [
    '정말 좋았어요! 친절한 안내 감사합니다.',
    '알찬 시간이었습니다. 다음에도 또 이용하고 싶어요.',
    '최고의 투어! 적극 추천합니다.',
    '기대 이상이었습니다. 사진도 예쁘게 잘 찍어주셨어요.',
    '설명을 너무 재미있게 해주셔서 시간 가는 줄 몰랐습니다.',
    '조금 피곤하긴 했지만 만족스러운 하루였어요.',
    '코스가 정말 알차게 구성되어 있습니다.',
    '현지인만 아는 꿀팁들을 많이 얻어갑니다!',
    '가족들과 함께했는데 모두가 만족했습니다.',
    '혼자 왔는데도 뻘쭘하지 않게 잘 챙겨주셔서 감사합니다.'
  ];
  
  return Array.from({ length: count }, (_, i) => {
    const isBrochure = type === 'brochure';
    const c1 = Math.floor(Math.random() * 2) + 4; // 4~5
    const c2 = Math.floor(Math.random() * 2) + 4;
    const c3 = Math.floor(Math.random() * 3) + 3; // 3~5
    const c4 = Math.floor(Math.random() * 2) + 4;
    
    const overall = ((c1 + c2 + c3 + c4) / 4).toFixed(1);
    
    const categories = isBrochure 
      ? [
          { name: '소통', score: c1 },
          { name: '친절도', score: c2 },
          { name: '정보 유용성', score: c3 },
          { name: '시간 준수', score: c4 }
        ]
      : [
          { name: '소통', score: c1 },
          { name: '친절도', score: c2 },
          { name: '전문성', score: c3 },
          { name: '신뢰도', score: c4 }
        ];

    // 검증용 - C3 moderation, 검증 후 정리
    let modStatus = 'visible';
    if (i === 1) modStatus = 'reported';
    if (i === 2) modStatus = 'blinded';

    return {
      id: `${type}-${i}`,
      reviewerName: names[Math.floor(Math.random() * names.length)],
      reviewerImage: i % 2 === 0 ? 'invalid-url' : `https://i.pravatar.cc/150?u=${type}${i}`,
      date: `2025.0${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 28) + 1}`,
      overallRating: Number(overall),
      categoryRatings: categories,
      comment: comments[Math.floor(Math.random() * comments.length)],
      moderationStatus: modStatus,
    };
  }).sort((a, b) => new Date(b.date) - new Date(a.date)); // 최신순 (더미 정렬)
};

export const DUMMY_BROCHURE_REVIEWS = generateDummyReviews('brochure', 25);
export const DUMMY_GUIDE_REVIEWS = generateDummyReviews('guide', 18);

// --- 서브 컴포넌트: 리뷰 카드 ---
export const ReviewCard = ({ review }) => {
  const { openModal } = useUiStore();
  const blinded = isBlinded(review);

  return (
    <div className="flex flex-col border-b border-gray-100 py-6 last:border-0">
      <div className="flex items-center gap-3 mb-3">
        <ImageWithFallback src={review.reviewerImage} alt={review.reviewerName} fallbackType="avatar" initial={review.reviewerName} className="w-10 h-10 rounded-full object-cover bg-gray-100" />
        <div className="flex-1">
          <div className="font-bold text-gray-900 text-sm">{review.reviewerName}</div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">{review.date}</span>
            {canReport(review) && (
              <button
                onClick={() => {
                  // C3 mock: 신고 로그만, 상태전이는 서버/admin
                  const reviewId = review.id || review.reviewerName;
                  openModal('report', {
                    subjectType: 'review',
                    subjectId: reviewId,
                    onConfirm: (reason) => {
                      // C3 mock: 신고 로그만, 상태전이는 서버/admin
                      console.log('[ReviewReport]', { reviewId, reason });
                    }
                  });
                }}
                className="text-xs text-gray-400 hover:text-red-500 underline transition-colors"
              >
                신고
              </button>
            )}
          </div>
        </div>
        {!blinded && (
          <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 text-[#F5A623] fill-[#F5A623]" />
            <span className="font-extrabold text-[#F5A623] text-sm">{review.overallRating.toFixed(1)}</span>
          </div>
        )}
      </div>
      
      {blinded ? (
        <div className="bg-gray-100 p-3 rounded-lg text-xs text-gray-500 font-medium">
          임시조치된 리뷰입니다.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 text-[11px] text-gray-600 mb-3">
            {review.categoryRatings.map((cat, idx) => (
              <span key={idx} className="bg-gray-50 px-2 py-1 rounded-md border border-gray-100 font-medium">
                {cat.name} <span className="text-[#F5A623] font-bold ml-0.5">{cat.score}</span>
              </span>
            ))}
          </div>

          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {review.comment}
          </p>
        </>
      )}
    </div>
  );
};

// --- 메인 오버레이 컴포넌트 ---
export default function ReviewListOverlay({ isOpen, onClose, initialTab = 'brochure', brochureId, subjectType = 'brochure', subjectId }) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTab, setActiveTab] = useState(subjectType === 'guide' ? 'guide' : initialTab);
  const scrollRef = useRef(null);
  useScrollLock(isOpen);
  
  // 무한 스크롤 상태
  const [displayCount, setDisplayCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const { ref: observerRef, inView } = useInView({ threshold: 0.1 });

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setActiveTab(subjectType === 'guide' ? 'guide' : initialTab);
      setDisplayCount(10);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
    } else {
      setIsAnimating(false);
    }
  }, [isOpen, initialTab, subjectType]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  // 무한 스크롤 시뮬레이션
  const currentTotalData = activeTab === 'brochure' ? DUMMY_BROCHURE_REVIEWS : DUMMY_GUIDE_REVIEWS;
  const currentDisplayData = currentTotalData.slice(0, displayCount);
  const hasMore = displayCount < currentTotalData.length;

  useEffect(() => {
    if (inView && hasMore && !isLoading) {
      setIsLoading(true);
      // 더미 로딩 지연 (API 통신 시뮬레이션)
      setTimeout(() => {
        setDisplayCount(prev => prev + 10);
        setIsLoading(false);
      }, 500);
    }
  }, [inView, hasMore, isLoading]);

  // 탭 변경 시 리스트 초기화 및 스크롤 최상단 이동
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setDisplayCount(10);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  if (!shouldRender) return null;

  // 카테고리별 평균 계산
  const avgScores = {
    brochure: [
      { name: '소통', score: '4.8' },
      { name: '친절도', score: '4.9' },
      { name: '정보 유용성', score: '4.7' },
      { name: '시간 준수', score: '4.9' },
    ],
    guide: [
      { name: '소통', score: '4.9' },
      { name: '친절도', score: '5.0' },
      { name: '전문성', score: '4.8' },
      { name: '신뢰도', score: '4.9' },
    ]
  };

  return createPortal(
    <>
      {/* PC 백드롭 딤 처리 */}
      <div 
        className={`hidden lg:block fixed inset-0 z-[150] transition-colors duration-300 pointer-events-auto
          ${isAnimating ? 'bg-black/50' : 'bg-transparent'}
        `}
        onClick={onClose}
        onTransitionEnd={handleTransitionEnd}
      />
      
      {/* 메인 컨테이너 (모바일: 슬라이드인, PC: 중앙 팝업) */}
      <div 
        className={`fixed inset-0 lg:inset-auto lg:top-1/2 lg:left-1/2 z-[200] flex flex-col bg-white
          lg:w-full lg:max-w-[640px] lg:h-[85vh] lg:max-h-[800px] lg:rounded-2xl lg:shadow-2xl overflow-hidden
          transform transition-all duration-300 ease-out
          ${isAnimating 
            ? 'translate-x-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 opacity-100' 
            : 'translate-x-full lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-95 lg:opacity-0 opacity-100'
          }
        `}
        onClick={(e) => e.stopPropagation()}
        onTransitionEnd={(e) => {
          // 모바일 환경에서 백드롭이 없으므로 컨테이너 자체가 트랜지션 종료 이벤트를 받아야 함
          if (window.innerWidth < 1024) {
            handleTransitionEnd(e);
          }
        }}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-2 py-3 lg:px-6 lg:py-4 border-b border-gray-100 shrink-0 bg-white">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-2 text-gray-900 hover:bg-gray-100 rounded-full lg:hidden">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-lg lg:text-xl font-bold text-gray-900 px-2 lg:px-0">
              {activeTab === 'brochure' ? '브로셔 후기' : '가이드 후기'} <span className="text-[#F5A623]">{currentTotalData.length}</span>
            </h2>
          </div>
          <button onClick={onClose} className="hidden lg:block p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 탭 헤더 */}
        {subjectType === 'brochure' && (
          <div className="flex px-4 lg:px-6 border-b border-gray-100 shrink-0">
            <button 
              className={`flex-1 py-3.5 text-sm font-bold border-b-2 transition-colors ${activeTab === 'brochure' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              onClick={() => handleTabChange('brochure')}
            >
              브로셔 후기
            </button>
            <button 
              className={`flex-1 py-3.5 text-sm font-bold border-b-2 transition-colors ${activeTab === 'guide' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
              onClick={() => handleTabChange('guide')}
            >
              가이드 후기
            </button>
          </div>
        )}

        {/* 메인 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto" ref={scrollRef}>
          {/* 평균 점수 요약 */}
          <div className="px-6 py-6 bg-gray-50 border-b border-gray-100 shrink-0">
            <h3 className="text-sm font-bold text-gray-900 mb-3">평균 별점</h3>
            <div className="grid grid-cols-2 gap-2">
              {avgScores[activeTab].map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white px-3 py-2.5 rounded-xl border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-[#F5A623] fill-[#F5A623]" />
                    <span className="font-extrabold text-gray-900">{cat.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 리스트 */}
          <div className="px-6 pb-6">
            {currentDisplayData.filter(review => !isRemoved(review)).map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
            
            {/* 인피니트 스크롤 옵저버 & 로딩 표시 */}
            {hasMore && (
              <div ref={observerRef} className="py-8 flex justify-center">
                <div className="w-6 h-6 border-2 border-[#F5A623] border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            {!hasMore && currentDisplayData.length > 0 && (
              <div className="py-8 text-center text-sm text-gray-400 font-medium">
                모든 후기를 불러왔습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
