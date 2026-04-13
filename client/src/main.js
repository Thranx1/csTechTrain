import MapManager from './canvas/MapManager.js';
import CanvasManager from './canvas/CanvasManager.js';
import SocketManager from './socket/SocketManager.js';
import TimingManager from './timing/TimingManager.js';
import TrajectoryManager from './trajectory/TrajectoryManager.js';
import TrainingManager from './training/TrainingManager.js';

class App {
  constructor() {
    this.canvasManager = new CanvasManager('boardCanvas');
    this.socketManager = new SocketManager();
    this.timingManager = new TimingManager();
    this.trajectoryManager = new TrajectoryManager();
    this.trainingManager = new TrainingManager(this.canvasManager);
    this.canvasManager.trainingManager = this.trainingManager;
    
    this.currentMap = 'dust2';
    this.isRoomActive = false;
    this.currentMode = 'tactic';
    
    this.init();
  }

  async init() {
    try {
      console.log('[CSBoard] 初始化开始...');
      
      this.setupEventListeners();
      console.log('[CSBoard] 事件监听器已设置');
      
      try {
        this.socketManager.connect();
        console.log('[CSBoard] Socket连接中...');
        
        this.setupSocketListeners();
        console.log('[CSBoard] Socket监听器已设置');
      } catch (socketError) {
        console.warn('[CSBoard] Socket连接失败（离线模式）:', socketError.message);
        console.warn('[CSBoard] 继续以单机模式运行...');
      }
      
      this.setupModeSwitch();
      console.log('[CSBoard] 模式切换已设置');
      
      this.setupTrainingControls();
      console.log('[CSBoard] 训练控制已设置');

      console.log('[CSBoard] 正在加载地图:', this.currentMap);
      await this.canvasManager.loadMap(this.currentMap);
      console.log('[CSBoard] 地图加载完成，开始渲染');
      
      this.canvasManager.render();
      console.log('[CSBoard] 初始化完成！');
      
      setTimeout(() => {
        console.log('[CSBoard] 延迟刷新确保显示正常');
        this.canvasManager.render();
      }, 100);
      
    } catch (error) {
      console.error('[CSBoard] 初始化失败:', error);
      alert('系统初始化失败: ' + error.message);
    }
  }

  setupEventListeners() {
    this.setupToolButtons();
    this.setupColorButtons();
    this.setupActionButtons();
    this.setupMapControls();
    this.setupChat();
    this.setupTacticManagement();
    this.setupRoomButtons();
    this.setupUtilityControls();
    this.setupPlayerDeployment();
    this.setupMobileMenu();
  }

  setupToolButtons() {
    const toolButtons = document.querySelectorAll('.tool-btn');
    toolButtons.forEach(button => {
      button.addEventListener('click', () => {
        toolButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        this.canvasManager.setTool(button.dataset.tool);
      });
    });
  }

  setupUtilityControls() {
    this.currentFaction = 'ct';
    this.soundFaction = 'ct';
    
    const factionBtns = document.querySelectorAll('.faction-btn[data-faction]');
    factionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        factionBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFaction = btn.dataset.faction;
      });
    });

    const soundFactionBtns = document.querySelectorAll('.faction-btn[data-sound-faction]');
    soundFactionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        soundFactionBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.soundFaction = btn.dataset.soundFaction;
      });
    });

    const utilityBtns = document.querySelectorAll('.utility-btn');
    utilityBtns.forEach(button => {
      button.addEventListener('click', () => {
        utilityBtns.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        this.canvasManager.setTool(button.dataset.type);
        
        if (button.classList.contains('sound-btn')) {
          this.canvasManager.currentFaction = this.soundFaction;
        } else {
          this.canvasManager.currentFaction = this.currentFaction;
        }
      });
    });
  }

  setupPlayerDeployment() {
    const playerBtns = document.querySelectorAll('.player-btn');
    
    playerBtns.forEach(button => {
      button.addEventListener('click', () => {
        playerBtns.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        const playerType = button.dataset.type;
        this.canvasManager.setTool(playerType);
        
        const isCT = playerType.startsWith('ct');
        this.canvasManager.currentColor = isCT ? '#3b82f6' : '#ef4444';
      });
    });
  }

  setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
        if (sidebarOverlay) {
          sidebarOverlay.style.display = sidebar.classList.contains('mobile-open') ? 'block' : 'none';
        }
      });
      
      if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
          sidebar.classList.remove('mobile-open');
          sidebarOverlay.style.display = 'none';
        });
      }
    }
  }

  setupColorButtons() {
    const colorButtons = document.querySelectorAll('.color-swatch');
    colorButtons.forEach(button => {
      button.addEventListener('click', () => {
        colorButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        this.canvasManager.setColor(button.dataset.color);
      });
    });
  }

  setupActionButtons() {
    document.getElementById('undoBtn').addEventListener('click', () => {
      this.canvasManager.undo();
    });

    document.getElementById('redoBtn').addEventListener('click', () => {
      this.canvasManager.redo();
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
      if (confirm('确定要清空画板吗？')) {
        this.canvasManager.clearBoard();
        this.socketManager.clearBoard();
      }
    });

    document.getElementById('exportBtn').addEventListener('click', () => {
      this.canvasManager.exportToImage();
    });
  }

  setupMapControls() {
    document.getElementById('zoomInBtn').addEventListener('click', () => {
      this.canvasManager.scale = Math.min(this.canvasManager.scale * 1.2, 5);
      this.updateZoomLevel();
      this.canvasManager.render();
    });

    document.getElementById('zoomOutBtn').addEventListener('click', () => {
      this.canvasManager.scale = Math.max(this.canvasManager.scale * 0.8, 0.2);
      this.updateZoomLevel();
      this.canvasManager.render();
    });

    document.getElementById('centerBtn').addEventListener('click', () => {
      this.canvasManager.centerMap();
      this.canvasManager.render();
    });

    document.getElementById('mapSelect').addEventListener('change', (e) => {
      this.currentMap = e.target.value;
      this.canvasManager.loadMap(this.currentMap).then(() => {
        this.canvasManager.centerMap();
        this.updateZoomLevel();
        this.canvasManager.render();
      });
    });
  }

  updateZoomLevel() {
    const zoomLevelElement = document.getElementById('zoomLevel');
    if (zoomLevelElement) {
      zoomLevelElement.textContent = Math.round(this.canvasManager.scale * 100) + '%';
    }
  }

  setupChat() {
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    const chatMessages = document.getElementById('chatMessages');

    sendChatBtn.addEventListener('click', () => {
      const message = chatInput.value.trim();
      if (message) {
        this.socketManager.chatMessage(message);
        this.addChatMessage('你', message);
        chatInput.value = '';
      }
    });

    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendChatBtn.click();
      }
    });
  }

  setupTacticManagement() {
    document.getElementById('saveTacticBtn').addEventListener('click', () => {
      const name = document.getElementById('tacticName').value.trim();
      if (name) {
        const state = {
          elements: this.canvasManager.getElements(),
          timing: this.timingManager.exportToJSON()
        };
        this.socketManager.saveTactic(name, state);
        document.getElementById('tacticName').value = '';
        this.loadTactics();
      }
    });

    document.getElementById('loadTacticBtn').addEventListener('click', () => {
      const tacticId = prompt('请输入战术ID:');
      if (tacticId) {
        this.socketManager.loadTactic(tacticId);
      }
    });
  }

  setupRoomButtons() {
    document.getElementById('createRoomBtn').addEventListener('click', () => {
      this.createRoom();
    });

    document.getElementById('joinRoomBtn').addEventListener('click', () => {
      this.joinRoom();
    });

    document.getElementById('leaveRoomBtn').addEventListener('click', () => {
      this.leaveRoom();
    });
  }

  setupSocketListeners() {
    this.socketManager.on('elementSynced', ({ element }) => {
      this.canvasManager.addElement(element);
    });

    this.socketManager.on('elementDeleted', ({ elementId }) => {
      this.canvasManager.deleteElement(elementId);
    });

    this.socketManager.on('boardCleared', () => {
      this.canvasManager.clearBoard();
    });

    this.socketManager.on('stateUpdated', ({ state }) => {
      if (state.elements) {
        this.canvasManager.setElements(state.elements);
      }
      if (state.timing) {
        this.timingManager.importFromJSON(state.timing);
      }
    });

    this.socketManager.on('timingUpdated', ({ timing }) => {
      this.timingManager.importFromJSON(timing);
    });

    this.socketManager.on('tacticSaved', ({ tactics }) => {
      this.renderTacticList(tactics);
    });

    this.socketManager.on('tacticLoaded', ({ tactic }) => {
      if (tactic.state.elements) {
        this.canvasManager.setElements(tactic.state.elements);
      }
      if (tactic.state.timing) {
        this.timingManager.importFromJSON(tactic.state.timing);
      }
    });

    this.socketManager.on('participantJoined', ({ username, role }) => {
      this.addParticipant(username, role);
    });

    this.socketManager.on('participantLeft', ({ participantId }) => {
      this.removeParticipant(participantId);
    });

    this.socketManager.on('chatMessage', ({ participantId, message, timestamp }) => {
      const participant = this.socketManager.getParticipants()
        .find(p => p.id === participantId);
      const username = participant ? participant.username : 'Unknown';
      this.addChatMessage(username, message);
    });
  }

  setupTimingListeners() {
    this.timingManager.on('timeChanged', ({ currentTime }) => {
      document.getElementById('timingSlider').value = currentTime;
      document.getElementById('timingValue').textContent = currentTime + 's';
    });
  }

  createRoom() {
    this.socketManager.createRoom((response) => {
      if (response.success) {
        this.isRoomActive = true;
        this.updateRoomUI(true, response.participantId);
        alert(`房间创建成功！房间号: ${this.socketManager.getRoomId()}`);
      } else {
        alert('创建房间失败: ' + response.message);
      }
    });
  }

  joinRoom() {
    const username = prompt('请输入你的名字:');
    if (!username) return;
    
    const roomId = prompt('请输入房间号:');
    if (!roomId) return;
    
    this.socketManager.roomId = roomId;
    this.socketManager.joinRoom(username, 'player', (response) => {
      if (response.success) {
        this.isRoomActive = true;
        this.updateRoomUI(true, response.participantId);
        this.loadTactics();
      } else {
        alert('加入房间失败: ' + response.message);
      }
    });
  }

  leaveRoom() {
    this.socketManager.leaveRoom();
    this.isRoomActive = false;
    this.updateRoomUI(false);
    this.canvasManager.clearBoard();
    this.timingManager.stop();
  }

  updateRoomUI(isActive, participantId = null) {
    const roomIdDisplay = document.getElementById('roomIdDisplay');
    const createRoomBtn = document.getElementById('createRoomBtn');
    const joinRoomBtn = document.getElementById('joinRoomBtn');
    const leaveRoomBtn = document.getElementById('leaveRoomBtn');
    const participantCount = document.getElementById('participantCount');

    if (isActive) {
      roomIdDisplay.textContent = '房间: ' + this.socketManager.getRoomId();
      createRoomBtn.style.display = 'none';
      joinRoomBtn.style.display = 'none';
      leaveRoomBtn.style.display = 'inline-block';
      participantCount.textContent = (this.socketManager.getParticipants().length + 1) + ' 人在线';
    } else {
      roomIdDisplay.textContent = '未加入房间';
      createRoomBtn.style.display = 'inline-block';
      joinRoomBtn.style.display = 'inline-block';
      leaveRoomBtn.style.display = 'none';
      participantCount.textContent = '0 人在线';
    }
  }

  addChatMessage(sender, message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    
    const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    
    messageDiv.innerHTML = `
      <span class="sender">${sender}</span>
      <span class="text">${message}</span>
      <span class="timestamp">${time}</span>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  addParticipant(username, role) {
    const participantsList = document.getElementById('participantsList');
    const participantDiv = document.createElement('div');
    participantDiv.className = 'participant-item';
    participantDiv.dataset.id = 'unknown';
    
    const roleColor = role === 'coach' ? 'var(--warning-color)' : 'var(--success-color)';
    
    participantDiv.innerHTML = `
      <div class="participant-icon" style="background-color: ${roleColor}">
        ${username.charAt(0).toUpperCase()}
      </div>
      <div class="participant-info">
        <div class="participant-name">${username}</div>
        <div class="participant-role ${role}">${role === 'coach' ? '教练' : '队员'}</div>
      </div>
    `;
    
    participantsList.appendChild(participantDiv);
    this.updateParticipantCount();
  }

  removeParticipant(participantId) {
    const participant = document.querySelector(`[data-id="${participantId}"]`);
    if (participant) {
      participant.remove();
    }
    this.updateParticipantCount();
  }

  updateParticipantCount() {
    const count = document.querySelectorAll('.participant-item').length;
    document.getElementById('participantCount').textContent = count + ' 人在线';
  }

  loadTactics() {
    this.socketManager.getTactics((response) => {
      this.renderTacticList(response.tactics);
    });
  }

  renderTacticList(tactics) {
    const tacticList = document.getElementById('tacticList');
    tacticList.innerHTML = '';
    
    tactics.forEach(tactic => {
      const tacticDiv = document.createElement('div');
      tacticDiv.className = 'tactic-item';
      
      const time = new Date(tactic.savedAt).toLocaleString('zh-CN');
      
      tacticDiv.innerHTML = `
        <span class="tactic-name">${tactic.name}</span>
        <span class="tactic-time">${time}</span>
        <div class="tactic-actions">
          <button class="tactic-btn load" onclick="app.socketManager.loadTactic('${tactic.id}')">加载</button>
        </div>
      `;
      
      tacticList.appendChild(tacticDiv);
    });
  }

  setupModeSwitch() {
    const tacticModeBtn = document.getElementById('tacticModeBtn');
    const trainingModeBtn = document.getElementById('trainingModeBtn');
    const trainingPanel = document.getElementById('trainingPanel');
    const sidebar = document.querySelector('.sidebar');
    
    console.log('[CSBoard] 模式切换初始化:', {
      tacticModeBtn: !!tacticModeBtn,
      trainingModeBtn: !!trainingModeBtn,
      trainingPanel: !!trainingPanel,
      sidebar: !!sidebar
    });
    
    if (!tacticModeBtn || !trainingModeBtn) {
      console.error('[CSBoard] 找不到模式切换按钮！');
      return;
    }
    
    tacticModeBtn.addEventListener('click', () => {
      console.log('[CSBoard] 切换到战术模式');
      this.currentMode = 'tactic';
      this.canvasManager.currentMode = 'tactic';
      this.canvasManager.mapManager.setMode('tactic');
      tacticModeBtn.classList.add('active');
      trainingModeBtn.classList.remove('active');
      trainingPanel.style.display = 'none';
      sidebar.querySelectorAll('.sidebar-section:not(.training-panel)').forEach(el => {
        el.style.display = 'block';
      });
      this.trainingManager.stopTraining();
      this.canvasManager.render();
    });
    
    trainingModeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('[CSBoard] 切换到训练模式 - 点击事件触发');
      
      this.currentMode = 'training';
      this.canvasManager.currentMode = 'training';
      this.canvasManager.mapManager.setMode('training');
      
      trainingModeBtn.classList.add('active');
      tacticModeBtn.classList.remove('active');
      
      if (trainingPanel) {
        trainingPanel.style.display = 'block';
        console.log('[CSBoard] 训练面板已显示');
      }
      
      if (sidebar) {
        sidebar.querySelectorAll('.sidebar-section:not(.training-panel)').forEach(el => {
          el.style.display = 'none';
        });
      }
      
      this.canvasManager.render();
      console.log('[CSBoard] 训练模式激活完成');
    });
  }

  setupTrainingControls() {
    const dotCountSlider = document.getElementById('dotCountSlider');
    const dotSizeSlider = document.getElementById('dotSizeSlider');
    const dotColorPicker = document.getElementById('dotColorPicker');
    const sensitivitySlider = document.getElementById('sensitivitySlider');
    const moveSpeedSlider = document.getElementById('moveSpeedSlider');
    const moveDirectionSelect = document.getElementById('moveDirectionSelect');
    const crosshairEnabled = document.getElementById('crosshairEnabled');
    const crosshairControls = document.getElementById('crosshairControls');
    const crosshairLengthSlider = document.getElementById('crosshairLengthSlider');
    const crosshairWidthSlider = document.getElementById('crosshairWidthSlider');
    const crosshairGapSlider = document.getElementById('crosshairGapSlider');
    const crosshairColorPicker = document.getElementById('crosshairColorPicker');
    const startTrainingBtn = document.getElementById('startTrainingBtn');
    const stopTrainingBtn = document.getElementById('stopTrainingBtn');
    
    dotCountSlider.addEventListener('input', (e) => {
      this.trainingManager.setDotCount(parseInt(e.target.value));
    });
    
    dotSizeSlider.addEventListener('input', (e) => {
      this.trainingManager.setDotSize(parseInt(e.target.value));
    });
    
    dotColorPicker.addEventListener('input', (e) => {
      this.trainingManager.setDotColor(e.target.value);
    });
    
    sensitivitySlider.addEventListener('input', (e) => {
      this.trainingManager.setSensitivity(parseInt(e.target.value));
    });
    
    moveSpeedSlider.addEventListener('input', (e) => {
      this.trainingManager.setMoveSpeed(parseFloat(e.target.value) / 5);
    });
    
    moveDirectionSelect.addEventListener('change', (e) => {
      this.trainingManager.setMoveDirection(e.target.value);
    });
    
    crosshairEnabled.addEventListener('change', (e) => {
      this.trainingManager.setCrosshairEnabled(e.target.checked);
      crosshairControls.style.display = e.target.checked ? 'block' : 'none';
    });
    
    crosshairLengthSlider.addEventListener('input', (e) => {
      this.trainingManager.setCrosshairLength(parseInt(e.target.value));
    });
    
    crosshairWidthSlider.addEventListener('input', (e) => {
      this.trainingManager.setCrosshairWidth(parseInt(e.target.value));
    });
    
    crosshairGapSlider.addEventListener('input', (e) => {
      this.trainingManager.setCrosshairGap(parseInt(e.target.value));
    });
    
    crosshairColorPicker.addEventListener('input', (e) => {
      this.trainingManager.setCrosshairColor(e.target.value);
    });
    
    startTrainingBtn.addEventListener('click', () => {
      this.trainingManager.startTraining();
    });
    
    stopTrainingBtn.addEventListener('click', () => {
      this.trainingManager.stopTraining();
    });
    
    const warmupModeBtn = document.getElementById('warmupModeBtn');
    const timedModeBtn = document.getElementById('timedModeBtn');
    const viewRecordsBtn = document.getElementById('viewRecordsBtn');
    
    if (warmupModeBtn) {
      warmupModeBtn.addEventListener('click', () => {
        this.trainingManager.setTrainingMode('warmup');
      });
    }
    
    if (timedModeBtn) {
      timedModeBtn.addEventListener('click', () => {
        this.trainingManager.setTrainingMode('timed');
      });
    }
    
    if (viewRecordsBtn) {
      viewRecordsBtn.addEventListener('click', () => {
        this.trainingManager.showRecordsModal();
      });
    }
    
    const closeRecordsModal = document.getElementById('closeRecordsModal');
    if (closeRecordsModal) {
      closeRecordsModal.addEventListener('click', () => {
        this.trainingManager.hideRecordsModal();
      });
    }
    
    const clearRecordsBtn = document.getElementById('clearRecordsBtn');
    if (clearRecordsBtn) {
      clearRecordsBtn.addEventListener('click', () => {
        this.trainingManager.clearAllRecords();
      });
    }
    
    const recordsModal = document.getElementById('recordsModal');
    if (recordsModal) {
      recordsModal.addEventListener('click', (e) => {
        if (e.target === recordsModal) {
          this.trainingManager.hideRecordsModal();
        }
      });
    }
    
    this.setupTrainingCanvasEvents();
  }

  setupTrainingCanvasEvents() {
    const canvas = document.getElementById('boardCanvas');
    
    canvas.addEventListener('mousedown', (e) => {
      if (this.currentMode === 'training' && this.trainingManager.isTrainingActive) {
        const rect = canvas.getBoundingClientRect();
        const canvasX = e.clientX - rect.left;
        const canvasY = e.clientY - rect.top;
        const { x, y } = this.canvasManager.screenToWorld(e.clientX, e.clientY);
        this.trainingManager.handleClick(x, y);
      }
    });
  }
}

const app = new App();
window.app = app;
