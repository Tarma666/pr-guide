import { Router } from 'express';
import * as authCtrl from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/logout', authCtrl.logout);
router.post('/google', authCtrl.loginGoogle);
router.post('/kakao', authCtrl.loginKakao);
router.post('/naver', authCtrl.loginNaver);
router.post('/apple', authCtrl.loginApple);
router.post('/verify-email', authCtrl.verifyEmail);
router.post('/refresh', authCtrl.refresh);

export default router;
