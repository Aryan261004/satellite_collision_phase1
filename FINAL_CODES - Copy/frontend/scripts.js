document.addEventListener('DOMContentLoaded', function() {
  
  document.getElementById('year').textContent = new Date().getFullYear();

  const overlay = document.getElementById('overlay');
  const overlayStage = document.querySelector('.overlay-stage');
  const overlayClose = document.getElementById('overlay-close');
  const overlayBack = document.getElementById('overlay-back');

  function openOverlay() {
    overlay.setAttribute('aria-hidden','false');
    overlay.classList.add('open');
  }
  function closeOverlay() {
    overlay.setAttribute('aria-hidden','true');
    overlay.classList.remove('open');
    overlayStage.innerHTML = '<div class="placeholder large">Live simulation iframe / canvas goes here</div>';
  }

  overlayClose.addEventListener('click', closeOverlay);
  overlayBack.addEventListener('click', closeOverlay);

  
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const target = document.querySelector(this.getAttribute('href'));
      if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth', block:'start'}); }
    });
  });

  
  async function runSimulation(simType) {
    openOverlay();
    if (simType === 'orbit') {
      // Inject interactive simulation HTML
      overlayStage.innerHTML = `
      <div class="container" style="max-width: 1000px; margin: 0 auto;">
        <h1 style="text-align:center;font-size:2em;background:linear-gradient(45deg,#64b5f6,#42a5f5);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">🛰️ Satellite Orbital Dynamics Simulator</h1>
        <div class="simulation-container" style="display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start;">
          <div class="canvas-container" style="background:rgba(255,255,255,0.1);border-radius:15px;padding:20px;backdrop-filter:blur(10px);box-shadow:0 8px 32px rgba(0,0,0,0.3);">
            <canvas id="orbitCanvas" width="600" height="600"></canvas>
          </div>
          <div class="controls" style="background:rgba(255,255,255,0.1);border-radius:15px;padding:20px;backdrop-filter:blur(10px);box-shadow:0 8px 32px rgba(0,0,0,0.3);">
            <div class="control-group">
              <label for="altitudeSlider">Orbital Altitude</label>
              <input type="range" id="altitudeSlider" min="200" max="2000" value="500" step="50">
              <div class="value-display" id="altitudeValue">500 km</div>
            </div>
            <div class="control-group">
              <label for="speedSlider">Animation Speed</label>
              <input type="range" id="speedSlider" min="0.1" max="3.0" value="1.0" step="0.1">
              <div class="value-display" id="speedValue">1.0x</div>
            </div>
            <div class="control-group">
              <label for="trailLengthSlider">Trail Length</label>
              <input type="range" id="trailLengthSlider" min="10" max="200" value="100" step="10">
              <div class="value-display" id="trailValue">100 points</div>
            </div>
            <button id="playPauseBtn" class="play-btn">▶️ Start Simulation</button>
            <button id="resetBtn" class="reset-btn">🔄 Reset</button>
            <div class="info-panel" style="background:rgba(255,255,255,0.1);border-radius:10px;padding:15px;margin-top:20px;backdrop-filter:blur(10px);">
              <h3 style="margin-top:0;color:#64b5f6;">Orbital Parameters</h3>
              <div class="info-row" style="display:flex;justify-content:space-between;margin:8px 0;font-size:0.9em;">
                <span class="info-label" style="color:#bbdefb;">Orbital Velocity:</span>
                <span class="info-value" id="velocityInfo" style="color:#e3f2fd;font-weight:600;font-family:monospace;">7.6 km/s</span>
              </div>
              <div class="info-row" style="display:flex;justify-content:space-between;margin:8px 0;font-size:0.9em;">
                <span class="info-label" style="color:#bbdefb;">Orbital Period:</span>
                <span class="info-value" id="periodInfo" style="color:#e3f2fd;font-weight:600;font-family:monospace;">94.5 min</span>
              </div>
              <div class="info-row" style="display:flex;justify-content:space-between;margin:8px 0;font-size:0.9em;">
                <span class="info-label" style="color:#bbdefb;">Distance from Earth:</span>
                <span class="info-value" id="distanceInfo" style="color:#e3f2fd;font-weight:600;font-family:monospace;">6878 km</span>
              </div>
              <div class="info-row" style="display:flex;justify-content:space-between;margin:8px 0;font-size:0.9em;">
                <span class="info-label" style="color:#bbdefb;">Current Speed:</span>
                <span class="info-value" id="currentSpeedInfo" style="color:#e3f2fd;font-weight:600;font-family:monospace;">0.0 km/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>
        .simulation-container{display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start;}
        .canvas-container{background:rgba(255,255,255,0.1);border-radius:15px;padding:20px;backdrop-filter:blur(10px);box-shadow:0 8px 32px rgba(0,0,0,0.3);}
        #orbitCanvas{border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.5);}
        .controls{background:rgba(255,255,255,0.1);border-radius:15px;padding:20px;backdrop-filter:blur(10px);box-shadow:0 8px 32px rgba(0,0,0,0.3);}
        .control-group{margin-bottom:20px;}
        label{display:block;margin-bottom:8px;font-weight:600;color:#e3f2fd;}
        input[type="range"]{width:100%;margin-bottom:10px;-webkit-appearance:none;appearance:none;height:6px;border-radius:3px;background:rgba(255,255,255,0.3);outline:none;}
        input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:20px;height:20px;border-radius:50%;background:#42a5f5;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.3);}
        .value-display{background:rgba(66,165,245,0.2);padding:5px 10px;border-radius:5px;font-family:monospace;font-size:0.9em;}
        button{width:100%;padding:12px;margin:5px 0;border:none;border-radius:8px;font-size:1em;font-weight:600;cursor:pointer;transition:all 0.3s ease;}
        .play-btn{background:linear-gradient(45deg,#4caf50,#66bb6a);color:white;}
        .pause-btn{background:linear-gradient(45deg,#ff9800,#ffb74d);color:white;}
        .reset-btn{background:linear-gradient(45deg,#f44336,#ef5350);color:white;}
        button:hover{transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,0.3);}
        .info-panel{background:rgba(255,255,255,0.1);border-radius:10px;padding:15px;margin-top:20px;backdrop-filter:blur(10px);}
        .info-row{display:flex;justify-content:space-between;margin:8px 0;font-size:0.9em;}
        .info-label{color:#bbdefb;}
        .info-value{color:#e3f2fd;font-weight:600;font-family:monospace;}
        @media (max-width:768px){.simulation-container{grid-template-columns:1fr;}.canvas-container{order:2;}.controls{order:1;}}
      </style>
      <script id="orbit-sim-script">
        (function(){
        const canvas = document.getElementById('orbitCanvas');
        const ctx = canvas.getContext('2d');
        const G = 6.67430e-11;
        const M_EARTH = 5.972e24;
        const R_EARTH = 6.378e6;
        let animationId = null;
        let isRunning = false;
        let time = 0;
        let satellite = { x: 0, y: 0, vx: 0, vy: 0 };
        let trail = [];
        const altitudeSlider = document.getElementById('altitudeSlider');
        const speedSlider = document.getElementById('speedSlider');
        const trailLengthSlider = document.getElementById('trailLengthSlider');
        const playPauseBtn = document.getElementById('playPauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const altitudeValue = document.getElementById('altitudeValue');
        const speedValue = document.getElementById('speedValue');
        const trailValue = document.getElementById('trailValue');
        const velocityInfo = document.getElementById('velocityInfo');
        const periodInfo = document.getElementById('periodInfo');
        const distanceInfo = document.getElementById('distanceInfo');
        const currentSpeedInfo = document.getElementById('currentSpeedInfo');
        const scale = canvas.width / (2.5 * (R_EARTH + 2000e3));
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        function initializeSatellite() {
            const altitude = parseFloat(altitudeSlider.value) * 1000;
            const orbitalRadius = R_EARTH + altitude;
            const orbitalVelocity = Math.sqrt(G * M_EARTH / orbitalRadius);
            satellite.x = orbitalRadius;
            satellite.y = 0;
            satellite.vx = 0;
            satellite.vy = orbitalVelocity;
            time = 0;
            trail = [];
            updateOrbitalInfo();
        }
        function updateOrbitalInfo() {
            const altitude = parseFloat(altitudeSlider.value) * 1000;
            const orbitalRadius = R_EARTH + altitude;
            const orbitalVelocity = Math.sqrt(G * M_EARTH / orbitalRadius);
            const orbitalPeriod = 2 * Math.PI * Math.sqrt(Math.pow(orbitalRadius, 3) / (G * M_EARTH));
            velocityInfo.textContent = (orbitalVelocity / 1000).toFixed(1) + ' km/s';
            periodInfo.textContent = (orbitalPeriod / 60).toFixed(1) + ' min';
            distanceInfo.textContent = (orbitalRadius / 1000).toFixed(0) + ' km';
            const currentSpeed = Math.sqrt(satellite.vx * satellite.vx + satellite.vy * satellite.vy);
            currentSpeedInfo.textContent = (currentSpeed / 1000).toFixed(1) + ' km/s';
        }
        function updateSatellite(dt) {
            const r = Math.sqrt(satellite.x * satellite.x + satellite.y * satellite.y);
            const acceleration = G * M_EARTH / (r * r);
            const ax = -acceleration * satellite.x / r;
            const ay = -acceleration * satellite.y / r;
            satellite.vx += ax * dt;
            satellite.vy += ay * dt;
            satellite.x += satellite.vx * dt;
            satellite.y += satellite.vy * dt;
            trail.push({ x: satellite.x, y: satellite.y });
            const maxTrailLength = parseInt(trailLengthSlider.value);
            if (trail.length > maxTrailLength) {
                trail.shift();
            }
            updateOrbitalInfo();
        }
        function drawEarth() {
            const earthRadius = R_EARTH * scale;
            ctx.beginPath();
            ctx.arc(centerX + 2, centerY + 2, earthRadius, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fill();
            const gradient = ctx.createRadialGradient(
                centerX - earthRadius * 0.3, centerY - earthRadius * 0.3, 0,
                centerX, centerY, earthRadius
            );
            gradient.addColorStop(0, '#4fc3f7');
            gradient.addColorStop(0.6, '#29b6f6');
            gradient.addColorStop(1, '#0277bd');
            ctx.beginPath();
            ctx.arc(centerX, centerY, earthRadius, 0, 2 * Math.PI);
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.fillStyle = 'rgba(76, 175, 80, 0.8)';
            ctx.beginPath();
            ctx.arc(centerX - earthRadius * 0.2, centerY - earthRadius * 0.1, earthRadius * 0.3, 0, 2 * Math.PI);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + earthRadius * 0.1, centerY + earthRadius * 0.2, earthRadius * 0.25, 0, 2 * Math.PI);
            ctx.fill();
        }
        function drawTrail() {
            if (trail.length < 2) return;
            ctx.strokeStyle = 'rgba(255, 193, 7, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i < trail.length; i++) {
                const point = trail[i];
                const screenX = centerX + point.x * scale;
                const screenY = centerY - point.y * scale;
                if (i === 0) {
                    ctx.moveTo(screenX, screenY);
                } else {
                    ctx.lineTo(screenX, screenY);
                }
                const alpha = i / trail.length;
                ctx.globalAlpha = alpha * 0.6;
            }
            ctx.globalAlpha = 1;
            ctx.stroke();
        }
        function drawSatellite() {
            const screenX = centerX + satellite.x * scale;
            const screenY = centerY - satellite.y * scale;
            const gradient = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, 15);
            gradient.addColorStop(0, 'rgba(244, 67, 54, 0.8)');
            gradient.addColorStop(1, 'rgba(244, 67, 54, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(screenX, screenY, 15, 0, 2 * Math.PI);
            ctx.fill();
            ctx.fillStyle = '#f44336';
            ctx.beginPath();
            ctx.arc(screenX, screenY, 4, 0, 2 * Math.PI);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        function animate() {
            const animationSpeed = parseFloat(speedSlider.value);
            const dt = 20 * animationSpeed;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#0a1a2a');
            gradient.addColorStop(1, '#1a2332');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white';
            for (let i = 0; i < 50; i++) {
                const x = (i * 37) % canvas.width;
                const y = (i * 67) % canvas.height;
                const size = Math.sin(time * 0.01 + i) * 0.5 + 1;
                ctx.globalAlpha = Math.sin(time * 0.005 + i) * 0.3 + 0.7;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, 2 * Math.PI);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            updateSatellite(dt);
            drawTrail();
            drawEarth();
            drawSatellite();
            time += dt;
            if (isRunning) {
                animationId = requestAnimationFrame(animate);
            }
        }
        altitudeSlider.addEventListener('input', (e) => {
            altitudeValue.textContent = e.target.value + ' km';
            if (!isRunning) {
                initializeSatellite();
                animate();
            }
        });
        speedSlider.addEventListener('input', (e) => {
            speedValue.textContent = e.target.value + 'x';
        });
        trailLengthSlider.addEventListener('input', (e) => {
            trailValue.textContent = e.target.value + ' points';
        });
        playPauseBtn.addEventListener('click', () => {
            if (isRunning) {
                isRunning = false;
                cancelAnimationFrame(animationId);
                playPauseBtn.textContent = '▶️ Resume';
                playPauseBtn.className = 'play-btn';
            } else {
                isRunning = true;
                animate();
                playPauseBtn.textContent = '⏸️ Pause';
                playPauseBtn.className = 'pause-btn';
            }
        });
        resetBtn.addEventListener('click', () => {
            isRunning = false;
            cancelAnimationFrame(animationId);
            initializeSatellite();
            animate();
            playPauseBtn.textContent = '▶️ Start Simulation';
            playPauseBtn.className = 'play-btn';
        });
        initializeSatellite();
        animate();
        })();
      </script>
      `;
      // Dynamically evaluate the script tag (since innerHTML doesn't execute it)
      const simScript = overlayStage.querySelector('#orbit-sim-script');
      if (simScript) {
        const newScript = document.createElement('script');
        newScript.textContent = simScript.textContent;
        document.body.appendChild(newScript);
        document.body.removeChild(newScript);
      }
      return;
    }
    overlayStage.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;">Running simulation... <span style="margin-left:12px">🔄</span></div>';

    try {
      const resp = await fetch('/run-simulation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sim_type: simType })
      });

      const data = await resp.json();
      if (!resp.ok || data.status !== 'success') {
        throw new Error(data.message || 'Server error');
      }

      
      const url = data.file;
      const ext = url.split('.').pop().toLowerCase();
      if (ext === 'html') {
        overlayStage.innerHTML = `<iframe src="${url}" style="width:100%;height:100%;border:0;border-radius:12px;"></iframe>`;
      } else if (ext === 'mp4') {
        overlayStage.innerHTML = `<video controls autoplay style="width:100%;height:100%;border-radius:12px;"><source src="${url}" type="video/mp4">Your browser does not support video.</video>`;
      } else {
        overlayStage.innerHTML = `<img src="${url}" alt="simulation result" style="width:100%;height:100%;object-fit:contain;border-radius:12px;">`;
      }

      
      const downloadBtn = document.querySelector('.overlay-actions .btn');
      if (downloadBtn) {
        downloadBtn.onclick = () => { window.open(url, '_blank'); }
      }

    } catch (err) {
      overlayStage.innerHTML = `<div style="color:#ff9b9b">Error: ${err.message}</div>`;
      console.error(err);
    }
  }

  
  document.querySelectorAll('[data-action="run"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const simType = btn.closest('.sim-card').dataset.sim || 'orbit';
      runSimulation(simType);
    });
  });

  
  const runFirst = document.getElementById('run-first');
  if (runFirst) {
    runFirst.addEventListener('click', (e)=>{
      e.preventDefault();
      location.hash = '#simulations';
      runSimulation('orbit');
    });
  }

});