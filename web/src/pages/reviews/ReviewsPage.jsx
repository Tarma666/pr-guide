import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isBlinded, isRemoved, canReport } from '../../utils/reviewModeration';
import GuideSubTabs from '../../components/features/guide/GuideSubTabs';

const GUIDE_BROCHURE_REVIEWS = [
  { reviewerName: '김여행', brochureTitle: '서울 강남 현지인 투어', overallRating: 4.5, categoryRatings: [{name:'소통',score:5},{name:'친절도',score:4},{name:'정보 유용성',score:4},{name:'시간 준수',score:5}], comment: '정말 좋았어요!', createdAt: '2026-06-15', moderationStatus: 'visible' },
  // 검증용 - C3 moderation, 검증 후 정리
  { reviewerName: '박투어', brochureTitle: '서울 강남 현지인 투어', overallRating: 4.0, categoryRatings: [{name:'소통',score:4},{name:'친절도',score:4},{name:'정보 유용성',score:4},{name:'시간 준수',score:4}], comment: '신고된 리뷰 예시입니다.', createdAt: '2026-06-16', moderationStatus: 'reported' },
  // 검증용 - C3 moderation, 검증 후 정리
  { reviewerName: '이설렘', brochureTitle: '서울 강남 현지인 투어', overallRating: 3.5, categoryRatings: [{name:'소통',score:3},{name:'친절도',score:4},{name:'정보 유용성',score:3},{name:'시간 준수',score:4}], comment: '블라인드 처리된 리뷰 예시입니다.', createdAt: '2026-06-17', moderationStatus: 'blinded' },
];

const GUIDE_GUIDE_REVIEWS = [
  { reviewerName: '이나라', overallRating: 5.0, categoryRatings: [{name:'소통',score:5},{name:'친절도',score:5},{name:'전문성',score:5},{name:'신뢰도',score:5}], comment: 'Tarma님 최고예요', createdAt: '2026-06-20', moderationStatus: 'visible' },
  // 검증용 - C3 moderation, 검증 후 정리
  { reviewerName: '최행복', overallRating: 4.2, categoryRatings: [{name:'소통',score:4},{name:'친절도',score:5},{name:'전문성',score:4},{name:'신뢰도',score:4}], comment: '신고된 가이드 리뷰 예시입니다.', createdAt: '2026-06-21', moderationStatus: 'reported' },
  // 검증용 - C3 moderation, 검증 후 정리
  { reviewerName: '정가이드', overallRating: 3.8, categoryRatings: [{name:'소통',score:4},{name:'친절도',score:3},{name:'전문성',score:4},{name:'신뢰도',score:4}], comment: '블라인드 처리된 가이드 리뷰 예시입니다.', createdAt: '2026-06-22', moderationStatus: 'blinded' },
];

const StarRating = ({ rating, size = 16 }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star 
          key={s} 
          size={size} 
          className={s <= rating ? 'text-[#F5A623] fill-[#F5A623]' : 'text-gray-200'} 
        />
      ))}
    </div>
  );
};



const CompletedReviewCard = ({ review, showBrochureTitle }) => {
  const { openModal } = useUiStore();
  const authorTitle = review.reviewerName ? review.reviewerName : (review.type === 'brochure' ? '내가 쓴 브로셔 후기' : '내가 쓴 가이드 후기');
  const blinded = isBlinded(review);
  
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <span className="font-bold text-gray-900 text-base">{authorTitle}</span>
          {showBrochureTitle && review.brochureTitle && (
            <span className="text-xs font-medium text-gray-500 bg-gray-100 w-fit px-2 py-0.5 rounded">{review.brochureTitle}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">{review.createdAt}</span>
          {canReport(review) && (
            <button
              onClick={() => openModal('report', { subjectType: 'review', subjectId: review.id ?? review.reviewerName })}
              className="text-xs text-gray-400 hover:text-red-500 underline transition-colors"
            >
              신고
            </button>
          )}
        </div>
      </div>
      
      {blinded ? (
        <div className="bg-gray-100 p-3 rounded-lg text-xs text-gray-500 font-medium">
          임시조치된 리뷰입니다.
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mt-1">
            <StarRating rating={Math.round(review.overallRating)} size={18} />
            <span className="font-extrabold text-gray-900">{review.overallRating.toFixed(1)}</span>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
            {review.categoryRatings.map((cat, idx) => (
              <span key={idx} className="font-medium">{cat.name} <span className="text-[#F5A623] font-bold ml-0.5">{cat.score}</span>{idx < review.categoryRatings.length - 1 && <span className="mx-2 text-gray-300">|</span>}</span>
            ))}
          </div>

          {review.comment && (
            <p className="text-sm text-gray-700 leading-relaxed mt-1">{review.comment}</p>
          )}
        </>
      )}
    </div>
  );
};

export default function ReviewsPage() {
  const { role } = useAuthStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (role !== 'guide') {
      navigate('/explore', { replace: true });
    }
  }, [role, navigate]);

  const [activeTab, setActiveTab] = useState('brochure');

  const guideTabs = [
    { id: 'brochure', label: '브로셔 후기' },
    { id: 'guide', label: '가이드 후기' },
  ];

  return (
    <div className="flex flex-col h-full bg-white w-full max-w-[1000px] mx-auto relative pb-20">
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="px-4 py-4 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">리뷰</h1>
        </div>
        <div className="px-4 lg:px-8 pb-3 lg:hidden">
          <GuideSubTabs
            active="reviews"
            onSelect={(id) => {
              if (id === 'reviews') return;
              if (id === 'plan_board') navigate('/guide/brochures', { state: { tab: 'plan_board' } });
              else navigate('/guide/brochures');
            }}
          />
        </div>
        <div className="flex space-x-6 px-4 lg:px-8 border-b border-transparent">
          {guideTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-bold whitespace-nowrap transition-colors relative ${
                activeTab === tab.id ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-8">
        {activeTab === 'brochure' ? (
          <div className="flex flex-col gap-4">
            {GUIDE_BROCHURE_REVIEWS.filter(review => !isRemoved(review)).length > 0 ? (
              GUIDE_BROCHURE_REVIEWS.filter(review => !isRemoved(review)).map((review, i) => (
                <CompletedReviewCard key={i} review={review} showBrochureTitle={true} />
              ))
            ) : (
              <div className="py-20 text-center text-sm font-medium text-gray-500">아직 받은 리뷰가 없어요.</div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {GUIDE_GUIDE_REVIEWS.filter(review => !isRemoved(review)).length > 0 ? (
              GUIDE_GUIDE_REVIEWS.filter(review => !isRemoved(review)).map((review, i) => (
                <CompletedReviewCard key={i} review={review} showBrochureTitle={false} />
              ))
            ) : (
              <div className="py-20 text-center text-sm font-medium text-gray-500">아직 받은 리뷰가 없어요.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
