import { Router } from 'express';
import * as brochuresCtrl from '../controllers/brochures.controller.js';

const router = Router();

router.get('/', brochuresCtrl.getBrochures);
router.get('/me', brochuresCtrl.getMyBrochures);
router.get('/:id', brochuresCtrl.getBrochureById);
router.post('/', brochuresCtrl.createBrochure);
router.put('/:id', brochuresCtrl.updateBrochure);
router.delete('/:id', brochuresCtrl.deleteBrochure);
router.put('/:id/status', brochuresCtrl.updateBrochureStatus);
router.post('/:id/images', brochuresCtrl.addBrochureImage);
router.delete('/:id/images/:imageId', brochuresCtrl.deleteBrochureImage);
router.get('/:id/availability', brochuresCtrl.getBrochureAvailability);
router.post('/:id/availability', brochuresCtrl.addBrochureAvailability);
router.delete('/:id/availability/:availId', brochuresCtrl.deleteBrochureAvailability);
router.get('/:id/reviews', brochuresCtrl.getBrochureReviews);

export default router;
