import React, { useState } from 'react';

export default function DangerZoneSection({ onCancel }) {
  const [step, setStep] = useState(1);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleDeleteConfirm = () => {
    console.log('회원 탈퇴 요청');
    setStep(1);
    setDeleteConfirmText('');
    if (onCancel) onCancel();
  };

  const handleCancel = () => {
    if (step === 2) {
      setStep(1);
      setDeleteConfirmText('');
    } else {
      if (onCancel) onCancel();
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-[640px]">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">회원 탈퇴</h2>
        
        <div className="flex flex-col gap-4 p-4 border border-red-200 bg-red-50 rounded-lg">
          {step === 1 ? (
            <>
              <p className="text-gray-800 font-medium">정말 탈퇴하시겠습니까?</p>
              <p className="text-sm text-gray-600">
                탈퇴 시 브로셔, 채팅 기록, 리뷰 등 모든 데이터가 삭제되며 복구할 수 없습니다.
              </p>
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={handleCancel}
                  className="flex-1 py-3 bg-white border border-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  다음
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-gray-800 font-medium">탈퇴 확인</p>
              <p className="text-sm text-gray-600">
                아래 입력창에 <strong>탈퇴</strong>라고 정확히 입력해주세요.
              </p>
              <input 
                type="text" 
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="탈퇴"
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={handleCancel}
                  className="flex-1 py-3 bg-white border border-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  이전
                </button>
                <button 
                  onClick={handleDeleteConfirm}
                  disabled={deleteConfirmText !== '탈퇴'}
                  className={`flex-1 py-3 font-medium rounded-lg transition-colors ${
                    deleteConfirmText === '탈퇴' 
                      ? 'bg-red-600 text-white hover:bg-red-700' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  탈퇴하기
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
