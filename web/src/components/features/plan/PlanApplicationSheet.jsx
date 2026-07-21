import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import useScrollLock from '../../../hooks/useScrollLock';
import { usePlanStore } from '../../../stores/usePlanStore';
import { useUiStore } from '../../../stores/uiStore';
import { useAuthStore } from '../../../stores/authStore';
import { canOfferOffline } from '../../../utils/guideLicense';

export default function PlanApplicationSheet({
  isOpen,
  onClose,
  planId,
  guideId,
  existingApplication
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  useScrollLock(isOpen);

  const { applyToPlan, withdrawApplication, plans } = usePlanStore();
  const { openModal } = useUiStore();
  const { user: currentUser } = useAuthStore();
  
  const plan = plans.find(p => p.id === planId);
  const isVerified = canOfferOffline(currentUser);
  const isOfflineRequested = plan?.offlineRequested || false;

  const [price, setPrice] = useState('');
  const [scheduleProposal, setScheduleProposal] = useState('');
  const [comment, setComment] = useState('');
  const [offlineOffered, setOfflineOffered] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setIsAnimating(true)));

      if (existingApplication) {
        setPrice(existingApplication.price || '');
        setScheduleProposal(existingApplication.scheduleProposal || '');
        setComment(existingApplication.comment || '');
        setPrice('');
        setScheduleProposal('');
        setComment('');
        setOfflineOffered(false);
      }
    } else {
      setIsAnimating(false);
    }
  }, [isOpen, existingApplication]);

  const handleTransitionEnd = (e) => {
    if (e.target === e.currentTarget && !isOpen) setShouldRender(false);
  };

  const handleSubmit = () => {
    if (!price || !scheduleProposal || !comment) {
      alert('모든 필드를 입력해주세요.');
      return;
    }

    if (offlineOffered && !isVerified) {
      console.error('Save blocked: Guide is not authorized for offline services.');
      alert('오프라인 서비스는 인증된 가이드만 제공할 수 있습니다.');
      return;
    }

    applyToPlan(planId, guideId, {
      price: parseInt(price, 10),
      scheduleProposal,
      comment,
      offlineOffered
    });

    onClose();
  };

  if (!shouldRender) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 z-[60] transition-colors duration-300 pointer-events-auto
          ${isAnimating ? 'bg-black/40 lg:bg-black/50' : 'bg-transparent'}
        `}
        onClick={onClose}
        onTransitionEnd={handleTransitionEnd}
      />
      
      {/* Sheet / Modal Container */}
      <div 
        className={`
          fixed z-[70] bg-white flex flex-col
          inset-x-0 bottom-0 rounded-t-2xl max-h-[90dvh]
          lg:inset-auto lg:top-1/2 lg:left-1/2
          lg:w-full lg:max-w-[480px] lg:rounded-2xl lg:max-h-[90vh]
          transform transition-all duration-300 ease-out
          ${isAnimating ? 'translate-y-0 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-100 opacity-100' : 'translate-y-full lg:-translate-x-1/2 lg:-translate-y-1/2 lg:scale-95 lg:opacity-0 opacity-0'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-bold text-gray-900">
            {existingApplication ? '제안 수정하기' : '플랜 지원하기'}
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          
          {existingApplication && existingApplication.status === 'rejected' && (
            <div className="bg-amber-50 text-amber-800 p-4 rounded-xl text-sm font-medium leading-relaxed">
              이전에 거절되었던 지원입니다. 다시 제출하면 '대기중' 상태로 전환되어 여행자가 다시 검토할 수 있습니다.
            </div>
          )}
          
          {existingApplication && existingApplication.status === 'withdrawn' && (
            <div className="bg-amber-50 text-amber-800 p-4 rounded-xl text-sm font-medium leading-relaxed">
              철회했던 지원입니다. 다시 제출하면 '대기중' 상태로 전환되어 여행자가 다시 검토할 수 있습니다.
            </div>
          )}

          {/* 오프라인 대면 동행 경고 및 선택 */}
          {isOfflineRequested && !isVerified && (
            <div className="bg-red-50 text-red-800 p-4 rounded-xl text-sm font-medium leading-relaxed">
              이 여행자는 오프라인 동행을 원해요. 오프라인은 국가자격 인증 가이드만 제공할 수 있어요. 온라인 지원만 가능합니다.
            </div>
          )}
          
          {isVerified && (
            <section>
              <label className="flex items-center gap-3 cursor-pointer p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors">
                <input
                  type="checkbox"
                  checked={offlineOffered}
                  onChange={(e) => setOfflineOffered(e.target.checked)}
                  className="w-5 h-5 text-[#F5A623] border-gray-300 rounded focus:ring-[#F5A623] cursor-pointer"
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-800 text-sm">오프라인 대면 동행 제공</span>
                  <span className="text-xs text-gray-500 mt-1">여행자의 플랜에 직접 만나서 가이드를 진행할 수 있습니다.</span>
                </div>
              </label>
            </section>
          )}

          {/* 가격 제안 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">총 제안 금액 (원)</h3>
            <input 
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="예: 250000"
              className="w-full p-3 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F5A623] focus:border-transparent"
            />
          </section>

          {/* 일정 제안 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">일정 제안</h3>
            <textarea
              value={scheduleProposal}
              onChange={(e) => setScheduleProposal(e.target.value)}
              placeholder="일자별 대략적인 코스를 제안해주세요."
              className="w-full p-3 text-sm bg-white border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#F5A623] focus:border-transparent h-24"
            />
          </section>

          {/* 코멘트 */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">코멘트 (인사말 및 어필)</h3>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="여행자에게 전달할 인사말이나 가이드로서의 장점을 어필해보세요."
              className="w-full p-3 text-sm bg-white border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#F5A623] focus:border-transparent h-24"
            />
          </section>

        </div>

        {/* Footer Area */}
        <div className="p-5 border-t border-gray-100 bg-white shrink-0 lg:rounded-b-2xl flex flex-col gap-3">
          <button
            onClick={handleSubmit}
            className="w-full py-3.5 text-base font-semibold rounded-xl transition-colors bg-[#F5A623] text-white hover:bg-[#E08C10]"
          >
            {existingApplication ? '수정 완료' : '지원하기'}
          </button>
          
          {existingApplication && existingApplication.status !== 'chat_started' && (
            <button
              onClick={() => {
                openModal('confirm', {
                  title: '지원을 철회하시겠습니까?',
                  content: '철회 후에는 되돌릴 수 없습니다.',
                  confirmLabel: '철회하기',
                  cancelLabel: '취소',
                  onConfirm: () => {
                    withdrawApplication(planId, existingApplication.id);
                    onClose();
                  }
                });
              }}
              className="w-full py-3.5 text-base font-semibold rounded-xl transition-colors bg-white border border-red-300 text-red-600 hover:bg-red-50"
            >
              지원 철회하기
            </button>
          )}
        </div>
      </div>
    </>
  );
}
