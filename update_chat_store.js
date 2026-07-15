const fs = require('fs');
const chatListPath = './web/src/pages/chat/ChatListPage.jsx';
const chatRoomPath = './web/src/pages/chat/ChatRoomPage.jsx';
const chatStorePath = './web/src/stores/chatStore.js';

let chatListContent = fs.readFileSync(chatListPath, 'utf8');
let chatRoomContent = fs.readFileSync(chatRoomPath, 'utf8');

// Extract DUMMY_CHATS
const dummyChatsMatch = chatListContent.match(/const DUMMY_CHATS = \[[\s\S]*?\];/);
const dummyChats = dummyChatsMatch ? dummyChatsMatch[0] : '';

// Extract dummyBrochureItinerary and DUMMY_ROOMS
const dummyRoomsMatch = chatRoomContent.match(/const dummyBrochureItinerary = {[\s\S]*?};\n\nconst DUMMY_ROOMS = {[\s\S]*?};/);
const dummyRooms = dummyRoomsMatch ? dummyRoomsMatch[0] : '';

// Write to chatStore.js
const newChatStore = `import { create } from 'zustand';

${dummyChats}

${dummyRooms}

export const useChatStore = create((set) => ({
  chatList: DUMMY_CHATS,
  chatRooms: DUMMY_ROOMS,
  unreadCount: 0,
  activeChatId: null,

  setChatList: (chatList) => set({ chatList }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  setActiveChatId: (activeChatId) => set({ activeChatId }),
  
  addChat: (newChatSummary, newChatRoomDetail) => set((state) => ({
    chatList: [newChatSummary, ...state.chatList],
    chatRooms: { ...state.chatRooms, [newChatRoomDetail.id]: newChatRoomDetail }
  })),
}));
`;

fs.writeFileSync(chatStorePath, newChatStore);

// Remove DUMMY_CHATS from ChatListPage.jsx
chatListContent = chatListContent.replace(/const DUMMY_CHATS = \[[\s\S]*?\];\n\n/, '');
// Remove the useEffect that sets chatList
chatListContent = chatListContent.replace(/  useEffect\(\(\) => {\n    if \(chatList\.length === 0\) {\n      setChatList\(DUMMY_CHATS\);\n    }\n  }, \[chatList\.length, setChatList\]\);\n\n/, '');
fs.writeFileSync(chatListPath, chatListContent);

// Remove DUMMY_ROOMS from ChatRoomPage.jsx
chatRoomContent = chatRoomContent.replace(/const dummyBrochureItinerary = {[\s\S]*?};\n\nconst DUMMY_ROOMS = {[\s\S]*?};\n\n/, '');

// Replace DUMMY_ROOMS usage in ChatRoomPage
// const room = DUMMY_ROOMS[Number(chatId)];
// => const room = useChatStore(state => state.chatRooms[chatId]) || useChatStore(state => state.chatRooms[Number(chatId)]);
chatRoomContent = chatRoomContent.replace(
  /const room = DUMMY_ROOMS\[Number\(chatId\)\];/,
  'const chatRooms = useChatStore(state => state.chatRooms);\n  const room = chatRooms[chatId] || chatRooms[Number(chatId)];'
);

fs.writeFileSync(chatRoomPath, chatRoomContent);

console.log('Update complete.');
