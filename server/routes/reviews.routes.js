import { Router } from 'express';
import * as reviewsCtrl from '../controllers/reviews.controller.js';

const router = Router();

router.get('/brochures/:brochureId', reviewsCtrl.getBrochureReviews);
router.post('/brochures/:brochureId', reviewsCtrl.createBrochureReview);
router.delete('/brochures/:reviewId', reviewsCtrl.deleteBrochureReview);
router.get('/guides/:guideId', reviewsCtrl.getGuideReviews);
router.post('/guides/:guideId', reviewsCtrl.createGuideReview);
router.delete('/guides/:reviewId', reviewsCtrl.deleteGuideReview);

export default router;
