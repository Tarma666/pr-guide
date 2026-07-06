import React, { useState } from 'react';
import Modal from '../../common/Modal';

export default function CompleteBookingModal({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [confirmText, setConfirmText] = useState('');

  const handleCompleteConfirm = () => {
    if (onComplete) onComplete();
    handleClose();
  };

  const handleClose = () => {
    setStep(1);
    setConfirmText('');
    if (onClose) onClose();
  };

  const handleCancel = () => {
    if (step === 2) {
      setStep(1);
      setConfirmText('');
    } else {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="예약 완료 처리" variant="dialog">
      <div className="flex flex-col gap-6 py-2">
        {step === 1 ? (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-gray-800 font-medium">이 예약을 완료 처리하시겠습니까?</p>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>이 작업은 되돌릴 수 없습니다</li>
                <li>여행자에게 리뷰 작성 알림이 즉시 발송됩니다</li>
                <li>채팅방에 "여행이 종료되었습니다" 시스템 메시지가 추가됩니다</li>
              </ul>
            </div>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={handleCancel}
                className="flex-1 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                취소
              </button>
              <button 
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                계속
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-gray-800 font-medium">완료 확인</p>
              <p className="text-sm text-gray-600">
                아래 입력창에 <strong>완료</strong>라고 정확히 입력해주세요.
              </p>
              <input 
                type="text" 
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="완료"
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={handleCancel}
                className="flex-1 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                이전
              </button>
              <button 
                onClick={handleCompleteConfirm}
                disabled={confirmText !== '완료'}
                className={`flex-1 py-3 font-medium rounded-lg transition-colors ${
                  confirmText === '완료' 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                완료 처리하기
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
