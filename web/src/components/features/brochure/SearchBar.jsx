import React, { useState, useEffect, useRef } from 'react';
import { Search, Minus, Plus, MapPin, Globe, X, Bookmark } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Modal from '../../common/Modal';
import { useTranslation } from 'react-i18next';
import { BROCHURE_THEMES } from '../../../constants/themes';
import { useThemeFilterStore } from '../../../stores/useThemeFilterStore';

import { createPortal } from 'react-dom';
import { useAuthStore } from '../../../stores/authStore';
import { useUiStore } from '../../../stores/uiStore';
import { useNavigate } from 'react-router-dom';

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

const DURATIONS = [
  { label: '당일치기', value: 1 },
  { label: '1박2일', value: 2 },
  { label: '2박3일', value: 3 },
  { label: '3박4일 이상', value: '4plus' },
];

export default function SearchBar({ isScrolled, onExpandedChange }) {
  const { t } = useTranslation();

  // 데스크탑 상태
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeField, setActiveField] = useState(null); // 'region', 'duration', 'mode', 'language', 'theme'

  // 모바일 상태
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [activeMobileStep, setActiveMobileStep] = useState('region'); // 'region', 'duration', 'mode', 'language', 'theme'

  // Form States
  const [regionKeyword, setRegionKeyword] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [selectedMode, setSelectedMode] = useState({ online: false, offline: false });
  const [selectedLanguage, setSelectedLanguage] = useState('');
  
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const { openModal } = useUiStore();
  
  const handleWishlistClick = (e) => {
    e.stopPropagation();
    if (isLoggedIn) {
      openModal('wishlist');
    } else {
      openModal('auth', { mode: 'login' });
    }
  };
  
  const { draftThemes, toggleDraftTheme, clearThemes, applyFilters } = useThemeFilterStore();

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
  const getDurationText = () => {
    const found = DURATIONS.find(d => d.value === selectedDuration);
    return found ? found.label : null;
  };
  
  const getModeText = () => {
    if (selectedMode.online && !selectedMode.offline) return '온라인';
    if (!selectedMode.online && selectedMode.offline) return '오프라인';
    return null;
  };

  const summaryTextThemes = draftThemes.length > 0 ? `테마 ${draftThemes.length}개` : null;
  
  const summaryText = [
    selectedRegion || '어느 지역',
    getDurationText() || '며칠 일정',
    getModeText() || '진행 방식',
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
    setActiveField('duration');
    if (isMobileModalOpen) setActiveMobileStep('duration');
  };

  const handleDurationSelect = (val) => {
    if (selectedDuration === val) {
      setSelectedDuration(null); // 재클릭 해제
    } else {
      setSelectedDuration(val);
      setActiveField('mode');
      if (isMobileModalOpen) setActiveMobileStep('mode');
    }
  };

  const toggleMode = (modeType) => {
    setSelectedMode(prev => ({ ...prev, [modeType]: !prev[modeType] }));
  };

  const confirmModeSelection = () => {
    setActiveField('language');
    if (isMobileModalOpen) setActiveMobileStep('language');
  };

  const handleClearAll = () => {
    setRegionKeyword('');
    setSelectedRegion('');
    setSelectedDuration(null);
    setSelectedMode({ online: false, offline: false });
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
      <div className={`lg:hidden w-full flex items-center gap-2 ${isScrolled ? 'mt-10 mb-2' : ''}`}>
        <div className="flex-1 cursor-pointer bg-white rounded-full shadow-sm hover:shadow-md transition-shadow border border-gray-300 px-5 py-3.5 flex items-center gap-3" onClick={() => setIsMobileModalOpen(true)}>
          <Search className="w-4 h-4 text-gray-800 font-bold" strokeWidth={3} />
          <span className="text-sm font-medium text-gray-800">{t('search.placeholder')}</span>
        </div>
        <button 
          onClick={handleWishlistClick}
          className="shrink-0 w-[50px] h-[50px] bg-white rounded-full shadow-sm hover:shadow-md transition-shadow border border-gray-300 flex items-center justify-center text-gray-700 hover:text-[#F5A623] hover:border-[#F5A623]"
        >
          <Bookmark className="w-5 h-5" />
        </button>
      </div>

      {/* =========================================
          데스크탑 (1024px~) View
      ========================================= */}
      <div className="hidden lg:flex relative w-full max-w-5xl mx-auto z-50 justify-center items-start h-[56px]" ref={containerRef}>
        
        <div className="relative w-full max-w-4xl flex justify-center">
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
            className={`group relative flex-[0.9] h-full flex flex-col justify-center px-6 cursor-pointer
              ${activeField === 'region' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 left-0 -right-4 rounded-full transition-colors
              ${activeField === 'region' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30 w-full">
              <div className="text-xs font-bold text-gray-800">지역</div>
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

          {/* [2] 며칠 일정 필드 */}
          <div 
            onClick={() => handleFieldClick('duration')}
            className={`group relative flex-[0.9] h-full flex flex-col justify-center px-6 cursor-pointer
              ${activeField === 'duration' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
              ${activeField === 'duration' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30">
              <div className="text-xs font-bold text-gray-800">며칠 일정</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {getDurationText() || '일정 선택'}
              </div>
            </div>

            {activeField === 'duration' && (
              <div className="absolute top-[calc(100%+16px)] left-0 w-[240px] bg-white rounded-2xl shadow-xl p-4 z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <div className="flex flex-col gap-2">
                  {DURATIONS.map(d => (
                    <label key={d.value} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer">
                      <input 
                        type="radio" 
                        name="duration" 
                        checked={selectedDuration === d.value}
                        onChange={() => handleDurationSelect(d.value)}
                        className="w-4 h-4 text-[#F5A623] focus:ring-[#F5A623] cursor-pointer"
                        onClick={(e) => {
                          // Allow unchecking by clicking already selected radio
                          if (selectedDuration === d.value) {
                            e.preventDefault();
                            handleDurationSelect(d.value);
                          }
                        }}
                      />
                      <span className="text-sm text-gray-800 font-medium">{d.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* [3] 진행 방식 필드 */}
          <div 
            onClick={() => handleFieldClick('mode')}
            className={`group relative flex-[0.9] h-full flex flex-col justify-center px-6 cursor-pointer
              ${activeField === 'mode' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
              ${activeField === 'mode' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30">
              <div className="text-xs font-bold text-gray-800">진행 방식</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {getModeText() || '방식 선택'}
              </div>
            </div>

            {activeField === 'mode' && (
              <div className="absolute top-[calc(100%+16px)] left-0 w-[240px] bg-white rounded-2xl shadow-xl p-4 z-50 cursor-default" onClick={e => e.stopPropagation()}>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={selectedMode.online}
                      onChange={() => toggleMode('online')}
                      className="w-4 h-4 text-[#F5A623] rounded focus:ring-[#F5A623] cursor-pointer"
                    />
                    <span className="text-sm text-gray-800 font-medium">온라인</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={selectedMode.offline}
                      onChange={() => toggleMode('offline')}
                      className="w-4 h-4 text-[#F5A623] rounded focus:ring-[#F5A623] cursor-pointer"
                    />
                    <span className="text-sm text-gray-800 font-medium">오프라인</span>
                  </label>
                </div>
                <button 
                  onClick={confirmModeSelection}
                  className="mt-2 w-full bg-[#F5A623] hover:bg-[#E08C10] text-white rounded-xl py-2.5 font-bold text-sm transition-colors"
                >
                  선택 완료
                </button>
              </div>
            )}
          </div>

          {/* [4] 언어 필드 */}
          <div 
            onClick={() => handleFieldClick('language')}
            className={`group relative flex-1 h-full flex flex-col justify-center px-6 cursor-pointer
              ${activeField === 'language' ? 'z-20' : 'z-10'}`}
          >
            <div className={`absolute inset-y-0 -left-4 -right-4 rounded-full transition-colors
              ${activeField === 'language' ? 'bg-white shadow-lg' : 'group-hover:bg-gray-200'}`}>
            </div>
            
            <div className="relative z-30">
              <div className="text-xs font-bold text-gray-800">언어</div>
              <div className="text-sm text-gray-600 mt-0.5 truncate">
                {selectedLanguage || '언어 선택'}
              </div>
            </div>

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
            className={`group relative flex-[1.2] h-full flex items-center pl-6 pr-2 cursor-pointer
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
                applyFilters(selectedRegion, selectedDuration, selectedMode, selectedLanguage);
                setIsExpanded(false);
                setActiveField(null);
              }}
            >
              <Search className="w-5 h-5" />
              <span className="font-bold pr-1 hidden lg:block">{t('common.search')}</span>
            </button>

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
        
        {/* 위시리스트 버튼 (데스크탑) */}
        <div className={`transition-all duration-300 ease-in-out overflow-hidden flex items-start ${isExpanded ? 'w-[80px] opacity-100' : 'w-0 opacity-0 pointer-events-none'}`}>
          <button 
            onClick={handleWishlistClick}
            className="ml-4 w-[64px] h-[64px] shrink-0 bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md flex items-center justify-center text-gray-700 hover:text-[#F5A623] hover:border-[#F5A623]"
          >
            <Bookmark className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* =========================================
          모바일 풀스크린 오버레이 모달
      ========================================= */}
      <Modal 
        isOpen={isMobileModalOpen} 
        onClose={() => setIsMobileModalOpen(false)} 
        title="가이드 검색"
        mobileOnly={true}
        bottomAction={
          <>
            <button 
              onClick={handleClearAll} 
              className="px-4 py-2 text-sm font-medium text-gray-800 underline underline-offset-2 active:opacity-70"
            >
              초기화
            </button>
            <button 
              onClick={() => {
                applyFilters(selectedRegion, selectedDuration, selectedMode, selectedLanguage);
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
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100 mb-4">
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
              <span className="text-gray-500 text-sm font-medium">지역</span>
              <span className="font-bold text-gray-800">{selectedRegion || '어느 지역'}</span>
            </div>
          )}
        </div>

        {/* 2. 며칠 일정 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100 mb-4">
          {activeMobileStep === 'duration' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">며칠 일정으로 가시나요?</h3>
              <div className="flex flex-col gap-3">
                {DURATIONS.map(d => (
                  <label key={d.value} className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input 
                      type="radio" 
                      name="mobile_duration" 
                      checked={selectedDuration === d.value}
                      onChange={() => handleDurationSelect(d.value)}
                      className="w-5 h-5 text-[#F5A623] focus:ring-[#F5A623]"
                      onClick={(e) => {
                        if (selectedDuration === d.value) {
                          e.preventDefault();
                          handleDurationSelect(d.value);
                        }
                      }}
                    />
                    <span className="text-base text-gray-800 font-medium">{d.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('duration')}>
              <span className="text-gray-500 text-sm font-medium">며칠 일정</span>
              <span className="font-bold text-gray-800">
                {getDurationText() || '일정 선택'}
              </span>
            </div>
          )}
        </div>

        {/* 3. 진행 방식 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100 mb-4">
          {activeMobileStep === 'mode' ? (
            <div className="p-6">
              <h3 className="font-bold text-xl mb-5 text-gray-800">어떤 방식으로 진행할까요?</h3>
              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={selectedMode.online}
                    onChange={() => toggleMode('online')}
                    className="w-5 h-5 text-[#F5A623] rounded focus:ring-[#F5A623]"
                  />
                  <span className="text-base text-gray-800 font-medium">온라인</span>
                </label>
                <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                  <input 
                    type="checkbox" 
                    checked={selectedMode.offline}
                    onChange={() => toggleMode('offline')}
                    className="w-5 h-5 text-[#F5A623] rounded focus:ring-[#F5A623]"
                  />
                  <span className="text-base text-gray-800 font-medium">오프라인</span>
                </label>
              </div>
              <button 
                onClick={confirmModeSelection} 
                className="mt-6 w-full bg-black text-white rounded-xl py-3.5 font-bold text-base transition-transform active:scale-[0.98]"
              >
                다음
              </button>
            </div>
          ) : (
            <div className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-50" onClick={() => setActiveMobileStep('mode')}>
              <span className="text-gray-500 text-sm font-medium">진행 방식</span>
              <span className="font-bold text-gray-800">{getModeText() || '방식 선택'}</span>
            </div>
          )}
        </div>

        {/* 4. 언어 섹션 */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-gray-100 mb-4">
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
              <span className="text-gray-500 text-sm font-medium">언어</span>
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
