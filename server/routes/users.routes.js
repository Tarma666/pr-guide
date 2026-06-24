import { Router } from 'express';
import * as usersCtrl from '../controllers/users.controller.js';

const router = Router();

router.get('/me', usersCtrl.getMe);
router.put('/me', usersCtrl.updateMe);
router.delete('/me', usersCtrl.deleteMe);
router.put('/me/role', usersCtrl.updateRole);
router.get('/:id', usersCtrl.getUserById);
router.get('/:id/reviews', usersCtrl.getUserReviews);
router.get('/me/languages', usersCtrl.getMyLanguages);
router.post('/me/languages', usersCtrl.addMyLanguage);
router.delete('/me/languages/:id', usersCtrl.deleteMyLanguage);

export default router;
