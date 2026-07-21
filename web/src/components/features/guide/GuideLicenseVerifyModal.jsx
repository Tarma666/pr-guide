import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, Trash2 } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';

const LANGUAGE_OPTIONS = ['한국어', '일본어', '영어', '중국어', '태국어', '베트남어', '필리핀어'];

export default function GuideLicenseVerifyModal() {
  const { t } = useTranslation();
  const { modal, closeModal, showToast } = useUiStore();
  const { user, setUser } = useAuthStore();
  
  const [licenseNumber, setLicenseNumber] = useState('');
  const [languages, setLanguages] = useState(['한국어']);
  
  const isOpen = modal.isOpen && modal.type === 'guideLicenseVerify';
  if (!isOpen) return null;
  
  const handleAddLanguage = () => {
    setLanguages(prev => [...prev, LANGUAGE_OPTIONS[0]]);
  };
  
  const handleRemoveLanguage = (index) => {
    setLanguages(prev => prev.filter((_, i) => i !== index));
  };
  
  const handleLanguageChange = (index, val) => {
    setLanguages(prev => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!licenseNumber.trim()) {
      showToast('자격증 번호를 입력해주세요.', 'error');
      return;
    }
    
    // 중복 언어 체크
    if (new Set(languages).size !== languages.length) {
      showToast('동일한 언어가 중복 선택되었습니다.', 'error');
      return;
    }
    
    // 현재 user.licenses 가져오기
    const currentLicenses = user?.licenses || [];
    
    // 새로 추가할 행
    const newLicenses = languages.map(lang => ({
      id: Date.now() + Math.random(),
      userId: user.id,
      licenseNumber: licenseNumber.trim(),
      language: lang,
      status: 'pending',
      verifiedAt: null
    }));
    
    // 상태 업데이트 (TODO: 실 자격 진위검증 API 연동)
    // 실제 환경에서는 API 서버로 제출하고 pending 상태로 응답을 받아와야 함.
    setUser({
      ...user,
      licenses: [...currentLicenses, ...newLicenses]
    });
    
    showToast('자격 인증이 신청되었습니다. (검증 대기 중)', 'success');
    closeModal();
    // 모달 닫을 때 상태 초기화
    setLicenseNumber('');
    setLanguages(['한국어']);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">가이드 자격 인증</h2>
          <button onClick={closeModal} className="p-1 text-gray-500 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-gray-800 text-sm">관광통역안내사 자격증 번호</label>
            <input 
              type="text" 
              value={licenseNumber}
              onChange={e => setLicenseNumber(e.target.value)}
              placeholder="예: 11-11-1111"
              className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F5A623]"
            />
          </div>
          
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-gray-800 text-sm">인증 언어</label>
              <button 
                type="button"
                onClick={handleAddLanguage}
                className="flex items-center gap-1 text-sm text-blue-600 font-medium hover:text-blue-800"
              >
                <Plus size={16} /> 언어 추가
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
              {languages.map((lang, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <select
                    value={lang}
                    onChange={(e) => handleLanguageChange(index, e.target.value)}
                    className="flex-1 border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F5A623] bg-white"
                  >
                    {LANGUAGE_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {languages.length > 1 && (
                    <button 
                      type="button"
                      onClick={() => handleRemoveLanguage(index)}
                      className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              * 자격증 상에 명시된 언어를 모두 추가해주세요.
            </p>
          </div>
          
          <div className="mt-4">
            <button 
              type="submit"
              className="w-full bg-[#F5A623] text-white font-semibold py-3.5 rounded-lg hover:bg-[#E09612] transition-colors"
            >
              인증 신청하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
