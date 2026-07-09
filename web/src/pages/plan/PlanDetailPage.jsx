import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { usePlanStore } from '@/stores/usePlanStore';
import { useUiStore } from '@/stores/uiStore';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PlanDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isLoggedIn, user } = useAuthStore();
  const { plans, closePlanManually, startChatWithApplicant } = usePlanStore();
  const { openModal } = useUiStore();

  const plan = plans.find(p => p.id === parseInt(id, 10));

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
      return;
    }
    if (plan) {
      const isOwner = plan.travelerId === user?.id || (user?.id === 1 && plan.travelerId === 101);
      if (!isOwner) {
        alert('본인 플랜만 확인 가능합니다.');
        navigate('/plans', { replace: true });
      }
    }
  }, [isLoggedIn, navigate, plan, user]);

  const isOwner = plan && (plan.travelerId === user?.id || (user?.id === 1 && plan.travelerId === 101));
  if (!isLoggedIn || !plan || !isOwner) return null;

  const getStatusBadge = (status) => {
    if (status === 'open') return <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full font-medium">진행중</span>;
    return <span className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-full font-medium">마감됨</span>;
  };

  const handleClose = () => {
    openModal('confirm', {
      title: '플랜을 마감하시겠습니까?',
      content: '마감 후에는 가이드가 더 이상 지원할 수 없습니다.',
      confirmLabel: '마감하기',
      onConfirm: () => {
        closePlanManually(plan.id);
      }
    });
  };

  const handleChat = (app) => {
    startChatWithApplicant(plan.id, app.id);
    console.log(`[PlanDetailPage] startChatWithApplicant called: planId=${plan.id}, appId=${app.id}`);
    alert('채팅 기능은 준비 중입니다. (콘솔 확인)');
    // navigate(`/chats/${app.chatId || 'new'}`); // TODO
  };

  return (
    <div className="w-full max-w-[1024px] mx-auto p-4 lg:p-8 pb-32 min-h-[500px]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h1 className="text-2xl font-bold text-gray-900">{plan.region}</h1>
            {getStatusBadge(plan.status)}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-600 font-medium">
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> 일정: {plan.dateStart} ~ {plan.dateEnd}</span>
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> 인원: {plan.headcount}명</span>
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> 예산: {plan.budgetMin.toLocaleString()}원 ~ {plan.budgetMax.toLocaleString()}원</span>
          </div>
        </div>
        
        {plan.status === 'open' && (
          <button 
            onClick={handleClose}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-5 py-2.5 rounded-lg font-medium transition-colors shrink-0"
          >
            마감하기
          </button>
        )}
      </div>

      <section className="bg-gray-50 border border-gray-100 p-6 rounded-2xl mb-12">
        <h2 className="font-bold text-gray-800 mb-4 text-lg">요청 내용</h2>
        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{plan.content}</p>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <h2 className="text-xl font-bold text-gray-900">지원자 목록</h2>
          <span className="bg-[#F5A623] text-white px-2.5 py-0.5 rounded-full text-sm font-bold">{plan.applications.length}</span>
        </div>

        {plan.applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl border-dashed border-gray-300 bg-white">
            <p className="text-gray-500 font-medium">아직 지원자가 없어요</p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {plan.applications.map(app => (
              <div key={app.id} className="border border-gray-200 rounded-2xl p-6 bg-white flex flex-col md:flex-row gap-6 items-start md:items-center hover:shadow-sm transition-shadow">
                
                {/* 가이드 정보 */}
                <div className="flex items-center gap-4 w-full md:w-auto md:min-w-[220px]">
                  <ImageWithFallback 
                    src={app.guideProfileImage} 
                    alt={app.guideName}
                    fallbackType="avatar"
                    initial={app.guideName}
                    className="w-14 h-14 rounded-full object-cover border bg-gray-50 text-xl"
                  />
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-0.5">{app.guideName}</h3>
                    <p className="text-sm font-bold text-[#F5A623]">제안가: {app.price.toLocaleString()}원</p>
                  </div>
                </div>

                {/* 제안 내용 */}
                <div className="flex-1 text-sm text-gray-600 bg-gray-50 p-4 rounded-xl w-full border border-gray-100">
                  <p className="font-bold text-gray-800 mb-1.5">일정 제안</p>
                  <p className="mb-4 leading-relaxed">{app.scheduleProposal}</p>
                  <p className="font-bold text-gray-800 mb-1.5">코멘트</p>
                  <p className="leading-relaxed">{app.comment}</p>
                </div>

                {/* 우측 버튼 */}
                <div className="w-full md:w-auto flex justify-end shrink-0 mt-2 md:mt-0">
                  {app.status === 'applied' ? (
                    <button 
                      onClick={() => handleChat(app)}
                      className="w-full md:w-[140px] bg-black hover:bg-gray-800 text-white px-5 py-3 rounded-xl font-medium transition-colors"
                    >
                      채팅하기
                    </button>
                  ) : (
                    <button 
                      onClick={() => {
                        if (app.chatId) navigate(`/chats/${app.chatId}`);
                        else alert('채팅방 정보가 없습니다.');
                      }}
                      className="w-full md:w-[140px] bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 px-5 py-3 rounded-xl font-medium transition-colors"
                    >
                      채팅방 이동
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
