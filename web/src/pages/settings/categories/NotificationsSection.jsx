import React, { useState } from 'react';

const Switch = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
      checked ? 'bg-blue-600' : 'bg-gray-200'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export default function NotificationsSection() {
  const [notifChat, setNotifChat] = useState(true);
  const [notifBooking, setNotifBooking] = useState(true);
  const [notifMarketing, setNotifMarketing] = useState(true);

  return (
    <div className="flex flex-col gap-8 w-full max-w-[640px]">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">알림 설정</h2>
        <div className="flex flex-col divide-y divide-gray-100">
          <div className="flex justify-between items-center py-3">
            <span className="font-medium text-gray-700">채팅 메시지 알림</span>
            <Switch checked={notifChat} onChange={(val) => { setNotifChat(val); console.log('채팅 메시지 알림:', val); }} />
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="font-medium text-gray-700">예약 상태 변경 알림</span>
            <Switch checked={notifBooking} onChange={(val) => { setNotifBooking(val); console.log('예약 상태 변경 알림:', val); }} />
          </div>
          <div className="flex justify-between items-center py-3">
            <span className="font-medium text-gray-700">마케팅 알림</span>
            <Switch checked={notifMarketing} onChange={(val) => { setNotifMarketing(val); console.log('마케팅 알림:', val); }} />
          </div>
        </div>
      </section>
    </div>
  );
}
