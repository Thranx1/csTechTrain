class SocketManager {
  constructor() {
    this.socket = null;
    this.roomId = null;
    this.participantId = null;
    this.username = 'Player ' + Math.floor(Math.random() * 1000);
    this.role = 'player';
    this.participants = new Map();
  }

  connect() {
    this.socket = io();
    
    this.socket.on('connect', () => {
      console.log('已连接到服务器');
    });
    
    this.socket.on('disconnect', () => {
      console.log('已断开连接');
    });
    
    this.socket.on('stateUpdated', ({ participantId, state }) => {
      if (participantId !== this.participantId) {
        this.emit('stateUpdated', { participantId, state });
      }
    });
    
    this.socket.on('elementSynced', ({ participantId, element }) => {
      if (participantId !== this.participantId) {
        this.emit('elementSynced', { participantId, element });
      }
    });
    
    this.socket.on('elementDeleted', ({ participantId, elementId }) => {
      if (participantId !== this.participantId) {
        this.emit('elementDeleted', { participantId, elementId });
      }
    });
    
    this.socket.on('boardCleared', ({ participantId }) => {
      if (participantId !== this.participantId) {
        this.emit('boardCleared', { participantId });
      }
    });
    
    this.socket.on('cursorUpdated', ({ participantId, cursor }) => {
      if (participantId !== this.participantId) {
        this.emit('cursorUpdated', { participantId, cursor });
      }
    });
    
    this.socket.on('chatMessage', ({ participantId, message, timestamp }) => {
      this.emit('chatMessage', { participantId, message, timestamp });
    });
    
    this.socket.on('timingUpdated', ({ participantId, timing }) => {
      if (participantId !== this.participantId) {
        this.emit('timingUpdated', { participantId, timing });
      }
    });
    
    this.socket.on('tacticSaved', ({ participantId, tactics }) => {
      this.emit('tacticSaved', { participantId, tactics });
    });
    
    this.socket.on('tacticLoaded', ({ participantId, tactic }) => {
      this.emit('tacticLoaded', { participantId, tactic });
    });
    
    this.socket.on('participantJoined', ({ participantId, username, role, participants }) => {
      this.participants.set(participantId, { id: participantId, username, role });
      this.emit('participantJoined', { participantId, username, role });
    });
    
    this.socket.on('participantLeft', ({ participantId }) => {
      this.participants.delete(participantId);
      this.emit('participantLeft', { participantId });
    });
  }

  createRoom(callback) {
    this.socket.emit('createRoom', (response) => {
      if (response.success) {
        this.roomId = response.roomId;
        this.joinRoom(this.username, 'coach', callback);
      } else {
        callback({ success: false, message: response.message });
      }
    });
  }

  joinRoom(username, role, callback) {
    if (!this.roomId) {
      callback({ success: false, message: '房间ID不存在' });
      return;
    }
    
    this.username = username;
    this.role = role;
    
    this.socket.emit('joinRoom', { roomId: this.roomId, username, role }, (response) => {
      if (response.success) {
        this.participantId = response.participantId;
        callback({ success: true, participantId: this.participantId });
      } else {
        callback({ success: false, message: response.message });
      }
    });
  }

  leaveRoom() {
    if (this.roomId && this.participantId) {
      this.socket.emit('leaveRoom', { roomId: this.roomId, participantId: this.participantId });
      this.roomId = null;
      this.participantId = null;
    }
  }

  updateState(state) {
    if (this.roomId && this.participantId) {
      this.socket.emit('updateState', { roomId: this.roomId, participantId: this.participantId, state });
    }
  }

  syncElement(element) {
    if (this.roomId && this.participantId) {
      this.socket.emit('syncElement', { roomId: this.roomId, participantId: this.participantId, element });
    }
  }

  deleteElement(elementId) {
    if (this.roomId && this.participantId) {
      this.socket.emit('deleteElement', { roomId: this.roomId, participantId: this.participantId, elementId });
    }
  }

  clearBoard() {
    if (this.roomId && this.participantId) {
      this.socket.emit('clearBoard', { roomId: this.roomId, participantId: this.participantId });
    }
  }

  updateCursor(cursor) {
    if (this.roomId && this.participantId) {
      this.socket.emit('updateCursor', { roomId: this.roomId, participantId: this.participantId, cursor });
    }
  }

  chatMessage(message) {
    if (this.roomId && this.participantId) {
      this.socket.emit('chatMessage', { roomId: this.roomId, participantId: this.participantId, message });
    }
  }

  updateTiming(timing) {
    if (this.roomId && this.participantId) {
      this.socket.emit('updateTiming', { roomId: this.roomId, participantId: this.participantId, timing });
    }
  }

  saveTactic(name, state) {
    if (this.roomId && this.participantId) {
      this.socket.emit('saveTactic', { roomId: this.roomId, participantId: this.participantId, name, state });
    }
  }

  loadTactic(tacticId) {
    if (this.roomId && this.participantId) {
      this.socket.emit('loadTactic', { roomId: this.roomId, participantId: this.participantId, tacticId });
    }
  }

  getTactics(callback) {
    if (this.roomId && this.participantId) {
      this.socket.emit('getTactics', { roomId: this.roomId, participantId: this.participantId }, callback);
    }
  }

  on(event, callback) {
    this.socket.on(event, callback);
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }

  getRoomId() {
    return this.roomId;
  }

  getParticipantId() {
    return this.participantId;
  }

  getParticipants() {
    return Array.from(this.participants.values());
  }
}

export default SocketManager;
