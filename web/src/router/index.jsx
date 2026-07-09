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
import GuideBrochuresPage from '@/pages/guide/GuideBrochuresPage';
import BrochureRegistrationPage from '@/pages/guide/BrochureRegistrationPage';

import PlansPage from '@/pages/plan/PlansPage';
import PlanRegistrationPage from '@/pages/plan/PlanRegistrationPage';
import PlanDetailPage from '@/pages/plan/PlanDetailPage';

import ProfilePage from '@/pages/profile/ProfilePage';
import ReviewsPage from '@/pages/reviews/ReviewsPage';
import SettingsPage from '@/pages/settings/SettingsPage';
import UserProfilePage from '@/pages/users/UserProfilePage';

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <Explore /> },
      { path: '/explore', element: <Explore /> },
      { path: '/explore/:id', element: <BrochureDetail /> },
      { path: '/chats', element: <ChatListPage /> },
      { path: '/chats/:id', element: <ChatListPage /> },
      { path: '/bookings', element: <BookingsPage /> },
      { path: '/bookings/:id', element: <BookingDetailPage /> },
      { path: '/guide/brochures', element: <GuideBrochuresPage /> },
      { path: '/guide/brochures/new', element: <BrochureRegistrationPage /> },
      { path: '/guide/brochures/:id/edit', element: <BrochureRegistrationPage /> },

      { path: '/plans', element: <PlansPage /> },
      { path: '/plans/new', element: <PlanRegistrationPage /> },
      { path: '/plans/:id', element: <PlanDetailPage /> },

      { path: '/profile', element: <ProfilePage /> },
      { path: '/reviews', element: <ReviewsPage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/users/:id', element: <UserProfilePage /> },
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
