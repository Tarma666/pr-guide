import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import GuidePlanBoard from '../../components/features/plan/GuidePlanBoard';

export default function GuidePlanBoardPage() {
  const navigate = useNavigate();
  const { role } = useAuthStore();

  useEffect(() => {
    if (role !== 'guide') {
      navigate('/explore', { replace: true });
    }
  }, [role, navigate]);

  return (
    <div className="flex flex-col h-full bg-white w-full mx-auto pb-10">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200 mb-6">
        <div className="px-4 py-4 lg:px-8 max-w-[1440px] mx-auto w-full">
          <h1 className="text-xl font-bold text-gray-900">플랜 게시판</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 lg:px-8 max-w-[1440px] mx-auto w-full">
          <GuidePlanBoard />
        </div>
      </div>
    </div>
  );
}
