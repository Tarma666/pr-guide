import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { usePlanStore } from '@/stores/usePlanStore';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Minus, Plus } from 'lucide-react';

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
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuthStore();
  const { createPlan } = usePlanStore();

  const [region, setRegion] = useState('');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [headcount, setHeadcount] = useState(1);
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn) return null;

  const handleSubmit = () => {
    if (!region || !startDate || !endDate || !budgetMin || !budgetMax || !content) {
      alert('모든 필드를 입력해주세요.');
      return;
    }
    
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
      content
    });
    
    navigate('/plans');
  };

  return (
    <div className="w-full max-w-[800px] mx-auto p-4 lg:p-8 pb-32 min-h-[500px]">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">플랜 등록</h1>
      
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
          <h2 className="font-semibold text-gray-800 mb-3">날짜</h2>
          <div className="border border-gray-300 rounded-lg p-1 bg-white">
            <DatePicker
              selectsRange={true}
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => setDateRange(update)}
              isClearable={true}
              placeholderText="여행 시작일과 종료일을 선택하세요"
              className="w-full px-3 py-2 focus:outline-none bg-transparent"
              dateFormat="yyyy.MM.dd"
              minDate={new Date()}
            />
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

        {/* 요청 내용 */}
        <section>
          <h2 className="font-semibold text-gray-800 mb-3">요청 내용</h2>
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="예: 2~3일 일정, 로컬 맛집 위주로 다니고 싶어요. 영어 가능하신 가이드분이면 좋겠습니다."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 h-32 resize-none focus:outline-none focus:border-[#F5A623]"
          />
        </section>
        
        <button 
          onClick={handleSubmit}
          className="w-full bg-[#F5A623] text-white font-bold py-4 rounded-xl mt-4 hover:opacity-90 transition-opacity"
        >
          플랜 등록하기
        </button>
      </div>
    </div>
  );
}
