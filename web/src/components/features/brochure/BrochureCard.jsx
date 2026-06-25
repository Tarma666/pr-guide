import React from 'react';
import { Star } from 'lucide-react';

export default function BrochureCard({
  thumbnail = 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=600&auto=format&fit=crop',
  profileImage = 'https://i.pravatar.cc/150?u=1',
  guideName = '김타르마',
  rating = 4.8,
  region = '서울 강남구',
  onlineAvailable = true,
  offlineAvailable = false,
  languages = [
    { name: '영어', level: 5 },
    { name: '일본어', level: 2 },
  ],
  onlinePrice = 20000,
  offlinePrice = null,
}) {
  // 4. 언어 레벨에 따른 점 색상 (Hex 코드 기준)
  const getLanguageDotColor = (level) => {
    if (level <= 2) return 'bg-[#f97316]'; // 주황색
    if (level === 3) return 'bg-[#eab308]'; // 노란색
    return 'bg-[#22c55e]'; // 초록색
  };

  // 5. 가격 표시 로직 (온라인 우선)
  const displayPrice = onlineAvailable && onlinePrice != null ? onlinePrice : offlinePrice;

  return (
    <div className="flex flex-col gap-2 cursor-pointer group">
      {/* 1. 썸네일 & 지역 배지 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-100">
        <img
          src={thumbnail}
          alt="Brochure Thumbnail"
          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm">
          {region}
        </div>
      </div>

      {/* 2. 프로필 & 이름 & 별점 */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={profileImage}
            alt={guideName}
            className="w-6 h-6 rounded-full object-cover bg-gray-200 shrink-0"
          />
          <span className="font-medium text-sm truncate">{guideName}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Star className="w-4 h-4 fill-[#F5A623] text-[#F5A623]" />
          <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
        </div>
      </div>

      {/* 3. 온라인/오프라인 배지 */}
      <div className="flex flex-wrap items-center gap-2 mt-1">
        {onlineAvailable && (
          <span className="bg-[#FFF4E0] text-[#B86E0A] text-[10px] font-bold px-2 py-0.5 rounded-sm">
            ONLINE
          </span>
        )}
        {offlineAvailable && (
          <span className="bg-[#F7EDD8] text-[#2C2010] text-[10px] font-bold px-2 py-0.5 rounded-sm">
            OFFLINE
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

      {/* 5. 가격 */}
      <div className="mt-1">
        <span className="font-bold text-lg">
          ₩{displayPrice?.toLocaleString() || 0}
        </span>
        <span className="text-sm font-normal text-gray-500"> / 시간~</span>
      </div>
    </div>
  );
}
