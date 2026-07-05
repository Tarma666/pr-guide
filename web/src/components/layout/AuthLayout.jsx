import React from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* /auth 경로는 Header와 하단 padding-bottom이 제외됩니다 */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}
