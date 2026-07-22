import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { usePlanStore } from '@/stores/usePlanStore';
import { useUiStore } from '@/stores/uiStore';
import { detectProhibited } from '@/utils/ugcGuard';
import CalendarRangePicker from '@/components/common/CalendarRangePicker';
import { Minus, Plus, Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { BROCHURE_THEMES } from '@/constants/themes';

const LANGUAGES = ['한국어', '일본어', '영어', '중국어', '태국어', '베트남어', '필리핀어'];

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

export default function PlanRegistrationPage() {
  const { id } = useParams();
  const isEditMode = !!id;

  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuthStore();
  const { createPlan, updatePlan, plans } = usePlanStore();
  const { openModal } = useUiStore();

  const [region, setRegion] = useState('');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [headcount, setHeadcount] = useState(1);
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [languages, setLanguages] = useState([]);
  const [themes, setThemes] = useState([]);
  const [content, setContent] = useState('');
  const [offlineRequested, setOfflineRequested] = useState(false);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);

  const handleToggleLanguage = (lang) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleToggleTheme = (theme) => {
    setThemes((prev) =>
      prev.includes(theme) ? prev.filter((t) => t !== theme) : [...prev, theme]
    );
  };
  const calendarRef = useRef(null);
  const languageRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setIsCalendarOpen(false);
      }
      if (languageRef.current && !languageRef.current.contains(e.target)) {
        setIsLanguageOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDateChange = ({ startDate: start, endDate: end }) => {
    setDateRange([start, end]);
    if (start && end) {
      setIsCalendarOpen(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const handleCalendarToggle = () => {
    setIsCalendarOpen(!isCalendarOpen);
  };

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    if (isEditMode && plans.length > 0) {
      const plan = plans.find(p => p.id === parseInt(id, 10));
      if (!plan) {
        alert('존재하지 않는 플랜입니다.');
        navigate('/plans', { replace: true });
        return;
      }
      if (plan.travelerId !== user?.id) {
        alert('본인의 플랜만 수정할 수 있습니다.');
        navigate('/plans', { replace: true });
        return;
      }
      
      const hasActiveApplications = plan.applications?.some(a => ['applied', 'chat_started'].includes(a.status));
      if (hasActiveApplications) {
        alert('지원자가 있어 수정할 수 없어요.');
        navigate(`/plans/${id}`, { replace: true });
        return;
      }

      setRegion(plan.region || '');
      setDateRange([plan.dateStart ? new Date(plan.dateStart) : null, plan.dateEnd ? new Date(plan.dateEnd) : null]);
      setHeadcount(plan.headcount || 1);
      setBudgetMin(plan.budgetMin || '');
      setBudgetMax(plan.budgetMax || '');
      setLanguages(plan.languages || []);
      setThemes(plan.themes || []);
      setContent(plan.content || '');
      setOfflineRequested(plan.offlineRequested || false);
    }
  }, [id, isEditMode, plans, user, navigate]);

  if (!isLoggedIn) return null;

  const handleSubmit = () => {
    if (!region || !startDate || !endDate || !budgetMin || !budgetMax || !content) {
      alert('모든 필드를 입력해주세요.');
      return;
    }

    const executeSubmit = () => {
      if (isEditMode) {
        updatePlan(parseInt(id, 10), {
          region,
          dateStart: startDate.toISOString().split('T')[0],
          dateEnd: endDate.toISOString().split('T')[0],
          headcount,
          budgetMin: parseInt(budgetMin, 10),
          budgetMax: parseInt(budgetMax, 10),
          languages,
          themes,
          content,
          offlineRequested
        });
        navigate(`/plans/${id}`, { replace: true });
      } else {
        // 더미 유저일 경우 101 번호를 유지하여 리스트에서 확인할 수 있게 함
        const travelerId = user?.id === 1 ? 101 : (user?.id || Date.now());

        createPlan({
          travelerId,
          travelerName: user?.name || '여행자',
          region,
          dateStart: startDate.toISOString().split('T')[0],
          dateEnd: endDate.toISOString().split('T')[0],
          headcount,
          budgetMin: parseInt(budgetMin, 10),
          budgetMax: parseInt(budgetMax, 10),
          languages,
          themes,
          content,
          offlineRequested
        });
        
        navigate('/plans');
      }
    };

    const r = detectProhibited(content);
    if (r.matched) {
      console.warn('[UGC-Guard]', { surface: 'plan', category: r.category, keyword: r.keyword });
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

  return (
    <div className="w-full max-w-[800px] mx-auto p-4 lg:p-8 pb-32 min-h-[500px]">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">{isEditMode ? '플랜 수정' : '플랜 등록'}</h1>
      
      <div className="flex flex-col gap-8 bg-white p-6 rounded-2xl border border-gray-200">
        {/* 지역 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">지역</h2>
          <input 
            type="text" 
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="예: 서울 강남구"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-[#F5A623]"
            list="regions-list"
          />
          <datalist id="regions-list">
            {REGIONS.map((r, idx) => (
              <option key={idx} value={r.name}>{r.sub}</option>
            ))}
          </datalist>
        </section>

        {/* 날짜 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-gray-500" />
            날짜
          </h2>
          <div className="relative" ref={calendarRef}>
            <div 
              onClick={handleCalendarToggle}
              className="border border-gray-300 rounded-lg px-4 py-3 bg-white cursor-pointer hover:border-[#F5A623] transition-colors"
            >
              {startDate ? (
                <span className="text-gray-900 font-medium">
                  {formatDate(startDate)} ~ {endDate ? formatDate(endDate) : ''}
                </span>
              ) : (
                <span className="text-gray-400">여행 시작일과 종료일을 선택하세요</span>
              )}
            </div>
            
            {isCalendarOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] w-full z-50">
                <CalendarRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  onChange={handleDateChange}
                  minDate={new Date()}
                />
              </div>
            )}
          </div>
        </section>

        {/* 인원 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">인원</h2>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setHeadcount(Math.max(1, headcount - 1))}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <Minus size={18} />
            </button>
            <span className="text-lg font-medium w-8 text-center">{headcount}</span>
            <button 
              onClick={() => setHeadcount(headcount + 1)}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <Plus size={18} />
            </button>
          </div>
        </section>

        {/* 언어 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">언어</h2>
          <div className="relative" ref={languageRef}>
            <div 
              onClick={() => setIsLanguageOpen(!isLanguageOpen)}
              className="border border-gray-300 rounded-lg px-4 py-3 bg-white cursor-pointer hover:border-[#F5A623] transition-colors flex items-center justify-between"
            >
              {languages.length > 0 ? (
                <span className="text-gray-900 font-medium">
                  {languages.join(', ')}
                </span>
              ) : (
                <span className="text-gray-400">언어 선택 (선택사항)</span>
              )}
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </div>
            
            {isLanguageOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] w-full z-50 bg-white border border-gray-200 rounded-xl shadow-lg p-4 max-h-60 overflow-y-auto">
                <div className="flex flex-col gap-2.5">
                  {LANGUAGES.map((lang) => {
                    const isSelected = languages.includes(lang);
                    return (
                      <label key={lang} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1.5 rounded transition-colors">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleLanguage(lang)}
                          className="w-4 h-4 text-[#F5A623] border-gray-300 rounded focus:ring-[#F5A623] cursor-pointer"
                        />
                        <span className="text-sm font-medium text-gray-700 select-none">{lang}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 테마 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">테마</h2>
          <div className="flex flex-wrap gap-2">
            {BROCHURE_THEMES.map((theme) => {
              const isSelected = themes.includes(theme);
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => handleToggleTheme(theme)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                    isSelected
                      ? 'bg-[#F5A623] text-white border-[#F5A623]'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-[#F5A623] hover:text-[#F5A623]'
                  }`}
                >
                  {theme}
                </button>
              );
            })}
          </div>
        </section>

        {/* 요청 내용 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">요청 내용</h2>
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="예: 2~3일 일정, 로컬 맛집 위주로 다니고 싶어요. 영어 가능하신 가이드분이면 좋겠습니다."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 h-32 resize-none focus:outline-none focus:border-[#F5A623]"
          />
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            가이드에게 대리구매·줄서기 대행 등 심부름/대행은 요청할 수 없어요. 나란이는 현지 경험·안내를 연결하는 서비스예요.
          </p>
        </section>

        {/* 오프라인 대면 동행 원함 */}
        <section>
          <label className="flex items-center gap-3 cursor-pointer p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={offlineRequested}
              onChange={(e) => setOfflineRequested(e.target.checked)}
              className="w-5 h-5 text-[#F5A623] border-gray-300 rounded focus:ring-[#F5A623] cursor-pointer"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-gray-800">오프라인 대면 동행 원함</span>
              <span className="text-sm text-gray-500">현지에서 가이드를 직접 만나 안내를 받고 싶다면 체크해주세요.</span>
            </div>
          </label>
        </section>

        {/* 예산 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">예산 (원)</h2>
          <div className="flex items-center gap-3">
            <input 
              type="number" 
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              placeholder="최소"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-[#F5A623]"
            />
            <span className="text-gray-500 font-medium">~</span>
            <input 
              type="number" 
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              placeholder="최대"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-[#F5A623]"
            />
          </div>
        </section>
        
        <button 
          onClick={handleSubmit}
          className="w-full bg-[#F5A623] text-white font-bold py-4 rounded-xl mt-4 hover:opacity-90 transition-opacity"
        >
          {isEditMode ? '수정 완료' : '플랜 등록하기'}
        </button>
      </div>
    </div>
  );
}
