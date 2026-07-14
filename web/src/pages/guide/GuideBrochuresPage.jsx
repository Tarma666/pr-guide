import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/authStore';
import GuidePlanBoard from '../../components/features/plan/GuidePlanBoard';
import { Store, ClipboardList } from 'lucide-react';

const INITIAL_DUMMY_DATA = [
  {
    id: 1,
    thumbnail: '/images/seoul.png',
    title: '서울 강남 현지인 투어',
    region: '서울',
    onlineAvailable: true,
    offlineAvailable: true,
    onlinePrice: 15000,
    offlinePrice: 30000,
    status: 'active',
  },
  {
    id: 2,
    thumbnail: '/images/busan.png',
    title: '부산 해운대 맛집 투어',
    region: '부산',
    onlineAvailable: false,
    offlineAvailable: true,
    onlinePrice: null,
    offlinePrice: 30000,
    status: 'inactive',
  },
  {
    id: 3,
    thumbnail: 'https://images.unsplash.com/photo-1596700673412-2c0f20d6f2fb?auto=format&fit=crop&q=80&w=800',
    title: '제주 올레길 트레킹',
    region: '제주',
    onlineAvailable: false,
    offlineAvailable: true,
    onlinePrice: null,
    offlinePrice: 20000,
    status: 'active',
  },
];

export default function GuideBrochuresPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { role } = useAuthStore();
  
  // 빈 배열 테스트용으로 DUMMY_DATA를 사용합니다.
  const [brochures, setBrochures] = useState(INITIAL_DUMMY_DATA);
  const [mainTab, setMainTab] = useState('brochures');

  // 가이드 role 가드
  useEffect(() => {
    if (role !== 'guide') {
      navigate('/explore', { replace: true });
    }
  }, [role, navigate]);

  const toggleStatus = (id) => {
    setBrochures((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' }
          : b
      )
    );
  };

  return (
    <div className="flex flex-col h-full bg-white w-full mx-auto pb-10">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200">
        <div className="px-4 py-4 lg:px-8 max-w-[1440px] mx-auto w-full flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">내 브로셔 관리</h1>
            {mainTab === 'brochures' && (
              <button 
                onClick={() => navigate('/guide/brochures/new')}
                className="text-sm font-bold text-[#F5A623] hover:text-[#E08C10] transition-colors flex items-center gap-1"
              >
                <span>+</span> 새 브로셔 등록
              </button>
            )}
          </div>
          
          <div className="inline-flex bg-[#F3F4F6] p-1 rounded-full self-start lg:hidden">
            <button
              onClick={() => setMainTab('brochures')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-full transition-all duration-200 ${mainTab === 'brochures' ? 'bg-white text-[#B86E0A] shadow-sm' : 'text-[#6B7280] bg-transparent'}`}
            >
              <Store size={16} /> 내 브로셔 관리
            </button>
            <button
              onClick={() => setMainTab('plan_board')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-full transition-all duration-200 ${mainTab === 'plan_board' ? 'bg-white text-[#B86E0A] shadow-sm' : 'text-[#6B7280] bg-transparent'}`}
            >
              <ClipboardList size={16} /> 플랜 게시판
            </button>
          </div>
        </div>
      </div>

      {/* List / Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 lg:p-8 max-w-[1440px] mx-auto w-full">
          {mainTab === 'brochures' ? (
            brochures.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {brochures.map((brochure) => (
                  <div 
                    key={brochure.id}
                    className="bg-white border border-gray-100 rounded-2xl lg:rounded-xl shadow-sm hover:shadow-md transition-all flex flex-row lg:flex-col p-4 lg:p-0 gap-4 lg:gap-0 relative group"
                  >
                    {/* Thumbnail */}
                    <img 
                      src={brochure.thumbnail} 
                      alt={brochure.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 lg:w-full lg:h-auto lg:aspect-[4/3] lg:rounded-none lg:rounded-t-xl"
                    />
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center lg:justify-start lg:p-5">
                      
                      {/* Region & Badges */}
                      <div className="flex items-center space-x-2 mb-1 lg:mb-2 pr-16 lg:pr-0">
                        <span className="text-xs text-gray-500">{brochure.region}</span>
                        <div className="flex items-center gap-1">
                          {brochure.onlineAvailable && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#FFF4E0] text-[#B86E0A] rounded">온라인</span>
                          )}
                          {brochure.offlineAvailable && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#F7EDD8] text-[#2C2010] rounded">오프라인</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Title */}
                      <h3 className="text-base font-semibold text-gray-900 truncate mb-1 lg:mb-4 pr-16 lg:pr-0">
                        {brochure.title}
                      </h3>
                      
                      <div className="mt-auto flex items-end justify-between">
                         <div className="flex flex-col">
                           <span className="hidden lg:block text-xs text-gray-500 mb-0.5">최저가</span>
                           <span className="text-sm lg:text-lg font-bold text-gray-900">
                             ₩{(brochure.onlinePrice || brochure.offlinePrice).toLocaleString()}~
                           </span>
                         </div>
                      </div>
                      
                      {/* PC Bottom Actions */}
                      <div className="hidden lg:flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${brochure.status === 'active' ? 'text-[#F5A623]' : 'text-gray-400'}`}>
                            {brochure.status === 'active' ? '활성' : '비활성'}
                          </span>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="sr-only peer" 
                              checked={brochure.status === 'active'}
                              onChange={() => toggleStatus(brochure.id)}
                            />
                            <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#F5A623]"></div>
                          </label>
                        </div>
                        <button 
                          onClick={() => navigate(`/guide/brochures/${brochure.id}/edit`)} 
                          className="text-sm font-medium text-gray-500 hover:text-gray-900 underline underline-offset-2"
                        >
                          수정
                        </button>
                      </div>

                    </div>

                    {/* Mobile Toggle & Edit */}
                    <div className="lg:hidden absolute top-4 right-4 flex flex-col items-end gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold ${brochure.status === 'active' ? 'text-[#F5A623]' : 'text-gray-400'}`}>
                          {brochure.status === 'active' ? '활성' : '비활성'}
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={brochure.status === 'active'}
                            onChange={() => toggleStatus(brochure.id)}
                          />
                          <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#F5A623]"></div>
                        </label>
                      </div>
                    </div>
                    
                    <div className="lg:hidden absolute bottom-4 right-4">
                      <button 
                        onClick={() => navigate(`/guide/brochures/${brochure.id}/edit`)} 
                        className="text-xs font-medium text-gray-500 hover:text-gray-900 underline underline-offset-2"
                      >
                        수정
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 lg:py-32 text-center bg-white rounded-2xl border border-gray-100">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl text-gray-400">📄</span>
                </div>
                <p className="text-gray-900 font-bold mb-2">아직 등록한 브로셔가 없어요.</p>
                <p className="text-sm text-gray-500 mb-6">첫 브로셔를 등록하고 여행자들에게 나를 소개해보세요.</p>
                <button 
                  onClick={() => navigate('/guide/brochures/new')}
                  className="px-6 py-2.5 bg-[#F5A623] text-white font-bold rounded-lg hover:bg-[#E08C10] transition-colors"
                >
                  브로셔 등록하기
                </button>
              </div>
            )
          ) : (
            <GuidePlanBoard />
          )}
        </div>
      </div>
    </div>
  );
}
