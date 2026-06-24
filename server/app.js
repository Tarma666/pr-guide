import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import initSocket from './socket/index.js';
import env from './config/env.js';

// 라우터 임포트
import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import brochuresRoutes from './routes/brochures.routes.js';
import chatsRoutes from './routes/chats.routes.js';
import bookingsRoutes from './routes/bookings.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';

import { errorHandler } from './middlewares/error.middleware.js';

const app = express();
const httpServer = createServer(app);

// 미들웨어
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 라우트 설정
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/brochures', brochuresRoutes);
app.use('/api/chats', chatsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/reviews', reviewsRoutes);

// 기본 헬스체크 라우트
app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

// 전역 에러 핸들러
app.use(errorHandler);

// Socket.io 초기화
initSocket(httpServer);

const PORT = env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
