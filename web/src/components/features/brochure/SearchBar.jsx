import React, { useState, useEffect, useRef } from 'react';
import { Search, Minus, Plus, MapPin, Globe, X } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Modal from '../../common/Modal';
import { useTranslation } from 'react-i18next';
import { BROCHURE_THEMES } from '../../../constants/themes';
import { useThemeFilterStore } from '../../../stores/useThemeFilterStore';

import { createPortal } from 'react-dom';

// ⚠️ 추후 외부 API로 교체 예정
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

export default function SearchBar({ isScrolled, onExpandedChange }) {
  const { t } = useTranslation();

  // 데스크탑 상태
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeField, setActiveField] = useState(null); // 'region', 'date', 'guest', 'language'

  // 모바일 상태
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [activeMobileStep, setActiveMobileStep] = useState('region'); // 'region', 'date', 'guest', 'language', 'theme'

  // Form States
  const [regionKeyword, setRegionKeyword] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [guests, setGuests] = useState({ adult: 0, child: 0 });
  const [selectedLanguage, setSelectedLanguage] = useState('');
  
  const { draftThemes, toggleDraftTheme, clearThemes, applyThemes } = useThemeFilterStore();

  const containerRef = useRef(null);

  // Sync isExpanded with isScrolled prop (Desktop only)
  useEffect(() => {
    if (isScrolled) {
      setIsExpanded(false);
      setActiveField(null);
    } else {
      setIsExpanded(true);
    }
  }, [isScrolled]);

  useEffect(() => {
    if (onExpandedChange) {
      onExpandedChange(isExpanded);
    }
  }, [isExpanded, onExpandedChange]);

  // Click Outside to close dropdowns (Desktop)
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
  const summaryTextThemes = draftThemes.length > 0 ? `테마 ${draftThemes.length}개` : null;
  const summaryText = [
    selectedRegion || '어느 지역',
    startDate ? `${startDate.getMonth() + 1}월 ${startDate.getDate()}일` : '언제',
    totalGuests > 0 ? `게스트 ${totalGuests}명` : '누구와',
    selectedLanguage || '어떤 언어',
    summaryTextThemes
  ].filter(Boolean).join(' · ');

  // Handlers
  const handleFieldClick = (field) => {
    if (!isExpanded) setIsExpanded(true);
    setActiveField(activeField === field ? null : field);
  };

  const handleRegionSelect = (name) => {
    setSelectedRegion(name);
    setRegionKeyword(name);
    // 데스크탑은 date로, 모바일 모달도 date로 자동 이동
    setActiveField('date');
    if (isMobileModalOpen) setActiveMobileStep('date');
  };

  const handleDateChange = (update) => {
    setDateRange(update);
    // 두 날짜가 모두 선택되면 다음 단계로 이동
    if (update[0] && update[1]) {
      setActiveField('guest');
    }
  };

  const handleClearAll = () => {
    setRegionKeyword('');
    setSelectedRegion('');
    setDateRange([null, null]);
    setGuests({ adult: 0, child: 0 });
    setSelectedLanguage('');
    clearThemes();
    setActiveMobileStep('region');
  };

  const filteredRegions = REGIONS.filter(r => r.name.includes(regionKeyword) || r.sub.includes(regionKeyword));

  return (
    <>
      {/* 딤 오버레이 (데스크탑/태블릿에서 필드가 활성화된 경우) */}
      {isExpanded && activeField && createPortal(
        <div 
          className="hidden lg:block fixed inset-0 bg-black/40 z-40" 
          onClick={(e) => {
            e.stopPropagation();
            setActiveField(null);
          }}
        />,
        document.body
      )}

      {/* =========================================
          모바일 (~1024px) Compact View
      ========================================= */}
      <div className={`lg:hidden w-full cursor-pointer ${isScrolled ? 'mt-4' : ''}`} onClick={() => setIsMobileModalOpen(true)}>
        <div className="bg-white rounded-full shadow-sm hover:shadow-md transition-shadow border border-gray-300 px-5 py-3.5 flex items-center gap-3">
          <Search className="w-4 h-4 text-gray-800 font-bold" strokeWidth={3} />
          <span className="text-sm font-medium text-gray-800">{t('search.placeholder')}</span>
        </div>
      </div>

      {/* =========================================
          데스크탑 (1024px~) View
      ========================================= */}
      <div className="hidden lg:flex relative w-full max-w-4xl mx-auto z-50 justify-center h-[56px]" ref={containerRef}>
        
        {/* 1. 축소 상태 (Collapsed) */}
        <div 
          onClick={() => { setIsExpanded(true); setActiveField('region'); }}
          className={`absolute top-0 transition-all duration-300 ease-in-out cursor-pointer flex items-center bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md px-4 py-3 gap-3
            ${isExpanded ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100 lg:-translate-y-[68px]'}`}
        >
          <span className="font-medium text-sm text-gray-700">{summaryText}</span>
          <div className="bg-[#F5A623] p-2 rounded-full text-white">
            <Search className="w-4 h-4" />
          </div>
        </div>

        {/* 2. 확장 상태 (Expanded) */}
        <div 
          className={`transition-all duration-300 ease-in-out w-full rounded-full flex items-center relative h-[64px]
            ${isExpanded ? 'opacity-100 scale-100 z-50' : 'opacity-0 scale-95 pointer-events-none absolute'}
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
              <div className="text-xs font-bold text-gray-800">{t('search.region')}</div>
              <input 
                type="text" 
                placeholder={t('search.regionPlaceholder')}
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
              <div className="absolute top-[calc(100%+16px)] left-0 w-[360px] bg-white rounded-2xl shadow-xl p-6 max-h-80 overflow-y-auto z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <h4 className="text-xs font-bold text-gray-500 mb-2">{t('search.recommendedRegions')}</h4>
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
              <div className="text-xs font-bold text-gray-800">{t('search.date')}</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {startDate && endDate ? `${startDate.getMonth()+1}월 ${startDate.getDate()}일 - ${endDate.getMonth()+1}월 ${endDate.getDate()}일` : t('search.datePlaceholder')}
              </div>
            </div>

            {/* 드롭다운: 날짜 선택 */}
            {activeField === 'date' && (
              <div className="absolute top-[calc(100%+16px)] left-0 bg-white rounded-2xl shadow-xl p-6 z-50 cursor-default" onClick={e => e.stopPropagation()}>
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
              <div className="text-xs font-bold text-gray-800">{t('search.people')}</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {totalGuests > 0 ? `게스트 ${totalGuests}명` : t('search.peoplePlaceholder')}
              </div>
            </div>

            {/* 드롭다운: 인원 선택기 */}
            {activeField === 'guest' && (
              <div className="absolute top-[calc(100%+16px)] left-0 w-[360px] bg-white rounded-2xl shadow-xl p-6 z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between py-4 border-b border-gray-100">
                  <div>
                    <div className="font-medium text-gray-800">{t('search.adult')}</div>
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
                    <div className="font-medium text-gray-800">{t('search.child')}</div>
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

          {/* [4] 언어 필드 */}
          <div 
            onClick={() => handleFieldClick('language')}
            className={`group relative flex-1 h-full flex flex-col justify-center px-8 cursor-pointer
              ${activeField === 'language' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
              ${activeField === 'language' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30">
              <div className="text-xs font-bold text-gray-800">{t('search.language')}</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {selectedLanguage || t('search.languagePlaceholder')}
              </div>
            </div>

            {/* 드롭다운: 언어 리스트 */}
            {activeField === 'language' && (
              <div className="absolute top-[calc(100%+16px)] left-0 w-[360px] bg-white rounded-2xl shadow-xl p-6 max-h-80 overflow-y-auto z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <h4 className="text-xs font-bold text-gray-500 mb-2">가이드 사용 언어</h4>
                {LANGUAGES.map((lang, i) => (
                  <div 
                    key={i} 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLanguage(lang);
                      setActiveField('theme');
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

          {/* [5] 테마 필드 & 검색 버튼 */}
          <div 
            onClick={() => handleFieldClick('theme')}
            className={`group relative flex-[0.8] h-full flex items-center pl-6 pr-2 cursor-pointer
              ${activeField === 'theme' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 -left-4 right-0 rounded-full transition-colors
              ${activeField === 'theme' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30 flex flex-col justify-center flex-1 min-w-0 pr-2">
              <div className="text-xs font-bold text-gray-800">테마</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {draftThemes.length > 0 ? `테마 ${draftThemes.length}개` : '테마 선택'}
              </div>
            </div>
            
            <button 
              className="relative z-30 bg-[#F5A623] hover:bg-[#E08C10] transition-colors text-white rounded-full p-3.5 flex items-center justify-center gap-2 shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                applyThemes();
                setIsExpanded(false);
                setActiveField(null);
              }}
            >
              <Search className="w-5 h-5" />
              <span className="font-bold pr-1 hidden lg:block">{t('common.search')}</span>
            </button>

            {/* 드롭다운: 테마 칩 그리드 */}
            {activeField === 'theme' && (
              <div className="absolute top-[calc(100%+16px)] right-0 w-[400px] bg-white rounded-2xl shadow-xl p-6 z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <h4 className="text-xs font-bold text-gray-500 mb-3">추천 테마</h4>
                <div className="flex flex-wrap gap-2">
                  {BROCHURE_THEMES.map(theme => {
                    const isActive = draftThemes.includes(theme);
                    return (
                      <button
                        key={theme}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDraftTheme(theme);
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                          isActive 
                            ? 'bg-[#F5A623] text-white border-[#F5A623]' 
                            : 'bg-white text-gray-600 border-gray-200 hover:border-[#F5A623] hover:text-[#F5A623]'
                        }`}
                      >
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================
          모바일 풀스크린 오버레이 모달
      ========================================= */}
      <Modal 
        isOpen={isMobileModalOpen} 
        onClose={() => setIsMobileModalOpen(false)} 
        title="숙소 검색"
        mobileOnly={true}
        bottomAction={
          <>
            <button 
              onClick={handleClearAll} 
              className="px-4 py-2 text-sm font-medium text-gray-800 underline underline-offset-2 active:opacity-70"
            >
              {t('search.clearAll')}
            </button>
            <button 
              onClick={() => {
                applyThemes();
                setIsMobileModalOpen(false);
              }} 
              className="bg-[#F5A623] hover:bg-[#E08C10] transition-colors text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 shadow-sm"
            >
              <Search className="w-5 h-5" strokeWidth={2.5}/> {t('common.search')}
            </button>
          </>
        }
      >
        {/* 1. 지역 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {activeMobileStep === 'region' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">어디로 여행가시나요?</h3>
              <div className="bg-gray-50 flex items-center rounded-xl p-4 mb-4 border border-gray-200">
                <Search className="w-5 h-5 text-gray-500 mr-3 shrink-0" />
                <input 
                  type="text" 
                  placeholder={t('search.regionPlaceholder')}
                  value={regionKeyword}
                  onChange={(e) => setRegionKeyword(e.target.value)}
                  className="bg-transparent border-none outline-none w-full text-base"
                />
              </div>
              {/* 지역 리스트 */}
              <div className="max-h-64 overflow-y-auto">
                {filteredRegions.map((r, i) => (
                  <div 
                    key={i} 
                    onClick={() => handleRegionSelect(r.name)} 
                    className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0 cursor-pointer"
                  >
                    <div className="bg-gray-100 p-3 rounded-xl shrink-0">
                      <MapPin className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{r.name}</div>
                      <div className="text-sm text-gray-500">{r.sub}</div>
                    </div>
                  </div>
                ))}
                {filteredRegions.length === 0 && (
                  <div className="py-4 text-center text-sm text-gray-500">검색 결과가 없습니다.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('region')}>
              <span className="text-gray-500 text-sm font-medium">{t('search.region')}</span>
              <span className="font-bold text-gray-800">{selectedRegion || '어느 지역'}</span>
            </div>
          )}
        </div>

        {/* 2. 날짜 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {activeMobileStep === 'date' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">언제 떠나시나요?</h3>
              <div className="flex justify-center -mx-4 overflow-x-auto pb-4">
                <DatePicker
                  selectsRange={true}
                  startDate={startDate}
                  endDate={endDate}
                  onChange={handleDateChange}
                  inline
                  monthsShown={1}
                  minDate={new Date()}
                />
              </div>
              {startDate && endDate && (
                <button 
                  onClick={() => setActiveMobileStep('guest')} 
                  className="mt-2 w-full bg-black text-white rounded-xl py-3.5 font-bold text-base transition-transform active:scale-[0.98]"
                >
                  다음
                </button>
              )}
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('date')}>
              <span className="text-gray-500 text-sm font-medium">{t('search.date')}</span>
              <span className="font-bold text-gray-800">
                {startDate && endDate ? `${startDate.getMonth()+1}월 ${startDate.getDate()}일 - ${endDate.getMonth()+1}월 ${endDate.getDate()}일` : '언제'}
              </span>
            </div>
          )}
        </div>

        {/* 3. 인원 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {activeMobileStep === 'guest' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">누구와 함께 하시나요?</h3>
              
              <div className="flex items-center justify-between py-4 border-b border-gray-100">
                <div>
                  <div className="font-medium text-gray-800 text-base">{t('search.adult')}</div>
                  <div className="text-sm text-gray-500">13세 이상</div>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setGuests(prev => ({...prev, adult: Math.max(0, prev.adult - 1)}))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 disabled:opacity-30 active:bg-gray-50"
                    disabled={guests.adult <= 0}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-4 text-center font-medium text-lg">{guests.adult}</span>
                  <button 
                    onClick={() => setGuests(prev => ({...prev, adult: prev.adult + 1}))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 active:bg-gray-50"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between py-4">
                <div>
                  <div className="font-medium text-gray-800 text-base">{t('search.child')}</div>
                  <div className="text-sm text-gray-500">2~12세</div>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setGuests(prev => ({...prev, child: Math.max(0, prev.child - 1)}))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 disabled:opacity-30 active:bg-gray-50"
                    disabled={guests.child <= 0}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-4 text-center font-medium text-lg">{guests.child}</span>
                  <button 
                    onClick={() => setGuests(prev => ({...prev, child: prev.child + 1}))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 active:bg-gray-50"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <button 
                onClick={() => setActiveMobileStep('language')} 
                className="mt-6 w-full bg-black text-white rounded-xl py-3.5 font-bold text-base transition-transform active:scale-[0.98]"
              >
                다음
              </button>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('guest')}>
              <span className="text-gray-500 text-sm font-medium">{t('search.people')}</span>
              <span className="font-bold text-gray-800">{totalGuests > 0 ? `게스트 ${totalGuests}명` : '누구와'}</span>
            </div>
          )}
        </div>

        {/* 4. 언어 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {activeMobileStep === 'language' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">어떤 언어를 원하시나요?</h3>
              <div className="flex flex-wrap gap-3">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setActiveMobileStep('theme');
                    }}
                    className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-colors
                      ${selectedLanguage === lang 
                        ? 'border-gray-800 bg-gray-50 text-gray-800 ring-1 ring-gray-800' 
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('language')}>
              <span className="text-gray-500 text-sm font-medium">{t('search.language')}</span>
              <span className="font-bold text-gray-800">{selectedLanguage || '어떤 언어'}</span>
            </div>
          )}
        </div>

        {/* 5. 테마 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100">
          {activeMobileStep === 'theme' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">관심있는 테마가 있나요?</h3>
              <div className="flex flex-wrap gap-3">
                {BROCHURE_THEMES.map(theme => {
                  const isActive = draftThemes.includes(theme);
                  return (
                    <button
                      key={theme}
                      onClick={() => toggleDraftTheme(theme)}
                      className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-colors
                        ${isActive 
                          ? 'border-[#F5A623] bg-[#FFF4E0] text-[#B86E0A] ring-1 ring-[#F5A623]' 
                          : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
                    >
                      {theme}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('theme')}>
              <span className="text-gray-500 text-sm font-medium">테마</span>
              <span className="font-bold text-gray-800">
                {draftThemes.length > 0 ? `테마 ${draftThemes.length}개` : '테마 선택'}
              </span>
            </div>
          )}
        </div>

      </Modal>
    </>
  );
}
