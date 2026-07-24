import React, { useState } from 'react';
import { useUiStore } from '@/stores/uiStore';
import Modal from '@/components/common/Modal';

const REPORT_REASONS_MAP = {
  review: ['허위사실·명예훼손', '욕설·비방·혐오', '광고·스팸·홍보', '개인정보 노출', '기타'],
  default: ['부적절 요청', '대리행위 요구', '무자격 대면 유도', '기타'],
};
const REPORT_TITLE_MAP = { review: '리뷰 신고', default: '부적절 요청 신고' };

export default function ReportModal() {
  const { modal, closeModal } = useUiStore();
  const [reason, setReason] = useState('');

  if (modal.type !== 'report' || !modal.isOpen) return null;

  const { subjectType, subjectId } = modal.data || {};
  const reasons = REPORT_REASONS_MAP[subjectType] ?? REPORT_REASONS_MAP.default;
  const title = REPORT_TITLE_MAP[subjectType] ?? REPORT_TITLE_MAP.default;

  const handleClose = () => {
    setReason('');
    closeModal();
  };

  const handleSubmit = () => {
    if (!reason) {
      alert('신고 사유를 선택해주세요.');
      return;
    }
    console.log('[Report]', { subjectType, subjectId, reason });
    handleClose();
  };

  return (
    <Modal isOpen={true} onClose={handleClose} title={title} variant="dialog">
      <div className="flex flex-col gap-5 py-2">
        <p className="text-sm text-gray-600">
          신고 사유를 선택해주세요.
        </p>

        <div className="flex flex-col gap-2">
          {reasons.map((item) => (
            <label
              key={item}
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                reason === item
                  ? 'border-[#F5A623] bg-[#FFF4E0]/30 font-semibold text-gray-900'
                  : 'border-gray-200 hover:bg-gray-50 text-gray-700'
              }`}
            >
              <input
                type="radio"
                name="reportReason"
                value={item}
                checked={reason === item}
                onChange={() => setReason(item)}
                className="w-4 h-4 text-[#F5A623] border-gray-300 focus:ring-[#F5A623]"
              />
              <span className="text-sm">{item}</span>
            </label>
          ))}
        </div>

        <div className="flex gap-2 mt-2">
          <button
            onClick={handleClose}
            className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold text-sm rounded-xl hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 bg-[#F5A623] text-white font-semibold text-sm rounded-xl hover:bg-[#E08C10] transition-colors"
          >
            신고 제출
          </button>
        </div>
      </div>
    </Modal>
  );
}
