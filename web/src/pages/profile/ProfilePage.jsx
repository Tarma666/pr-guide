import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, Check, X, Plus, ChevronDown, Search, ChevronRight, ExternalLink, Settings } from 'lucide-react';
import countries from 'i18n-iso-countries';
import koLocale from 'i18n-iso-countries/langs/ko.json';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { guideLicenseStatus, verifiedLanguages } from '@/utils/guideLicense';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import GuideLicenseVerifyModal from '@/components/features/guide/GuideLicenseVerifyModal';
import GuideLicenseBadge from '../../components/features/guide/GuideLicenseBadge';

countries.registerLocale(koLocale);

const LANGUAGE_OPTIONS = ['한국어', '일본어', '영어', '중국어', '태국어', '베트남어', '필리핀어'];

const DUMMY_DATA = {
  id: 1,
  name: 'Tarma',
  profileImage: null, // 이 URL이 에러나면 이니셜 폴백 노출
  bio: '서울 토박이 가이드입니다. 숨겨진 로컬 맛집과 골목길을 안내해드려요.',
  gender: 'male', // 테스트용 other (선택안됨 상태)
  nationality: 'KR',
  createdAt: '2024-03-01',
  languages: [{ name: '일본어', level: 5 }, { name: '영어', level: 3 }],
  role: 'guide',
};

const getLevelColor = (level) => {
  if (level <= 2) return 'bg-orange-500';
  if (level === 3) return 'bg-yellow-500';
  return 'bg-green-500';
};

const ProfilePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isLoggedIn, role, user, setUser } = useAuthStore();
  const { openModal } = useUiStore();
  
  const [formData, setFormData] = useState(DUMMY_DATA);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(DUMMY_DATA.name);
  
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  
  const countryRef = useRef(null);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/auth/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryRef.current && !countryRef.current.contains(event.target)) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveName = () => {
    if (editNameValue.trim()) {
      setFormData(prev => ({ ...prev, name: editNameValue }));
    } else {
      setEditNameValue(formData.name);
    }
    setIsEditingName(false);
  };

  const handleAddLanguage = () => {
    setFormData(prev => ({
      ...prev,
      languages: [...prev.languages, { name: LANGUAGE_OPTIONS[0], level: 3 }]
    }));
  };

  const handleLanguageChange = (index, field, value) => {
    setFormData(prev => {
      const newLanguages = [...prev.languages];
      newLanguages[index] = { ...newLanguages[index], [field]: value };
      return { ...prev, languages: newLanguages };
    });
  };

  const handleRemoveLanguage = (index) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

  const hasDuplicateLanguage = (languages) => {
    const names = languages.map(l => l.name);
    return new Set(names).size !== names.length;
  };

  const handleSave = () => {
    const dataToSubmit = { ...formData };
    if (dataToSubmit.gender !== 'male' && dataToSubmit.gender !== 'female') {
      delete dataToSubmit.gender;
    }
    console.log('Saved Profile Data:', dataToSubmit);
  };

  const countryObj = countries.getNames('ko', { select: 'official' });
  const countryEntries = Object.entries(countryObj).map(([code, name]) => ({ code, name }));
  const filteredCountries = countryEntries.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()));

  // 개발용: pending 상태인 자격을 일괄 verified로 변경 (mock)
  const handleDevApproveLicense = () => {
    if (!user?.licenses) return;
    const updatedLicenses = user.licenses.map(l => 
      l.status === 'pending' 
        ? { ...l, status: 'verified', verifiedAt: new Date().toISOString() } 
        : l
    );
    setUser({ ...user, licenses: updatedLicenses });
  };

  if (!isLoggedIn) return null;

  const menuItems = role === 'guide' ? [
    { label: '내 브로셔 관리', path: '/guide/brochures' },
    { label: '내 공개 프로필 보기', path: `/users/${user?.id || 1}` }
  ] : [];

  return (
    <div className="mx-auto p-4 pb-24 w-full max-w-[640px] lg:max-w-[900px]">
      <div className="flex flex-col lg:grid lg:grid-cols-[220px_640px] gap-8 lg:gap-x-[40px]">
        {/* 가이드/메뉴 영역 (데스크탑: 왼쪽 order-1, 모바일: 아래 order-2) */}
        <aside className="hidden lg:flex order-2 lg:order-1 flex-col gap-4">
          {menuItems.length > 0 && (
            <section className="flex flex-col gap-2 w-full">
              <h3 className="font-semibold text-gray-800 mb-2">
                {role === 'guide' ? '가이드 메뉴' : '메뉴'}
              </h3>
              <ul className="flex flex-col divide-y divide-gray-100 bg-white border border-gray-100 rounded-lg overflow-hidden shadow-sm">
                {menuItems.map((item, idx) => (
                  <li key={idx}>
                    <button 
                      onClick={() => navigate(item.path)}
                      className="w-full px-4 py-4 flex justify-between items-center bg-white hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-gray-700">{item.label}</span>
                      <ChevronRight size={18} className="text-gray-400" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        {/* 폼 영역 (데스크탑: 오른쪽 order-2, 모바일: 위 order-1) */}
        <div className="order-1 lg:order-2 flex flex-col gap-8 w-full">
          {/* 1. 프로필 헤더 */}
          <section className="flex flex-col items-center gap-4 relative w-full">
            {role === 'guide' && (
              <button
                onClick={() => navigate(`/users/${user?.id || 1}`)}
                className="lg:hidden absolute top-0 left-0 flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-full hover:bg-gray-50 text-gray-700 transition-colors"
              >
                <ExternalLink size={16} />
                <span className="text-[12px] font-medium">공개 프로필</span>
              </button>
            )}
            
            {/* 설정 버튼 (모든 사용자에게 노출, 모바일 전용) */}
            <button
              onClick={() => navigate('/settings')}
              className="lg:hidden absolute top-0 right-0 p-2 text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
            >
              <Settings size={20} />
            </button>
            
            <div className="relative">
              <ImageWithFallback
                src={formData.profileImage}
                alt="Profile"
                fallbackType="avatar"
                initial={formData.name}
                className="w-24 h-24 rounded-full object-cover border bg-gray-50 text-4xl"
              />
          <button 
            onClick={() => console.log('사진 변경 클릭')}
            className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full border shadow-sm hover:bg-gray-50"
          >
            <Camera size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-1">
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={editNameValue} 
                onChange={(e) => setEditNameValue(e.target.value)}
                className="border rounded px-2 py-1 text-center font-semibold text-lg w-32 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              />
              <button onClick={handleSaveName} className="text-green-600 p-1 hover:bg-green-50 rounded"><Check size={18} /></button>
              <button onClick={() => { setEditNameValue(formData.name); setIsEditingName(false); }} className="text-red-600 p-1 hover:bg-red-50 rounded"><X size={18} /></button>
            </div>
          ) : (
            <h2 
              className="font-semibold text-2xl cursor-pointer hover:underline flex items-center gap-1"
              onClick={() => setIsEditingName(true)}
              title="이름 변경"
            >
              {formData.name}
            </h2>
          )}
          {role === 'guide' && <GuideLicenseBadge user={user} className="mt-1" showLanguages={true} />}
          <p className="text-sm text-gray-500 mt-1">{new Date(formData.createdAt).getFullYear()}년부터 활동</p>
        </div>
      </section>

      {/* 2. 소개 섹션 */}
      <section className="flex flex-col gap-2 w-full">
        <label className="font-semibold text-gray-800">소개</label>
        <div className="relative">
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            maxLength={500}
            rows={4}
            className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none pb-8"
            placeholder="자신을 소개해주세요."
          />
          <span className="absolute bottom-3 right-3 text-xs text-gray-400">
            {formData.bio.length}/500
          </span>
        </div>
      </section>

      {/* 3. 성별 + 국적 (2단 그리드) */}
      <section className="grid grid-cols-2 gap-4 w-full">
        {/* 성별 섹션 */}
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-gray-800">성별</label>
          <div role="radiogroup" className="flex gap-2">
            {['male', 'female'].map((g) => (
              <label 
                key={g} 
                className={`flex-1 flex items-center justify-center py-3 border rounded-lg cursor-pointer transition-colors text-sm font-medium ${
                  formData.gender === g 
                    ? 'border-[#F5A623] bg-[#F5A623] text-white shadow-inner' 
                    : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <input 
                  type="radio" 
                  name="gender" 
                  value={g} 
                  checked={formData.gender === g} 
                  onChange={handleChange} 
                  className="hidden" 
                />
                {g === 'male' ? '남' : '여'}
              </label>
            ))}
          </div>
        </div>

        {/* 국적 섹션 */}
        <div className="flex flex-col gap-2 relative" ref={countryRef}>
          <label className="font-semibold text-gray-800">국적</label>
          <div 
            className="w-full border rounded-lg p-3 text-sm flex justify-between items-center cursor-pointer bg-white"
            onClick={() => setIsCountryOpen(!isCountryOpen)}
          >
            <span className="truncate pr-2">{countryObj[formData.nationality] || '국적 선택'}</span>
            <ChevronDown size={16} className="text-gray-400 shrink-0" />
          </div>
          
          {isCountryOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-10 max-h-60 flex flex-col">
              <div className="p-2 border-b flex items-center gap-2">
                <Search size={16} className="text-gray-400" />
                <input 
                  type="text" 
                  placeholder="국가 검색..." 
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  className="w-full focus:outline-none text-sm"
                  autoFocus
                />
              </div>
              <div className="overflow-y-auto p-1 flex-1">
                {filteredCountries.map(c => (
                  <div 
                    key={c.code} 
                    className="p-2 text-sm hover:bg-gray-100 cursor-pointer rounded"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, nationality: c.code }));
                      setIsCountryOpen(false);
                      setCountrySearch('');
                    }}
                  >
                    {c.name}
                  </div>
                ))}
                {filteredCountries.length === 0 && (
                  <div className="p-4 text-center text-sm text-gray-500">검색 결과가 없습니다.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. 사용 언어 섹션 */}
      <section className="flex flex-col gap-3 w-full">
        <div className="flex justify-between items-center">
          <label className="font-semibold text-gray-800">사용 언어</label>
          <button 
            onClick={handleAddLanguage}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            <Plus size={16} /> 언어 추가
          </button>
        </div>
        
        {hasDuplicateLanguage(formData.languages) && (
          <p className="text-red-500 text-sm">동일한 언어가 중복 추가되었습니다.</p>
        )}

        <div className="flex flex-col gap-3">
          {formData.languages.map((lang, idx) => (
            <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2 sm:p-3 rounded-lg border">
              <select 
                value={lang.name}
                onChange={(e) => handleLanguageChange(idx, 'name', e.target.value)}
                className="flex-1 border rounded p-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {LANGUAGE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              
              <div className="flex-1 flex items-center gap-2">
                <select
                  value={lang.level}
                  onChange={(e) => handleLanguageChange(idx, 'level', parseInt(e.target.value))}
                  className="w-20 sm:w-24 border rounded p-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {[1, 2, 3, 4, 5].map(l => (
                    <option key={l} value={l}>Lv {l}</option>
                  ))}
                </select>
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${getLevelColor(lang.level)}`} title={`Level ${lang.level}`} />
              </div>

              <button 
                onClick={() => handleRemoveLanguage(idx)}
                className="p-1 sm:p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 가이드 자격 인증 (가이드 전용) */}
      {role === 'guide' && (
        <section className="flex flex-col gap-3 w-full border-t pt-6">
          <div className="flex justify-between items-center">
            <label className="font-semibold text-gray-800">가이드 자격 인증</label>
            {guideLicenseStatus(user) === 'none' && (
              <button 
                onClick={() => openModal('guideLicenseVerify')}
                className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded hover:bg-blue-100 font-medium transition-colors"
              >
                자격 인증하기
              </button>
            )}
            {guideLicenseStatus(user) === 'rejected' && (
              <button 
                onClick={() => openModal('guideLicenseVerify')}
                className="text-sm bg-red-50 text-red-600 px-3 py-1.5 rounded hover:bg-red-100 font-medium transition-colors"
              >
                재신청
              </button>
            )}
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 border flex flex-col gap-2">
            {guideLicenseStatus(user) === 'none' && (
              <p className="text-sm text-gray-500">
                인증된 관광통역안내사 자격이 없습니다. 오프라인 투어를 진행하려면 자격을 인증해주세요.
              </p>
            )}
            
            {guideLicenseStatus(user) === 'pending' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                    검증 중
                  </span>
                  <p className="text-sm text-gray-600">제출하신 자격증을 검증하고 있습니다. (영업일 기준 1~2일 소요)</p>
                </div>
                {/* 개발용 mock 액션 버튼 */}
                <button 
                  onClick={handleDevApproveLicense}
                  className="mt-2 text-xs bg-gray-200 text-gray-600 p-1.5 rounded w-max hover:bg-gray-300"
                  title="개발용: 진행중인 내역을 검증 완료로 처리합니다"
                >
                  [Dev Only] 검증 승인 처리
                </button>
              </div>
            )}
            
            {guideLicenseStatus(user) === 'verified' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full flex items-center gap-1">
                    <Check size={12} /> 인증 완료
                  </span>
                </div>
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">인증 언어:</span> {verifiedLanguages(user).join(', ')}
                </div>
              </div>
            )}
            
            {guideLicenseStatus(user) === 'rejected' && (
              <div className="flex items-start gap-2">
                <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full mt-0.5">
                  반려됨
                </span>
                <p className="text-sm text-gray-600">
                  입력하신 자격증 정보가 유효하지 않아 반려되었습니다. 정확한 정보로 다시 신청해주세요.
                </p>
              </div>
            )}
            
            {guideLicenseStatus(user) === 'suspended' && (
              <div className="flex items-start gap-2">
                <span className="px-2 py-1 text-xs font-medium bg-gray-200 text-gray-800 rounded-full mt-0.5">
                  자격 정지
                </span>
                <p className="text-sm text-gray-600">
                  현재 오프라인 투어 자격이 정지된 상태입니다. 고객센터로 문의해주세요.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

          {/* 7. 하단 버튼 영역 */}
          <div className="mt-4 flex justify-center w-full">
            <div className="w-full">
              <button 
                onClick={handleSave}
                className="w-full block bg-[#F5A623] text-white font-semibold py-3.5 rounded-lg hover:opacity-90 transition-opacity shadow-sm"
              >
                저장하기
              </button>
            </div>
          </div>
        </div>
      </div>
      <GuideLicenseVerifyModal />
    </div>
  );
};

export default ProfilePage;
