import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { usePlanStore } from '@/stores/usePlanStore';

export default function PlansPage() {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuthStore();
  const { plans } = usePlanStore();

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  if (!isLoggedIn) return null;

  const myPlans = plans.filter(p => p.travelerId === user?.id);

  const getStatusBadge = (status) => {
    if (status === 'open') return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">진행중</span>;
    return <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full font-medium">마감됨</span>;
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto p-4 lg:p-8 pb-24 h-full bg-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">내 플랜</h1>
        {myPlans.length > 0 && (
          <button 
            onClick={() => navigate('/plans/new')}
            className="bg-[#F5A623] hover:bg-orange-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            플랜 올리기
          </button>
        )}
      </div>
      
      {myPlans.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl border-dashed border-gray-300 bg-gray-50">
          <p className="text-gray-500 font-medium mb-4">아직 등록한 플랜이 없어요</p>
          <button 
            onClick={() => navigate('/plans/new')}
            className="bg-[#F5A623] hover:bg-orange-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            플랜 올리기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {myPlans.map(plan => (
            <div 
              key={plan.id}
              onClick={() => navigate(`/plans/${plan.id}`)}
              className="border border-gray-200 rounded-xl p-5 hover:shadow-md cursor-pointer transition-shadow bg-white flex flex-col gap-3"
            >
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-lg text-gray-900 truncate pr-2 flex-1">{plan.region}</h3>
                {getStatusBadge(plan.status)}
              </div>
              
              <div className="flex flex-col gap-1 text-sm text-gray-600 mt-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800 shrink-0">일정:</span>
                  <span className="truncate">{plan.dateStart} ~ {plan.dateEnd}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800 shrink-0">인원:</span>
                  <span>{plan.headcount}명</span>
                </div>
                {plan.languages && plan.languages.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800 shrink-0">언어:</span>
                    <span className="truncate">{plan.languages.join(', ')}</span>
                  </div>
                )}
                {plan.themes && plan.themes.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800 shrink-0">테마:</span>
                    <div className="flex flex-wrap gap-1">
                      {plan.themes.map((theme, idx) => (
                        <span 
                          key={idx} 
                          className="bg-[#F7EDD8] text-[#2C2010] text-[12px] px-2 py-0.5 rounded-full"
                        >
                          {theme}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800 shrink-0">예산:</span>
                  <span>{plan.budgetMin.toLocaleString()}원 ~ {plan.budgetMax.toLocaleString()}원</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#F5A623]">지원자 {plan.applications?.length || 0}명</span>
                  {plan.status === 'open' && plan.applications?.filter(a => ['applied','chat_started'].includes(a.status)).length === 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/plans/${plan.id}/edit`);
                      }}
                      className="text-xs font-semibold text-gray-500 hover:text-gray-800 hover:underline"
                    >
                      수정
                    </button>
                  )}
                </div>
                <span className="text-xs text-gray-400">{new Date(plan.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
