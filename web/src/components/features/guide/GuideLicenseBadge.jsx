import React from 'react';
import { guideLicenseStatus, verifiedLanguages } from '../../../utils/guideLicense';
import { getUserById } from '../../../mocks/usersData';

export default function GuideLicenseBadge({ user, userId, showLanguages = false, className = '' }) {
  // id로 넘겼을 경우를 위한 헬퍼 연동 (user prop 우선)
  const targetUser = user || (userId ? getUserById(userId) : null);

  if (!targetUser || guideLicenseStatus(targetUser) !== 'verified') {
    return null;
  }

  const langs = verifiedLanguages(targetUser);

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-full shadow-sm ${className}`}>
      <span className="text-amber-500">🎖</span>
      <span className="text-[11px] sm:text-xs font-bold text-amber-700">국가자격 인증 가이드</span>
      {showLanguages && langs.length > 0 && (
        <>
          <span className="w-1 h-1 rounded-full bg-amber-300 mx-0.5"></span>
          <span className="text-[10px] sm:text-[11px] font-semibold text-amber-600/80">
            {langs.join(', ')}
          </span>
        </>
      )}
    </div>
  );
}
