import React, { useState, useEffect, useRef } from 'react';
import { Search, Minus, Plus, MapPin, Globe } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const REGIONS = [
  { name: '서울', sub: '서울특별시' },
  { name: '강남구', sub: '서울 · 강남구' },
  { name: '홍대', sub: '서울 · 마포구 · 지역' },
  { name: '명동', sub: '서울 · 중구 · 지역' },
  { name: '이태원', sub: '서울 · 용산구 · 지역' },
  { name: '부산', sub: '부산광역시' },
  { name: '해운대', sub: '부산 · 해운대구 · 지역' },
  { name: '서면', sub: '부산 · 부산진구 · 지역' },
  { name: '강원도', sub: '강원특별자치도' },
  { name: '강릉', sub: '강원 · 강릉시' },
];

const LANGUAGES = ['한국어', '일본어', '영어', '중국어', '태국어', '베트남어', '필리핀어'];

export default function SearchBar() {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeField, setActiveField] = useState(null); // 'region', 'date', 'guest', 'language'

  // Form States
  const [regionKeyword, setRegionKeyword] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [guests, setGuests] = useState({ adult: 0, child: 0 });
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const containerRef = useRef(null);

  // Scroll Event - Collapse search bar on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsExpanded(false);
        setActiveField(null);
      } else {
        setIsExpanded(true);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click Outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActiveField(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Format Summary Text
  const totalGuests = guests.adult + guests.child;
  const summaryText = [
    selectedRegion || '어느 지역',
    startDate ? `${startDate.getMonth() + 1}월 ${startDate.getDate()}일` : '언제',
    totalGuests > 0 ? `게스트 ${totalGuests}명` : '누구와',
    selectedLanguage || '어떤 언어'
  ].join(' · ');

  // Handlers
  const handleFieldClick = (field) => {
    if (!isExpanded) setIsExpanded(true);
    setActiveField(activeField === field ? null : field);
  };

  const handleRegionSelect = (name) => {
    setSelectedRegion(name);
    setRegionKeyword(name);
    setActiveField('date'); // Automatically move to date field
  };

  const handleDateChange = (update) => {
    setDateRange(update);
    // If both start and end dates are selected, automatically move to guest field
    if (update[0] && update[1]) {
      setActiveField('guest');
    }
  };

  const filteredRegions = REGIONS.filter(r => r.name.includes(regionKeyword) || r.sub.includes(regionKeyword));

  return (
    <div className="relative w-full max-w-4xl mx-auto z-50 flex justify-center h-[56px]" ref={containerRef}>
      
      {/* 1. 축소 상태 (Collapsed) */}
      <div 
        onClick={() => { setIsExpanded(true); setActiveField('region'); }}
        className={`absolute top-0 transition-all duration-300 ease-in-out cursor-pointer flex items-center bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md px-4 py-3 gap-3
          ${isExpanded ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}
      >
        <span className="font-medium text-sm text-gray-700">{summaryText}</span>
        <div className="bg-[#F5A623] p-2 rounded-full text-white">
          <Search className="w-4 h-4" />
        </div>
      </div>

      {/* 2. 확장 상태 (Expanded) */}
      <div 
        className={`transition-all duration-300 ease-in-out w-full rounded-full flex items-center relative h-[64px]
          ${isExpanded ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-95 pointer-events-none absolute'}
          ${activeField ? 'bg-gray-100 border-transparent' : 'bg-white border border-gray-200 shadow-sm'}`}
      >
        {/* [1] 지역 필드 */}
        <div 
          onClick={() => handleFieldClick('region')}
          className={`group relative flex-[1.2] h-full flex flex-col justify-center px-8 cursor-pointer
            ${activeField === 'region' ? 'z-20' : 'z-10'}`}
        >
          <div className={`absolute inset-y-0 left-0 -right-4 rounded-full transition-colors
            ${activeField === 'region' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
          </div>
          
          <div className="relative z-30 w-full">
            <div className="text-xs font-bold text-gray-800">지역</div>
            <input 
              type="text" 
              placeholder="여행지 검색"
              value={regionKeyword}
              onChange={(e) => {
                setRegionKeyword(e.target.value);
                if (activeField !== 'region') setActiveField('region');
              }}
              className="w-full bg-transparent border-none outline-none text-sm text-gray-600 placeholder-gray-400 mt-0.5"
            />
          </div>

          {/* 드롭다운: 지역 리스트 */}
          {activeField === 'region' && (
            <div className="absolute top-[calc(100%+16px)] left-0 w-80 bg-white rounded-3xl shadow-xl border border-gray-100 p-4 max-h-80 overflow-y-auto z-50 cursor-default" onClick={e => e.stopPropagation()}>
              <h4 className="text-xs font-bold text-gray-500 mb-2 px-2">추천 지역</h4>
              {filteredRegions.length > 0 ? (
                filteredRegions.map((r, i) => (
                  <div 
                    key={i} 
                    onClick={() => handleRegionSelect(r.name)}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
                  >
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <MapPin className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{r.name}</div>
                      <div className="text-xs text-gray-500">{r.sub}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">검색 결과가 없습니다.</div>
              )}
            </div>
          )}

        </div>

        {/* [2] 날짜 필드 */}
        <div 
          onClick={() => handleFieldClick('date')}
          className={`group relative flex-1 h-full flex flex-col justify-center px-8 cursor-pointer
            ${activeField === 'date' ? 'z-20' : 'z-10'}`}
        >
          <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
            ${activeField === 'date' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
          </div>
          
          <div className="relative z-30">
            <div className="text-xs font-bold text-gray-800">날짜</div>
            <div className="text-sm text-gray-600 mt-0.5 truncate">
              {startDate && endDate ? `${startDate.getMonth()+1}월 ${startDate.getDate()}일 - ${endDate.getMonth()+1}월 ${endDate.getDate()}일` : '날짜 입력'}
            </div>
          </div>

          {/* 드롭다운: 날짜 선택 (react-datepicker) */}
          {activeField === 'date' && (
            <div className="absolute top-[calc(100%+16px)] left-1/2 -translate-x-1/2 bg-white rounded-3xl shadow-xl border border-gray-100 p-4 z-50 cursor-default" onClick={e => e.stopPropagation()}>
              <DatePicker
                selectsRange={true}
                startDate={startDate}
                endDate={endDate}
                onChange={handleDateChange}
                inline
                monthsShown={2}
                minDate={new Date()}
              />
            </div>
          )}
        </div>

        {/* [3] 인원 필드 */}
        <div 
          onClick={() => handleFieldClick('guest')}
          className={`group relative flex-1 h-full flex flex-col justify-center px-8 cursor-pointer
            ${activeField === 'guest' ? 'z-20' : 'z-10'}`}
        >
          <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
            ${activeField === 'guest' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
          </div>
          
          <div className="relative z-30">
            <div className="text-xs font-bold text-gray-800">인원</div>
            <div className="text-sm text-gray-600 mt-0.5 truncate">
              {totalGuests > 0 ? `게스트 ${totalGuests}명` : '게스트 추가'}
            </div>
          </div>

          {/* 드롭다운: 인원 선택기 */}
          {activeField === 'guest' && (
            <div className="absolute top-[calc(100%+16px)] right-0 w-80 bg-white rounded-3xl shadow-xl border border-gray-100 p-6 z-50 cursor-default" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between py-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-gray-800">성인</div>
                  <div className="text-xs text-gray-500">13세 이상</div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setGuests(prev => ({...prev, adult: Math.max(0, prev.adult - 1)}))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-800 hover:text-gray-800 disabled:opacity-30"
                    disabled={guests.adult <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-4 text-center font-medium">{guests.adult}</span>
                  <button 
                    onClick={() => setGuests(prev => ({...prev, adult: prev.adult + 1}))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-800 hover:text-gray-800"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between py-4">
                <div>
                  <div className="font-medium text-gray-800">어린이</div>
                  <div className="text-xs text-gray-500">2~12세</div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setGuests(prev => ({...prev, child: Math.max(0, prev.child - 1)}))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-800 hover:text-gray-800 disabled:opacity-30"
                    disabled={guests.child <= 0}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-4 text-center font-medium">{guests.child}</span>
                  <button 
                    onClick={() => setGuests(prev => ({...prev, child: prev.child + 1}))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-800 hover:text-gray-800"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* [4] 언어 필드 & 검색 버튼 */}
        <div 
          onClick={() => handleFieldClick('language')}
          className={`group relative flex-[1.2] h-full flex items-center pl-8 pr-2 cursor-pointer
            ${activeField === 'language' ? 'z-20' : 'z-10'}`}
        >
          <div className={`absolute inset-y-0 -left-4 right-0 rounded-full transition-colors
            ${activeField === 'language' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
          </div>
          
          <div className="relative z-30 flex flex-col justify-center flex-1">
            <div className="text-xs font-bold text-gray-800">언어</div>
            <div className="text-sm text-gray-600 mt-0.5 truncate">
              {selectedLanguage || '언어 선택'}
            </div>
          </div>
          
          <button 
            className="relative z-30 bg-[#F5A623] hover:bg-[#E08C10] transition-colors text-white rounded-full p-3.5 flex items-center justify-center gap-2 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              // 검색 로직 수행
              setIsExpanded(false);
              setActiveField(null);
            }}
          >
            <Search className="w-5 h-5" />
            <span className="font-bold pr-1 hidden lg:block">검색</span>
          </button>

          {/* 드롭다운: 언어 리스트 */}
          {activeField === 'language' && (
            <div className="absolute top-[calc(100%+16px)] right-0 w-64 bg-white rounded-3xl shadow-xl border border-gray-100 p-4 max-h-80 overflow-y-auto z-50 cursor-default" onClick={e => e.stopPropagation()}>
              <h4 className="text-xs font-bold text-gray-500 mb-2 px-2">가이드 사용 언어</h4>
              {LANGUAGES.map((lang, i) => (
                <div 
                  key={i} 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedLanguage(lang);
                    setActiveField(null); // Close dropdown on select
                  }}
                  className={`flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer ${selectedLanguage === lang ? 'bg-orange-50 font-bold' : ''}`}
                >
                  <div className="bg-gray-100 p-2 rounded-lg">
                    <Globe className="w-5 h-5 text-gray-600" />
                  </div>
                  <div className="text-sm text-gray-800">{lang}</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
