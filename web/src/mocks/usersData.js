export const DUMMY_TRAVELERS = [
  {
    id: 1,
    name: '다나카 유이',
    role: 'traveler',
    profileImage: 'https://i.pravatar.cc/150?u=101',
    bio: '한국 아이돌을 좋아해서 이번이 3번째 한국 방문이에요!',
    gender: 'female',
    nationality: 'Japan',
    languages: [
      { name: '일본어', level: 5 },
      { name: '한국어', level: 2 }
    ]
  },
  {
    id: 102,
    name: 'Nguyen Minh',
    role: 'traveler',
    profileImage: 'https://i.pravatar.cc/150?u=102',
    bio: null, // 선택 필드 비어있는 케이스
    gender: 'male',
    nationality: 'Vietnam',
    languages: [
      { name: '베트남어', level: 5 },
      { name: '영어', level: 3 }
    ]
  },
  {
    id: 103,
    name: '박준호',
    role: 'traveler',
    profileImage: 'https://i.pravatar.cc/150?u=103',
    bio: '친구들과 맛있는 거 먹으러 여행 다니는 걸 좋아합니다.',
    gender: 'male',
    nationality: 'South Korea',
    languages: [
      { name: '한국어', level: 5 },
      { name: '영어', level: 2 }
    ]
  },
  {
    id: 104,
    name: '정수연',
    role: 'traveler',
    profileImage: 'https://i.pravatar.cc/150?u=104',
    bio: '사진 찍는 걸 좋아해서 예쁜 카페 위주로 다녀요.',
    gender: 'female',
    nationality: 'South Korea',
    languages: [
      { name: '한국어', level: 5 },
      { name: '일본어', level: 3 }
    ]
  },
  {
    id: 105,
    name: 'Supachai',
    role: 'traveler',
    profileImage: 'https://i.pravatar.cc/150?u=105',
    bio: 'Looking forward to exploring traditional culture.',
    gender: 'male',
    nationality: 'Thailand',
    languages: [
      { name: '태국어', level: 5 },
      { name: '영어', level: 4 }
    ]
  }
];

export const DUMMY_GUIDES = [
  {
    id: 201,
    name: '가이드A',
    role: 'guide',
    licenses: [] // 무자격(none)
  },
  {
    id: 202,
    name: '가이드B',
    role: 'guide',
    licenses: [
      { id: 1, userId: 202, licenseNumber: 'MOCK-EN-001', language: '영어', status: 'verified', verifiedAt: '2025-01-01T10:00:00Z' }
    ] // verified
  },
  {
    id: 203,
    name: '가이드C',
    role: 'guide',
    licenses: [
      { id: 2, userId: 203, licenseNumber: 'MOCK-ZH-001', language: '중국어', status: 'suspended', verifiedAt: '2024-05-01T10:00:00Z' }
    ] // 정지
  },
  {
    id: 204,
    name: '가이드D',
    role: 'guide',
    licenses: [
      { id: 3, userId: 204, licenseNumber: 'MOCK-EN-002', language: '영어', status: 'verified', verifiedAt: '2025-02-01T10:00:00Z' },
      { id: 4, userId: 204, licenseNumber: 'MOCK-JA-001', language: '일본어', status: 'verified', verifiedAt: '2025-02-01T11:00:00Z' }
    ] // 복수 언어
  }
];

export const getUserById = (id) => {
  const numId = Number(id);
  const guide = DUMMY_GUIDES.find(g => g.id === numId);
  if (guide) return guide;
  return DUMMY_TRAVELERS.find(t => t.id === numId);
};

export const getUserByName = (name) => {
  const guide = DUMMY_GUIDES.find(g => g.name === name);
  if (guide) return guide;
  return DUMMY_TRAVELERS.find(t => t.name === name);
};
