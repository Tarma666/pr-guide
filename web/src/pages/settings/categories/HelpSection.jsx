import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function HelpSection() {
  return (
    <div className="flex flex-col gap-8 w-full max-w-[640px]">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">도움말 센터</h2>
        <div className="flex flex-col">
          <button 
            onClick={() => console.log('자주 묻는 질문 클릭')}
            className="flex justify-between items-center py-4 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100"
          >
            <span className="font-medium text-gray-700">자주 묻는 질문 (FAQ)</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
          <button 
            onClick={() => console.log('1:1 문의 클릭')}
            className="flex justify-between items-center py-4 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100"
          >
            <span className="font-medium text-gray-700">1:1 문의하기</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
          <button 
            onClick={() => console.log('서비스 이용약관 클릭')}
            className="flex justify-between items-center py-4 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-100"
          >
            <span className="font-medium text-gray-700">서비스 이용약관</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
          <button 
            onClick={() => console.log('개인정보 처리방침 클릭')}
            className="flex justify-between items-center py-4 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <span className="font-medium text-gray-700">개인정보 처리방침</span>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>
      </section>
    </div>
  );
}
