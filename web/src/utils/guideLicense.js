/**
 * 가이드 자격 검증 관련 유틸리티 (순수 함수)
 * 
 * TODO: 실 자격 진위검증 API 연동 (큐넷/관광인/협회 API 등 실 연동 필요)
 */

export const guideLicenseStatus = (user) => {
  if (!user || !Array.isArray(user.licenses) || user.licenses.length === 0) return 'none';
  const s = user.licenses.map(l => l.status);
  if (s.includes('suspended')) return 'suspended';
  if (s.includes('verified'))  return 'verified';
  if (s.includes('pending'))   return 'pending';
  if (s.includes('rejected'))  return 'rejected';
  return 'none';
};

export const canOfferOffline = (user) => guideLicenseStatus(user) === 'verified';

export const verifiedLanguages = (user) => {
  if (guideLicenseStatus(user) !== 'verified') return [];
  return [...new Set(user.licenses.filter(l => l.status === 'verified').map(l => l.language))];
};

export const canOfferOfflineInLanguage = (user, lang) => verifiedLanguages(user).includes(lang);
