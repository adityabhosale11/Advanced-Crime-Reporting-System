import io from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
      });

      this.socket.on('connect', () => {
        console.log('Connected to Socket.io server');
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from Socket.io server');
      });
    }
    return this.socket;
  }

  joinAdmin() {
    if (this.socket) {
      this.socket.emit('joinAdmin');
    }
  }

  onSOSAlert(callback) {
    if (this.socket) {
      this.socket.on('sosAlert', callback);
    }
  }

  onReportStatusUpdate(callback) {
    if (this.socket) {
      this.socket.on('reportStatusUpdate', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

const socketService = new SocketService();
export default socketService;
