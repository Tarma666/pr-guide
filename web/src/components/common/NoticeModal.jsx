import React from 'react';
import { useUiStore } from '../../stores/uiStore';
import Modal from './Modal';

export default function NoticeModal() {
  const { modal, closeModal } = useUiStore();

  if (modal.type !== 'notice' || !modal.isOpen) return null;

  const { title = '안내', message } = modal.data || {};

  return (
    <Modal isOpen={true} onClose={closeModal} title={title} variant="dialog">
      <div className="flex flex-col gap-6 py-2">
        {message && (
          <p className="text-gray-700 whitespace-pre-line">{message}</p>
        )}
        <div className="mt-4">
          <button 
            onClick={closeModal}
            className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            확인
          </button>
        </div>
      </div>
    </Modal>
  );
}
