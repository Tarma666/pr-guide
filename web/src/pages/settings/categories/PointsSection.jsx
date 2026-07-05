import React from 'react';

export default function PointsSection() {
  const points = 3200;

  return (
    <div className="flex flex-col gap-8 w-full max-w-[640px]">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">포인트 내역</h2>
        
        <div className="flex flex-col gap-2 bg-gray-50 p-6 rounded-lg text-center mt-2">
          <span className="text-sm text-gray-500 font-medium">현재 보유 포인트</span>
          <span className="text-3xl font-black text-[#F5A623]">{points.toLocaleString()} P</span>
        </div>
      </section>
    </div>
  );
}
