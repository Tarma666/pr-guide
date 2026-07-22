import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { canOfferOffline, verifiedLanguages } from '../../utils/guideLicense';
import { detectProhibited } from '../../utils/ugcGuard';
import AccordionSection from '../../components/common/AccordionSection';
import ItineraryEditor from '../../components/common/ItineraryEditor';
import { Plus, Trash2, Image as ImageIcon, Star, GripVertical, Check, Info, X } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BROCHURE_THEMES } from '../../constants/themes';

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

const LANGUAGES = ['한국어','일본어','영어','중국어','태국어','베트남어','필리핀어'];

const DUMMY_BROCHURES = {
  1: {
    title: '서울 강남 현지인 투어',
    region: '서울',
    content: '강남의 숨겨진 로컬 스팟을 안내합니다...',
    themes: ['맛집/로컬푸드', '야경/사진'],
    languages: [{ name: '일본어', level: 5 }, { name: '영어', level: 3 }],
    images: ['https://via.placeholder.com/300x200?text=1', 'https://via.placeholder.com/300x200?text=2'],
    thumbnailIndex: 0,
    onlineAvailable: true,
    onlinePrice: 15000,
    offlineAvailable: true,
    offlinePrice: 30000,
    // 배제: 오픈런 대기(대리 줄서기) 제거 -> 일반 투어
    itinerary: { 1: [{ time: '09:00', title: '압구정 갤러리아 명품관 투어', note: '' }, { time: '11:00', title: '가로수길', note: '' }] },
    availability: ['mon', 'wed', 'fri'],
  },
  2: {
    title: '부산 해운대 맛집 투어',
    region: '부산',
    content: '해운대 로컬 맛집을 소개합니다...',
    languages: [{ name: '영어', level: 4 }],
    images: ['https://via.placeholder.com/300x200?text=3'],
    thumbnailIndex: 0,
    onlineAvailable: false,
    onlinePrice: null,
    offlineAvailable: true,
    offlinePrice: 30000,
    itinerary: { 1: [{ time: '18:00', title: '해운대 시장 투어', note: '주말 저녁만 가능' }] },
    availability: ['fri', 'sat'],
  },
  3: {
    title: '제주 올레길 트레킹',
    region: '제주',
    content: '제주 올레길을 함께 걷습니다...',
    languages: [{ name: '중국어', level: 2 }],
    images: ['https://via.placeholder.com/300x200?text=4'],
    thumbnailIndex: 0,
    onlineAvailable: false,
    onlinePrice: null,
    offlineAvailable: true,
    offlinePrice: 20000,
    itinerary: { 1: [{ time: '08:00', title: '올레 7코스 시작', note: '' }] },
    availability: ['sat', 'sun'],
  },
};

function SortableImageItem({ image, isThumbnail, onSetThumbnail, onRemove, disableRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: image.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-[4/3]">
      <img src={image.previewUrl} alt="" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-2">
          {!isThumbnail && (
            <button type="button" {...attributes} {...listeners} className="p-2 bg-white rounded-full text-gray-700 hover:text-black cursor-grab active:cursor-grabbing shadow-sm">
              <GripVertical className="w-4 h-4" />
            </button>
          )}
          <button type="button" onClick={() => onSetThumbnail(image.id)} className="p-2 bg-white rounded-full text-gray-700 hover:text-black shadow-sm">
            {isThumbnail ? <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> : <Star className="w-4 h-4" />}
          </button>
          <button type="button" disabled={disableRemove} onClick={() => !disableRemove && onRemove(image.id)} className={`p-2 bg-white rounded-full shadow-sm ${disableRemove ? 'text-gray-300' : 'text-red-500 hover:text-red-700'}`}>
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      {isThumbnail && (
        <div className="absolute top-2 left-2 bg-[#F5A623] text-white text-[10px] font-bold px-2 py-0.5 rounded">대표</div>
      )}
    </div>
  );
}

export default function BrochureRegistrationPage() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const { role, user } = useAuthStore();
  const { openModal } = useUiStore();

  useEffect(() => {
    if (role !== 'guide') {
      navigate('/explore', { replace: true });
    }
  }, [role, navigate]);

  const [formData, setFormData] = useState({
    title: '',
    region: '',
    content: '',
    themes: [],
    languages: [],
    images: [],
    thumbnailId: null,
    onlineAvailable: false,
    onlinePrice: '',
    offlineAvailable: false,
    offlinePrice: '',
    responseHoursNote: '',
    itinerary: { 1: [{ time: '', title: '', note: '' }] },
    availableDays: [],
  });

  const isVerified = canOfferOffline(user);
  const verifiedLangs = verifiedLanguages(user);
  const brochureLangs = formData.languages.map(l => l.language);
  const allBrochureLangsVerified = brochureLangs.length > 0 && brochureLangs.every(lang => verifiedLangs.includes(lang));
  const canEnableOffline = isVerified && allBrochureLangsVerified;

  useEffect(() => {
    if (!canEnableOffline && formData.offlineAvailable) {
      setFormData(prev => ({ ...prev, offlineAvailable: false }));
    }
  }, [canEnableOffline]);

  useEffect(() => {
    if (isEditMode && DUMMY_BROCHURES[id]) {
      const data = DUMMY_BROCHURES[id];
      const mappedImages = data.images.map((url, i) => ({
        id: `dummy-img-${i}`,
        previewUrl: url,
        isDummy: true
      }));

      setFormData({
        title: data.title,
        region: data.region,
        content: data.content,
        themes: data.themes || [],
        languages: data.languages.map(l => ({ language: l.name, level: String(l.level) })),
        images: mappedImages,
        thumbnailId: mappedImages[data.thumbnailIndex]?.id || null,
        onlineAvailable: data.onlineAvailable,
        onlinePrice: data.onlinePrice !== null ? String(data.onlinePrice) : '',
        offlineAvailable: data.offlineAvailable,
        offlinePrice: data.offlinePrice !== null ? String(data.offlinePrice) : '',
        responseHoursNote: data.responseHoursNote || '',
        itinerary: data.itinerary,
        availableDays: data.availability,
      });
    }
  }, [id, isEditMode]);

  const [activeSection, setActiveSection] = useState(1);
  const [themeInput, setThemeInput] = useState('');
  const fileInputRef = useRef(null);
  
  // AI 번역 프로토타입 상태
  const [savedTranslations, setSavedTranslations] = useState({});
  const [isAiTranslationOn, setIsAiTranslationOn] = useState(false);
  const [selectedTargetLang, setSelectedTargetLang] = useState('');
  const [useOriginalText, setUseOriginalText] = useState(true);
  
  const sectionRefs = {
    1: useRef(null),
    2: useRef(null),
    3: useRef(null),
    4: useRef(null),
    5: useRef(null),
  };

  const isSection1Valid = formData.title.trim() !== '' && formData.region !== '' && formData.content.trim() !== '' && formData.languages.length > 0 && formData.languages.every(l => l.language) && formData.themes.length > 0;
  const isSection2Valid = formData.images.length > 0;
  const isSection3Valid = (formData.onlineAvailable && formData.onlinePrice !== '') || (formData.offlineAvailable && formData.offlinePrice !== '');
  const isSection4Valid = (() => {
    if (!formData.itinerary || Object.keys(formData.itinerary).length === 0) return false;
    for (const day of Object.values(formData.itinerary)) {
      if (!day || day.length === 0) return false;
      for (const item of day) {
        if (!item.time.trim() || !item.title.trim()) return false;
      }
    }
    return true;
  })();
  const isSection5Valid = formData.availableDays.length >= 1;

  const sectionValidities = {
    1: isSection1Valid,
    2: isSection2Valid,
    3: isSection3Valid,
    4: isSection4Valid,
    5: isSection5Valid,
  };

  const completedSections = Object.values(sectionValidities).filter(Boolean).length;
  const allSectionsValid = completedSections === 5;

  const getSectionStatus = (sectionNum, isValid) => {
    if (isValid) return 'completed';
    if (activeSection === sectionNum) return 'active';
    
    let prevValid = true;
    for (let i = 1; i < sectionNum; i++) {
      if (!sectionValidities[i]) prevValid = false;
    }
    return prevValid ? 'available' : 'pending';
  };

  // 자동 진행 로직 (auto-advance nudge)
  const autoAdvanced = useRef(new Set());

  useEffect(() => {
    const handleAutoAdvance = (currentSec, nextSec, isValid) => {
      if (activeSection === currentSec && isValid && !autoAdvanced.current.has(currentSec)) {
        autoAdvanced.current.add(currentSec);
        if (nextSec) {
          setActiveSection(nextSec);
          setTimeout(() => sectionRefs[nextSec].current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
        } else {
          setActiveSection(null);
        }
      }
    };

    // 사용자의 요청으로 자동 포커싱(스크롤 이동) 기능 임시 주석 처리
    // handleAutoAdvance(1, 2, isSection1Valid);
    // handleAutoAdvance(2, 3, isSection2Valid);
    // handleAutoAdvance(3, 4, isSection3Valid);
  }, [activeSection, isSection1Valid, isSection2Valid, isSection3Valid]);

  const handleSidebarClick = (sectionNum) => {
    setActiveSection(sectionNum);
    sectionRefs[sectionNum].current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleTheme = (themeStr) => {
    setFormData(prev => {
      const isSelected = prev.themes.includes(themeStr);
      if (isSelected) {
        return { ...prev, themes: prev.themes.filter(t => t !== themeStr) };
      }
      if (prev.themes.length >= 3) return prev;
      return { ...prev, themes: [...prev.themes, themeStr] };
    });
  };

  const handleAddCustomTheme = () => {
    const val = themeInput.trim();
    if (!val) return;
    if (formData.themes.includes(val)) {
      setThemeInput('');
      return;
    }
    if (formData.themes.length >= 3) return;
    setFormData(prev => ({ ...prev, themes: [...prev.themes, val] }));
    setThemeInput('');
  };

  const addLanguage = () => {
    setFormData(prev => ({
      ...prev,
      languages: [...prev.languages, { language: '', level: '1' }]
    }));
  };

  const updateLanguage = (index, field, value) => {
    setFormData(prev => {
      const newLangs = [...prev.languages];
      newLangs[index] = { ...newLangs[index], [field]: value };
      return { ...prev, languages: newLangs };
    });
  };

  const removeLanguage = (index) => {
    setFormData(prev => {
      const newLangs = [...prev.languages];
      newLangs.splice(index, 1);
      return { ...prev, languages: newLangs };
    });
  };

  const getLevelColor = (level) => {
    const num = Number(level);
    if (num <= 2) return 'bg-[#f97316]';
    if (num === 3) return 'bg-[#eab308]';
    return 'bg-[#22c55e]';
  };

  const getAvailableLanguages = (currentIndex) => {
    const selected = formData.languages.map((l, i) => i !== currentIndex ? l.language : null).filter(Boolean);
    return LANGUAGES.filter(l => !selected.includes(l));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file)
    }));

    setFormData(prev => {
      const nextImages = [...prev.images, ...newImages].slice(0, 10);
      return {
        ...prev,
        images: nextImages,
        thumbnailId: prev.thumbnailId || (nextImages[0] ? nextImages[0].id : null)
      };
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (idToRemove) => {
    setFormData(prev => {
      const nextImages = prev.images.filter(img => img.id !== idToRemove);
      let nextThumbnailId = prev.thumbnailId;
      
      // 삭제된 이미지가 현재 대표 썸네일이었다면, 남은 첫 번째 이미지로 대표 재지정
      if (prev.thumbnailId === idToRemove) {
        nextThumbnailId = nextImages.length > 0 ? nextImages[0].id : null;
      }
      
      return {
        ...prev,
        images: nextImages,
        thumbnailId: nextThumbnailId
      };
    });
  };

  const handleSetThumbnail = (id) => {
    setFormData(prev => {
      const imgIndex = prev.images.findIndex(img => img.id === id);
      if (imgIndex <= 0) {
        return { ...prev, thumbnailId: id };
      }
      
      const newImages = [...prev.images];
      const [selectedImg] = newImages.splice(imgIndex, 1);
      newImages.unshift(selectedImg);
      
      return {
        ...prev,
        images: newImages,
        thumbnailId: id
      };
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setFormData(prev => {
        const oldIndex = prev.images.findIndex(img => img.id === active.id);
        const newIndex = prev.images.findIndex(img => img.id === over.id);
        return {
          ...prev,
          images: arrayMove(prev.images, oldIndex, newIndex),
        };
      });
    }
  };

  const handleSubmit = () => {
    if (formData.offlineAvailable && !isVerified) {
      console.error('Save blocked: Guide is not authorized for offline services.');
      alert('오프라인 서비스는 인증된 가이드만 제공할 수 있습니다.');
      return;
    }

    if (formData.offlineAvailable && !allBrochureLangsVerified) {
      console.error('Save blocked: brochure contains uncertified language for offline');
      alert('오프라인은 브로셔 가능 언어가 모두 인증 자격 언어일 때만 제공할 수 있습니다.');
      return;
    }

    const executeSubmit = () => {
      let finalLanguage = '한국어';
      let finalContent = formData.content;

      if (isAiTranslationOn && selectedTargetLang && !useOriginalText) {
        finalLanguage = selectedTargetLang;
        finalContent = savedTranslations[selectedTargetLang] || '';
      }

      const payload = {
        ...formData,
        content: finalContent
      };

      console.log({ action: 'submit_brochure_prototype', finalLanguage, finalContent });

      if (isEditMode) {
        console.log(`PUT /api/brochures/${id}`, payload);
      } else {
        console.log('POST /api/brochures', payload);
      }
      navigate('/guide/brochures');
    };

    const r = detectProhibited(formData.content);
    if (r.matched) {
      console.warn('[UGC-Guard]', { surface: 'brochure', category: r.category, keyword: r.keyword });
      openModal('confirm', {
        title: '요청 내용 확인',
        message: '대리구매·줄서기 대행 등 심부름/대행은 나란이 서비스 범위가 아니에요. 계속 진행하시겠어요?',
        confirmLabel: '계속 진행',
        cancelLabel: '취소',
        onConfirm: executeSubmit,
      });
    } else {
      executeSubmit();
    }
  };

  const sidebarItems = [
    { id: 1, title: '기본 정보' },
    { id: 2, title: '이미지' },
    { id: 3, title: '가격 설정' },
    { id: 4, title: '일정표' },
    { id: 5, title: '가용 요일' },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white pb-40 lg:pb-12">
      {/* 모바일 상단 가로 스텝 네비게이션 (lg 미만에서만 표시) */}
      <div className="lg:hidden sticky top-[64px] z-30 bg-white border-b border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-x-auto no-scrollbar">
          <nav className="flex items-center px-4 py-3 gap-5 min-w-max">
             {sidebarItems.map((sec, idx) => {
               const isValid = sectionValidities[sec.id];
               const status = getSectionStatus(sec.id, isValid);
               const isPending = status === 'pending';
               const isActive = status === 'active';
               const isCompleted = isValid || status === 'completed';

               return (
                 <div key={sec.id} className="flex items-center gap-5">
                   <button 
                     onClick={() => handleSidebarClick(sec.id)}
                     className="flex items-center gap-2 transition-colors cursor-pointer hover:opacity-80"
                   >
                      <div className={`flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs shrink-0 transition-colors ${
                        isCompleted ? "bg-[#F5A623] text-white" : 
                        isActive ? "bg-[#FFF4E0] text-[#F5A623]" : "bg-gray-200 text-gray-500"
                      }`}>
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : sec.id}
                      </div>
                      <span className={`text-sm font-semibold whitespace-nowrap transition-colors ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>
                        {sec.title}
                      </span>
                   </button>
                   {/* 구분선 */}
                   {idx < sidebarItems.length - 1 && (
                     <div className="w-3 h-[1px] bg-gray-200"></div>
                   )}
                 </div>
               );
             })}
          </nav>
         </div>

      <div className="flex-1 max-w-[1000px] w-full mx-auto px-4 lg:px-8 py-4 lg:py-10 flex flex-col lg:flex-row gap-8 items-start relative">
        
        {/* 데스크탑(lg) 좌측 사이드바 */}
        <div className="hidden lg:flex w-[260px] shrink-0 sticky top-[120px] flex-col gap-6 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-gray-900 px-1">{isEditMode ? '브로셔 수정' : '새 브로셔 등록'}</h2>
          
          <nav className="flex flex-col gap-1">
             {sidebarItems.map(sec => {
               const isValid = sectionValidities[sec.id];
               const status = getSectionStatus(sec.id, isValid);
               const isPending = status === 'pending';
               const isActive = status === 'active';
               const isCompleted = isValid || status === 'completed';

               return (
                 <button 
                   key={sec.id}
                   onClick={() => handleSidebarClick(sec.id)}
                   className="flex items-center gap-3 p-2.5 rounded-xl text-left transition-colors cursor-pointer hover:bg-gray-50"
                 >
                    <div className={`flex items-center justify-center w-6 h-6 rounded-full font-bold text-xs shrink-0 transition-colors ${
                      isCompleted ? "bg-[#F5A623] text-white" : 
                      isActive ? "bg-[#FFF4E0] text-[#F5A623]" : "bg-gray-200 text-gray-500"
                    }`}>
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : sec.id}
                    </div>
                    <span className={`text-sm font-semibold transition-colors ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-500'}`}>
                      {sec.title}
                    </span>
                 </button>
               );
             })}
          </nav>

          <div className="pt-6 border-t border-gray-100 mt-2">
            <div className="flex flex-col mb-4 px-1">
              <span className="text-xs font-medium text-gray-500 mb-1">진행률</span>
              <span className="text-base font-bold text-gray-900">{completedSections} / 5 섹션 완료</span>
            </div>
            <div className="flex flex-col gap-2">
              <button 
                disabled={!allSectionsValid}
                onClick={handleSubmit}
                className="w-full py-3 bg-[#F5A623] text-white font-bold rounded-xl hover:bg-[#E08C10] disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
              >
                {isEditMode ? '수정 완료' : '브로셔 등록하기'}
              </button>
              <button 
                onClick={() => navigate('/guide/brochures')}
                className="w-full py-3 bg-white text-gray-700 border border-gray-300 font-bold rounded-xl hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        </div>

        {/* 메인 폼 아코디언 영역 (우측) */}
        <div className="flex-1 w-full space-y-4 lg:space-y-5">
          
          {/* Section 1: 기본 정보 */}
          <AccordionSection
            ref={sectionRefs[1]}
            title="기본 정보"
            sectionNumber={1}
            status={getSectionStatus(1, isSection1Valid)}
            isValid={isSection1Valid}
            onHeaderClick={() => setActiveSection(1)}
          >
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">브로셔 제목 <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  maxLength={255}
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623]"
                  placeholder="예: 서울 강남 현지인 투어"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">지역 <span className="text-red-500">*</span></label>
                <select 
                  value={formData.region}
                  onChange={e => setFormData({ ...formData, region: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] bg-white"
                >
                  <option value="">지역을 선택하세요</option>
                  {REGIONS.map(r => (
                    <option key={r.name} value={r.name}>{r.sub}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center gap-4 mb-2">
                  <label className="block text-sm font-semibold text-gray-700">소개 내용 <span className="text-red-500">*</span></label>
                  
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={isAiTranslationOn}
                        onChange={(e) => setIsAiTranslationOn(e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#F5A623]"></div>
                      <span className="ml-2 text-xs font-bold text-gray-600">AI 번역</span>
                    </label>

                    {isAiTranslationOn && (
                      <select
                        value={selectedTargetLang}
                        onChange={(e) => {
                          const lang = e.target.value;
                          setSelectedTargetLang(lang);
                          if (lang && !savedTranslations[lang]) {
                            setSavedTranslations(prev => ({
                              ...prev,
                              [lang]: `[더미번역-${lang}] ${formData.content.slice(0, 20)}...`
                            }));
                          }
                        }}
                        className="text-xs px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] bg-white font-medium"
                      >
                        <option value="">번역할 언어 선택</option>
                        {LANGUAGES.filter(l => l !== '한국어').map(lang => (
                          <option key={lang} value={lang}>{lang}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {!isAiTranslationOn ? (
                  <textarea 
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] min-h-[120px] resize-y"
                    placeholder="투어에 대한 상세한 소개를 적어주세요."
                  />
                ) : !selectedTargetLang ? (
                  <div className="w-full px-3 py-10 border border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center text-sm font-medium text-gray-500">
                    번역할 언어를 선택하세요
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="text-xs font-semibold text-gray-500 mb-1.5">원본 (한국어)</div>
                        <textarea 
                          value={formData.content}
                          onChange={e => {
                            setFormData({ ...formData, content: e.target.value });
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] min-h-[200px] resize-y"
                          placeholder="투어에 대한 상세한 소개를 적어주세요."
                        />
                      </div>
                      <div className="flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="text-xs font-semibold text-[#F5A623]">번역 ({selectedTargetLang})</div>
                        </div>
                        <textarea 
                          value={savedTranslations[selectedTargetLang] || ''}
                          onChange={(e) => setSavedTranslations(prev => ({ ...prev, [selectedTargetLang]: e.target.value }))}
                          className="w-full flex-1 px-3 py-2 border border-[#F5A623] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F5A623] min-h-[200px] resize-y bg-[#FFF4E0]/10"
                          placeholder="번역된 내용이 이곳에 표시됩니다."
                        />
                      </div>
                    </div>
                    
                    {/* 최종 등록 언어 선택 라디오 */}
                    <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                      <span className="text-sm font-semibold text-gray-700">최종 등록 내용 선택:</span>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-1.5 cursor-pointer group">
                          <input 
                            type="radio"
                            name="finalRegLang"
                            checked={useOriginalText}
                            onChange={() => setUseOriginalText(true)}
                            className="w-4 h-4 text-[#F5A623] focus:ring-[#F5A623] border-gray-300"
                          />
                          <span className={`text-sm ${useOriginalText ? 'text-gray-900 font-medium' : 'text-gray-500 group-hover:text-gray-700'}`}>
                            한국어로 등록
                          </span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer group">
                          <input 
                            type="radio"
                            name="finalRegLang"
                            checked={!useOriginalText}
                            onChange={() => setUseOriginalText(false)}
                            className="w-4 h-4 text-[#F5A623] focus:ring-[#F5A623] border-gray-300"
                          />
                          <span className={`text-sm ${!useOriginalText ? 'text-gray-900 font-medium' : 'text-gray-500 group-hover:text-gray-700'}`}>
                            {selectedTargetLang}로 등록
                          </span>
                        </label>
                      </div>
                    </div>
                  </>
                )}
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                  가이드에게 대리구매·줄서기 대행 등 심부름/대행은 요청할 수 없어요. 나란이는 현지 경험·안내를 연결하는 서비스예요.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">가능 언어 <span className="text-red-500">*</span></label>
                <div className="space-y-3">
                  {formData.languages.map((lang, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <select
                        value={lang.language}
                        onChange={e => updateLanguage(idx, 'language', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] bg-white"
                      >
                        <option value="">언어 선택</option>
                        {getAvailableLanguages(idx).map(l => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                        {lang.language && <option value={lang.language}>{lang.language}</option>}
                      </select>
                      
                      <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 bg-white">
                        <div className={`w-2.5 h-2.5 rounded-full ${getLevelColor(lang.level)} shrink-0`} />
                        <select
                          value={lang.level}
                          onChange={e => updateLanguage(idx, 'level', e.target.value)}
                          className="bg-transparent border-none focus:outline-none text-sm w-20"
                        >
                          {[1,2,3,4,5].map(lvl => (
                            <option key={lvl} value={lvl}>Level {lvl}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => removeLanguage(idx)}
                          className="p-1.5 ml-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={addLanguage}
                  className="mt-3 flex items-center text-sm font-medium text-[#F5A623] hover:text-[#E08C10] transition-colors"
                >
                  <Plus className="w-4 h-4 mr-1" /> 언어 추가
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-700">테마 <span className="text-red-500">*</span></label>
                  <span className="text-xs text-gray-500 font-medium">최대 3개까지 선택 가능</span>
                </div>
                
                {formData.themes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                    {formData.themes.map(t => {
                      const isCurated = BROCHURE_THEMES.includes(t);
                      return (
                        <div key={t} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${isCurated ? 'bg-[#F5A623] text-white' : 'bg-[#FFF4E0] text-[#F5A623]'}`}>
                          <span>{t}</span>
                          <button onClick={() => toggleTheme(t)} className="hover:opacity-70"><X size={14} /></button>
                        </div>
                      )
                    })}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  {BROCHURE_THEMES.map(t => {
                    const isSelected = formData.themes.includes(t);
                    const disabled = !isSelected && formData.themes.length >= 3;
                    return (
                      <button
                        key={t}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleTheme(t)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                          isSelected ? 'bg-[#F5A623] text-white border-[#F5A623]' : 
                          disabled ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : 
                          'bg-white text-gray-600 border-gray-300 hover:border-[#F5A623] hover:text-[#F5A623]'
                        }`}
                      >
                        {t}
                      </button>
                    )
                  })}
                </div>

                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={themeInput}
                    onChange={e => setThemeInput(e.target.value)}
                    disabled={formData.themes.length >= 3}
                    placeholder="직접 입력 (예: 힐링)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] disabled:bg-gray-100 disabled:text-gray-400"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTheme();
                      }
                    }}
                  />
                  <button 
                    type="button"
                    disabled={formData.themes.length >= 3 || !themeInput.trim()}
                    onClick={handleAddCustomTheme}
                    className="px-4 py-2 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 disabled:bg-gray-300 transition-colors"
                  >
                    추가
                  </button>
                </div>
              </div>
            </div>
          </AccordionSection>

          {/* Section 2: 이미지 */}
          <AccordionSection
            ref={sectionRefs[2]}
            title="이미지"
            sectionNumber={2}
            status={getSectionStatus(2, isSection2Valid)}
            isValid={isSection2Valid}
            onHeaderClick={() => setActiveSection(2)}
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-sm text-gray-500">최대 10장까지 업로드 가능합니다. 드래그하여 순서를 변경할 수 있습니다.</p>
                <span className="text-sm font-medium text-gray-700 shrink-0">{formData.images.length} / 10</span>
              </div>

              <input 
                type="file" 
                multiple 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
              />

              <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={formData.images.map(img => img.id)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
                    {formData.images.length < 10 && (
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-[4/3] w-full border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 hover:border-[#F5A623] hover:text-[#F5A623] transition-colors"
                      >
                        <ImageIcon className="w-6 h-6 mb-1" />
                        <span className="text-sm font-medium">추가하기</span>
                      </button>
                    )}
                    {formData.images.map(img => (
                      <SortableImageItem 
                        key={img.id} 
                        image={img} 
                        isThumbnail={formData.thumbnailId === img.id}
                        onSetThumbnail={handleSetThumbnail}
                        onRemove={removeImage}
                        disableRemove={formData.images.length <= 1}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          </AccordionSection>

          {/* Section 3: 가격 / 온·오프라인 */}
          <AccordionSection
            ref={sectionRefs[3]}
            title="가격 설정"
            sectionNumber={3}
            status={getSectionStatus(3, isSection3Valid)}
            isValid={isSection3Valid}
            onHeaderClick={() => setActiveSection(3)}
          >
            <div className="space-y-6">
              {!formData.onlineAvailable && !formData.offlineAvailable && isVerified && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  최소 1개 이상의 투어 방식을 활성화해야 합니다.
                </div>
              )}
              {!formData.onlineAvailable && !isVerified && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  온라인 투어를 활성화해야 합니다. (오프라인 투어는 자격 인증 후 가능)
                </div>
              )}

              {/* 온라인 */}
              <div className={`p-4 border rounded-xl transition-colors ${formData.onlineAvailable ? 'border-[#F5A623] bg-[#FFF4E0]/20' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-gray-900">온라인 투어</h4>
                    <p className="text-xs text-gray-500 mt-0.5">채팅이나 화상으로 진행되는 투어</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={formData.onlineAvailable}
                      onChange={(e) => setFormData({ ...formData, onlineAvailable: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F5A623]"></div>
                  </label>
                </div>
                {formData.onlineAvailable && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">1일 기준 가격</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₩</span>
                      <input 
                        type="number"
                        value={formData.onlinePrice}
                        onChange={e => setFormData({ ...formData, onlinePrice: e.target.value })}
                        className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] bg-white font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        placeholder="0"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 오프라인 */}
              {canEnableOffline ? (
                <div className={`p-4 border rounded-xl transition-colors ${formData.offlineAvailable ? 'border-[#F5A623] bg-[#FFF4E0]/20' : 'border-gray-200 bg-white'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-gray-900">오프라인 투어</h4>
                      <p className="text-xs text-gray-500 mt-0.5">현장에서 직접 만나 진행되는 투어</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={formData.offlineAvailable}
                        onChange={(e) => setFormData({ ...formData, offlineAvailable: e.target.checked })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F5A623]"></div>
                    </label>
                  </div>
                  {formData.offlineAvailable && (
                    <div className="flex flex-col gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">1일 기준 가격</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₩</span>
                          <input 
                            type="number"
                            value={formData.offlinePrice}
                            onChange={e => setFormData({ ...formData, offlinePrice: e.target.value })}
                            className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623] bg-white font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="0"
                          />
                        </div>
                      </div>
                      
                      <div className="p-3 bg-blue-50 text-blue-800 text-sm rounded-lg">
                        <span className="font-semibold">오프라인 응대 언어:</span>{' '}
                        {brochureLangs.join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              ) : isVerified ? (
                <div className="p-4 border rounded-xl bg-gray-50 border-gray-200 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-400">오프라인 투어</h4>
                      <p className="text-xs text-gray-400 mt-0.5">현장에서 직접 만나 진행되는 투어</p>
                    </div>
                    <div className="w-11 h-6 bg-gray-200 rounded-full opacity-50 cursor-not-allowed flex items-center p-[2px]">
                      <div className="bg-white rounded-full h-5 w-5 border border-gray-300"></div>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500 flex flex-col gap-1">
                    <p>오프라인은 브로셔 '가능 언어'가 모두 인증 자격 언어일 때만 제공할 수 있어요. (인증 언어: {verifiedLangs.join(', ') || '없음'})</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 border rounded-xl bg-gray-50 border-gray-200 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-400">오프라인 투어</h4>
                      <p className="text-xs text-gray-400 mt-0.5">현장에서 직접 만나 진행되는 투어</p>
                    </div>
                    <div className="w-11 h-6 bg-gray-200 rounded-full opacity-50 cursor-not-allowed flex items-center p-[2px]">
                      <div className="bg-white rounded-full h-5 w-5 border border-gray-300"></div>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500 flex flex-col gap-1">
                    <p>국가자격 인증 후 오프라인 투어를 제공할 수 있어요.</p>
                    <button 
                      onClick={() => navigate('/profile')} 
                      className="text-[#F5A623] font-medium underline text-left hover:text-[#E08C10] w-fit"
                    >
                      자격 인증하러 가기
                    </button>
                  </div>
                </div>
              )}
            </div>
          </AccordionSection>

          {/* Section 4: 일정표 */}
          <AccordionSection
            ref={sectionRefs[4]}
            title="일정표"
            sectionNumber={4}
            status={getSectionStatus(4, isSection4Valid)}
            isValid={isSection4Valid}
            onHeaderClick={() => setActiveSection(4)}
          >
            <ItineraryEditor
              value={formData.itinerary}
              onChange={(newItinerary) => setFormData({ ...formData, itinerary: newItinerary })}
              minDays={1}
              minItemsPerDay={1}
            />
          </AccordionSection>

          {/* Section 5: 가용 요일 */}
          <AccordionSection
            ref={sectionRefs[5]}
            title="가용 요일"
            sectionNumber={5}
            status={getSectionStatus(5, isSection5Valid)}
            isValid={isSection5Valid}
            onHeaderClick={() => setActiveSection(5)}
          >
            <div className="space-y-6">
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-start gap-3">
                <Info className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-600 leading-relaxed">
                  예약 요청을 자동으로 막지 않습니다. 참고용 정보이며, 실제 수락 여부는 채팅에서 결정할 수 있습니다.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">투어 가능한 요일을 선택하세요 <span className="text-red-500">*</span></label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { code: 'mon', label: '월' },
                    { code: 'tue', label: '화' },
                    { code: 'wed', label: '수' },
                    { code: 'thu', label: '목' },
                    { code: 'fri', label: '금' },
                    { code: 'sat', label: '토' },
                    { code: 'sun', label: '일' },
                  ].map(day => {
                    const isSelected = formData.availableDays.includes(day.code);
                    return (
                      <button
                        key={day.code}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            availableDays: isSelected
                              ? prev.availableDays.filter(d => d !== day.code)
                              : [...prev.availableDays, day.code]
                          }));
                        }}
                        className={`w-12 h-12 rounded-full font-bold text-base transition-colors ${
                          isSelected
                            ? 'bg-[#F5A623] text-white shadow-md'
                            : 'bg-white text-gray-500 border border-gray-200 hover:border-[#F5A623] hover:text-[#F5A623]'
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">응답 가능 시간대 (선택)</label>
                <input 
                  type="text"
                  value={formData.responseHoursNote}
                  onChange={e => setFormData({ ...formData, responseHoursNote: e.target.value })}
                  placeholder="예: 보통 밤 10시 이후엔 응답이 어려워요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F5A623] focus:ring-1 focus:ring-[#F5A623]"
                />
              </div>
            </div>
          </AccordionSection>
        </div>
      </div>

      {/* 모바일/태블릿용 Bottom Fixed Bar (lg 이상에선 사이드바로 이동) */}
      <div className="lg:hidden fixed bottom-[64px] inset-x-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
        <div className="flex items-center justify-between max-w-[1000px] mx-auto gap-4">
          <div className="flex flex-col shrink-0">
            <span className="text-sm font-medium text-gray-500">진행률</span>
            <span className="text-lg font-bold text-gray-900">{completedSections} / 5</span>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end">
            <button 
              onClick={() => navigate('/guide/brochures')}
              className="px-4 py-3.5 bg-white text-gray-700 border border-gray-300 font-bold rounded-xl hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button 
              disabled={!allSectionsValid}
              onClick={handleSubmit}
              className="px-6 py-3.5 bg-[#F5A623] text-white font-bold rounded-xl hover:bg-[#E08C10] disabled:bg-gray-200 disabled:text-gray-400 transition-colors"
            >
              {isEditMode ? '수정 완료' : '등록'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
