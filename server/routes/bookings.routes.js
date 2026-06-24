import { Router } from 'express';
import * as bookingsCtrl from '../controllers/bookings.controller.js';

const router = Router();

router.get('/', bookingsCtrl.getBookings);
router.get('/traveler', bookingsCtrl.getTravelerBookings);
router.get('/guide', bookingsCtrl.getGuideBookings);
router.get('/:id', bookingsCtrl.getBookingById);
router.post('/', bookingsCtrl.createBooking);
router.put('/:id/status', bookingsCtrl.updateBookingStatus);

export default router;
