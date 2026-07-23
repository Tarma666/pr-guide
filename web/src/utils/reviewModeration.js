export const REVIEW_MOD_STATUS = { 
  VISIBLE: 'visible', 
  REPORTED: 'reported', 
  BLINDED: 'blinded', 
  DISPUTED: 'disputed', 
  RESTORED: 'restored', 
  REMOVED: 'removed' 
};

export const isPubliclyVisible = (r) => ['visible', 'reported', 'restored'].includes(r?.moderationStatus ?? 'visible');
export const isBlinded = (r) => ['blinded', 'disputed'].includes(r?.moderationStatus);
export const isRemoved = (r) => r?.moderationStatus === 'removed';
export const canReport = (r) => ['visible', 'restored'].includes(r?.moderationStatus ?? 'visible');
