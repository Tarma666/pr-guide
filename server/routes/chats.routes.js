import { Router } from 'express';
import * as chatsCtrl from '../controllers/chats.controller.js';

const router = Router();

router.get('/', chatsCtrl.getChats);
router.get('/:id', chatsCtrl.getChatById);
router.post('/', chatsCtrl.createChat);
router.delete('/:id', chatsCtrl.deleteChat);
router.get('/:id/messages', chatsCtrl.getChatMessages);
router.post('/:id/messages', chatsCtrl.sendChatMessage);
router.put('/:id/messages/read', chatsCtrl.readChatMessage);
router.get('/:id/agreements', chatsCtrl.getChatAgreements);
router.post('/:id/agreements', chatsCtrl.createChatAgreement);
router.put('/:id/agreements/:agreementId', chatsCtrl.updateChatAgreement);

export default router;
