import React from 'react';
import { useUiStore } from '../../stores/uiStore';
import Modal from './Modal';

export default function ConfirmModal() {
  const { modal, closeModal } = useUiStore();
  
  if (modal.type !== 'confirm' || !modal.isOpen) return null;
  
  const { title = '확인', message, confirmLabel = '확인', onConfirm } = modal.data || {};

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    closeModal();
  };

  return (
    <Modal isOpen={true} onClose={closeModal} title={title} variant="dialog">
      <div className="flex flex-col gap-6 py-2">
        {message && (
          <p className="text-gray-700">{message}</p>
        )}
        <div className="flex gap-2 mt-4">
          <button 
            onClick={closeModal}
            className="flex-1 py-3 bg-gray-100 text-gray-800 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            취소
          </button>
          <button 
            onClick={handleConfirm}
            className="flex-1 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
