import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import './index.css';

import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import AuthModal from '@/components/features/auth/AuthModal';
import ConfirmModal from '@/components/common/ConfirmModal';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <RouterProvider router={router} />
      <AuthModal />
      <ConfirmModal />
    </I18nextProvider>
  </StrictMode>,
);
