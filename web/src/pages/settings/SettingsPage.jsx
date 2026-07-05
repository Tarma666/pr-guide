import React, { useState, useEffect, useMemo } from 'react';
import SettingsCategoryList from './SettingsCategoryList';
import SecuritySection from './categories/SecuritySection';
import NotificationsSection from './categories/NotificationsSection';
import PointsSection from './categories/PointsSection';
import HelpSection from './categories/HelpSection';
import DangerZoneSection from './categories/DangerZoneSection';
import BottomSheet from '../../components/common/BottomSheet';

export default function SettingsPage() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [activeCategory, setActiveCategory] = useState(window.innerWidth < 1024 ? null : 'security');
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile && !activeCategory) {
        setActiveCategory('security');
        setIsSheetOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeCategory]);

  const handleSelect = (categoryKey) => {
    setActiveCategory(categoryKey);
    if (isMobile) {
      setIsSheetOpen(true);
    }
  };

  const handleSheetClose = () => {
    setIsSheetOpen(false);
    setTimeout(() => {
      if (window.innerWidth < 1024) {
        setActiveCategory(null);
      }
    }, 300);
  };

  const activeSectionContent = useMemo(() => {
    const commonProps = { onCancel: () => { if (isMobile) handleSheetClose(); } };
    
    switch (activeCategory) {
      case 'security': return <SecuritySection {...commonProps} />;
      case 'notifications': return <NotificationsSection {...commonProps} />;
      case 'points': return <PointsSection {...commonProps} />;
      case 'help': return <HelpSection {...commonProps} />;
      case 'danger': return <DangerZoneSection {...commonProps} />;
      default: return null;
    }
  }, [activeCategory, isMobile]);

  const activeTitle = useMemo(() => {
    switch (activeCategory) {
      case 'security': return '로그인 및 보안';
      case 'notifications': return '알림';
      case 'points': return '포인트';
      case 'help': return '도움말 센터';
      case 'danger': return '회원 탈퇴';
      default: return '';
    }
  }, [activeCategory]);

  return (
    <div className="w-full">
      <div className={`mx-auto p-4 pb-24 w-full lg:max-w-[900px] ${isMobile ? 'pt-6' : ''}`}>
        <div className="flex flex-col lg:grid lg:grid-cols-[220px_1fr] lg:gap-x-[40px]">
          
          <SettingsCategoryList 
            activeCategory={activeCategory}
            onSelect={handleSelect}
            isMobile={isMobile}
          />

          {!isMobile && (
            <main className="w-full mt-4 lg:mt-0">
              {activeSectionContent}
            </main>
          )}

        </div>
      </div>

      {isMobile && (
        <BottomSheet 
          isOpen={isSheetOpen} 
          onClose={handleSheetClose} 
          title={activeTitle}
        >
          {activeSectionContent}
        </BottomSheet>
      )}
    </div>
  );
}
