class MapManager {
  constructor() {
    this.maps = {
      dust2: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/DUST2.png',
        spawnPoints: {
          t: { x: 600, y: 800 },
          ct: { x: 420, y: 200 }
        }
      },
      mirage: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/MIRAGE.png',
        spawnPoints: {
          t: { x: 700, y: 750 },
          ct: { x: 470, y: 250 }
        }
      },
      inferno: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/INFERNO.png',
        spawnPoints: {
          t: { x: 750, y: 750 },
          ct: { x: 250, y: 250 }
        }
      },
      nuke: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/NUKE.png',
        spawnPoints: {
          t: { x: 800, y: 800 },
          ct: { x: 200, y: 200 }
        }
      },
      ancient: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/ANCIENT.png',
        spawnPoints: {
          t: { x: 750, y: 750 },
          ct: { x: 250, y: 250 }
        }
      },
      anubis: {
        width: 1024,
        height: 1024,
        imageUrl: '/map/ANUBIS.png',
        spawnPoints: {
          t: { x: 700, y: 750 },
          ct: { x: 300, y: 250 }
        }
      }
    };
    
    this.currentMap = 'dust2';
    this.image = null;
    this.loaded = false;
    this.currentMode = 'tactic';
  }

  setMode(mode) {
    this.currentMode = mode;
  }

  async loadMap(mapName) {
    this.currentMap = mapName;
    this.loaded = false;
    this.image = null;

    const mapData = this.maps[mapName];
    if (!mapData) {
      console.error(`[CSBoard] 地图不存在: ${mapName}`);
      return;
    }

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('图片加载超时 (10秒)'));
        }, 10000);
        
        img.onload = () => {
          clearTimeout(timeout);
          console.log(`[CSBoard] ✓ 地图图片加载成功: ${mapName}`, `尺寸: ${img.width}x${img.height}`);
          resolve();
        };
        
        img.onerror = (e) => {
          clearTimeout(timeout);
          console.error(`[CSBoard] ✗ 地图图片加载失败: ${mapData.imageUrl}`, e);
          reject(new Error(`图片加载失败: ${mapData.imageUrl}`));
        };
        
        console.log(`[CSBoard] 开始加载地图图片: ${mapData.imageUrl}`);
        img.src = mapData.imageUrl;
      });
      
      this.image = img;
      this.loaded = true;
      
    } catch (error) {
      console.warn(`[CSBoard] ⚠ 地图加载异常: ${mapName}`, error.message);
      this.loaded = false;
      
      setTimeout(() => {
        console.log(`[CSBoard] 🔄 自动重试加载地图: ${mapName} (2秒后)`);
        this.loadMap(mapName);
      }, 2000);
    }
  }

  drawMap(ctx, width, height, scale, offsetX, offsetY) {
    const mapData = this.maps[this.currentMap];
    const drawWidth = mapData.width * scale;
    const drawHeight = mapData.height * scale;
    
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(offsetX, offsetY, drawWidth, drawHeight);
    
    if (this.image && this.loaded) {
      ctx.drawImage(
        this.image,
        offsetX, offsetY,
        drawWidth, drawHeight
      );
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(offsetX, offsetY, drawWidth, drawHeight);
      
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(offsetX, offsetY, drawWidth, drawHeight);
      
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${this.currentMap.toUpperCase()}`, offsetX + drawWidth / 2, offsetY + drawHeight / 2 - 15);
      
      ctx.font = '14px Arial';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('地图图片加载中...', offsetX + drawWidth / 2, offsetY + drawHeight / 2 + 15);
    }
  }

  getMapData() {
    return this.maps[this.currentMap];
  }

  getCurrentMap() {
    return this.currentMap;
  }

  getSpawnPoint(team) {
    const mapData = this.maps[this.currentMap];
    return mapData.spawnPoints[team];
  }

  updateMapImageUrl(mapName, imageUrl) {
    if (this.maps[mapName]) {
      this.maps[mapName].imageUrl = imageUrl;
      if (this.currentMap === mapName) {
        this.loadMap(mapName);
      }
    }
  }

  addCustomMap(mapName, config) {
    this.maps[mapName] = {
      width: config.width || 1024,
      height: config.height || 1024,
      imageUrl: config.imageUrl,
      spawnPoints: config.spawnPoints || {
        t: { x: 750, y: 750 },
        ct: { x: 250, y: 250 }
      }
    };
  }
}

export default MapManager;
