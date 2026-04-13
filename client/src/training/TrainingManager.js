class TrainingManager {
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.isTrainingActive = false;
    this.trainingMode = 'warmup';
    this.trainingDots = [];
    this.hitCount = 0;
    this.startTime = 0;
    this.timerInterval = null;
    this.animationFrame = null;
    this.lastTime = 0;
    
    this.dotCount = 5;
    this.dotSize = 15;
    this.dotColor = '#ef4444';
    
    this.crosshairLength = 20;
    this.crosshairWidth = 2;
    this.crosshairColor = '#ffffff';
    this.crosshairGap = 5;
    this.crosshairEnabled = false;
    
    this.moveSpeed = 100;
    this.moveDirection = 'horizontal';
    
    this.sensitivity = 1.0;
    
    this.timedTrainingData = {
      countdown: 60,
      timedHitCount: 0,
      isRunning: false,
      hasStarted: false,
      kpm: 0
    };
    
    this.recordsKey = 'csboard_training_records';
    this.records = this.loadRecords();
  }

  setTrainingMode(mode) {
    if (this.isTrainingActive) {
      console.warn('[Training] 请先停止当前训练再切换模式');
      return;
    }
    
    this.trainingMode = mode;
    console.log(`[Training] 切换到${mode === 'warmup' ? '热身' : '计时'}训练模式`);
    
    document.querySelectorAll('.mode-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.trainingMode === mode);
    });
    
    const warmupStats = ['#warmupStats', '#warmupTimeStats'];
    const timedStats = ['.timed-stats'];
    
    warmupStats.forEach(id => {
      const el = document.querySelector(id);
      if (el) el.style.display = mode === 'warmup' ? 'flex' : 'none';
    });
    
    timedStats.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.style.display = mode === 'timed' ? 'flex' : 'none';
      });
    });
    
    const recordsBtn = document.getElementById('viewRecordsBtn');
    if (recordsBtn) {
      recordsBtn.style.display = mode === 'timed' ? 'inline-flex' : 'none';
    }
    
    if (mode === 'timed') {
      this.resetTimedUI();
    } else {
      this.resetWarmupUI();
    }
  }

  resetWarmupUI() {
    document.getElementById('hitCount').textContent = '0';
    document.getElementById('timeElapsed').textContent = '0s';
  }

  resetTimedUI() {
    document.getElementById('timedHitCount').textContent = '0';
    document.getElementById('countdownTimer').textContent = '60s';
    document.getElementById('kpmValue').textContent = '0';
    this.timedTrainingData.countdown = 60;
    this.timedTrainingData.timedHitCount = 0;
    this.timedTrainingData.kpm = 0;
    this.timedTrainingData.hasStarted = false;
  }

  startTraining() {
    if (this.trainingMode === 'timed') {
      this.startTimedTraining();
    } else {
      this.startWarmupTraining();
    }
  }

  startWarmupTraining() {
    this.isTrainingActive = true;
    this.hitCount = 0;
    this.startTime = Date.now();
    this.trainingDots = [];
    
    this.generateDots(this.dotCount);
    this.startTimer();
    this.startAnimation();
    
    document.getElementById('hitCount').textContent = '0';
    document.getElementById('timeElapsed').textContent = '0s';
    document.getElementById('startTrainingBtn').style.display = 'none';
    document.getElementById('stopTrainingBtn').style.display = 'block';
    
    this.canvasManager.render();
    console.log('[Training] 热身训练开始');
  }

  startTimedTraining() {
    this.isTrainingActive = true;
    this.timedTrainingData.timedHitCount = 0;
    this.timedTrainingData.countdown = 60;
    this.timedTrainingData.isRunning = false;
    this.timedTrainingData.hasStarted = false;
    this.timedTrainingData.kpm = 0;
    this.trainingDots = [];
    
    this.generateDots(this.dotCount);
    this.startAnimation();
    
    document.getElementById('timedHitCount').textContent = '0';
    document.getElementById('countdownTimer').textContent = '60s';
    document.getElementById('kpmValue').textContent = '0';
    document.getElementById('startTrainingBtn').style.display = 'none';
    document.getElementById('stopTrainingBtn').style.display = 'block';
    
    this.canvasManager.render();
    console.log('[Training] 计时训练开始 - 等待首次击杀启动倒计时');
  }

  stopTraining() {
    if (this.trainingMode === 'timed') {
      this.stopTimedTraining();
    } else {
      this.stopWarmupTraining();
    }
  }

  stopWarmupTraining() {
    this.isTrainingActive = false;
    this.trainingDots = [];
    this.stopTimer();
    this.stopAnimation();
    
    document.getElementById('startTrainingBtn').style.display = 'block';
    document.getElementById('stopTrainingBtn').style.display = 'none';
    
    this.canvasManager.render();
    console.log(`[Training] 热身训练结束 - 总命中: ${this.hitCount}`);
  }

  stopTimedTraining() {
    this.isTrainingActive = false;
    this.stopCountdown();
    this.trainingDots = [];
    this.stopAnimation();
    
    document.getElementById('startTrainingBtn').style.display = 'block';
    document.getElementById('stopTrainingBtn').style.display = 'none';
    
    if (this.timedTrainingData.hasStarted && this.timedTrainingData.countdown > 0) {
      console.log(`[Training] 计时训练提前结束 - KPM: ${this.timedTrainingData.kpm.toFixed(1)}`);
    }
    
    this.canvasManager.render();
  }

  generateDots(count) {
    const canvasWidth = 1024;
    const canvasHeight = 768;
    const existingPositions = this.trainingDots.map(d => ({ x: d.x, y: d.y }));
    
    for (let i = 0; i < count; i++) {
      let newDot;
      let attempts = 0;
      
      do {
        newDot = {
          x: Math.random() * (canvasWidth - 100) + 50,
          y: Math.random() * (canvasHeight - 100) + 50,
          id: this.generateId(),
          vx: 0,
          vy: 0,
          angle: Math.random() * Math.PI * 2
        };
        
        if (this.moveSpeed > 0) {
          if (this.moveDirection === 'horizontal') {
            newDot.vx = (Math.random() > 0.5 ? 1 : -1) * this.moveSpeed;
            newDot.vy = 0;
          } else if (this.moveDirection === 'vertical') {
            newDot.vx = 0;
            newDot.vy = (Math.random() > 0.5 ? 1 : -1) * this.moveSpeed;
          } else {
            newDot.vx = Math.cos(newDot.angle) * this.moveSpeed;
            newDot.vy = Math.sin(newDot.angle) * this.moveSpeed;
          }
        }
        
        attempts++;
      } while (this.isPositionOverlapping(newDot, existingPositions) && attempts < 100);
      
      if (attempts < 100) {
        this.trainingDots.push(newDot);
        existingPositions.push({ x: newDot.x, y: newDot.y });
      }
    }
  }

  isPositionOverlapping(newDot, existingPositions) {
    const minDistance = this.dotSize * 3;
    return existingPositions.some(pos => {
      const dx = newDot.x - pos.x;
      const dy = newDot.y - pos.y;
      return Math.sqrt(dx * dx + dy * dy) < minDistance;
    });
  }

  updateDots(deltaTime) {
    const canvasWidth = 1024;
    const canvasHeight = 768;
    
    this.trainingDots.forEach(dot => {
      dot.x += dot.vx * deltaTime;
      dot.y += dot.vy * deltaTime;
      
      if (dot.x < 50) {
        dot.x = 50;
        dot.vx = -dot.vx;
      } else if (dot.x > canvasWidth - 50) {
        dot.x = canvasWidth - 50;
        dot.vx = -dot.vx;
      }
      
      if (dot.y < 50) {
        dot.y = 50;
        dot.vy = -dot.vy;
      } else if (dot.y > canvasHeight - 50) {
        dot.y = canvasHeight - 50;
        dot.vy = -dot.vy;
      }
    });
  }

  handleClick(x, y) {
    if (!this.isTrainingActive) return false;
    
    for (let i = this.trainingDots.length - 1; i >= 0; i--) {
      const dot = this.trainingDots[i];
      const dx = x - dot.x;
      const dy = y - dot.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= this.dotSize) {
        console.log(`[Training] 击中小球 #${i}: 距离=${distance.toFixed(1)}, 半径=${this.dotSize}, 位置=(${dot.x.toFixed(0)}, ${dot.y.toFixed(0)})`);
        
        this.trainingDots.splice(i, 1);
        
        if (this.trainingMode === 'timed') {
          this.handleTimedHit();
        } else {
          this.handleWarmupHit();
        }
        
        if (this.trainingDots.length <= this.dotCount - 3) {
          this.generateDots(3);
        }
        
        this.canvasManager.render();
        return true;
      }
    }
    
    console.log(`[Training] 未击中任何小球: 点击位置=(${x.toFixed(0)}, ${y.toFixed(0)}), 最近距离待查`);
    return false;
  }

  handleWarmupHit() {
    this.hitCount++;
    document.getElementById('hitCount').textContent = this.hitCount;
  }

  handleTimedHit() {
    if (!this.timedTrainingData.hasStarted) {
      this.timedTrainingData.hasStarted = true;
      this.timedTrainingData.isRunning = true;
      this.startCountdown();
      console.log('[Training] 首次击杀！倒计时开始！');
    }
    
    this.timedTrainingData.timedHitCount++;
    document.getElementById('timedHitCount').textContent = this.timedTrainingData.timedHitCount;
    
    const elapsed = 60 - this.timedTrainingData.countdown;
    if (elapsed > 0) {
      this.timedTrainingData.kpm = (this.timedTrainingData.timedHitCount / elapsed) * 60;
      document.getElementById('kpmValue').textContent = this.timedTrainingData.kpm.toFixed(1);
    }
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      document.getElementById('timeElapsed').textContent = `${elapsed}s`;
    }, 100);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  startCountdown() {
    this.timerInterval = setInterval(() => {
      if (!this.timedTrainingData.isRunning || !this.isTrainingActive) return;
      
      this.timedTrainingData.countdown--;
      document.getElementById('countdownTimer').textContent = `${this.timedTrainingData.countdown}s`;
      
      if (this.timedTrainingData.countdown <= 10 && this.timedTrainingData.countdown > 0) {
        console.log(`[Training] ⏰ 倒计时: ${this.timedTrainingData.countdown}秒`);
      }
      
      if (this.timedTrainingData.countdown <= 0) {
        this.endTimedSession();
      }
    }, 1000);
  }

  stopCountdown() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  endTimedSession() {
    this.timedTrainingData.isRunning = false;
    this.stopCountdown();
    
    const finalKPM = this.timedTrainingData.kpm;
    console.log(`[Training] 🎯 时间到！最终KPM: ${finalKPM.toFixed(1)}`);
    
    this.saveRecord(finalKPM, this.timedTrainingData.timedHitCount);
    this.showResultsModal(finalKPM);
    
    this.stopTraining();
  }

  saveRecord(kpm, hits) {
    const record = {
      kpm: parseFloat(kpm.toFixed(1)),
      hits: hits,
      date: new Date().toLocaleString('zh-CN'),
      timestamp: Date.now()
    };
    
    this.records.push(record);
    this.records.sort((a, b) => b.kpm - a.kpm);
    
    if (this.records.length > 20) {
      this.records = this.records.slice(0, 20);
    }
    
    localStorage.setItem(this.recordsKey, JSON.stringify(this.records));
    console.log(`[Training] 💾 纪录已保存: KPM=${record.kpm}, 命中=${record.hits}`);
  }

  loadRecords() {
    try {
      const saved = localStorage.getItem(this.recordsKey);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('[Training] 加载纪录失败:', e);
      return [];
    }
  }

  showResultsModal(kpm) {
    setTimeout(() => {
      const rank = this.getRecordRank(kpm);
      const isNewRecord = rank <= 3 && this.records.length > 0;
      
      let message = `⏱️ 训练完成！\n\n`;
      message += `🎯 KPM: ${kpm.toFixed(1)}\n`;
      message += `💥 总击杀: ${this.timedTrainingData.timedHitCount}\n`;
      message += `🏆 排名: 第 ${rank} 名\n\n`;
      
      if (isNewRecord) {
        message += `🎉 恭喜！新纪录！\n`;
      }
      
      message += `\n点击"排行榜"查看完整历史`;
      
      alert(message);
    }, 100);
  }

  getRecordRank(kpm) {
    const sorted = [...this.records].sort((a, b) => b.kpm - a.kpm);
    const index = sorted.findIndex(r => r.kpm === kpm);
    return index >= 0 ? index + 1 : this.records.length + 1;
  }

  showRecordsModal() {
    const modal = document.getElementById('recordsModal');
    modal.style.display = 'flex';
    this.updateRecordsDisplay();
  }

  hideRecordsModal() {
    const modal = document.getElementById('recordsModal');
    modal.style.display = 'none';
  }

  updateRecordsDisplay() {
    if (!this.records || this.records.length === 0) {
      document.getElementById('bestKPM').textContent = '0';
      document.getElementById('totalSessions').textContent = '0';
      document.getElementById('avgKPM').textContent = '0.0';
      document.getElementById('recordsList').innerHTML = '<div class="no-records">暂无记录，开始训练吧！</div>';
      return;
    }
    
    const bestKPM = this.records[0]?.kpm || 0;
    const totalSessions = this.records.length;
    const avgKPM = this.records.reduce((sum, r) => sum + r.kpm, 0) / totalSessions;
    
    document.getElementById('bestKPM').textContent = bestKPM.toFixed(1);
    document.getElementById('totalSessions').textContent = totalSessions;
    document.getElementById('avgKPM').textContent = avgKPM.toFixed(1);
    
    const listHTML = this.records.slice(0, 20).map((record, index) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`;
      const date = new Date(record.timestamp).toLocaleDateString('zh-CN');
      
      return `
        <div class="record-item ${index < 3 ? 'top-record' : ''}">
          <div class="record-rank">${medal}</div>
          <div class="record-kpm">${record.kpm.toFixed(1)} KPM</div>
          <div class="record-hits">${record.hits} 击杀</div>
          <div class="record-date">${date}</div>
        </div>
      `;
    }).join('');
    
    document.getElementById('recordsList').innerHTML = listHTML;
  }

  clearAllRecords() {
    if (confirm('确定要清除所有训练纪录吗？此操作不可恢复！')) {
      this.records = [];
      localStorage.removeItem(this.recordsKey);
      this.updateRecordsDisplay();
      console.log('[Training] 所有纪录已清除');
    }
  }

  startAnimation() {
    this.lastTime = performance.now();
    this.animate();
  }

  stopAnimation() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  animate = (currentTime = performance.now()) => {
    if (!this.isTrainingActive) return;
    
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    
    if (this.moveSpeed > 0) {
      this.updateDots(deltaTime);
      this.canvasManager.render();
    }
    
    this.animationFrame = requestAnimationFrame(this.animate);
  }

  draw(ctx, scale, offsetX, offsetY, mouseX, mouseY) {
    if (!this.isTrainingActive) return;
    
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    if (this.trainingMode === 'timed' && !this.timedTrainingData.hasStarted) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('点击第一个目标开始计时！', ctx.canvas.width / 2, ctx.canvas.height / 2);
    }
    
    if (this.timedTrainingData.countdown <= 10 && this.timedTrainingData.countdown > 0 && this.trainingMode === 'timed') {
      ctx.fillStyle = this.timedTrainingData.countdown <= 5 ? '#ef4444' : '#f59e0b';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.timedTrainingData.countdown.toString(), ctx.canvas.width / 2, 80);
    }
    
    this.trainingDots.forEach(dot => {
      const screenX = dot.x * scale + offsetX;
      const screenY = dot.y * scale + offsetY;
      const radius = this.dotSize * scale;
      
      const gradient = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius);
      gradient.addColorStop(0, this.dotColor);
      gradient.addColorStop(0.7, this.adjustColor(this.dotColor, -20));
      gradient.addColorStop(1, this.adjustColor(this.dotColor, -50));
      
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
  }

  adjustColor(color, amount) {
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

  setDotCount(count) {
    this.dotCount = count;
    document.getElementById('dotCountValue').textContent = count;
  }

  setDotSize(size) {
    this.dotSize = size;
    document.getElementById('dotSizeValue').textContent = size;
  }

  setDotColor(color) {
    this.dotColor = color;
  }

  setCrosshairLength(length) {
    this.crosshairLength = length;
    document.getElementById('crosshairLengthValue').textContent = length;
    if (this.crosshairEnabled) this.updateCursor();
  }

  setCrosshairWidth(width) {
    this.crosshairWidth = width;
    document.getElementById('crosshairWidthValue').textContent = width;
    if (this.crosshairEnabled) this.updateCursor();
  }

  setCrosshairColor(color) {
    this.crosshairColor = color;
    if (this.crosshairEnabled) this.updateCursor();
  }

  setCrosshairGap(gap) {
    this.crosshairGap = gap;
    document.getElementById('crosshairGapValue').textContent = gap;
    if (this.crosshairEnabled) this.updateCursor();
  }

  setCrosshairEnabled(enabled) {
    this.crosshairEnabled = enabled;
    if (enabled) {
      this.updateCursor();
    } else {
      this.resetCursor();
    }
  }

  generateCrosshairSVG() {
    const size = Math.max(this.crosshairLength * 2 + this.crosshairGap * 2 + 10, 50);
    const center = size / 2;
    const length = this.crosshairLength;
    const gap = this.crosshairGap;
    const width = this.crosshairWidth;
    const color = this.crosshairColor;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    
    svg += `<line x1="${center - gap - length}" y1="${center}" x2="${center - gap}" y2="${center}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    svg += `<line x1="${center + gap}" y1="${center}" x2="${center + gap + length}" y2="${center}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    svg += `<line x1="${center}" y1="${center - gap - length}" x2="${center}" y2="${center - gap}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    svg += `<line x1="${center}" y1="${center + gap}" x2="${center}" y2="${center + gap + length}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;

    svg += '</svg>';

    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  }

  updateCursor() {
    if (!this.canvasManager || !this.canvasManager.canvas) return;
    const cursorUrl = this.generateCrosshairSVG();
    const offset = Math.round(this.crosshairLength + this.crosshairGap + 5);
    this.canvasManager.canvas.style.cursor = `url("${cursorUrl}") ${offset} ${offset}, crosshair`;
  }

  resetCursor() {
    if (!this.canvasManager || !this.canvasManager.canvas) return;
    this.canvasManager.canvas.style.cursor = 'default';
  }

  setMoveSpeed(speed) {
    this.moveSpeed = speed;
    document.getElementById('moveSpeedValue').textContent = speed.toFixed(1);
    
    if (this.isTrainingActive) {
      this.trainingDots.forEach(dot => {
        if (this.moveSpeed > 0) {
          if (this.moveDirection === 'horizontal') {
            dot.vx = (dot.vx > 0 ? 1 : -1) * this.moveSpeed;
            dot.vy = 0;
          } else if (this.moveDirection === 'vertical') {
            dot.vx = 0;
            dot.vy = (dot.vy > 0 ? 1 : -1) * this.moveSpeed;
          } else {
            const angle = Math.atan2(dot.vy || 1, dot.vx || 1);
            dot.vx = Math.cos(angle) * this.moveSpeed;
            dot.vy = Math.sin(angle) * this.moveSpeed;
          }
        } else {
          dot.vx = 0;
          dot.vy = 0;
        }
      });
    }
  }

  setMoveDirection(direction) {
    this.moveDirection = direction;
    
    if (this.isTrainingActive) {
      this.trainingDots.forEach(dot => {
        if (this.moveSpeed > 0) {
          if (direction === 'horizontal') {
            dot.vx = (Math.random() > 0.5 ? 1 : -1) * this.moveSpeed;
            dot.vy = 0;
          } else if (direction === 'vertical') {
            dot.vx = 0;
            dot.vy = (Math.random() > 0.5 ? 1 : -1) * this.moveSpeed;
          } else {
            const angle = Math.random() * Math.PI * 2;
            dot.vx = Math.cos(angle) * this.moveSpeed;
            dot.vy = Math.sin(angle) * this.moveSpeed;
          }
        }
      });
    }
  }

  setSensitivity(value) {
    this.sensitivity = value / 100;
    document.getElementById('sensitivityValue').textContent = `${this.sensitivity.toFixed(2)}x`;
    console.log(`[Training] 灵敏度更新: ${this.sensitivity.toFixed(2)}x (DPI: ${(800 * this.sensitivity).toFixed(0)})`);
  }
  
  applySensitivityToMouse(screenX, screenY, lastScreenX, lastScreenY) {
    if (!this.isTrainingActive) return { x: screenX, y: screenY };
    
    const deltaX = (screenX - lastScreenX) * this.sensitivity;
    const deltaY = (screenY - lastScreenY) * this.sensitivity;
    
    return {
      x: lastScreenX + deltaX,
      y: lastScreenY + deltaY
    };
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export default TrainingManager;