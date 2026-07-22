import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { usePlanStore } from '@/stores/usePlanStore';
import { useUiStore } from '@/stores/uiStore';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import GuideLicenseBadge from '@/components/features/guide/GuideLicenseBadge';
import { MessageCircle, Minus, Wallet } from 'lucide-react';

export default function PlanDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isLoggedIn, user, isPhoneVerified } = useAuthStore();
  const { plans, closePlanManually, startChatWithApplicant, rejectApplication } = usePlanStore();
  const { openModal } = useUiStore();

  const plan = plans.find(p => p.id === parseInt(id, 10));

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
      return;
    }
    if (plan) {
      const isOwner = plan.travelerId === user?.id;
      if (!isOwner) {
        alert('본인 플랜만 확인 가능합니다.');
        navigate('/plans', { replace: true });
      }
    }
  }, [isLoggedIn, navigate, plan, user]);

  const isOwner = plan && plan.travelerId === user?.id;
  if (!isLoggedIn || !plan || !isOwner) return null;

  const validApplications = plan.applications?.filter(app => app.status !== 'withdrawn') || [];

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
    const executeChat = () => {
      startChatWithApplicant(plan.id, app.id, navigate);
    };

    if (user && !isPhoneVerified) {
      openModal('phoneVerification', { onVerified: executeChat });
    } else {
      executeChat();
    }
  };

  const handleReject = (appId) => {
    openModal('confirm', {
      title: '지원 제안을 거절하시겠습니까?',
      content: '거절 후에는 가이드의 제안을 수락할 수 없습니다.',
      confirmLabel: '거절하기',
      onConfirm: () => {
        rejectApplication(plan.id, appId);
      }
    });
  };

  return (
    <div className="w-full max-w-[1024px] mx-auto p-4 lg:p-8 pb-32 min-h-[500px]">
      <div className="mb-8">
        <div className="flex justify-between items-center gap-4 mb-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-gray-900 truncate">{plan.region}</h1>
            {getStatusBadge(plan.status)}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {plan.status === 'open' && (
              <button 
                onClick={handleClose}
                className="bg-white border border-red-300 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              >
                마감하기
              </button>
            )}
            <button
              onClick={() => openModal('report', { subjectType: 'plan', subjectId: plan.id })}
              className="text-xs text-gray-400 hover:text-red-500 underline px-1 py-1 transition-colors"
            >
              부적절 요청 신고
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-600 font-medium">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-[#5C7A94] rounded-full"></span> 일정: {plan.dateStart} ~ {plan.dateEnd}</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-[#5C7A94] rounded-full"></span> 인원: {plan.headcount}명</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-[#5C7A94] rounded-full"></span> 예산: {plan.budgetMin.toLocaleString()}원 ~ {plan.budgetMax.toLocaleString()}원</span>
        </div>
        {((plan.languages && plan.languages.length > 0) || (plan.themes && plan.themes.length > 0)) && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-600 font-medium mt-2">
            {plan.languages && plan.languages.length > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#5C7A94] rounded-full"></span>
                언어: {plan.languages.join(', ')}
              </span>
            )}
            {plan.themes && plan.themes.length > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#5C7A94] rounded-full"></span>
                테마:
                <span className="flex flex-wrap gap-1">
                  {plan.themes.map((theme, idx) => (
                    <span 
                      key={idx} 
                      className="bg-[#F7EDD8] text-[#2C2010] text-[12px] px-2 py-0.5 rounded-full font-medium"
                    >
                      {theme}
                    </span>
                  ))}
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      <section className="bg-gray-50 border border-gray-100 p-6 rounded-2xl mb-12">
        <h2 className="font-bold text-gray-800 mb-4 text-lg">요청 내용</h2>
        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{plan.content}</p>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <h2 className="text-xl font-bold text-gray-900">지원자 목록</h2>
          <span className="bg-[#F5A623] text-white px-2.5 py-0.5 rounded-full text-sm font-bold">{validApplications.length}</span>
        </div>

        {validApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl border-dashed border-gray-300 bg-white">
            <p className="text-gray-500 font-medium">아직 지원자가 없어요</p>
          </div>
        ) : (
          <div className="flex flex-col gap-5 mt-4">
            {validApplications.map(app => (
              <div key={app.id} className="border border-gray-200 rounded-2xl p-5 lg:p-6 bg-white flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch hover:shadow-sm transition-shadow">
                
                {/* 왼쪽 영역: lg에서는 프로필+버튼이 세로 배치, 모바일에서는 가로로 양끝 배치 */}
                <div className="flex flex-row lg:flex-col justify-between lg:justify-start items-center lg:items-start gap-3 w-full lg:w-[240px] shrink-0">
                  
                  {/* 가이드 정보 (프로필 클릭 시 상세로 이동) */}
                  <div 
                    onClick={() => navigate(`/users/${app.guideId}`)}
                    className="flex items-center gap-3 lg:gap-4 cursor-pointer hover:bg-[#FFF4E0] p-2 rounded-xl transition-colors min-w-0 flex-1 lg:flex-none"
                  >
                    <ImageWithFallback 
                      src={app.guideProfileImage} 
                      alt={app.guideName}
                      fallbackType="avatar"
                      initial={app.guideName}
                      className="w-12 h-12 lg:w-14 lg:h-14 rounded-full object-cover border bg-gray-50 text-lg lg:text-xl shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-col items-start gap-1 mb-1.5">
                        <h3 className="font-bold text-gray-900 text-base lg:text-lg">{app.guideName}</h3>
                        <GuideLicenseBadge userId={app.guideId} />
                      </div>
                      <div className="flex items-center gap-1">
                        <Wallet className="w-[14px] h-[14px] text-[#F5A623] lg:hidden shrink-0" />
                        <p className="text-xs lg:text-sm font-bold text-[#F5A623] whitespace-nowrap">제안가: {app.price.toLocaleString()}원</p>
                      </div>
                    </div>
                  </div>

                  {/* 버튼/상태 영역 */}
                  <div className="flex items-center gap-1 lg:gap-3 shrink-0">
                    {app.status === 'rejected' ? (
                      <span className="bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200">
                        거절됨
                      </span>
                    ) : app.status === 'applied' ? (
                      <>
                        {/* 데스크탑 버튼 */}
                        <div className="hidden lg:flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleChat(app); }}
                            className="bg-[#F5A623] hover:bg-[#E08C10] text-white px-3 py-1.5 rounded-lg text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            채팅하기
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleReject(app.id); }}
                            className="bg-white border border-red-300 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            제안 거절
                          </button>
                        </div>
                        {/* 모바일 아이콘 버튼 */}
                        <div className="flex lg:hidden items-center gap-1">
                          <button 
                            aria-label="채팅하기"
                            onClick={(e) => { e.stopPropagation(); handleChat(app); }}
                            className="w-10 h-10 flex items-center justify-center rounded-lg group shrink-0"
                          >
                            <div className="w-8 h-8 flex items-center justify-center bg-[#F5A623] group-hover:bg-[#E08C10] text-white rounded-lg transition-colors">
                              <MessageCircle className="w-4 h-4" />
                            </div>
                          </button>
                          <button 
                            aria-label="제안 거절"
                            onClick={(e) => { e.stopPropagation(); handleReject(app.id); }}
                            className="w-10 h-10 flex items-center justify-center rounded-lg group shrink-0"
                          >
                            <div className="w-8 h-8 flex items-center justify-center bg-white border border-red-300 text-red-600 group-hover:bg-red-50 rounded-lg transition-colors">
                              <Minus className="w-4 h-4" />
                            </div>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* 데스크탑 버튼 */}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (app.chatId) navigate(`/chats/${app.chatId}`);
                            else alert('채팅방 정보가 없습니다.');
                          }}
                          className="hidden lg:block bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 px-3 py-1.5 rounded-lg text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          채팅방 이동
                        </button>
                        {/* 모바일 아이콘 버튼 */}
                        <button 
                          aria-label="채팅방 이동"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (app.chatId) navigate(`/chats/${app.chatId}`);
                            else alert('채팅방 정보가 없습니다.');
                          }}
                          className="flex lg:hidden w-10 h-10 items-center justify-center rounded-lg group shrink-0"
                        >
                          <div className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 text-gray-800 group-hover:bg-gray-50 rounded-lg transition-colors">
                            <MessageCircle className="w-4 h-4" />
                          </div>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 제안 내용 */}
                <div className="flex-1 text-sm bg-[#FFFBF4] p-4 rounded-xl w-full border border-gray-100 flex flex-col justify-center mt-4 lg:mt-0">
                  <p className="font-medium text-[#2C2010] mb-1">일정 제안</p>
                  <p className="mb-3 leading-relaxed text-[#2C2010]/70 text-xs lg:text-sm">{app.scheduleProposal}</p>
                  <p className="font-medium text-[#2C2010] mb-1">코멘트</p>
                  <p className="leading-relaxed text-[#2C2010]/70 text-xs lg:text-sm">{app.comment}</p>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
