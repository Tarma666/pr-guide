import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Star } from 'lucide-react';
import BrochureCard from '../../components/features/brochure/BrochureCard';
import ReviewListOverlay, { ReviewCard, DUMMY_GUIDE_REVIEWS } from '../../components/features/review/ReviewListOverlay';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import countries from 'i18n-iso-countries';
import koLocale from 'i18n-iso-countries/langs/ko.json';

countries.registerLocale(koLocale);

const DUMMY_USER_DATA = {
  id: 1,
  name: 'Tarma',
  profileImage: 'https://i.pravatar.cc/150?u=guide1',
  bio: '서울 토박이 가이드입니다. 숨겨진 로컬 맛집과 골목길을 안내해드려요.',
  gender: 'male',
  nationality: 'KR',
  createdAt: '2024-03-01',
  guideRating: 4.5,
  reviewCount: 32,
  languages: [{ name: '일본어', level: 5 }, { name: '영어', level: 3 }],
  brochures: [
    { 
      id: 1, 
      thumbnail: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=600&auto=format&fit=crop', 
      profileImage: 'https://i.pravatar.cc/150?u=guide1',
      guideName: 'Tarma',
      title: '서울 강남 현지인 투어', 
      region: '서울 강남구', 
      onlineAvailable: true, 
      offlineAvailable: true, 
      languages: [{ name: '일본어', level: 5 }], 
      onlinePrice: 15000, 
      offlinePrice: 30000, 
      rating: 4.8 
    },
  ],
};

export default function UserProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isReviewOverlayOpen, setIsReviewOverlayOpen] = useState(false);

  // 실제 앱에서는 id 파라미터를 사용해 API 호출
  const user = DUMMY_USER_DATA;
  const joinYear = new Date(user.createdAt).getFullYear();
  
  const getGenderLabel = (gender) => {
    if (gender === 'male') return '남성';
    if (gender === 'female') return '여성';
    if (gender === 'other') return '기타';
    return null;
  };
  
  const getFlagEmoji = (countryCode) => {
    if (!countryCode) return '';
    return countryCode
      .toUpperCase()
      .replace(/./g, char => String.fromCodePoint(char.charCodeAt(0) + 127397));
  };
  
  const nationalityName = user.nationality 
    ? `${getFlagEmoji(user.nationality)} ${countries.getName(user.nationality, 'ko')}`
    : null;
  const genderLabel = getGenderLabel(user.gender);
  
  const getLanguageColor = (level) => {
    if (level <= 2) return 'bg-[#f97316]'; // orange-500
    if (level === 3) return 'bg-[#eab308]'; // yellow-500
    return 'bg-[#22c55e]'; // green-500
  };

  const topReviews = DUMMY_GUIDE_REVIEWS.slice(0, 3);

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* 모바일 헤더 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 h-14 flex items-center lg:hidden">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="font-bold text-lg ml-2">프로필</span>
      </div>

      <div className="max-w-3xl lg:max-w-5xl mx-auto px-4 lg:px-8 py-8">
        
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-12 lg:mb-4">
          {/* 1. 프로필 헤더 */}
          <div className="flex flex-col items-center text-center mb-8 lg:mb-0 lg:w-[340px] shrink-0">
          <ImageWithFallback src={user.profileImage} alt={user.name} fallbackType="avatar" className="w-24 h-24 rounded-full object-cover bg-gray-100 mb-4" />
          <h1 className="font-bold text-2xl text-gray-900 mb-1">{user.name}</h1>
          {(nationalityName || genderLabel) && (
            <p className="text-gray-700 text-sm mb-1 font-medium">
              {[nationalityName, genderLabel].filter(Boolean).join(' · ')}
            </p>
          )}
          <p className="text-gray-500 text-sm mb-3">{joinYear}년부터 활동</p>
          <div className="flex items-center gap-1.5 text-sm">
            <Star className="w-4 h-4 text-[#F5A623] fill-[#F5A623]" />
            <span className="font-bold text-gray-900">{user.guideRating.toFixed(1)}</span>
            <span className="text-gray-400">·</span>
            <span className="text-gray-600 underline cursor-pointer hover:text-gray-900" onClick={() => setIsReviewOverlayOpen(true)}>
              후기 {user.reviewCount}개
            </span>
          </div>
        </div>

        <hr className="border-gray-100 mb-8 lg:hidden" />

        <div className="flex-1 w-full flex flex-col">
          {/* 2. 소개 섹션 */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 mb-4">소개</h2>
          {user.bio ? (
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{user.bio}</p>
          ) : (
            <p className="text-gray-400">아직 소개글이 없습니다.</p>
          )}
        </section>

        {/* 3. 사용 언어 섹션 */}
        {user.languages && user.languages.length > 0 && (
          <section className="mb-10 lg:mb-0">
            <h2 className="text-lg font-bold text-gray-900 mb-4">사용 언어</h2>
            <div className="flex flex-wrap gap-2">
              {user.languages.map((lang, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                  <div className={`w-2 h-2 rounded-full ${getLanguageColor(lang.level)}`} />
                  <span className="text-sm font-medium text-gray-800">{lang.name} <span className="text-gray-400 ml-1">Lv.{lang.level}</span></span>
                </div>
              ))}
            </div>
          </section>
        )}
        </div>
        </div>

        <hr className="border-gray-100 mb-10" />

        {/* 4. 등록한 브로셔 섹션 */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-gray-900 mb-6">등록한 브로셔</h2>
          {user.brochures && user.brochures.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {user.brochures.map(brochure => (
                <BrochureCard 
                  key={brochure.id}
                  thumbnail={brochure.thumbnail}
                  profileImage={user.profileImage}
                  guideName={user.name}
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
          ) : (
            <div className="py-12 text-center text-gray-400 font-medium bg-gray-50 rounded-2xl border border-gray-100">
              등록한 브로셔가 없어요.
            </div>
          )}
        </section>

        <hr className="border-gray-100 mb-10" />

        {/* 5. 받은 후기 섹션 */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold text-gray-900">받은 후기 <span className="text-[#F5A623]">{user.reviewCount}</span></h2>
          </div>
          
          <div className="flex flex-col mb-6">
            {topReviews.length > 0 ? (
              topReviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))
            ) : (
              <div className="py-8 text-center text-gray-400 font-medium">아직 받은 후기가 없습니다.</div>
            )}
          </div>
          
          {topReviews.length > 0 && (
            <button 
              onClick={() => setIsReviewOverlayOpen(true)}
              className="w-full py-3.5 border border-black rounded-xl font-bold text-gray-900 hover:bg-gray-50 transition-colors"
            >
              후기 모두 보기
            </button>
          )}
        </section>

      </div>

      <ReviewListOverlay 
        isOpen={isReviewOverlayOpen}
        onClose={() => setIsReviewOverlayOpen(false)}
        subjectType="guide"
        subjectId={user.id}
        initialTab="guide"
      />
    </div>
  );
}
