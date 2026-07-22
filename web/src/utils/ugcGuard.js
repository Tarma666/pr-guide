import { UGC_GUARD_KEYWORDS } from '../constants/ugcGuardKeywords.js';

export const detectProhibited = (text) => {
  if (!text) {
    return { matched: false, category: null, keyword: null };
  }

  const normalizedText = String(text).trim().replace(/\s+/g, ' ').toLowerCase();

  for (const [catKey, keywords] of Object.entries(UGC_GUARD_KEYWORDS)) {
    const category = catKey.charAt(0);
    for (const keyword of keywords) {
      if (normalizedText.includes(keyword.toLowerCase())) {
        return {
          matched: true,
          category,
          keyword,
        };
      }
    }
  }

  return { matched: false, category: null, keyword: null };
};
