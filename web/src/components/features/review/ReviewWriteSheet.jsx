import React, { useState, useMemo, useEffect } from 'react';
import { Star, X } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';

const StarInput = ({ rating, onChange, disabled }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button 
          key={s} 
          type="button" 
          disabled={disabled}
          onClick={() => onChange(s)}
          className={disabled ? 'cursor-default' : 'cursor-pointer'}
        >
          <Star 
            size={28} 
            className={s <= rating ? 'text-[#F5A623] fill-[#F5A623]' : 'text-gray-200'} 
          />
        </button>
      ))}
    </div>
  );
};

export default function ReviewWriteSheet({ 
  isOpen, 
  onClose, 
  bookingId, 
  brochureTitle,
  brochureReviewStatus, 
  guideReviewStatus, 
  onSubmit,
  initialTab
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeTab, setActiveTab] = useState('brochure');
  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));
      
      if (initialTab) {
        setActiveTab(initialTab);
      } else if (brochureReviewStatus === 'none') {
        setActiveTab('brochure');
      } else if (guideReviewStatus === 'none') {
        setActiveTab('guide');
      } else {
        setActiveTab('brochure');
      }
    } else {
      setIsAnimating(false);
    }
  }, [isOpen, initialTab, brochureReviewStatus, guideReviewStatus]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  const [brochureRatings, setBrochureRatings] = useState({
    '소통': 0, '친절도': 0, '정보 유용성': 0, '시간 준수': 0
  });
  const [guideRatings, setGuideRatings] = useState({
    '소통': 0, '친절도': 0, '전문성': 0, '신뢰도': 0
  });
  const [comments, setComments] = useState({ brochure: '', guide: '' });

  // For dummy read-only mode if done
  const dummyDoneBrochure = {
    ratings: { '소통': 5, '친절도': 4, '정보 유용성': 4, '시간 준수': 5 },
    comment: '정말 유익하고 좋은 투어였습니다!'
  };
  const dummyDoneGuide = {
    ratings: { '소통': 5, '친절도': 5, '전문성': 5, '신뢰도': 5 },
    comment: '최고의 가이드님 덕분에 즐거웠습니다.'
  };

  const status = activeTab === 'brochure' ? brochureReviewStatus : guideReviewStatus;
  const isExpired = status === 'expired';
  const isDone = status === 'done';

  const currentRatings = isDone 
    ? (activeTab === 'brochure' ? dummyDoneBrochure.ratings : dummyDoneGuide.ratings) 
    : (activeTab === 'brochure' ? brochureRatings : guideRatings);

  const setCurrentRatings = activeTab === 'brochure' ? setBrochureRatings : setGuideRatings;
  
  const currentComment = isDone
    ? (activeTab === 'brochure' ? dummyDoneBrochure.comment : dummyDoneGuide.comment)
    : comments[activeTab];

  const avgScore = useMemo(() => {
    const scores = Object.values(currentRatings);
    const sum = scores.reduce((a,b)=>a+b, 0);
    return scores.length > 0 ? (sum / scores.length).toFixed(1) : '0.0';
  }, [currentRatings]);

  const handleSubmit = () => {
    const payload = {
      type: activeTab,
      bookingId,
      categoryRatings: Object.entries(currentRatings).map(([name, score]) => ({ name, score })),
      overallRating: Number(avgScore),
      comment: currentComment
    };
    console.log('Submit Review:', payload);
    if (onSubmit) onSubmit(payload);
    onClose();
  };

  if (!shouldRender) return null;

  const isComplete = Object.values(currentRatings).every(score => score > 0);

  return (
    <div 
      className={`fixed inset-0 z-[100] flex flex-col justify-end lg:justify-center lg:items-center backdrop-blur-sm transition-colors duration-300 pointer-events-auto
        ${isAnimating ? 'bg-black/50' : 'bg-transparent'}
      `}
      onClick={onClose}
      onTransitionEnd={handleTransitionEnd}
    >
      <div 
        className={`bg-white w-full lg:w-[480px] lg:rounded-2xl rounded-t-2xl flex flex-col max-h-[90vh] shadow-xl transition-all duration-300 ease-out overflow-hidden
          ${isAnimating ? 'translate-y-0 lg:scale-100 opacity-100' : 'translate-y-full lg:translate-y-0 lg:scale-95 lg:opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">리뷰 작성</h2>
            <span className="text-xs text-gray-500 line-clamp-1">{brochureTitle}</span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6" /></button>
        </div>
        
        <div className="flex border-b border-gray-100">
          <button 
            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'brochure' ? 'border-[#F5A623] text-[#F5A623]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            onClick={() => setActiveTab('brochure')}
          >
            브로셔 후기
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'guide' ? 'border-[#F5A623] text-[#F5A623]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
            onClick={() => setActiveTab('guide')}
          >
            가이드 후기
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {isExpired ? (
            <div className="py-20 text-center text-red-400 flex flex-col items-center">
              <span className="text-lg font-medium mb-1">기한 만료</span>
              <span className="text-sm">작성 기간(30일)이 지났습니다.</span>
            </div>
          ) : (
            <div className="space-y-6">
              {isDone && (
                <div className="bg-gray-100 text-gray-600 text-sm font-semibold p-3 rounded-xl text-center mb-2">
                  이미 작성된 후기입니다. (읽기 전용)
                </div>
              )}
              <div className="flex flex-col items-center py-6 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-sm font-semibold text-gray-500 mb-2">종합 평점</span>
                <span className="text-4xl font-extrabold text-[#F5A623] tracking-tighter">{avgScore}</span>
              </div>
              
              <div className="space-y-4 px-2">
                {Object.keys(currentRatings).map(cat => (
                  <div key={cat} className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">{cat}</span>
                    <StarInput 
                      rating={currentRatings[cat]} 
                      onChange={(v) => !isDone && setCurrentRatings(prev => ({...prev, [cat]: v}))} 
                      disabled={isDone}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">어떤 점이 좋았나요? (선택)</label>
                <textarea 
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] resize-none h-32 bg-white"
                  placeholder={isDone ? "" : "구체적인 리뷰를 작성해주세요."}
                  value={currentComment}
                  onChange={e => !isDone && setComments(prev => ({...prev, [activeTab]: e.target.value}))}
                  disabled={isDone}
                />
              </div>
            </div>
          )}
        </div>

        {(!isDone && !isExpired) && (
          <div className="p-4 border-t border-gray-100 bg-white lg:rounded-b-2xl">
            <button 
              disabled={!isComplete}
              onClick={handleSubmit}
              className="w-full py-3.5 bg-[#F5A623] disabled:bg-gray-200 text-white font-bold rounded-xl hover:bg-[#E08C10] transition-colors"
            >
              리뷰 등록하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
