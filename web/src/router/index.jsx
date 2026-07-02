import { createBrowserRouter } from 'react-router-dom';

import MainLayout from '@/components/layout/MainLayout';
import AuthLayout from '@/components/layout/AuthLayout';

import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Explore from '@/pages/explore/ExplorePage';
import BrochureDetail from '@/pages/explore/BrochureDetailPage';
import ChatListPage from '@/pages/chat/ChatListPage';
import ChatRoomPage from '@/pages/chat/ChatRoomPage';
import BookingsPage from '@/pages/booking/BookingsPage';
import BookingDetailPage from '@/pages/booking/BookingDetailPage';
import MyBrochures from '@/pages/guide/MyBrochures';
import BrochureRegistrationPage from '@/pages/guide/BrochureRegistrationPage';
import EditBrochure from '@/pages/guide/EditBrochure';
import BookingManagement from '@/pages/guide/BookingManagement';
import Profile from '@/pages/profile/Profile';
import ReviewManagement from '@/pages/reviews/ReviewManagement';
import Settings from '@/pages/settings/Settings';

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <Explore /> },
      { path: '/explore', element: <Explore /> },
      { path: '/explore/:id', element: <BrochureDetail /> },
      { path: '/chats', element: <ChatListPage /> },
      { path: '/chats/:id', element: <ChatRoomPage /> },
      { path: '/bookings', element: <BookingsPage /> },
      { path: '/bookings/:id', element: <BookingDetailPage /> },
      { path: '/guide/brochures', element: <MyBrochures /> },
      { path: '/guide/brochures/new', element: <BrochureRegistrationPage /> },
      { path: '/guide/brochures/:id/edit', element: <EditBrochure /> },
      { path: '/guide/bookings', element: <BookingManagement /> },
      { path: '/profile', element: <Profile /> },
      { path: '/reviews', element: <ReviewManagement /> },
      { path: '/settings', element: <Settings /> },
    ]
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/auth/login', element: <Login /> },
      { path: '/auth/register', element: <Register /> },
    ]
  }
]);
