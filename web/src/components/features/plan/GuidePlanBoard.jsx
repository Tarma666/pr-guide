import React, { useState } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { usePlanStore } from '../../../stores/usePlanStore';
import PlanApplicationSheet from './PlanApplicationSheet';

export default function GuidePlanBoard() {
  const { user } = useAuthStore();
  const { plans } = usePlanStore();

  const [planTab, setPlanTab] = useState('all');
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  return (
    <div className="flex flex-col">
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => setPlanTab('all')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors ${planTab === 'all' ? 'border-[#F5A623] text-[#F5A623]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          전체 게시판
        </button>
        <button
          onClick={() => setPlanTab('my_applications')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors ${planTab === 'my_applications' ? 'border-[#F5A623] text-[#F5A623]' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          내 지원 현황
        </button>
      </div>
      
      <div className="flex flex-col gap-4">
        {planTab === 'all' ? (
          plans
            .sort((a, b) => {
              const aOpen = a.status === 'open' ? 1 : 0;
              const bOpen = b.status === 'open' ? 1 : 0;
              return bOpen - aOpen;
            })
            .map(plan => {
              const isOpen = plan.status === 'open';
              return (
                <div key={plan.id} className={`border border-gray-200 rounded-xl p-5 bg-white flex flex-col gap-3 ${isOpen ? '' : 'opacity-50'}`}>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg text-gray-900 truncate pr-2 flex-1">{plan.region}</h3>
                    {!isOpen && <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full font-medium shrink-0">마감</span>}
                  </div>
                  
                  <div className="flex flex-col gap-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">일정:</span>
                      <span className="truncate">{plan.dateStart} ~ {plan.dateEnd}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">인원:</span>
                      <span>{plan.headcount}명</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">예산:</span>
                      <span>{plan.budgetMin.toLocaleString()}원 ~ {plan.budgetMax.toLocaleString()}원</span>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg line-clamp-2 mt-2">
                    {plan.content}
                  </div>

                  <div className="mt-2 pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-sm font-bold text-[#F5A623]">지원자 {plan.applications?.filter(a => a.status !== 'withdrawn').length || 0}명</span>
                    {isOpen && (
                      <button
                        onClick={() => { setSelectedPlanId(plan.id); setExistingApplication(null); setIsSheetOpen(true); }}
                        className="bg-[#F5A623] hover:bg-orange-500 text-white px-4 py-1.5 rounded-lg text-sm font-bold transition-colors"
                      >
                        지원하기
                      </button>
                    )}
                  </div>
                </div>
              );
            })
        ) : (
          plans
            .filter(p => p.applications?.some(app => app.guideId === user?.id))
            .map(plan => {
              const myApp = plan.applications.find(app => app.guideId === user?.id);
              const statusText = myApp.status === 'applied' ? '대기중' : myApp.status === 'chat_started' ? '채팅중' : myApp.status === 'withdrawn' ? '철회함' : myApp.status === 'rejected' ? '거절됨' : myApp.status;
              const isWithdrawn = myApp.status === 'withdrawn';
              return (
                <div 
                  key={plan.id} 
                  onClick={() => {
                    if (!isWithdrawn) {
                      setSelectedPlanId(plan.id);
                      setExistingApplication(myApp);
                      setIsSheetOpen(true);
                    }
                  }}
                  className={`border border-gray-200 rounded-xl p-5 bg-white flex flex-col gap-3 ${isWithdrawn ? 'cursor-default' : 'cursor-pointer hover:shadow-md transition-shadow'}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg text-gray-900 truncate pr-2 flex-1">{plan.region}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full font-bold shrink-0 ${myApp.status === 'chat_started' ? 'bg-orange-100 text-orange-700' : myApp.status === 'rejected' ? 'bg-red-50 text-red-600' : myApp.status === 'withdrawn' ? 'bg-gray-100 text-gray-500' : 'bg-gray-100 text-gray-700'}`}>
                      {statusText}
                    </span>
                  </div>
                  
                  <div className="flex flex-col gap-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">일정:</span>
                      <span className="truncate">{plan.dateStart} ~ {plan.dateEnd}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">인원:</span>
                      <span>{plan.headcount}명</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 shrink-0">예산:</span>
                      <span>{plan.budgetMin.toLocaleString()}원 ~ {plan.budgetMax.toLocaleString()}원</span>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg line-clamp-2 mt-2">
                    {plan.content}
                  </div>
                </div>
              );
            })
        )}
      </div>
      <PlanApplicationSheet 
        isOpen={isSheetOpen}
        onClose={() => { setIsSheetOpen(false); setSelectedPlanId(null); setExistingApplication(null); }}
        planId={selectedPlanId}
        guideId={user?.id}
        existingApplication={existingApplication}
      />
    </div>
  );
}
