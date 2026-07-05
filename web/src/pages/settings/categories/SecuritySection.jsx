import React, { useState } from 'react';

// 테스트를 위한 더미 데이터 2세트
// 사용자 A (자체 회원가입): { provider: null, email: 'tarma@example.com', emailVerified: true }
// 사용자 B (소셜 로그인): { provider: 'kakao', email: 'tarma@kakao.com', emailVerified: true }
const DUMMY_USER = { provider: null, email: 'tarma@example.com', emailVerified: true };

export default function SecuritySection() {
  const currentUser = DUMMY_USER;

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState(currentUser.email);

  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');

  const handleEmailChange = () => {
    console.log('이메일 변경 요청:', newEmail);
    setIsEditingEmail(false);
  };

  const handlePasswordChange = () => {
    console.log('비밀번호 변경 요청:', { pwCurrent, pwNew, pwConfirm });
  };

  const getProviderBadge = (provider) => {
    switch (provider) {
      case 'kakao': return <span className="px-2 py-1 text-xs rounded-md bg-[#FEE500] text-black font-semibold">카카오 가입</span>;
      case 'naver': return <span className="px-2 py-1 text-xs rounded-md bg-[#03C75A] text-white font-semibold">네이버 가입</span>;
      case 'google': return <span className="px-2 py-1 text-xs rounded-md bg-white border border-gray-300 text-gray-700 font-semibold">구글 가입</span>;
      case 'apple': return <span className="px-2 py-1 text-xs rounded-md bg-black text-white font-semibold">애플 가입</span>;
      default: return <span className="px-2 py-1 text-xs rounded-md bg-gray-100 text-gray-600 font-semibold">이메일 가입</span>;
    }
  };

  const getProviderName = (provider) => {
    switch (provider) {
      case 'kakao': return '카카오';
      case 'naver': return '네이버';
      case 'google': return '구글';
      case 'apple': return '애플';
      default: return '이메일';
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-[640px]">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">계정 정보</h2>
        
        <div className="flex flex-col gap-2 bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 font-medium">로그인 방식</span>
            {getProviderBadge(currentUser.provider)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500 font-medium">이메일</span>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${currentUser.emailVerified ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                {currentUser.emailVerified ? '인증완료' : '미인증'}
              </span>
            </div>
          </div>
          
          <div className="mt-2 pt-4 border-t border-gray-200">
            {!isEditingEmail ? (
              <div className="flex justify-between items-center">
                <span className="text-gray-900 font-medium">{currentUser.email}</span>
                <button onClick={() => setIsEditingEmail(true)} className="text-sm text-blue-600 font-medium hover:underline">변경</button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <input 
                  type="email" 
                  value={newEmail} 
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="새 이메일 주소"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsEditingEmail(false)} className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">취소</button>
                  <button onClick={handleEmailChange} className="px-3 py-1.5 text-sm bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700">확인</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">비밀번호 변경</h2>
        
        {currentUser.provider !== null ? (
          <p className="text-sm text-gray-500">
            {getProviderName(currentUser.provider)} 계정으로 로그인 중이라 별도 비밀번호가 없습니다.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <input 
              type="password" 
              placeholder="현재 비밀번호" 
              value={pwCurrent}
              onChange={(e) => setPwCurrent(e.target.value)}
              className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="password" 
              placeholder="새 비밀번호" 
              value={pwNew}
              onChange={(e) => setPwNew(e.target.value)}
              className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="password" 
              placeholder="새 비밀번호 확인" 
              value={pwConfirm}
              onChange={(e) => setPwConfirm(e.target.value)}
              className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button 
              onClick={handlePasswordChange}
              className="mt-2 w-full bg-gray-900 text-white font-semibold py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              변경하기
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
