import React from 'react';
import { Store, ClipboardList, Star } from 'lucide-react';

const TABS = [
  { id: 'brochures',  label: '브로셔', Icon: Store },
  { id: 'plan_board', label: '플랜',   Icon: ClipboardList },
  { id: 'reviews',    label: '리뷰',   Icon: Star },
];

export default function GuideSubTabs({ active, onSelect }) {
  return (
    <div className="inline-flex bg-[#F3F4F6] p-1 rounded-full self-start lg:hidden">
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => onSelect(id)}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-full transition-all duration-200 ${
            active === id ? 'bg-white text-[#B86E0A] shadow-sm' : 'text-[#6B7280] bg-transparent'
          }`}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );
}
