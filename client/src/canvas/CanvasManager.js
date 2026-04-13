import MapManager from './MapManager.js';

class CanvasManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.mapManager = new MapManager();
    
    this.elements = [];
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 50;
    
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    
    this.currentTool = 'cursor';
    this.currentColor = '#3b82f6';
    this.currentSize = 3;
    this.currentFaction = 'ct';
    
    this.drawingPath = [];
    this.currentElement = null;
    
    this.selectedElement = null;
    
    this.renderCache = new Map();
    this.isRendering = false;
    this.pendingRender = false;
    
    this.trainingManager = null;
    this.currentMode = 'tactic';
    this.mouseX = 0;
    this.mouseY = 0;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    
    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
    
    this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
    
    this.canvas.addEventListener('dblclick', (e) => this.handleDblClick(e));
  }

  resize() {
    const container = this.canvas.parentElement;
    this.canvas.width = container.clientWidth;
    this.canvas.height = container.clientHeight;
    this.centerMap();
    this.render();
  }

  centerMap() {
    const mapData = this.mapManager.getMapData();
    const mapWidth = mapData.width;
    const mapHeight = mapData.height;
    
    const scaleX = this.canvas.width / mapWidth;
    const scaleY = this.canvas.height / mapHeight;
    this.scale = Math.min(scaleX, scaleY, 2) * 0.8;
    
    this.offsetX = (this.canvas.width - mapWidth * this.scale) / 2;
    this.offsetY = (this.canvas.height - mapHeight * this.scale) / 2;
  }

  screenToWorld(screenX, screenY) {
    const rect = this.canvas.getBoundingClientRect();
    const canvasX = screenX - rect.left;
    const canvasY = screenY - rect.top;
    return {
      x: (canvasX - this.offsetX) / this.scale,
      y: (canvasY - this.offsetY) / this.scale
    };
  }

  worldToScreen(worldX, worldY) {
    return {
      x: worldX * this.scale + this.offsetX,
      y: worldY * this.scale + this.offsetY
    };
  }

  handleMouseDown(e) {
    const { x, y } = this.screenToWorld(e.clientX, e.clientY);
    
    if (this.currentMode === 'training' && this.trainingManager) {
      this.trainingManager.handleClick(x, y);
      return;
    }
    
    if (this.currentMode === 'tactic' && this.currentTool === 'cursor') {
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      
      const clickedElement = this.findElementAt(x, y);
      if (clickedElement) {
        this.selectedElement = clickedElement;
        this.dragStartX = x;
        this.dragStartY = y;
      }
    } else if (this.currentMode === 'tactic' && this.currentTool === 'pen') {
      this.isDrawing = true;
      this.drawingPath = [{ x, y }];
    } else if (this.currentMode === 'tactic' && this.currentTool === 'arrow') {
      this.isDrawing = true;
      this.currentElement = {
        id: this.generateId(),
        type: 'arrow',
        x1: x,
        y1: y,
        x2: x,
        y2: y,
        color: this.currentColor,
        size: this.currentSize,
        createdAt: Date.now()
      };
    } else if (this.currentMode === 'tactic' && this.currentTool === 'circle') {
      this.isDrawing = true;
      this.currentElement = {
        id: this.generateId(),
        type: 'circle',
        x: x,
        y: y,
        radius: 0,
        color: this.currentColor,
        size: this.currentSize,
        createdAt: Date.now()
      };
    } else if (this.currentMode === 'tactic' && this.currentTool === 'text') {
      const text = prompt('请输入文字:');
      if (text) {
        this.addElement({
          id: this.generateId(),
          type: 'text',
          x: x,
          y: y,
          text: text,
          color: this.currentColor,
          fontSize: 24,
          createdAt: Date.now()
        });
      }
    } else if (this.currentMode === 'tactic' && ['ct1', 'ct2', 'ct3', 'ct4', 'ct5', 't1', 't2', 't3', 't4', 't5', 'smoke', 'flash', 'molotov', 'he', 'decoy', 'footstep', 'reload', 'scope', 'shooting'].includes(this.currentTool)) {
      this.addElement({
        id: this.generateId(),
        type: this.currentTool,
        x: x,
        y: y,
        color: this.currentColor,
        faction: this.currentFaction || 'ct',
        createdAt: Date.now()
      });
    }
  }

  handleMouseMove(e) {
    let currentX = e.clientX;
    let currentY = e.clientY;
    
    if (this.currentMode === 'training' && this.trainingManager) {
      const adjustedPos = this.trainingManager.applySensitivityToMouse(
        e.clientX, 
        e.clientY, 
        this.lastMouseX, 
        this.lastMouseY
      );
      currentX = adjustedPos.x;
      currentY = adjustedPos.y;
    }
    
    this.mouseX = currentX;
    this.mouseY = currentY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    
    if (this.currentMode === 'tactic' && this.currentTool === 'cursor' && this.isDragging) {
      const { x, y } = this.screenToWorld(e.clientX, e.clientY);
      if (this.selectedElement) {
        const dx = x - this.dragStartX;
        const dy = y - this.dragStartY;
        
        this.selectedElement.x += dx;
        this.selectedElement.y += dy;
        this.dragStartX = x;
        this.dragStartY = y;
      } else {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        
        this.offsetX += dx;
        this.offsetY += dy;
        
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
      }
      this.render();
    } else if (this.currentMode === 'tactic' && this.isDrawing) {
      const { x, y } = this.screenToWorld(e.clientX, e.clientY);
      if (this.currentTool === 'pen') {
        this.drawingPath.push({ x, y });
      } else if (this.currentTool === 'arrow') {
        this.currentElement.x2 = x;
        this.currentElement.y2 = y;
      } else if (this.currentTool === 'circle') {
        const dx = x - this.currentElement.x;
        const dy = y - this.currentElement.y;
        this.currentElement.radius = Math.sqrt(dx * dx + dy * dy);
      }
      this.render();
    }
  }

  handleMouseUp(e) {
    if (this.currentTool === 'cursor' && this.isDragging) {
      this.isDragging = false;
      this.selectedElement = null;
    } else if (this.isDrawing) {
      if (this.currentTool === 'pen' && this.drawingPath.length > 1) {
        this.addElement({
          id: this.generateId(),
          type: 'path',
          points: this.drawingPath,
          color: this.currentColor,
          size: this.currentSize,
          createdAt: Date.now()
        });
      } else if (this.currentTool === 'arrow' && this.currentElement) {
        this.addElement(this.currentElement);
      } else if (this.currentTool === 'circle' && this.currentElement) {
        this.addElement(this.currentElement);
      }
      this.isDrawing = false;
      this.currentElement = null;
      this.drawingPath = [];
    }
  }

  handleMouseLeave() {
    this.isDragging = false;
    this.isDrawing = false;
    this.selectedElement = null;
    this.currentElement = null;
  }

  handleWheel(e) {
    e.preventDefault();
    
    const zoomSpeed = 0.1;
    const delta = e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
    const newScale = this.scale * (1 + delta);
    
    if (newScale >= 0.2 && newScale <= 5) {
      const mouseWorldX = (e.clientX - this.offsetX) / this.scale;
      const mouseWorldY = (e.clientY - this.offsetY) / this.scale;
      
      this.scale = newScale;
      
      this.offsetX = e.clientX - mouseWorldX * this.scale;
      this.offsetY = e.clientY - mouseWorldY * this.scale;
      
      this.render();
    }
  }

  handleDblClick(e) {
    if (this.currentTool === 'cursor') {
      const { x, y } = this.screenToWorld(e.clientX, e.clientY);
      const clickedElement = this.findElementAt(x, y);
      
      if (clickedElement && clickedElement.type === 'text') {
        const newText = prompt('编辑文字:', clickedElement.text);
        if (newText !== null) {
          clickedElement.text = newText;
          this.render();
        }
      }
    }
  }

  findElementAt(x, y) {
    for (let i = this.elements.length - 1; i >= 0; i--) {
      const element = this.elements[i];
      
      if (element.type === 'text') {
        const distance = Math.sqrt((element.x - x) ** 2 + (element.y - y) ** 2);
        if (distance < 50) return element;
      } else if (element.type === 'circle') {
        const distance = Math.sqrt((element.x - x) ** 2 + (element.y - y) ** 2);
        if (distance < element.radius + 5) return element;
      } else if (element.type === 'arrow') {
        const distance = this.pointToLineDistance(x, y, element.x1, element.y1, element.x2, element.y2);
        if (distance < 10) return element;
      } else if (element.type === 'path') {
        for (let i = 0; i < element.points.length - 1; i++) {
          const p1 = element.points[i];
          const p2 = element.points[i + 1];
          const distance = this.pointToLineDistance(x, y, p1.x, p1.y, p2.x, p2.y);
          if (distance < 10) return element;
        }
      }
    }
    return null;
  }

  pointToLineDistance(px, py, x1, y1, x2, y2) {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    
    if (lenSq !== 0) {
      param = dot / lenSq;
    }
    
    let xx, yy;
    
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }
    
    const dx = px - xx;
    const dy = py - yy;
    
    return Math.sqrt(dx * dx + dy * dy);
  }

  addElement(element) {
    const playerTypes = ['ct1', 'ct2', 'ct3', 'ct4', 'ct5', 't1', 't2', 't3', 't4', 't5'];
    
    if (playerTypes.includes(element.type)) {
      this.elements = this.elements.filter(e => e.type !== element.type);
    }
    
    this.elements.push(element);
    this.saveToHistory();
    this.render();
  }

  deleteElement(elementId) {
    this.elements = this.elements.filter(e => e.id !== elementId);
    this.saveToHistory();
    this.render();
  }

  clearBoard() {
    this.elements = [];
    this.saveToHistory();
    this.render();
  }

  saveToHistory() {
    this.historyIndex++;
    if (this.historyIndex < this.history.length) {
      this.history = this.history.slice(0, this.historyIndex);
    }
    this.history.push(JSON.parse(JSON.stringify(this.elements)));
    
    if (this.history.length > this.maxHistory) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  undo() {
    if (this.historyIndex >= 0) {
      this.historyIndex--;
      this.elements = this.historyIndex >= 0 ? JSON.parse(JSON.stringify(this.history[this.historyIndex])) : [];
      this.render();
    }
  }

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.elements = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      this.render();
    }
  }

  generateId() {
    return 'el_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  render() {
    if (this.isRendering) {
      this.pendingRender = true;
      return;
    }
    
    this.isRendering = true;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    if (this.currentMode === 'tactic') {
      this.mapManager.drawMap(this.ctx, this.canvas.width, this.canvas.height, this.scale, this.offsetX, this.offsetY);
      
      this.ctx.save();
      this.ctx.translate(this.offsetX, this.offsetY);
      this.ctx.scale(this.scale, this.scale);
      
      this.elements.forEach(element => this.drawElement(element));
      
      if (this.currentElement) {
        this.drawElement(this.currentElement);
      }
      
      if (this.isDrawing && this.currentTool === 'pen' && this.drawingPath && this.drawingPath.length > 1) {
        this.drawPath({
          points: this.drawingPath,
          color: this.currentColor,
          size: this.currentSize
        });
      }
      
      this.ctx.restore();
    }
    
    if (this.trainingManager && this.currentMode === 'training') {
      this.trainingManager.draw(this.ctx, this.scale, this.offsetX, this.offsetY, this.mouseX, this.mouseY);
    }
    
    this.isRendering = false;
    
    if (this.pendingRender) {
      this.pendingRender = false;
      this.render();
    }
  }

  drawElement(element) {
    this.ctx.save();
    
    switch (element.type) {
      case 'path':
        this.drawPath(element);
        break;
      case 'arrow':
        this.drawArrow(element);
        break;
      case 'circle':
        this.drawCircle(element);
        break;
      case 'text':
        this.drawText(element);
        break;
      case 'ct1':
      case 'ct2':
      case 'ct3':
      case 'ct4':
      case 'ct5':
        this.drawPlayer(element);
        break;
      case 't1':
      case 't2':
      case 't3':
      case 't4':
      case 't5':
        this.drawPlayer(element);
        break;
      case 'smoke':
        this.drawSmoke(element);
        break;
      case 'flash':
        this.drawFlash(element);
        break;
      case 'molotov':
        this.drawMolotov(element);
        break;
      case 'he':
        this.drawHE(element);
        break;
      case 'decoy':
        this.drawDecoy(element);
        break;
      case 'footstep':
      case 'reload':
      case 'scope':
      case 'shooting':
        this.drawSoundRange(element);
        break;
    }
    
    this.ctx.restore();
  }

  drawPath(element) {
    if (!element.points || element.points.length < 2) return;

    const color = element.color || '#3b82f6';
    const size = element.size || 3;
    
    this.ctx.save();
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    
    this.ctx.shadowColor = color;
    this.ctx.shadowBlur = size * 2;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = size;
    
    this.ctx.beginPath();
    this.ctx.moveTo(element.points[0].x, element.points[0].y);
    
    if (element.points.length === 2) {
      this.ctx.lineTo(element.points[1].x, element.points[1].y);
    } else {
      for (let i = 1; i < element.points.length - 1; i++) {
        const xc = (element.points[i].x + element.points[i + 1].x) / 2;
        const yc = (element.points[i].y + element.points[i + 1].y) / 2;
        this.ctx.quadraticCurveTo(element.points[i].x, element.points[i].y, xc, yc);
      }
      const lastPoint = element.points[element.points.length - 1];
      this.ctx.lineTo(lastPoint.x, lastPoint.y);
    }
    
    this.ctx.stroke();
    
    this.ctx.shadowBlur = 0;
    this.ctx.strokeStyle = this.adjustColorBrightness(color, 50);
    this.ctx.lineWidth = Math.max(1, size - 2);
    this.ctx.globalAlpha = 0.8;
    this.ctx.stroke();
    
    this.ctx.restore();
  }

  adjustColorBrightness(color, amount) {
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00FF) + amount;
    let b = (num & 0x0000FF) + amount;
    r = Math.max(Math.min(255, r), 0);
    g = Math.max(Math.min(255, g), 0);
    b = Math.max(Math.min(255, b), 0);
    return '#' + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
  }

  drawArrow(element) {
    const headLength = 15;
    const angle = Math.atan2(element.y2 - element.y1, element.x2 - element.x1);
    
    this.ctx.beginPath();
    this.ctx.moveTo(element.x1, element.y1);
    this.ctx.lineTo(element.x2, element.y2);
    this.ctx.strokeStyle = element.color;
    this.ctx.lineWidth = element.size;
    this.ctx.lineCap = 'round';
    this.ctx.stroke();
    
    this.ctx.beginPath();
    this.ctx.moveTo(element.x2, element.y2);
    this.ctx.lineTo(
      element.x2 - headLength * Math.cos(angle - Math.PI / 6),
      element.y2 - headLength * Math.sin(angle - Math.PI / 6)
    );
    this.ctx.lineTo(
      element.x2 - headLength * Math.cos(angle + Math.PI / 6),
      element.y2 - headLength * Math.sin(angle + Math.PI / 6)
    );
    this.ctx.closePath();
    this.ctx.fillStyle = element.color;
    this.ctx.fill();
  }

  drawCircle(element) {
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, element.radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = element.color;
    this.ctx.lineWidth = element.size;
    this.ctx.stroke();
  }

  drawText(element) {
    this.ctx.fillStyle = element.color;
    this.ctx.font = `bold ${element.fontSize}px Arial`;
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(element.text, element.x, element.y);
  }

  drawPlayer(element) {
    const radius = 22;
    const isCT = element.type.startsWith('ct');
    const color = isCT ? '#3b82f6' : '#ef4444';
    const lightColor = isCT ? '#60a5fa' : '#f87171';
    
    this.ctx.save();
    
    this.ctx.shadowColor = color;
    this.shadowBlur = 15;
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    
    const gradient = this.ctx.createRadialGradient(
      element.x - radius * 0.3, element.y - radius * 0.3, 0,
      element.x, element.y, radius
    );
    gradient.addColorStop(0, lightColor);
    gradient.addColorStop(1, color);
    
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
    
    this.ctx.shadowBlur = 0;
    this.ctx.lineWidth = 3;
    this.ctx.strokeStyle = isCT ? '#1e40af' : '#991b1b';
    this.ctx.stroke();
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius + 4, 0, Math.PI * 2);
    this.ctx.strokeStyle = `${color}40`;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([4, 4]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    const number = element.type.slice(-1);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 18px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    this.ctx.shadowBlur = 2;
    this.ctx.fillText(number, element.x, element.y);
    
    this.ctx.restore();
  }

  drawSmoke(element) {
    const radius = 50;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    
    const gradient = this.ctx.createRadialGradient(
      element.x, element.y, 0,
      element.x, element.y, radius
    );
    gradient.addColorStop(0, 'rgba(148, 163, 184, 0.8)');
    gradient.addColorStop(0.6, 'rgba(148, 163, 184, 0.5)');
    gradient.addColorStop(1, 'rgba(148, 163, 184, 0.2)');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
    
    this.ctx.strokeStyle = factionColor;
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 3]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, 12, 0, Math.PI * 2);
    this.ctx.fillStyle = factionColor;
    this.ctx.fill();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 10px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('💨', element.x, element.y);
  }

  drawFlash(element) {
    const radius = 40;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';
    
    for (let i = 3; i > 0; i--) {
      this.ctx.beginPath();
      this.ctx.arc(element.x, element.y, radius * (i / 3), 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(245, 158, 11, ${0.15 / i})`;
      this.ctx.fill();
    }
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([4, 4]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, 12, 0, Math.PI * 2);
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fill();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 10px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('⚡', element.x, element.y);
  }

  drawMolotov(element) {
    const radius = 35;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';
    
    this.ctx.beginPath();
    this.ctx.ellipse(element.x, element.y, radius * 1.2, radius * 0.8, Math.random() * 0.5, 0, Math.PI * 2);
    
    const gradient = this.ctx.createRadialGradient(
      element.x, element.y, 0,
      element.x, element.y, radius
    );
    gradient.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
    gradient.addColorStop(0.5, 'rgba(239, 68, 68, 0.6)');
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.1)');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
    
    this.ctx.strokeStyle = '#ef4444';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([3, 3]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, 12, 0, Math.PI * 2);
    this.ctx.fillStyle = '#dc2626';
    this.ctx.fill();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 10px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('🔥', element.x, element.y);
  }

  drawHE(element) {
    const radius = 45;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    
    const gradient = this.ctx.createRadialGradient(
      element.x, element.y, 0,
      element.x, element.y, radius
    );
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.05)');
    gradient.addColorStop(0.7, 'rgba(59, 130, 246, 0.15)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.3)');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fill();
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#3b82f6';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([8, 4]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const x1 = element.x + Math.cos(angle) * (radius - 5);
      const y1 = element.y + Math.sin(angle) * (radius - 5);
      const x2 = element.x + Math.cos(angle) * (radius + 5);
      const y2 = element.y + Math.sin(angle) * (radius + 5);
      
      this.ctx.beginPath();
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.strokeStyle = '#3b82f6';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, 14, 0, Math.PI * 2);
    this.ctx.fillStyle = '#2563eb';
    this.ctx.fill();
    this.ctx.strokeStyle = '#1d4ed8';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 9px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('HE', element.x, element.y);
  }

  drawDecoy(element) {
    const radius = 30;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#64748b';
    this.ctx.lineWidth = 1.5;
    this.ctx.setLineDash([6, 4]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    this.ctx.beginPath();
    this.ctx.moveTo(element.x - 15, element.y - 10);
    this.ctx.lineTo(element.x + 15, element.y - 10);
    this.ctx.lineTo(element.x, element.y + 15);
    this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(100, 116, 139, 0.3)';
    this.ctx.fill();
    this.ctx.strokeStyle = '#64748b';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y - 18, 4, 0, Math.PI * 2);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fill();
    
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 8px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('诱', element.x, element.y);
  }

  drawSoundRange(element) {
    const soundRanges = {
      footstep: { radius: 200, color: '#10b981', label: '👣' },
      reload: { radius: 140, color: '#f59e0b', label: '🔄' },
      scope: { radius: 90, color: '#8b5cf6', label: '🎯' },
      shooting: { radius: 300, color: '#ef4444', label: '💥' }
    };

    const config = soundRanges[element.type] || soundRanges.footstep;
    const faction = element.faction || 'ct';
    const factionColor = faction === 'ct' ? '#3b82f6' : '#ef4444';

    this.ctx.save();
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, config.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = `${config.color}18`;
    this.ctx.fill();
    this.ctx.strokeStyle = `${config.color}70`;
    this.ctx.lineWidth = 1.5;
    this.ctx.setLineDash([8, 6]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    
    for (let r = config.radius * 0.25; r < config.radius; r += (config.radius / 4)) {
      this.ctx.beginPath();
      this.ctx.arc(element.x, element.y, r, 0, Math.PI * 2);
      this.ctx.strokeStyle = `${config.color}20`;
      this.ctx.lineWidth = 0.8;
      this.ctx.setLineDash([2, 4]);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
    }
    
    this.ctx.beginPath();
    this.ctx.arc(element.x, element.y, 16, 0, Math.PI * 2);
    this.ctx.fillStyle = factionColor;
    this.ctx.fill();
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 12px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(config.label, element.x, element.y);

    this.ctx.font = '9px Arial';
    this.ctx.fillStyle = config.color;
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${config.radius}u`, element.x, element.y + 28);
    
    this.ctx.restore();
  }

  exportToImage() {
    const link = document.createElement('a');
    link.download = `csboard_${Date.now()}.png`;
    link.href = this.canvas.toDataURL();
    link.click();
  }

  setTool(tool) {
    this.currentTool = tool;
  }

  setColor(color) {
    this.currentColor = color;
  }

  setSize(size) {
    this.currentSize = size;
  }

  setElements(elements) {
    this.elements = elements;
    this.history = [];
    this.historyIndex = -1;
    this.render();
  }

  getElements() {
    return this.elements;
  }

  getScale() {
    return this.scale;
  }

  getOffset() {
    return { offsetX: this.offsetX, offsetY: this.offsetY };
  }

  async loadMap(mapName) {
    await this.mapManager.loadMap(mapName);
    this.centerMap();
    this.render();
  }
}

export default CanvasManager;
