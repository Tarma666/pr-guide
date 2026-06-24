import { Server } from 'socket.io';

export default (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: '*', // TODO: 프론트엔드 URL로 제한
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // 채팅방 입장
    socket.on('join:chat', (data) => {
      // const { chatId } = data;
      // socket.join(`chat_${chatId}`);
    });

    // 채팅방 퇴장
    socket.on('leave:chat', (data) => {
      // const { chatId } = data;
      // socket.leave(`chat_${chatId}`);
    });

    // 메시지 전송
    socket.on('send:message', (data) => {
      // const { chatId, message } = data;
      // 메시지 저장 로직 후 해당 방에 뿌리기
      // io.to(`chat_${chatId}`).emit('receive:message', message);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
};
