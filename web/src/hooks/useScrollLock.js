import { useEffect } from 'react';

export default function useScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) return;

    // 모달이 여러 개 열릴 경우를 대비해 data-set으로 카운트 관리
    const currentCount = parseInt(document.body.dataset.scrollLockCount || '0', 10);
    document.body.dataset.scrollLockCount = (currentCount + 1).toString();

    // 첫 번째 모달이 열릴 때만 스크롤 방지 적용
    if (currentCount === 0) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      const count = parseInt(document.body.dataset.scrollLockCount || '0', 10) - 1;
      if (count <= 0) {
        document.body.dataset.scrollLockCount = '0';
        document.body.style.overflow = '';
      } else {
        document.body.dataset.scrollLockCount = count.toString();
      }
    };
  }, [isLocked]);
}
