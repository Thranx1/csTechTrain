class TimingManager {
  constructor() {
    this.currentTime = 0;
    this.isPlaying = false;
    this.speed = 1;
    this.timeline = [];
    this.animationId = null;
    this.lastTime = 0;
    
    this.elements = [];
    this.timedElements = [];
  }

  setTimeline(timeline) {
    this.timeline = timeline;
  }

  addTimedElement(element, startTime, duration) {
    this.timedElements.push({
      element,
      startTime,
      duration,
      active: false
    });
  }

  clearTimedElements() {
    this.timedElements = [];
  }

  play() {
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.lastTime = Date.now();
      this.animate();
    }
  }

  pause() {
    this.isPlaying = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  stop() {
    this.pause();
    this.currentTime = 0;
  }

  rewind() {
    this.currentTime = 0;
    this.updateTimedElements();
  }

  fastForward() {
    this.currentTime = 60;
    this.updateTimedElements();
  }

  setSpeed(speed) {
    this.speed = speed;
  }

  setCurrentTime(time) {
    this.currentTime = Math.max(0, Math.min(60, time));
    this.updateTimedElements();
  }

  animate() {
    if (!this.isPlaying) return;
    
    const now = Date.now();
    const delta = (now - this.lastTime) / 1000 * this.speed;
    this.currentTime += delta;
    this.lastTime = now;
    
    if (this.currentTime >= 60) {
      this.currentTime = 60;
      this.pause();
    }
    
    this.updateTimedElements();
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  updateTimedElements() {
    this.timedElements.forEach(timed => {
      const isActive = this.currentTime >= timed.startTime && 
                      this.currentTime < timed.startTime + timed.duration;
      
      if (isActive !== timed.active) {
        timed.active = isActive;
        this.emit('timedElementChanged', { timed, active: isActive });
      }
    });
    
    this.emit('timeChanged', { currentTime: this.currentTime });
  }

  generateTimingForRoute(points, speed = 'run') {
    const speedMultiplier = speed === 'run' ? 1 : speed === 'walk' ? 1.5 : 2;
    let totalTime = 0;
    const timeline = [];
    
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const distance = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
      const time = (distance / 100) * speedMultiplier;
      
      timeline.push({
        from: p1,
        to: p2,
        startTime: totalTime,
        endTime: totalTime + time,
        duration: time
      });
      
      totalTime += time;
    }
    
    return { timeline, totalTime };
  }

  exportToJSON() {
    return {
      currentTime: this.currentTime,
      isPlaying: this.isPlaying,
      speed: this.speed,
      timeline: this.timeline,
      timedElements: this.timedElements
    };
  }

  importFromJSON(data) {
    this.currentTime = data.currentTime || 0;
    this.isPlaying = data.isPlaying || false;
    this.speed = data.speed || 1;
    this.timeline = data.timeline || [];
    this.timedElements = data.timedElements || [];
    
    if (this.isPlaying) {
      this.lastTime = Date.now();
      this.animate();
    }
  }

  on(event, callback) {
    if (!this.events) {
      this.events = {};
    }
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  emit(event, data) {
    if (this.events && this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }
}

export default TimingManager;
