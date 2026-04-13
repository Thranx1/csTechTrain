class TrajectoryManager {
  constructor() {
    this.trajectories = [];
    this.currentTrajectory = null;
  }

  startTrajectory(startX, startY, type = 'smoke') {
    this.currentTrajectory = {
      id: this.generateId(),
      type,
      startX,
      startY,
      points: [{ x: startX, y: startY }],
      bounces: [],
      properties: this.getTrajectoryProperties(type)
    };
  }

  addPoint(x, y) {
    if (this.currentTrajectory) {
      this.currentTrajectory.points.push({ x, y });
    }
  }

  addBounce(x, y, wallType = 'vertical') {
    if (this.currentTrajectory) {
      this.currentTrajectory.bounces.push({ x, y, wallType });
    }
  }

  finishTrajectory() {
    if (this.currentTrajectory) {
      this.trajectories.push(this.currentTrajectory);
      this.currentTrajectory = null;
    }
  }

  cancelTrajectory() {
    this.currentTrajectory = null;
  }

  deleteTrajectory(id) {
    this.trajectories = this.trajectories.filter(t => t.id !== id);
  }

  clearTrajectories() {
    this.trajectories = [];
    this.currentTrajectory = null;
  }

  getTrajectoryProperties(type) {
    const properties = {
      smoke: {
        color: '#94a3b8',
        radius: 40,
        duration: 18,
        delay: 1.5
      },
      flash: {
        color: '#f59e0b',
        radius: 30,
        duration: 3,
        delay: 0.7
      },
      molotov: {
        color: '#ef4444',
        radius: 35,
        duration: 7,
        delay: 0.5
      },
      he: {
        color: '#3b82f6',
        radius: 20,
        duration: 0.5,
        delay: 0.4
      },
      decoy: {
        color: '#64748b',
        radius: 15,
        duration: 12,
        delay: 0.2
      }
    };
    
    return properties[type] || properties.smoke;
  }

  calculateParabola(start, end, height = 100) {
    const points = [];
    const steps = 20;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = start.x + (end.x - start.x) * t;
      const y = start.y + (end.y - start.y) * t;
      const z = height * Math.sin(Math.PI * t);
      
      points.push({ x, y, z });
    }
    
    return points;
  }

  simulateBounce(start, end, bouncePoint, wallType) {
    const points = [];
    
    const firstHalf = this.calculateParabola(start, bouncePoint);
    points.push(...firstHalf);
    
    const reflectedEnd = this.reflectPoint(end, bouncePoint, wallType);
    const secondHalf = this.calculateParabola(bouncePoint, reflectedEnd);
    points.push(...secondHalf);
    
    return points;
  }

  reflectPoint(point, bounce, wallType) {
    if (wallType === 'vertical') {
      return { x: bounce.x * 2 - point.x, y: point.y };
    } else {
      return { x: point.x, y: bounce.y * 2 - point.y };
    }
  }

  getTrajectoryAtTime(trajectory, time) {
    const properties = trajectory.properties;
    
    if (time < properties.delay) return null;
    
    const effectiveTime = time - properties.delay;
    const totalDuration = properties.duration;
    
    if (effectiveTime > totalDuration) return null;
    
    const progress = effectiveTime / totalDuration;
    
    if (trajectory.bounces.length === 0) {
      const start = { x: trajectory.startX, y: trajectory.startY };
      const end = trajectory.points[trajectory.points.length - 1];
      const parabola = this.calculateParabola(start, end, 100);
      const index = Math.floor(parabola.length * progress);
      
      return parabola[Math.min(index, parabola.length - 1)];
    } else {
      const bounce = trajectory.bounces[0];
      const reflectedEnd = this.reflectPoint(
        trajectory.points[trajectory.points.length - 1],
        bounce,
        bounce.wallType
      );
      
      const totalPoints = trajectory.points.length + trajectory.points.length - 1;
      const bounceIndex = trajectory.points.length - 1;
      
      if (progress < 0.5) {
        const index = Math.floor(bounceIndex * progress * 2);
        return trajectory.points[Math.min(index, bounceIndex)];
      } else {
        const secondHalfIndex = Math.floor((trajectory.points.length - 1) * (progress - 0.5) * 2);
        const secondHalf = this.calculateParabola(bounce, reflectedEnd, 100);
        return secondHalf[Math.min(secondHalfIndex, secondHalf.length - 1)];
      }
    }
  }

  drawTrajectory(ctx, trajectory, currentTime, scale, offsetX, offsetY) {
    const properties = trajectory.properties;
    
    ctx.save();
    
    if (trajectory === this.currentTrajectory) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
    } else {
      ctx.strokeStyle = properties.color;
      ctx.lineWidth = 2;
    }
    
    ctx.beginPath();
    
    if (trajectory.points.length > 0) {
      const firstPoint = this.worldToScreen(trajectory.points[0], scale, offsetX, offsetY);
      ctx.moveTo(firstPoint.x, firstPoint.y);
      
      for (let i = 1; i < trajectory.points.length; i++) {
        const point = this.worldToScreen(trajectory.points[i], scale, offsetX, offsetY);
        ctx.lineTo(point.x, point.y);
      }
    }
    
    ctx.stroke();
    
    if (trajectory.bounces.length > 0) {
      trajectory.bounces.forEach(bounce => {
        const bouncePoint = this.worldToScreen(bounce, scale, offsetX, offsetY);
        ctx.beginPath();
        ctx.arc(bouncePoint.x, bouncePoint.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
      });
    }
    
    if (currentTime >= properties.delay) {
      const effectiveTime = currentTime - properties.delay;
      if (effectiveTime <= properties.duration) {
        const position = this.getTrajectoryAtTime(trajectory, currentTime);
        if (position) {
          const screenPos = this.worldToScreen(position, scale, offsetX, offsetY);
          
          ctx.beginPath();
          ctx.arc(screenPos.x, screenPos.y, properties.radius, 0, Math.PI * 2);
          ctx.fillStyle = properties.color;
          ctx.globalAlpha = 0.5;
          ctx.fill();
          ctx.globalAlpha = 1;
          
          ctx.fillStyle = '#ffffff';
          ctx.font = '12px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(properties.type.toUpperCase(), screenPos.x, screenPos.y);
        }
      }
    }
    
    ctx.restore();
  }

  worldToScreen(world, scale, offsetX, offsetY) {
    return {
      x: world.x * scale + offsetX,
      y: world.y * scale + offsetY
    };
  }

  exportToJSON() {
    return this.trajectories;
  }

  importFromJSON(data) {
    this.trajectories = data || [];
    this.currentTrajectory = null;
  }

  generateId() {
    return 'traj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

export default TrajectoryManager;
