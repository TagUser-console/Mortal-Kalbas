(function () {
  'use strict';

  var G = window.GAME_DATA;
  var W = 1280, H = 720, FPS = G.fps || 30;
  var TARGET_H = G.targetHeight;
  var GROUND_Y = 640;
  var GRAVITY = 2300, JUMP_V = 790;
  var PLAYER_SPEED = 300, BOT_SPEED = 215;
  var X_MIN = 78, X_MAX = 1202;
  var SUPER_COOLDOWN = 5;
  var STAMINA_COST = 0.2;
  var STAMINA_RECOVER_TIME = 3;
  var STAMINA_RECOVER_DELAY = 0.3;
  var COMBO_MAX = 50;
  var COMBO_MIN = 3;
  var COMBO_BONUS = 0.25;
  var COMBO_DROP_TIME = 2;
  var AIR_CRIT = 1.5;
  var hitstopT = 0, slowmoT = 0;
  var pausedFrom = 'fight';
  var pad = { move: 0, block: false, prev: {}, on: false };

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var MAP_COUNT = 17;
  var ROUND_TIME = 60;
  if (document.fonts && document.fonts.load) {
    try { document.fonts.load('bold 36px "VCR OSD Mono"'); document.fonts.load('16px "VCR OSD Mono"'); } catch (e) {}
  }
  var MAPS = [];
  for (var mi = 1; mi <= MAP_COUNT; mi++) MAPS.push('assets/maps/map' + mi + '.jpg');
  var mapImgs = [];
  for (var mj = 0; mj < MAP_COUNT; mj++) {
    var mimg = new Image();
    mimg.src = MAPS[mj];
    mapImgs.push(mimg);
  }
  var currentMap = 1;
  function setMap(n) {
    n = Math.floor(Number(n)) || 1;
    currentMap = Math.max(1, Math.min(MAP_COUNT, n));
    return currentMap;
  }

  var el = {
    menu: document.getElementById('menu'),
    result: document.getElementById('result'),
    resultTitle: document.getElementById('resultTitle'),
    resultSub: document.getElementById('resultSub'),
    hud: document.getElementById('hud'),
    controls: document.getElementById('controls'),
    banner: document.getElementById('banner'),
    pName: document.getElementById('pName'),
    bName: document.getElementById('bName'),
    pTag: document.getElementById('pTag'),
    bTag: document.getElementById('bTag'),
    roundLabel: document.getElementById('roundLabel'),
    roundTimer: document.getElementById('roundTimer'),
    pPortrait: document.getElementById('pPortrait'),
    bPortrait: document.getElementById('bPortrait'),
    pMeter: document.getElementById('pMeter'),
    bMeter: document.getElementById('bMeter'),
    pStamFill: document.getElementById('pStamFill'),
    bStamFill: document.getElementById('bStamFill'),
    comboBox: document.getElementById('comboBox'),
    comboNum: document.getElementById('comboNum'),
    comboBonus: document.getElementById('comboBonus'),
    trainSel: document.getElementById('trainSel'),
    trainMap: document.getElementById('trainMap'),
    trainStartBtn: document.getElementById('trainStartBtn'),
    menuBtn: document.getElementById('menuBtn'),
    toMenuBtn: document.getElementById('toMenuBtn'),
    pHpFill: document.getElementById('pHpFill'),
    bHpFill: document.getElementById('bHpFill'),
    pHpNum: document.getElementById('pHpNum'),
    bHpNum: document.getElementById('bHpNum'),
    playerSel: document.getElementById('playerSel'),
    botSel: document.getElementById('botSel'),
    mapSel: document.getElementById('mapSel'),
    startBtn: document.getElementById('startBtn'),
    rematchBtn: document.getElementById('rematchBtn'),
    loadNote: document.getElementById('loadNote'),
    touch: document.getElementById('touch'),
    dpad: document.getElementById('dpad'),
    face: document.getElementById('face'),
    btnLb: document.getElementById('btnLb'),
    btnWin: document.getElementById('btnWin'),
    btnSuper: document.getElementById('btnSuper'),
    btnBlock: document.getElementById('btnBlock'),
    splash: document.getElementById('splash'),
    splashVideo: document.getElementById('splashVideo'),
    careerSel: document.getElementById('careerSel'),
    careerFightBtn: document.getElementById('careerFightBtn'),
    careerRandomBtn: document.getElementById('careerRandomBtn'),
    careerResetBtn: document.getElementById('careerResetBtn'),
    careerUpgBtn: document.getElementById('careerUpgBtn'),
    careerPathBtn: document.getElementById('careerPathBtn'),
    careerCheatsBtn: document.getElementById('careerCheatsBtn'),
    cheatInput: document.getElementById('cheatInput'),
    cheatApplyBtn: document.getElementById('cheatApplyBtn'),
    cheatMsg: document.getElementById('cheatMsg'),
    cheatList: document.getElementById('cheatList'),
    toInvBtn: document.getElementById('toInvBtn'),
    careerInvBtn: document.getElementById('careerInvBtn'),
    invList: document.getElementById('invList'),
    invMsg: document.getElementById('invMsg'),
    ratingStats: document.getElementById('ratingStats'),
    ratingMedals: document.getElementById('ratingMedals'),
    ratingList: document.getElementById('ratingList'),
    ratingMsg: document.getElementById('ratingMsg'),
    currencyNote: document.getElementById('currencyNote'),
    globalList: document.getElementById('globalList'),
    globalMsg: document.getElementById('globalMsg'),
    lbNickInput: document.getElementById('lbNickInput'),
    nickGate: document.getElementById('nickGate'),
    gateNickInput: document.getElementById('gateNickInput'),
    gateNickBtn: document.getElementById('gateNickBtn'),
    gateNickMsg: document.getElementById('gateNickMsg'),
    lbNickSave: document.getElementById('lbNickSave'),
    lbRefresh: document.getElementById('lbRefresh'),
    careerNote: document.getElementById('careerNote'),
    careerDoneNote: document.getElementById('careerDoneNote'),
    ladder: document.getElementById('ladder'),
    upgSel: document.getElementById('upgSel'),
    upgInfo: document.getElementById('upgInfo'),
    upgDmgState: document.getElementById('upgDmgState'),
    upgHpState: document.getElementById('upgHpState'),
    upgSuperState: document.getElementById('upgSuperState'),
    upgDmgBtn: document.getElementById('upgDmgBtn'),
    upgHpBtn: document.getElementById('upgHpBtn'),
    upgSuperBtn: document.getElementById('upgSuperBtn'),
    upgMsg: document.getElementById('upgMsg'),
    pathTrack: document.getElementById('pathTrack'),
    pathBoxImg: document.getElementById('pathBoxImg'),
    pathCoinBig: document.getElementById('pathCoinBig'),
    pathNodeTitle: document.getElementById('pathNodeTitle'),
    pathNodeDesc: document.getElementById('pathNodeDesc'),
    pathMsg: document.getElementById('pathMsg'),
    pathBtn: document.getElementById('pathBtn'),
    pathProgress: document.getElementById('pathProgress'),
    roulette: document.getElementById('roulette'),
    rouletteTitle: document.getElementById('rouletteTitle'),
    rouletteWindow: document.getElementById('rouletteWindow'),
    rouletteStrip: document.getElementById('rouletteStrip'),
    rouletteResult: document.getElementById('rouletteResult'),
    rouletteBtn: document.getElementById('rouletteBtn'),
    toNetBtn: document.getElementById('toNetBtn'),
    netScreen: document.getElementById('scrNet'),
    netHostChar: document.getElementById('netHostChar'),
    netGuestChar: document.getElementById('netGuestChar'),
    netBet: document.getElementById('netBet'),
    netMap: document.getElementById('netMap'),
    netHostBtn: document.getElementById('netHostBtn'),
    netHostNote: document.getElementById('netHostNote'),
    netStartBtn: document.getElementById('netStartBtn'),
    netGuestNote: document.getElementById('netGuestNote'),
    netIpRow: document.getElementById('netIpRow'),
    netIpInput: document.getElementById('netIpInput'),
    netIpBtn: document.getElementById('netIpBtn'),
    netFindBtn: document.getElementById('netFindBtn'),
    netList: document.getElementById('netList'),
    netAcceptBtn: document.getElementById('netAcceptBtn'),
    netStatus: document.getElementById('netStatus'),
    netMsg: document.getElementById('netMsg'),
    netHint: document.getElementById('netHint'),
    netWebChk: document.getElementById('netWebChk'),
    netSrvRow: document.getElementById('netSrvRow'),
    netSrvInput: document.getElementById('netSrvInput'),
    p2pPanel: document.getElementById('p2pPanel'),
    p2pTitle: document.getElementById('p2pTitle'),
    p2pOut: document.getElementById('p2pOut'),
    p2pCopyBtn: document.getElementById('p2pCopyBtn'),
    p2pIn: document.getElementById('p2pIn'),
    p2pApplyBtn: document.getElementById('p2pApplyBtn'),
    careerPrestigeBtn: document.getElementById('careerPrestigeBtn'),
    netSay: document.getElementById('netSay')
  };

  var isTouch = (function () {
    if (/[?&](touch|mobile)=1/.test(location.search)) return true;
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return true;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    return ('ontouchstart' in window) && navigator.maxTouchPoints > 0 &&
      Math.min(window.screen.width, window.screen.height) <= 900;
  })();

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------- Sound (WebAudio, synthesised) ---------------- */
  var Sfx = (function () {
    var ac = null;
    var master = null;
    var vol = 1, muted = false;
    var musicTimer = null, musicKind = null, musicStep = 0;
    function init() {
      if (!ac) {
        try {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          master = ac.createGain();
          master.gain.value = muted ? 0 : vol;
          master.connect(ac.destination);
        } catch (e) { ac = null; master = null; }
      }
      if (ac && ac.state === 'suspended') { ac.resume().catch(function () {}); }
    }
    function tone(freq, dur, type, gain, slideTo, when) {
      if (!ac || !master) return;
      try {
        var t = ac.currentTime + (when || 0);
        var o = ac.createOscillator();
        var g = ac.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        g.gain.setValueAtTime((gain || 0.1), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) {}
    }
    function setVolume(v) {
      vol = Math.max(0, Math.min(1, v));
      if (master) master.gain.value = muted ? 0 : vol;
    }
    function setMuted(m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : vol;
    }
    var MENU_NOTES = [262, 330, 392, 330, 294, 370, 440, 370];
    var FIGHT_NOTES = [196, 262, 294, 262, 220, 262, 330, 262, 196, 294, 349, 294];
    var BOSS_NOTES = [110, 131, 165, 131, 110, 131, 165, 196, 110, 131, 165, 131];
    function musicStepTick() {
      if (!musicKind) return;
      var seq = musicKind === 'boss' ? BOSS_NOTES : (musicKind === 'fight' ? FIGHT_NOTES : MENU_NOTES);
      var n = seq[musicStep % seq.length];
      var dur = musicKind === 'menu' ? 0.24 : 0.16;
      tone(n, dur, musicKind === 'boss' ? 'sawtooth' : (musicKind === 'fight' ? 'square' : 'triangle'), musicKind === 'boss' ? 0.05 : 0.035);
      if (musicKind !== 'menu' && musicStep % 2 === 0) tone(n / 2, dur * 1.4, 'sine', 0.06);
      if (musicKind === 'menu' && musicStep % 4 === 0) tone(n * 1.5, dur * 1.6, 'sine', 0.02);
      musicStep++;
    }
    function startMusic(kind) {
      // Фоновая музыка отключена: остаются только звуки ударов и интерфейса.
      stopMusic();
    }
    function stopMusic() {
      if (musicTimer) { try { clearInterval(musicTimer); } catch (e) {} musicTimer = null; }
      musicKind = null;
    }
    return {
      init: init,
      setVolume: setVolume,
      setMuted: setMuted,
      isMuted: function () { return muted; },
      getVolume: function () { return vol; },
      startMusic: startMusic,
      stopMusic: stopMusic,
      whoosh: function () { tone(240, 0.11, 'triangle', 0.035, 90); },
      tick: function () { tone(1100, 0.022, 'square', 0.03, 800); },
      jump: function () { tone(260, 0.13, 'sine', 0.05, 470); },
      hit: function () { tone(120, 0.17, 'sine', 0.24, 48); tone(340, 0.05, 'square', 0.05, 120); },
      block: function () { tone(620, 0.09, 'square', 0.07, 300); tone(240, 0.06, 'triangle', 0.05, 120); },
      blockBreak: function () { tone(180, 0.22, 'sawtooth', 0.16, 60); tone(520, 0.1, 'square', 0.08, 200); },
      super: function () { tone(80, 0.35, 'sawtooth', 0.2, 320); tone(520, 0.3, 'triangle', 0.08, 1400); tone(1040, 0.2, 'square', 0.05, 1800); },
      ko: function () { tone(72, 0.65, 'sine', 0.34, 32); tone(180, 0.18, 'sawtooth', 0.08, 60); },
      win: function () {
        [523, 659, 784, 1047].forEach(function (f, i) {
          setTimeout(function () { tone(f, 0.24, 'triangle', 0.07); }, i * 120);
        });
      },
      roulette: function () { tone(900 + Math.random() * 300, 0.03, 'square', 0.045, 700); },
      chest: function () {
        tone(180, 0.25, 'triangle', 0.12, 520);
        [523, 784, 1047, 1319].forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, 'triangle', 0.08); }, 90 + i * 90); });
      },
      reward: function () { tone(660, 0.12, 'triangle', 0.09); tone(880, 0.12, 'triangle', 0.09, null, 0.1); tone(1320, 0.2, 'triangle', 0.09, null, 0.2); },
      botIn: function () { tone(90, 0.3, 'sawtooth', 0.11, 50); tone(200, 0.18, 'square', 0.05, 120, 0.05); },
      applause: function () { for (var i = 0; i < 10; i++) tone(300 + Math.random() * 500, 0.06, 'triangle', 0.03, null, i * 0.07); }
    };
  })();

  /* ---------------- Video helpers ---------------- */
  function createVideo(src) {
    var v = document.createElement('video');
    v.src = src;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.addEventListener('error', function () { console.error('Не удалось загрузить видео:', src); });
    if (IS_IOS) {
      v.setAttribute('webkit-playsinline', '');
      v.setAttribute('x5-playsinline', '');
      try { v.load(); } catch (e) {}
    }
    return v;
  }

  function waitVideoReady(v) {
    return new Promise(function (res) {
      if (v.readyState >= 2 && v.videoWidth > 0) return res(true);
      var done = false;
      function ok() { if (done) return; done = true; res(true); }
      function fail() { if (done) return; done = true; res(false); }
      v.addEventListener('loadeddata', ok, { once: true });
      v.addEventListener('canplay', ok, { once: true });
      v.addEventListener('error', fail, { once: true });
      setTimeout(function () { if (!done) { done = true; res(v.readyState >= 2 && v.videoWidth > 0); } }, IS_IOS ? 15000 : 8000);
    });
  }

  /* ---------------- iOS: Safari не умеет альфу в WebM — ключуем зелёный фон MP4 ---------------- */
  var IS_IOS = (function () {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
    try { if (/[?&]ios=1/.test(location.search)) return true; } catch (e) {}
    return false;
  })();

  function iosClipSrc(src) {
    return String(src).replace(/^assets\//, 'ios/').replace(/\.webm(\?.*)?$/i, '.mp4$1');
  }

  var iosKeyPool = [null, null];
  var iosKeyNext = 0;
  var IOS_KEY_VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); gl_Position = vec4(p, 0.0, 1.0); }';
  var IOS_KEY_FS = 'precision mediump float; varying vec2 uv; uniform sampler2D tex; void main(){ vec4 c = texture2D(tex, uv); float rb = max(c.r, c.b); float d = c.g - rb; float key = smoothstep(0.05, 0.16, d) * smoothstep(0.18, 0.42, c.g); float a = 1.0 - key; float g2 = c.g - max(0.0, d) * key; gl_FragColor = vec4(c.r * a, g2 * a, c.b * a, a); }';

  function iosCompile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    return sh;
  }

  function iosMakeKeySlot(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var slot = { canvas: cv, gl: null, ctx2d: null, tex: null, lastV: null, lastFi: -1, has: false };
    try {
      var opts = { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false };
      var gl = cv.getContext('webgl', opts) || cv.getContext('experimental-webgl', opts);
      if (gl) {
        var vs = iosCompile(gl, gl.VERTEX_SHADER, IOS_KEY_VS);
        var fs = iosCompile(gl, gl.FRAGMENT_SHADER, IOS_KEY_FS);
        if (vs && fs) {
          var pr = gl.createProgram();
          gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
          if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
            gl.useProgram(pr);
            var buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            var loc = gl.getAttribLocation(pr, 'p');
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            slot.tex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, slot.tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.uniform1i(gl.getUniformLocation(pr, 'tex'), 0);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.clearColor(0, 0, 0, 0);
            slot.gl = gl;
          }
        }
        if (!slot.gl) slot.ctx2d = cv.getContext('2d');
      } else slot.ctx2d = cv.getContext('2d');
    } catch (e) { slot.gl = null; try { slot.ctx2d = cv.getContext('2d'); } catch (e2) {} }
    return slot;
  }

  // Возвращает канвас с кадром видео без зелёного фона (альфа сохранена).
  function iosKeyedFrame(v, w, h) {
    var idx = iosKeyNext; iosKeyNext = 1 - iosKeyNext;
    var slot = iosKeyPool[idx];
    if (!slot || slot.canvas.width !== w || slot.canvas.height !== h) { slot = iosMakeKeySlot(w, h); iosKeyPool[idx] = slot; }
    if (!v || !v.videoWidth || v.readyState < 2) return slot.canvas;
    var fi = Math.floor((v.currentTime || 0) * FPS);
    if (slot.lastV === v && slot.lastFi === fi && slot.has) return slot.canvas;
    if (slot.gl) {
      var gl = slot.gl;
      gl.viewport(0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, slot.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); }
      catch (e) { slot.lastV = v; slot.lastFi = fi; slot.has = true; return slot.canvas; }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      slot.has = true;
    } else if (slot.ctx2d) {
      var c2 = slot.ctx2d;
      try { c2.clearRect(0, 0, w, h); c2.drawImage(v, 0, 0, w, h); } catch (e) { slot.lastV = v; slot.lastFi = fi; slot.has = true; return slot.canvas; }
      try {
        var img = c2.getImageData(0, 0, w, h), d = img.data;
        for (var i = 0; i < d.length; i += 4) {
          var r = d[i], g = d[i + 1], b = d[i + 2];
          var mx = r > b ? r : b;
          var dd = g - mx;
          if (dd > 12 && g > 46) {
            var key = (dd - 12) / 40; if (key > 1) key = 1;
            d[i + 3] = Math.round(d[i + 3] * (1 - key));
            var ng = Math.round(g - dd * key);
            d[i + 1] = ng < mx ? mx : ng;
          }
        }
        c2.putImageData(img, 0, 0);
      } catch (e) {}
      slot.has = true;
    }
    slot.lastV = v; slot.lastFi = fi;
    return slot.canvas;
  }

  function destroyFighterVideos(f) {
    if (!f) return;
    Object.keys(f.videos).forEach(function (k) {
      var v = f.videos[k];
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    });
    f.videos = {};
  }

  /* ---------------- Груша (режим тренировки) ---------------- */
  function makeBag() {
    return {
      isBag: true, charId: 'bag', isPlayer: false,
      def: { name: 'ГРУША', color: '#f59e0b', clips: {}, moves: {}, idle: { clip: 'idle', loopEnd: 1, rate: 1 }, victory: { none: true } },
      videos: {}, activeKey: null, clip: null, frozen: false,
      x: 930, y: 0, vx: 0, vy: 0, grounded: true, facing: -1,
      state: 'idle', attack: null, stun: 0, flash: 0, koTime: 0, koAngle: 0, guarding: false,
      stamina: 1, stamDelay: 0, superAllowed: false, superCdT: 0, maxHp: 100, hp: 100,
      sizeMul: 1, dmgBonus: 0, walkPhase: 0, pendingAirKick: 0,
      sway: 0, swayV: 0, bobT: 0, hitAnim: 0,
      reset: function () {
        this.x = 930; this.y = 0; this.facing = -1; this.state = 'idle'; this.flash = 0;
        this.sway = 0; this.swayV = 0; this.bobT = 0; this.hitAnim = 0; this.attack = null; this.hp = this.maxHp;
      },
      prepare: function () { return Promise.resolve([]); },
      update: function (dt) {
        if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
        if (this.hitAnim > 0) this.hitAnim = Math.max(0, this.hitAnim - dt);
        this.swayV += -this.sway * 30 * dt;
        this.swayV *= Math.exp(-1.8 * dt);
        this.sway += this.swayV * dt;
        if (this.sway > 0.55) { this.sway = 0.55; this.swayV = Math.min(0, this.swayV); }
        if (this.sway < -0.55) { this.sway = -0.55; this.swayV = Math.max(0, this.swayV); }
        this.bobT += dt;
      },
      updateVisual: function () {},
      takeHit: function (def, dir) {
        var dmg = (def && def.dmg) || 8;
        this.flash = 0.16;
        this.hitAnim = 0.24;
        this.swayV += dir * (1.1 + Math.min(1.6, dmg * 0.06));
      },
      startAttack: function () { return false; },
      tryJump: function () { return false; },
      tryBackstep: function () { return false; },
      startJumpKick: function () { return false; },
      tryTaunt: function () { return false; },
      playIdle: function () {},
      playClip: function () {}
    };
  }

  function bagRoundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawBag(f) {
    var cx = f.x;
    var pivotY = 8;
    var ropeLen = GROUND_Y - 372;
    var bagW = 98, bagH = 250;
    var sway = f.sway || 0;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(sway) * (bagH + ropeLen) * 0.55, GROUND_Y + 6, 64, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, pivotY);
    ctx.rotate(sway);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, ropeLen); ctx.stroke();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, ropeLen); ctx.stroke();
    for (var k = 14; k < ropeLen; k += 22) {
      ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, k); ctx.lineTo(4, k + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, k); ctx.lineTo(-4, k + 6); ctx.stroke();
    }
    ctx.fillStyle = '#374151';
    ctx.beginPath(); ctx.ellipse(0, ropeLen, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    var hitSq = f.hitAnim > 0 ? f.hitAnim / 0.24 : 0;
    var bw = bagW * (1 + 0.09 * hitSq), bh = bagH * (1 - 0.05 * hitSq);
    var g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    g.addColorStop(0, '#7c2d12');
    g.addColorStop(0.32, '#c2410c');
    g.addColorStop(0.55, '#ea580c');
    g.addColorStop(0.8, '#9a3412');
    g.addColorStop(1, '#5a1f0b');
    ctx.fillStyle = g;
    bagRoundRect(ctx, -bw / 2, ropeLen + 6, bw, bh, 22);
    ctx.fill();
    ctx.strokeStyle = '#2b1206';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    bagRoundRect(ctx, -bw / 2 + 12, ropeLen + 22, 14, bh - 44, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-bw / 2 + 2, ropeLen + bh * 0.2, bw - 4, 12);
    ctx.fillRect(-bw / 2 + 2, ropeLen + bh * 0.78, bw - 4, 12);
    ctx.fillStyle = '#1f2937';
    bagRoundRect(ctx, -bw / 2 + 4, ropeLen + 2, bw - 8, 16, 6); ctx.fill();
    bagRoundRect(ctx, -bw / 2 + 6, ropeLen + bh - 10, bw - 12, 14, 6); ctx.fill();
    if (f.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.55, f.flash * 2.6).toFixed(3) + ')';
      bagRoundRect(ctx, -bw / 2, ropeLen + 6, bw, bh, 22);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(0, ropeLen + bh * 0.5);
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 200, 0.55)';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /* ---------------- Effects ---------------- */
  var fx = { sparks: [], texts: [], shake: { t: 0, mag: 0 } };

  function addShake(mag, time) {
    fx.shake.mag = Math.max(fx.shake.mag, mag);
    fx.shake.t = Math.max(fx.shake.t, time);
  }

  function spawnHitFx(x, y, dmg, byPlayer) {
    var parts = [];
    for (var i = 0; i < 12; i++) {
      parts.push({ a: Math.random() * Math.PI * 2, sp: 120 + Math.random() * 300 });
    }
    fx.sparks.push({ x: x, y: y, t: 0, life: 0.26, color: byPlayer ? '#ffe066' : '#ff7b7b', parts: parts });
    fx.texts.push({
      x: x + (Math.random() * 36 - 18), y: y - 24, t: 0, life: 0.75,
      text: '-' + dmg, color: byPlayer ? '#ffe066' : '#ff8f8f'
    });
  }

  function spawnBlockFx(x, y) {
    var parts = [];
    for (var i = 0; i < 8; i++) {
      parts.push({ a: Math.random() * Math.PI * 2, sp: 90 + Math.random() * 160 });
    }
    fx.sparks.push({ x: x, y: y, t: 0, life: 0.28, color: '#7dd3fc', parts: parts });
    fx.texts.push({ x: x, y: y - 26, t: 0, life: 0.6, text: 'БЛОК', color: '#7dd3fc' });
  }

  /* ---------------- Fighter ---------------- */
  function Fighter(charId, isPlayer, x, facing) {
    this.charId = charId;
    this.def = G.characters[charId];
    this.isPlayer = isPlayer;
    this.videos = {};
    this.activeKey = null;
    this.clip = null;
    this.frozen = false;
    this.pendingAirKick = 0;
    this.maxHp = 100;
    this.sizeMul = 1;
    this.dmgBonus = 0;
    this.superAllowed = true;
    this.superCdT = 0;
    this.reset(x, facing);
  }

  Fighter.prototype.prepare = function () {
    var tasks = [];
    var self = this;
    Object.keys(this.def.clips).forEach(function (key) {
      var info = self.def.clips[key];
      var v = createVideo(IS_IOS ? iosClipSrc(info.src) : info.src);
      self.videos[key] = v;
      tasks.push(waitVideoReady(v));
      if (IS_IOS) {
        try {
          var wp = v.play();
          if (wp && wp.then) wp.then(function () { try { v.pause(); v.currentTime = 0; } catch (e) {} }).catch(function () {});
        } catch (e) {}
      }
    });
    return Promise.all(tasks);
  };

  function effMove(fighter, def, name) {
    if (!def) return def;
    var out = {};
    for (var k in def) if (Object.prototype.hasOwnProperty.call(def, k)) out[k] = def[k];
    if (out.dmg && fighter && fighter.dmgBonus) out.dmg = out.dmg + fighter.dmgBonus;
    if (name === 'super' && out.dmg && fighter && !fighter.superAllowed) return null;
    return out;
  }

  function getMoveDef(fighter, name) {
    var base = fighter.def.moves && fighter.def.moves[name];
    if (!base && name === 'super' && SYNTH_SUPER[fighter.charId]) base = SYNTH_SUPER[fighter.charId];
    return effMove(fighter, base, name);
  }

  function charMovesForBot(botF) {
    var m = botF.def.moves;
    if (!m.super && SYNTH_SUPER[botF.charId]) {
      var c = {};
      for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) c[k] = m[k];
      c.super = SYNTH_SUPER[botF.charId];
      return c;
    }
    return m;
  }

  Fighter.prototype.reset = function (x, facing) {
    this.x = x; this.y = 0; this.vy = 0; this.vx = 0; this.grounded = true;
    this.facing = facing; this.hp = this.maxHp || 100; this.state = 'idle';
    this.attack = null; this.stun = 0; this.flash = 0; this.koTime = 0; this.koAngle = 0; this.guarding = false;
    this.stamina = 1; this.stamDelay = 0;
    this.walkPhase = 0;
    this.pendingAirKick = 0;
    this.superCdT = 0;
    this.frozen = false;
    this.playIdle(true);
  };

  Fighter.prototype.playClip = function (key, opts) {
    var v = this.videos[key];
    if (!v) { this.activeKey = key; this.clip = null; return; }
    var self = this;
    Object.keys(this.videos).forEach(function (k) {
      if (k !== key) { try { self.videos[k].pause(); } catch (e) {} }
    });
    this.activeKey = key;
    this.frozen = false;
    var rate = opts.rate || 1;
    var loopEnd = (opts.loopEndFrame != null ? opts.loopEndFrame : 1e9) / FPS;
    this.clip = {
      key: key, video: v, mode: opts.mode, rate: rate,
      loopStart: (opts.loopStartFrame || 0) / FPS,
      loopEnd: loopEnd,
      end: (opts.endFrame != null ? opts.endFrame : 1e9) / FPS
    };
    v.loop = false;
    try { v.playbackRate = rate; } catch (e) {}
    try { v.currentTime = (opts.startFrame || 0) / FPS; } catch (e) {}
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  };

  Fighter.prototype.playIdle = function (force) {
    var d = this.def.idle;
    if (!force && this.clip && this.activeKey === d.clip && this.clip.mode === 'loop') return;
    this.playClip(d.clip, {
      mode: 'loop', startFrame: 0, loopStartFrame: 0, loopEndFrame: d.loopEnd, rate: d.rate || 1
    });
  };

  Fighter.prototype.updateVisual = function () {
    if (this.frozen || !this.clip) return;
    var c = this.clip, v = c.video;
    if (c.mode === 'loop' || c.mode === 'victoryloop') {
      if (v.currentTime >= c.loopEnd - 0.005) {
        try { v.currentTime = c.loopStart; } catch (e) {}
      }
      if (v.paused) {
        try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      }
    } else if (c.mode === 'once') {
      if (v.currentTime >= c.end - 0.005) {
        if (!v.paused) v.pause();
      }
    }
  };

  Fighter.prototype.startAttack = function (name, opp) {
    if (this.state === 'ko' || this.state === 'hit' || this.state === 'victory') return false;
    if (this.state === 'attack') return false;
    var infStam = !!(currentFight && currentFight.mod === 'infinite');
    if (!infStam && this.stamina < STAMINA_COST - 1e-6) return false;
    var def, clipKey;
    if (!this.grounded) {
      if (name !== 'kick') return false;
      def = this.def.air;
      clipKey = def.clip;
    } else {
      if (name === 'super' && !this.superAllowed) return false;
      if (name === 'super' && this.superCdT > 0) return false;
      def = getMoveDef(this, name);
      if (!def) return false;
      clipKey = def.clip;
    }
    if (!def) return false;
    if (currentFight && currentFight.mod === 'kicks' && this.grounded && name !== 'kick' && name !== 'sweep' && name !== 'sweep2' && name !== 'super') return false;
    if (currentFight && currentFight.mod === 'hooks' && this.grounded && name !== 'hook' && name !== 'super') return false;
    if (opp) this.facing = opp.x >= this.x ? 1 : -1;
    if (!infStam) { this.stamina = Math.max(0, this.stamina - STAMINA_COST); this.stamDelay = STAMINA_RECOVER_DELAY; }
    var rate = def.rate || 1;
    if (name === 'super') { this.superCdT = (this.superCdMax || SUPER_COOLDOWN); if (typeof Sfx.super === 'function') Sfx.super(); }
    this.state = 'attack';
    if (this.isPlayer && tutActive()) { var tts = tutEnsure(); if (tts.step === 4 && name === 'super') tutNext(); }
    this.attack = {
      name: name, def: def, clip: clipKey, elapsed: 0,
      duration: (def.end - def.start) / FPS / rate,
      hitStartT: (def.hitStart - def.start) / FPS / rate,
      hitEndT: (def.hitEnd - def.start) / FPS / rate,
      hitDone: false
    };
    if (this.grounded) this.vx = 0;
    this.playClip(clipKey, { mode: 'once', startFrame: def.start, endFrame: def.end, rate: rate });
    Sfx.whoosh();
    return true;
  };

  Fighter.prototype.tryJump = function (moveDir) {
    if (this.state === 'ko' || this.state === 'hit' || this.state === 'attack' || this.state === 'victory') return false;
    if (currentFight && currentFight.mod === 'nojump') return false;
    if (!this.grounded) return false;
    this.vy = JUMP_V;
    this.y = 0.01;
    this.grounded = false;
    this.state = 'jump';
    this.vx = (moveDir || 0) * (this.isPlayer ? PLAYER_SPEED : BOT_SPEED) * 0.85;
    this.playIdle();
    Sfx.jump();
    return true;
  };

  Fighter.prototype.startJumpKick = function (opp) {
    if (this.state === 'ko' || this.state === 'hit' || this.state === 'attack' || this.state === 'victory') return false;
    if (currentFight && currentFight.mod === 'nojump') return false;
    if (!this.grounded) return false;
    if (opp) this.facing = opp.x >= this.x ? 1 : -1;
    this.vy = JUMP_V;
    this.y = 0.01;
    this.grounded = false;
    this.state = 'jump';
    this.vx = 0;
    this.pendingAirKick = 0.1;
    this.playIdle();
    Sfx.jump();
    return true;
  };

  Fighter.prototype.tryBackstep = function () {
    if (this.state === 'ko' || this.state === 'hit' || this.state === 'attack' || this.state === 'victory') return false;
    if (!this.grounded) return false;
    this.vy = JUMP_V * 0.55;
    this.y = 0.01;
    this.grounded = false;
    this.state = 'jump';
    this.vx = -this.facing * (this.isPlayer ? PLAYER_SPEED : BOT_SPEED) * 1.05;
    this.pendingAirKick = 0;
    this.playIdle();
    Sfx.jump();
    return true;
  };

  Fighter.prototype.tryTaunt = function () {
    if (this.state === 'ko' || this.state === 'hit' || this.state === 'attack' || this.state === 'victory') return false;
    if (!this.grounded) return false;
    var v = this.def.victory;
    if (!v || v.none) return false;
    this.state = 'taunt';
    this.playClip(v.clip, {
      mode: 'victoryloop', startFrame: v.start,
      loopStartFrame: v.loopStart, loopEndFrame: v.loopEnd, rate: v.rate || 1
    });
    return true;
  };

  Fighter.prototype.takeHit = function (def, dir) {
    if (this.state === 'ko') return;
    if (this.guarding) {
      var chip = Math.max(1, Math.round(def.dmg * 0.2));
      this.hp = Math.max(0, this.hp - chip);
      this.flash = 0.12;
      this.x = clamp(this.x + dir * Math.min(def.knock, 26) * 0.5, X_MIN, X_MAX);
      if (this.hp <= 0) {
        this.guarding = false;
        this.attack = null;
        this.pendingAirKick = 0;
        this.stun = def.stun;
        this.state = 'ko';
        this.koTime = 0;
        this.koAngle = 0;
        this.vx = dir * Math.max(def.knock, 20) * 9;
        if (this.clip) { try { this.clip.video.pause(); } catch (e) {} }
      }
      return;
    }
    this.hp = Math.max(0, this.hp - def.dmg * (1 - 0.02 * (this.defLvl || 0)));
    this.flash = 0.22;
    this.attack = null;
    this.pendingAirKick = 0;
    this.stun = def.stun;
    this.state = 'hit';
    this.vx = dir * def.knock * 7.5;
    this.frozen = true;
    if (this.clip) { try { this.clip.video.pause(); } catch (e) {} }
    if (this.hp <= 0) {
      this.state = 'ko';
      this.koTime = 0;
      this.koAngle = 0;
      this.vx = dir * Math.max(def.knock, 20) * 9;
    }
  };

  Fighter.prototype.update = function (dt, opp, moveInput) {
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    if (this.superCdT > 0) this.superCdT = Math.max(0, this.superCdT - dt);
    if (this.state === 'attack') {
      // стамина не восстанавливается, пока идёт удар
    } else if (this.stamDelay > 0) {
      this.stamDelay = Math.max(0, this.stamDelay - dt);
    } else if (this.stamina < 1) {
      this.stamina = Math.min(1, this.stamina + dt / STAMINA_RECOVER_TIME);
    }
    if (this.pendingAirKick > 0) {
      this.pendingAirKick -= dt;
      if (this.pendingAirKick <= 0) {
        this.pendingAirKick = 0;
        if (!this.grounded && this.state === 'jump') this.startAttack('kick', opp);
      }
    }
    var speed = this.moveSpeed || (this.isPlayer ? PLAYER_SPEED : BOT_SPEED);

    if (this.state === 'ko') {
      this.koTime += dt;
      var t = Math.min(1, this.koTime / 0.45);
      this.koAngle = t * t * (3 - 2 * t);
      if (!this.grounded) {
        this.vy -= GRAVITY * dt; this.y += this.vy * dt;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.grounded = true; }
      }
      this.x = clamp(this.x + this.vx * dt, X_MIN, X_MAX);
      this.vx *= Math.exp(-5 * dt);
      return;
    }

    if (this.state === 'victory') {
      this.x = clamp(this.x, X_MIN, X_MAX);
      return;
    }

    if (this.state === 'hit') {
      this.stun -= dt;
      if (!this.grounded) {
        this.vy -= GRAVITY * dt; this.y += this.vy * dt;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.grounded = true; }
      }
      this.x = clamp(this.x + this.vx * dt, X_MIN, X_MAX);
      this.vx *= Math.exp(-9 * dt);
      if (this.stun <= 0) {
        this.state = this.grounded ? 'idle' : 'jump';
        this.playIdle(true);
      }
      return;
    }

    if (this.state === 'taunt') {
      this.x = clamp(this.x, X_MIN, X_MAX);
      if (moveInput !== 0) {
        this.state = 'idle';
        this.playIdle(true);
      }
      return;
    }

    if (this.state === 'attack') {
      var at = this.attack;
      if (!this.grounded) {
        this.vy -= GRAVITY * dt; this.y += this.vy * dt;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.grounded = true; }
      }
      this.x = clamp(this.x + this.vx * dt, X_MIN, X_MAX);
      this.vx *= Math.exp(-4 * dt);
      at.elapsed += dt;
      if (!at.hitDone && at.elapsed >= at.hitStartT && at.elapsed <= at.hitEndT) {
        checkHit(this, opp, at);
      }
      if (at.elapsed >= at.duration) {
        this.attack = null;
        this.state = this.grounded ? 'idle' : 'jump';
        this.playIdle(true);
      }
      return;
    }

    if (this.state === 'jump') {
      this.facing = opp.x >= this.x ? 1 : -1;
      if (moveInput !== 0) this.vx = moveInput * speed * 0.75;
      this.x = clamp(this.x + this.vx * dt, X_MIN, X_MAX);
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0; this.vy = 0; this.grounded = true; this.vx = 0;
        this.pendingAirKick = 0;
        this.state = 'idle';
        this.playIdle(true);
      }
      return;
    }

    // idle / walk on the ground
    this.facing = opp.x >= this.x ? 1 : -1;
    if (moveInput !== 0) {
      this.x = clamp(this.x + moveInput * speed * dt, X_MIN, X_MAX);
      if (this.state !== 'walk') {
        this.state = 'walk';
        if (this.def.walk) {
          var wd = this.def.walk;
          this.playClip(wd.clip, { mode: 'loop', startFrame: 0, loopStartFrame: 0, loopEndFrame: wd.loopEnd, rate: wd.rate || 1 });
        }
      }
      this.walkPhase += dt * 11;
    } else {
      if (this.state === 'walk') {
        this.state = 'idle';
        this.playIdle(true);
      }
      this.walkPhase = 0;
    }
  };

  function applyStrike(att, tgt, at) {
    at.hitDone = true;
    var dx = (tgt.x - att.x) * att.facing;
    var reach = at.def.reach;
    var dir = att.facing;
    var hitX = att.x + dir * Math.min(Math.max(dx * 0.75, 30), reach * 0.8);
    var hitY = GROUND_Y - tgt.y - 165;
    var blocked = !!tgt.guarding;
    var strikeDef = at.def;
    var comboActive = false;
    // Воздушный удар (в прыжке) — критический: урон ×1,5
    var airCrit = !!(att.def && at.def === att.def.air);
    if (att.isPlayer) {
      if (!blocked) {
        if (comboCount < COMBO_MAX) comboCount++;
        comboTimer = 0;
        comboActive = comboCount >= COMBO_MIN;
      }
    }
    var modX2 = !!(currentFight && currentFight.mod === 'x2');
    if (comboActive || airCrit || modX2) {
      strikeDef = {};
      for (var kk in at.def) if (Object.prototype.hasOwnProperty.call(at.def, kk)) strikeDef[kk] = at.def[kk];
      var dmg = at.def.dmg;
      if (comboActive) dmg = dmg + comboCount * COMBO_BONUS;
      if (airCrit) dmg = Math.round(dmg * AIR_CRIT * 100) / 100;
      if (modX2) dmg = dmg * 2;
      strikeDef.dmg = dmg;
    }
    if (att.isPlayer && !blocked && tutActive()) {
      var tt3 = tutEnsure();
      if (tt3.step === 2 && at.name === 'hook') tutNext();
      if (tutEnsure().step === 3 && comboCount >= 3) tutNext();
    }
    var isTrainHit = !!(currentFight && currentFight.mode === 'train');
    tgt.takeHit(strikeDef, dir);
    if (!blocked) {
      hitstopT = Math.max(hitstopT, 0.05);
      if (tgt.hp <= 0) { hitstopT = Math.max(hitstopT, 0.09); slowmoT = Math.max(slowmoT, 1.0); }
    }
    if (blocked) {
      spawnBlockFx(hitX, hitY);
      if (typeof Sfx.block === 'function') Sfx.block();
      addShake(4, 0.1);
    } else {
      if (att.isPlayer && isTrainHit) trainDamage += strikeDef.dmg;
      if (att.isPlayer) {
        if (isTrainHit) { save.trainDmgTotal = (save.trainDmgTotal || 0) + strikeDef.dmg; if (comboCount > (save.comboMax || 0)) save.comboMax = comboCount; }
        if (at.name === 'super') save.superHits = (save.superHits || 0) + 1;
        try { trialOnPlayerHit(at.name, comboCount); } catch (e) {}
      }
      if (tgt && tgt.isPlayer) matchDmgTaken += strikeDef.dmg;
      try { vibro(14); } catch (e) {}
      spawnHitFx(hitX, hitY, strikeDef.dmg, att.isPlayer);
      addShake(airCrit ? 17 : (strikeDef.dmg >= 12 ? 14 : 8), 0.18);
      if (att.isPlayer && comboActive) {
        fx.texts.push({ x: hitX + (Math.random() * 24 - 12), y: hitY - 70, t: 0, life: 0.8, text: '+' + (Math.round(comboCount * COMBO_BONUS * 100) / 100) + ' урон', color: '#7dd3fc' });
      }
      if (airCrit) {
        fx.texts.push({ x: hitX + (Math.random() * 20 - 10), y: hitY - 106, t: 0, life: 0.95, text: 'КРИТ! ×1,5', color: '#fbbf24' });
      }
    }
    Sfx.hit();
  }

  // «Перебивание»: сильный бот, сам находящийся в атаке, может перебить удар
  // игрока — его удар прилетает первым и сбивает атаку игрока.
  function botCanInterrupt(att, tgt) {
    if (!att.isPlayer || tgt.isPlayer) return false;
    if (currentFight && currentFight.mode === 'net') return false;
    if (tgt.state !== 'attack' || !tgt.attack || tgt.attack.hitDone) return false;
    var b = tgt.attack;
    if (b.elapsed > b.hitEndT) return false;
    if (b.elapsed + 0.06 < b.hitStartT) return false;
    var dx = (att.x - tgt.x) * tgt.facing;
    if (!(dx > -50 && dx < b.def.reach)) return false;
    if (Math.abs(att.y - tgt.y) >= 175) return false;
    var chance = fightDiff().interrupt || 0;
    return chance > 0 && Math.random() < chance;
  }

  function checkHit(att, tgt, at) {
    if (!tgt || tgt.state === 'ko') return;
    var dx = (tgt.x - att.x) * att.facing;
    var reach = at.def.reach;
    var vert = Math.abs(att.y - tgt.y);
    if (dx > -50 && dx < reach && vert < 175) {
      if (botCanInterrupt(att, tgt)) {
        applyStrike(tgt, att, tgt.attack);
        return;
      }
      applyStrike(att, tgt, at);
    }
  }

  /* ---------------- Game state ---------------- */
  var gameState = 'menu';
  var player = null, bot = null;
  var winner = null;
  var roundNum = 1, pWins = 0, bWins = 0, roundWinner = null;
  var countdownT = 0;
  var roundT = 0;
  var comboCount = 0;
  var comboTimer = 0;
  var trainDamage = 0;
  var overT = 0;
  var lastTs = 0;
  var selection = { player: 'andrey-sport', bot: 'zhorik-rubaha', map: 1 };
  var keys = new Set();
  var btnHold = { left: false, right: false, block: false };
  var touchHold = { left: false, right: false };
  var blockHeld = false;
  var botAI = { move: 0, moveTimer: 0, decideTimer: 0, cooldown: 1.0, jumpCd: 0 };
  var bannerText = '';

  var ATTACK_KEYS = { KeyJ: 'hook', KeyZ: 'hook', KeyK: 'kick', KeyX: 'kick', KeyL: 'low', KeyC: 'low', KeyI: 'sweep', KeyO: 'sweep2', KeyU: 'super' };

  var FACE_ACTIONS = {
    'andrey-sport': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Боковой' }, y: { move: 'sweep', cap: 'Подсечка' }
    },
    'andrey-rubaha': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Снизу' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'zhorik-rubaha': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Снизу' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'dima-tolstyak': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'egor-vinny-diesel': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Снизу' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'motya-spartsmen': {
      a: { move: 'hook', cap: 'Рука' }, b: { move: 'kick', cap: 'Удар' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'super-meloch': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'psych-danya': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Снизу' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'terminator': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'gomer': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'ironman': {
      a: { move: 'hook', cap: 'Удар' }, b: { move: 'kick', cap: 'Ногой' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'lyutik': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Снизу' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'terror': {
      a: { move: 'hook', cap: 'Прямой' }, b: { move: 'kick', cap: 'Ногой' },
      x: { move: 'low', cap: 'Сверху' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'artemon': {
      a: { move: 'hook', cap: 'Прямой' }, b: { move: 'kick', cap: 'Ногой' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'krosh': {
      a: { move: 'hook', cap: 'Лапой' }, b: { move: 'kick', cap: 'Ногой' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'yozhik': {
      a: { move: 'hook', cap: 'Лапой' }, b: { move: 'kick', cap: 'Ногой' },
      x: null, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'steve': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Сверху' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'stickman': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Сверху' }, y: { jumpkick: true, cap: 'В прыжке' }
    },
    'miku': {
      a: { move: 'hook', cap: 'Хук' }, b: { move: 'kick', cap: 'Удар' },
      x: { move: 'low', cap: 'Сверху' }, y: { jumpkick: true, cap: 'В прыжке' }
    }
  };

  /* ================= Мета-прогресс: жетоны, сложность, карьера, путь, прокачка ================= */
  var RARITY_NAME = { common: 'обычный', rare: 'редкий', epic: 'эпический', legendary: 'легендарный' };
  var RARITY_FACTOR = { common: 1, rare: 1, epic: 1.25, legendary: 1.5 };
  var DUP_GOLD = { common: 15, rare: 25, epic: 45, legendary: 80 };

  function dayKeyStr() { try { var dd = new Date(); function p2(x) { return x < 10 ? '0' + x : '' + x; } return dd.getFullYear() + '-' + p2(dd.getMonth() + 1) + '-' + p2(dd.getDate()); } catch (e) { return '2026-01-01'; } }
  function hashStr32(st) { var h = 2166136261; for (var i = 0; i < st.length; i++) { h ^= st.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function seededShuffle(arr, seed) { var a = arr.slice(); var sn = seed >>> 0; for (var i = a.length - 1; i > 0; i--) { sn = (sn * 1664525 + 1013904223) >>> 0; var j = sn % (i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var BOSS_ID = 'dima-tolstyak';
  // v2.59: в башне этаж под каждого персонажа (15 обычных бойцов + БИГ БОСС Дима всегда последний)
  var TOWER_BASE = ['super-meloch', 'motya-spartsmen', 'andrey-rubaha', 'andrey-sport', 'egor-vinny-diesel', 'zhorik-rubaha', 'psych-danya', 'dima-tolstyak', 'lyutik', 'artemon', 'yozhik', 'gomer', 'terminator', 'terror', 'ironman', 'krosh', 'steve', 'stickman', 'miku'];
  var _dayKeyNow = dayKeyStr();
  function towerForDay(k) {
    var rest = TOWER_BASE.filter(function (id) { return id !== BOSS_ID; });
    return seededShuffle(rest, hashStr32('tower2|' + k)).concat([BOSS_ID]);
  }
  function heroForDay(k) { var ids = Object.keys(G.characters); return ids[hashStr32('hero|' + k) % ids.length]; }
  var TOWER = towerForDay(_dayKeyNow);
  var DAILY_HERO = heroForDay(_dayKeyNow);
  var _dayRollTimer = 0, _dayRollInt = 0, _dayRollWatch = false;
  // Проверка смены дня по локальному времени устройства (телефон/ПК): в 00:00 карьера и бой дня обновляются.
  function dayRollover() {
    var k = dayKeyStr();
    if (k === _dayKeyNow) return false;
    _dayKeyNow = k;
    TOWER = towerForDay(k);
    DAILY_HERO = heroForDay(k);
    try { bpSeasonCheck(); } catch (e) {}
    try { refreshDailyNote(); } catch (e) {}
    try {
      if (currentScreen === 'career') { renderCareer(); }
      else if (currentScreen === 'quests') { renderQuests(); }
      else if (currentScreen === 'main') { renderCurrencyNote(); }
    } catch (e) {}
    try {
      var dt = claimDaily();
      if (dt) {
        if (el && el.currencyNote) { el.currencyNote.textContent = dt; el.currencyNote.classList.remove('hidden'); }
        try { refreshCoins(); } catch (e2) {}
        try { showDailyPopup(); } catch (e3) {}
      }
    } catch (e) {}
    return true;
  }
  function scheduleDayRollover() {
    try { clearTimeout(_dayRollTimer); } catch (e) {}
    var now = new Date();
    var mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    var wait = Math.max(500, mid.getTime() - now.getTime() + 300);
    _dayRollTimer = setTimeout(function () {
      try { dayRollover(); } catch (e) {}
      scheduleDayRollover();
    }, wait);
  }
  function startDayRolloverWatch() {
    if (_dayRollWatch) return;
    _dayRollWatch = true;
    scheduleDayRollover();
    _dayRollInt = setInterval(function () { try { dayRollover(); } catch (e) {} }, 15000);
    try {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { dayRollover(); } catch (e) {} scheduleDayRollover(); } });
      window.addEventListener('focus', function () { try { dayRollover(); } catch (e) {} scheduleDayRollover(); });
      window.addEventListener('pageshow', function () { try { dayRollover(); } catch (e) {} scheduleDayRollover(); });
    } catch (e) {}
  }
  var BOSS_HP = 250;
  var BOSS_HP_BY_DIFF = { easy: 200, normal: 220, hard: 250, chaos: 270 };
  function bossHpForDiff(key) { return BOSS_HP_BY_DIFF[key] || BOSS_HP; }
  var BOSS_SCALE = 1.35;

  var DIFF_ORDER = ['easy', 'normal', 'hard', 'chaos'];
  var DIFFS = {
    easy: {
      name: 'ЛЁГКИЙ', win: 5, lose: -1, gold: 25,
      desc: 'Спокойный бот: редко атакует и почти не использует супер.',
      cooldownBase: 0.95, cooldownRand: 0.72, superCd: 2.6, attackProb: 0.78, superBias: 0.32,
      dodgeProb: 0.28, aggr: 1.0, jumpProb: 0.95, pressure: 0.55, speed: 200, interrupt: 0
    },
    normal: {
      name: 'СРЕДНИЙ', win: 7, lose: -4, gold: 50,
      desc: 'Обычный бот: атакует, уходит от ударов, иногда бьёт супером.',
      cooldownBase: 0.58, cooldownRand: 0.45, superCd: 1.15, attackProb: 0.96, superBias: 0.50,
      dodgeProb: 0.46, aggr: 1.35, jumpProb: 1.3, pressure: 0.8, speed: 255, interrupt: 0.08
    },
    hard: {
      name: 'СЛОЖНЫЙ', win: 10, lose: -7, gold: 75,
      desc: 'Сильный бот: давит, чаще атакует и часто бьёт супером.',
      cooldownBase: 0.34, cooldownRand: 0.24, superCd: 0.65, attackProb: 1.0, superBias: 0.75,
      dodgeProb: 0.62, aggr: 1.65, jumpProb: 1.6, pressure: 0.95, speed: 290, interrupt: 0.2
    },
    chaos: {
      name: 'МЕГА ХАОС', win: 20, lose: -50, gold: 100,
      desc: 'ОЧЕНЬ СЛОЖНО: бот не даёт продохнуть, прессингует и постоянно бьёт супер-ударами!',
      cooldownBase: 0.14, cooldownRand: 0.10, superCd: 0.36, attackProb: 1.0, superBias: 0.97,
      dodgeProb: 0.74, aggr: 2.15, jumpProb: 2.0, pressure: 1.0, speed: 330, interrupt: 0.4
    }
  };

  var UPGRADE_BASE = { dmg: 15, hp: 50, super: 25, speed: 20, def: 20 };
  var UPGRADE_MAX = { dmg: 5, hp: 3, super: 3, speed: 3, def: 3 };
  function isWeekend() { try { var d = new Date().getDay(); return d === 0 || d === 6; } catch (e) { return false; } }

  var SYNTH_SUPER = {
    'andrey-sport':    { clip: 'kick', label: 'Супер: удар с ноги', key: 'U', start: 8,  hitStart: 16, hitEnd: 30, end: 44, rate: 1.0, dmg: 18, reach: 162, knock: 44, stun: 0.65 },
    'andrey-rubaha':   { clip: 'kick', label: 'Супер: удар с ноги', key: 'U', start: 12, hitStart: 18, hitEnd: 34, end: 56, rate: 1.0, dmg: 18, reach: 160, knock: 44, stun: 0.65 },
    'zhorik-rubaha':   { clip: 'kick', label: 'Супер: удар с ноги', key: 'U', start: 12, hitStart: 22, hitEnd: 34, end: 48, rate: 1.0, dmg: 18, reach: 160, knock: 44, stun: 0.65 },
    'motya-spartsmen': { clip: 'kick', label: 'Супер: удар с ноги', key: 'U', start: 14, hitStart: 24, hitEnd: 40, end: 56, rate: 1.0, dmg: 18, reach: 152, knock: 42, stun: 0.60 },
    'terminator':      { clip: 'kick', label: 'Супер: удар с ноги', key: 'U', start: 0, hitStart: 7, hitEnd: 16, end: 26, rate: 0.7222, dmg: 18, reach: 186, knock: 44, stun: 0.65 }
  };

  var CHESTS = {
    start: {
      name: 'Первый кейс', img: 'assets/boxes/common.png',
      desc: 'Персонаж от обычного до эпического: эпический выпадает редко!',
      drops: [{ w: 50, char: 'common' }, { w: 40, char: 'rare' }, { w: 10, char: 'epic' }]
    },
    common: {
      name: 'Обычный кейс', img: 'assets/boxes/common.png',
      desc: 'Золото: 7, 10 или 20.',
      drops: [{ w: 1, gold: 7 }, { w: 1, gold: 10 }, { w: 1, gold: 20 }]
    },
    rare: {
      name: 'Редкий кейс', img: 'assets/boxes/rare.png',
      desc: 'Обычный или редкий персонаж либо золото: 1, 3, 4 или 5.',
      drops: [{ w: 18, char: 'common' }, { w: 12, char: 'rare' }, { w: 18, gold: 1 }, { w: 17, gold: 3 }, { w: 18, gold: 4 }, { w: 17, gold: 5 }]
    },
    epic: {
      name: 'Эпический кейс', img: 'assets/boxes/epic.png',
      desc: 'Эпический или (реже) легендарный персонаж, редкий персонаж, золото или ключи: 1–3 эпических/легендарных.',
      drops: [{ w: 4, char: 'legendary' }, { w: 21, char: 'epic' }, { w: 15, char: 'rare' }, { w: 12, gold: 5 }, { w: 12, gold: 10 }, { w: 12, gold: 20 }, { w: 10, gold: 40 }, { w: 10, gold: 90 }, { w: 4, keys: 'epic', kmin: 1, kmax: 3 }]
    },
    legendary: {
      name: 'Легендарный кейс', img: 'assets/boxes/legendary.png',
      desc: 'Легендарный персонаж (больше половины шансов!), золото или ключи: 3–10 легендарных/эпических.',
      drops: [{ w: 55, char: 'legendary' }, { w: 12, gold: 100 }, { w: 10, gold: 200 }, { w: 10, gold: 300 }, { w: 8, gold: 600 }, { w: 5, keys: 'legendary', kmin: 3, kmax: 10 }]
    }
  };

  // Путь к славе: награды выдаются автоматически при достижении нужного количества
  // заработанных в карьере жетонов (at). Чередование: кейс → золото → золото → кейс …
  // Награды-слитки (золото) идут ТОЛЬКО на прокачку персонажей; жетоны дают бои.
  var PATH_NODES = [
    { at: 40,   type: 'chest', chest: 'start' },
    { at: 60,   type: 'gold', amount: 5 },
    { at: 85,   type: 'gold', amount: 7 },
    { at: 120,  type: 'chest', chest: 'common' },
    { at: 160,  type: 'gold', amount: 10 },
    { at: 200,  type: 'gold', amount: 12 },
    { at: 260,  type: 'chest', chest: 'rare' },
    { at: 330,  type: 'gold', amount: 16 },
    { at: 400,  type: 'gold', amount: 20 },
    { at: 500,  type: 'chest', chest: 'epic' },
    { at: 620,  type: 'gold', amount: 25 },
    { at: 760,  type: 'gold', amount: 30 },
    { at: 900,  type: 'chest', chest: 'rare' },
    { at: 1060, type: 'gold', amount: 35 },
    { at: 1240, type: 'gold', amount: 40 },
    { at: 1450, type: 'chest', chest: 'epic' },
    { at: 1700, type: 'gold', amount: 50 },
    { at: 2000, type: 'gold', amount: 60 },
    { at: 2400, type: 'chest', chest: 'legendary' },
    { at: 2900, type: 'gold', amount: 80 },
    { at: 3500, type: 'gold', amount: 100 },
    { at: 4200, type: 'chest', chest: 'legendary' },
    { at: 5000, type: 'gold', amount: 150 },
    { at: 6000, type: 'gold', amount: 200 },
    { at: 7200, type: 'chest', chest: 'legendary' }
  ];

  var CHEST_PRICE = { common: 15, rare: 30, epic: 75, legendary: 300 };
  var KEY_PRICE = { common: 5, rare: 10, epic: 50, legendary: 300 };
  var KEY_NAME = { common: 'ключ к обычному', rare: 'ключ к редкому', epic: 'ключ к эпическому', legendary: 'ключ к легендарному' };
  var CHAR_PRICE = { common: 1, rare: 1, epic: 3, legendary: 5 };
  var PATH_SEASON2 = [
    { at: 100, type: 'gold', amount: 35 },
    { at: 250, type: 'chest', chest: 'rare' },
    { at: 450, type: 'chest', chest: 'epic' },
    { at: 700, type: 'gold', amount: 90 },
    { at: 1000, type: 'chest', chest: 'legendary' },
    { at: 1400, type: 'gold', amount: 150 },
    { at: 1900, type: 'chest', chest: 'legendary' },
    { at: 2600, type: 'chest', chest: 'legendary' }
  ];
  function pathNodes() { return (save && save.path && save.path.season) ? PATH_SEASON2 : PATH_NODES; }
  var STORY = [
    '' + 'Пролог: Супер Мелочь выходит из подвала на первый этаж башни. Калбас-турнир начинается!',
    'Этаж 2: на лестнице пахнет майонезом. Соперник уже разминается.',
    'Этаж 3: диктор объявляет твоё имя — трибуны гудят, как холодильник.',
    'Этаж 4: кто-то оставил на ринге батон. Ты решаешь сначала победить, потом поужинать.',
    'Этаж 5: соперники начинают уважать твой хук. И это плохо для них.',
    'Этаж 6: в воздухе витает запах победы и чебуреков.',
    'Этаж 7: лестница всё круче, а соперники всё наглее.',
    'Этаж 8: эхо ринга разносится по всей башне. Держи удар!',
    'Этаж 9: кто-то сверху кричит «давай!» — кажется, это твоя удача.',
    'Этаж 10: половина башни позади. Ноги гудят, руки помнят хук.',
    'Этаж 11: соперник обещает вернуться. Ты обещаешь не пустить.',
    'Этаж 12: на ринге становится тесно — держись уверенно.',
    'Этаж 13: до трона всё ближе, но расслабляться рано.',
    'Этаж 14: ещё два обычных бойца — и ты у подножия трона.',
    'Этаж 15: последний обычный боец. Дальше — только БИГ БОСС.',
    'Финал: Дима Толстяк, БИГ БОСС башни (250 HP на СЛОЖНОМ, 270 HP на МЕГА ХАОСЕ), выходит на ринг. Ударь так, будто это последний батон в магазине.'
  ];
  var SAVE_KEY = 'mk_save_v1', SAVE_BACKUP = 'mk_save_v1_bak';

  function defaultSave() {
    return {
      v: 1, cur: 2, coins: 0, gold: 0, earned: 0, nick: '', unlocked: ['super-meloch'], upgrades: {}, difficulty: 'normal',
      career: { level: 0, done: false }, path: { index: 0, season: 0 }, char: 'super-meloch', inv: [], pity: 0, keys: { common: 0, rare: 0, epic: 0, legendary: 0 }, xp: 0, ach: {}, daily: { day: '', streak: 0 }, tut: { step: 0, done: false }, tour: { active: false, round: 0, opps: [] }, medalLog: [], prestige: 0, medals: { gold: 0, dia: 0 }, medalDay: '', dailyCoin: { day: '', star: '' }, quests: { day: '', week: '', d: {}, w: {}, cd: {}, cw: {} }, sr: { start: 0, best: 0 },
      stats: { wins: 0, losses: 0, streak: 0, bestStreak: 0, bestWin: 0, charWins: {}, survBest: 0 },
      comboMax: 0, noDmgWins: 0, trainDmgTotal: 0, superHits: 0, chestsOpened: 0, careerHard: 0, careerChaos: 0, tourChamp: 0, fullCollection: 0,
      skins: {}, skinActive: 'default', bp: null, league: null,
      settings: { vibro: true, keyScale: 1, keyX: 0, keyY: 0, keys: {}, hitbox: true },
      story: { seen: {} }, trial: {}, replay: null, bpEpoch: 0
    };
  }

  function charName(id) { return (G.characters[id] && G.characters[id].name) || id; }
  function charRarity(id) { var c = G.characters[id]; return (c && c.rarity) || 'common'; }

  var currencyMigrated = false;
  var currencyMigratedSum = 0;
  var save = (function () {
    var base = defaultSave();
    try {
      var raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(SAVE_BACKUP);
      if (!raw) return base;
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return base;
      if (typeof o.coins === 'number' && isFinite(o.coins)) base.coins = Math.max(0, Math.floor(o.coins));
      if (typeof o.gold === 'number' && isFinite(o.gold)) base.gold = Math.max(0, Math.floor(o.gold));
      if (typeof o.nick === 'string') base.nick = o.nick;
      if (typeof o.earned === 'number' && isFinite(o.earned)) base.earned = Math.max(0, Math.floor(o.earned));
      // v2.26: одноразовый перевод жетонов в золото при обновлении приложения.
      // У сохранений до разделения валют нет поля cur: всё, что лежало в жетонах, уходит в золото,
      // а жетоны обнуляются — дальше они снова копятся только за бои.
      if (!o.cur || o.cur < 2) {
        if (base.coins > 0) {
          base.gold += base.coins;
          currencyMigratedSum = base.coins;
          base.coins = 0;
        }
        currencyMigrated = true;
      }
      if (Object.prototype.toString.call(o.unlocked) === '[object Array]') {
        var seen = {};
        base.unlocked = [];
        o.unlocked.forEach(function (id) {
          if (G.characters[id] && !seen[id]) { seen[id] = 1; base.unlocked.push(id); }
        });
        if (base.unlocked.indexOf('super-meloch') === -1) base.unlocked.unshift('super-meloch');
      }
      if (o.upgrades && typeof o.upgrades === 'object') {
        Object.keys(o.upgrades).forEach(function (id) {
          if (!G.characters[id]) return;
          var u = o.upgrades[id] || {};
          base.upgrades[id] = {
            dmg: Math.max(0, Math.min(UPGRADE_MAX.dmg, Math.floor(u.dmg || 0))),
            hp: Math.max(0, Math.min(UPGRADE_MAX.hp, Math.floor(u.hp || 0))),
            super: Math.max(0, Math.min(UPGRADE_MAX.super, Math.floor(u.super || 0))),
            speed: Math.max(0, Math.min(UPGRADE_MAX.speed, Math.floor(u.speed || 0))),
            def: Math.max(0, Math.min(UPGRADE_MAX.def, Math.floor(u.def || 0)))
          };
        });
      }
      if (o.difficulty && DIFFS[o.difficulty]) base.difficulty = o.difficulty;
      if (o.career && typeof o.career === 'object') {
        base.career.level = Math.max(0, Math.min(TOWER.length - 1, Math.floor(o.career.level || 0)));
        base.career.done = !!o.career.done;
      }
      if (o.path && typeof o.path === 'object') {
        base.path.index = Math.max(0, Math.min(Math.max(PATH_NODES.length, PATH_SEASON2.length), Math.floor(o.path.index || 0)));
        base.path.season = o.path.season ? 1 : 0;
      }
      if (Object.prototype.toString.call(o.inv) === '[object Array]') {
        base.inv = [];
        o.inv.forEach(function (k) { if (CHESTS[k]) base.inv.push(k); });
      }
      if (o.char && G.characters[o.char] && base.unlocked.indexOf(o.char) !== -1) base.char = o.char;
      if (o.stats && typeof o.stats === 'object') {
        var s0 = o.stats;
        base.stats = {
          wins: Math.max(0, Math.floor(+s0.wins || 0)),
          losses: Math.max(0, Math.floor(+s0.losses || 0)),
          streak: Math.max(0, Math.floor(+s0.streak || 0)),
          bestStreak: Math.max(0, Math.floor(+s0.bestStreak || 0)),
          bestWin: Math.max(0, Math.floor(+s0.bestWin || 0)),
          charWins: {}
        };
        if (s0.charWins && typeof s0.charWins === 'object') {
          Object.keys(s0.charWins).forEach(function (id) {
            if (G.characters[id]) base.stats.charWins[id] = Math.max(0, Math.floor(+s0.charWins[id] || 0));
          });
        }
      }
      if (o.keys && typeof o.keys === 'object') {
        ['common', 'rare', 'epic', 'legendary'].forEach(function (k) {
          if (typeof o.keys[k] === 'number' && o.keys[k] >= 0) base.keys[k] = Math.floor(o.keys[k]);
        });
      } else if (typeof o.keys === 'number' && o.keys >= 0) base.keys.common = Math.floor(o.keys);
      if (typeof o.xp === 'number' && o.xp >= 0) base.xp = Math.floor(o.xp);
      if (o.ach && typeof o.ach === 'object') base.ach = o.ach;
      if (o.daily && typeof o.daily === 'object') base.daily = { day: String(o.daily.day || ''), streak: Math.max(0, Math.floor(+o.daily.streak || 0)) };
      if (typeof o.prestige === 'number' && o.prestige >= 0) base.prestige = Math.floor(o.prestige);
      if (o.dailyCoin && typeof o.dailyCoin === 'object') base.dailyCoin = { day: String(o.dailyCoin.day || ''), star: String(o.dailyCoin.star || '') };
      if (o.medals && typeof o.medals === 'object') base.medals = { gold: Math.max(0, Math.floor(+o.medals.gold || 0)), dia: Math.max(0, Math.floor(+o.medals.dia || 0)) };
      if (typeof o.medalDay === 'string') base.medalDay = o.medalDay;
      if (o.quests && typeof o.quests === 'object') base.quests = { day: String(o.quests.day || ''), week: String(o.quests.week || ''), d: o.quests.d || {}, w: o.quests.w || {}, cd: o.quests.cd || {}, cw: o.quests.cw || {} };
      if (o.sr && typeof o.sr === 'object') base.sr = { start: Math.floor(+o.sr.start || 0), best: Math.floor(+o.sr.best || 0) };
      if (o.tut && typeof o.tut === 'object') base.tut = { step: Math.max(0, Math.min(6, Math.floor(+o.tut.step || 0))), done: !!o.tut.done };
      if (o.tour && typeof o.tour === 'object') base.tour = { active: !!o.tour.active, round: Math.max(0, Math.min(3, Math.floor(+o.tour.round || 0))), opps: (Object.prototype.toString.call(o.tour.opps) === '[object Array]') ? o.tour.opps : [] };
      if (Object.prototype.toString.call(o.medalLog) === '[object Array]') base.medalLog = o.medalLog;
      if (base.stats) base.stats.survBest = Math.max(0, Math.floor(+((o.stats || {}).survBest) || 0));
      if (typeof o.pity === 'number' && o.pity >= 0) base.pity = Math.floor(o.pity);
      var _n0 = function (v) { return Math.max(0, Math.floor(+v || 0)); };
      base.comboMax = _n0(o.comboMax); base.noDmgWins = _n0(o.noDmgWins); base.trainDmgTotal = _n0(o.trainDmgTotal);
      base.superHits = _n0(o.superHits); base.chestsOpened = _n0(o.chestsOpened); base.careerHard = _n0(o.careerHard); base.careerChaos = _n0(o.careerChaos);
      base.tourChamp = _n0(o.tourChamp); base.fullCollection = _n0(o.fullCollection);
      if (o.skins && typeof o.skins === 'object') { base.skins = {}; Object.keys(o.skins).forEach(function (id) { if (G.characters[id]) base.skins[id] = String(o.skins[id] || 'default'); }); }
      if (typeof o.skinActive === 'string') base.skinActive = o.skinActive;
      if (o.bp && typeof o.bp === 'object') base.bp = o.bp;
      if (typeof o.bpEpoch === 'number' && o.bpEpoch > 0) base.bpEpoch = Math.floor(o.bpEpoch);
      if (o.league && typeof o.league === 'object') base.league = o.league;
      if (o.settings && typeof o.settings === 'object') {
        base.settings = { vibro: o.settings.vibro !== false, keyScale: Math.max(0.6, Math.min(1.6, +o.settings.keyScale || 1)), keyX: Math.max(-200, Math.min(200, +o.settings.keyX || 0)), keyY: Math.max(-200, Math.min(200, +o.settings.keyY || 0)), keys: (o.settings.keys && typeof o.settings.keys === 'object') ? o.settings.keys : {}, hitbox: o.settings.hitbox !== false };
      }
      if (o.story && typeof o.story === 'object') base.story = { seen: (o.story.seen && typeof o.story.seen === 'object') ? o.story.seen : {} };
      if (o.trial && typeof o.trial === 'object') base.trial = o.trial;
      if (o.replay && typeof o.replay === 'object') base.replay = o.replay;
      return base;
    } catch (e) {
      return base;
    }
  })();

  // Миграция валюты сохраняется сразу, чтобы не повториться при следующем запуске.
  if (currencyMigrated) saveNow();
  var currencyNoticeText = (currencyMigrated && currencyMigratedSum > 0)
    ? 'Обновление: все твои жетоны (' + currencyMigratedSum + ' шт.) переведены в золото (слитки). Теперь жетоны снова копятся за бои.'
    : '';

  function xpLevel() { return Math.floor(Math.sqrt((save.xp || 0) / 10)); }
  function xpForLevel(l) { return 10 * l * l; }
  var xpMsgText = '';
  function addXp(n) {
    var oldL = xpLevel();
    save.xp = (save.xp || 0) + (n || 0);
    try { bpAddXp(n || 0); } catch (e) {}
    var nl = xpLevel();
    if (nl > oldL) {
      for (var l = oldL + 1; l <= nl; l++) {
        save.gold = (save.gold || 0) + 15 * l + 5;
        save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 };
        save.keys.common = (save.keys.common || 0) + 1;
        if (l % 5 === 0) { save.inv = save.inv || []; save.inv.push('rare'); }
      }
      xpMsgText = 'УРОВЕНЬ ' + (nl + 1) + '! Награда: +' + (15 * nl + 5) + ' золота и +1 обычный ключ' + (nl % 5 === 0 ? ' и Редкий кейс!' : '!');
      try { Sfx.reward(); } catch (e) {}
      saveNow();
    }
    return nl;
  }
  // Ежедневные призы за вход: 10 дней подряд, с +100 золота в 1-й день до +10000 на 10-й день.
  var DAILY_GIFTS = [100, 200, 400, 600, 1000, 1500, 2000, 3000, 5000, 10000];
  var lastDailyInfo = null;
  function claimDaily() {
    try {
      var tk = dayKeyStr();
      if (!save.daily) save.daily = { day: '', streak: 0 };
      if (save.daily.day === tk) return '';
      var prev = save.daily.day || '';
      var y = new Date(Date.now() - 86400000);
      function p2(x) { return x < 10 ? '0' + x : '' + x; }
      var yk = y.getFullYear() + '-' + p2(y.getMonth() + 1) + '-' + p2(y.getDate());
      save.daily.streak = (prev === yk) ? ((save.daily.streak || 0) + 1) : 1;
      if (save.daily.streak > DAILY_GIFTS.length) save.daily.streak = 1;
      save.daily.day = tk;
      var day = save.daily.streak;
      var gg = DAILY_GIFTS[day - 1] || DAILY_GIFTS[0];
      save.gold += gg;
      lastDailyInfo = { day: day, gold: gg, total: DAILY_GIFTS.length, reset: prev !== '' && prev !== yk };
      saveNow();
      return 'Дневная награда (день ' + day + '/' + DAILY_GIFTS.length + '): +' + gg + ' золота!';
    } catch (e) { return ''; }
  }
  var ACH_LIST = [
    { id: 'w1', name: 'Первая победа', gold: 30, key: 'common', test: function () { return (save.stats.wins || 0) >= 1; } },
    { id: 'w10', name: '10 побед', gold: 60, key: 'common', test: function () { return (save.stats.wins || 0) >= 10; } },
    { id: 'w50', name: '50 побед', gold: 50, key: 'common', test: function () { return (save.stats.wins || 0) >= 50; } },
    { id: 'w100', name: '100 побед', gold: 120, key: 'common', test: function () { return (save.stats.wins || 0) >= 100; } },
    { id: 'w500', name: '500 побед', gold: 500, key: 'rare', test: function () { return (save.stats.wins || 0) >= 500; } },
    { id: 'l1', name: 'Первое поражение', gold: 20, test: function () { return (save.stats.losses || 0) >= 1; } },
    { id: 'st3', name: 'Серия из 3 побед', gold: 25, key: 'common', test: function () { return (save.stats.bestStreak || 0) >= 3; } },
    { id: 'st10', name: 'Серия из 10 побед', gold: 80, key: 'common', test: function () { return (save.stats.bestStreak || 0) >= 10; } },
    { id: 'st20', name: 'Серия из 20 побед', gold: 200, key: 'rare', test: function () { return (save.stats.bestStreak || 0) >= 20; } },
    { id: 'combo5', name: 'Первое комбо 5', gold: 40, key: 'common', test: function () { return (save.comboMax || 0) >= 5; } },
    { id: 'combo10', name: 'Комбо 10 в тренировке', gold: 70, test: function () { return (save.comboMax || 0) >= 10; } },
    { id: 'combo20', name: 'Комбо 20 в тренировке', gold: 100, key: 'common', test: function () { return (save.comboMax || 0) >= 20; } },
    { id: 'combo50', name: 'Комбо 50 в тренировке', gold: 200, key: 'rare', test: function () { return (save.comboMax || 0) >= 50; } },
    { id: 'train1000', name: '1000 урона в тренировке', gold: 60, test: function () { return (save.trainDmgTotal || 0) >= 1000; } },
    { id: 'train3000', name: '3000 урона в тренировке', gold: 150, key: 'rare', test: function () { return (save.trainDmgTotal || 0) >= 3000; } },
    { id: 'nodmg1', name: 'Победа без урона', gold: 100, key: 'rare', test: function () { return (save.noDmgWins || 0) >= 1; } },
    { id: 'nodmg5', name: '5 побед без урона', gold: 300, key: 'epic', test: function () { return (save.noDmgWins || 0) >= 5; } },
    { id: 'towerHard', name: 'Башня на СЛОЖНОМ', gold: 400, key: 'rare', test: function () { return (save.careerHard || 0) >= 1; } },
    { id: 'towerChaos', name: 'Башня на МЕГА ХАОСЕ', gold: 600, key: 'epic', test: function () { return (save.careerChaos || 0) >= 1; } },
    { id: 'coll10', name: '10 открытых бойцов', gold: 150, test: function () { return save.unlocked.length >= 10; } },
    { id: 'coll16', name: '19 открытых бойцов', gold: 1000, key: 'epic', test: function () { return save.unlocked.length >= Object.keys(G.characters).length; } },
    { id: 'chest10', name: '10 открытых кейсов', gold: 100, test: function () { return (save.chestsOpened || 0) >= 10; } },
    { id: 'chest50', name: '50 открытых кейсов', gold: 250, key: 'rare', test: function () { return (save.chestsOpened || 0) >= 50; } },
    { id: 'earn1000', name: 'Заработать 1000 жетонов', gold: 100, test: function () { return (save.earned || 0) >= 1000; } },
    { id: 'earn10000', name: 'Заработать 10 000 жетонов', gold: 300, key: 'rare', test: function () { return (save.earned || 0) >= 10000; } },
    { id: 'medal1', name: 'Первая медаль', gold: 100, test: function () { return (((save.medals && save.medals.gold) || 0) + ((save.medals && save.medals.dia) || 0)) >= 1; } },
    { id: 'medal10', name: '10 медалей', gold: 400, key: 'epic', test: function () { return (((save.medals && save.medals.gold) || 0) + ((save.medals && save.medals.dia) || 0)) >= 10; } },
    { id: 'dia1', name: 'Первая бриллиантовая медаль', gold: 200, key: 'epic', test: function () { return ((save.medals && save.medals.dia) || 0) >= 1; } },
    { id: 'surv5', name: 'Выживание: 5 волн', gold: 80, test: function () { return ((save.stats && save.stats.survBest) || 0) >= 5; } },
    { id: 'surv10', name: 'Выживание: 10 волн', gold: 200, key: 'rare', test: function () { return ((save.stats && save.stats.survBest) || 0) >= 10; } },
    { id: 'lvl5', name: 'Уровень аккаунта 5', gold: 100, key: 'common', test: function () { return xpLevel() >= 4; } },
    { id: 'lvl10', name: 'Уровень аккаунта 10', gold: 250, key: 'rare', test: function () { return xpLevel() >= 9; } },
    { id: 'tour', name: 'Чемпион турнира 8 бойцов', gold: 200, key: 'rare', test: function () { return (save.tourChamp || 0) >= 1; } },
    { id: 'daily7', name: '7 дней входа подряд', gold: 150, key: 'common', test: function () { return ((save.daily && save.daily.streak) || 0) >= 7; } },
    { id: 'speedrun', name: 'Спидран башни до 15 минут', gold: 300, key: 'epic', test: function () { return !!(save.sr && save.sr.best > 0 && save.sr.best <= 900); } },
    { id: 'super10', name: '10 супер-ударов', gold: 80, key: 'common', test: function () { return (save.superHits || 0) >= 10; } },
    { id: 'prestige1', name: 'Первый престиж', gold: 300, key: 'rare', test: function () { return (save.prestige || 0) >= 1; } }
  ];
  var ACH_FULL = { id: 'full16', name: 'ПОЛНАЯ КОЛЛЕКЦИЯ — все 19 бойцов', gold: 5000, key: 'legendary', test: function () { return save.unlocked.filter(function (id) { return !!G.characters[id]; }).length >= Object.keys(G.characters).length; } };
  function checkAchievements() {
    if (!save.ach) save.ach = {};
    var got = [];
    var all = ACH_LIST.concat([ACH_FULL]);
    for (var i = 0; i < all.length; i++) {
      var a = all[i];
      if (!save.ach[a.id] && a.test()) {
        save.ach[a.id] = 1; save.gold += a.gold;
        if (a.key) { save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 }; save.keys[a.key] = (save.keys[a.key] || 0) + 1; }
        if (a.id === 'full16') save.fullCollection = 1;
        got.push(a.name);
      }
    }
    if (got.length) { questMsgText = 'ДОСТИЖЕНИЯ: ' + got.join(', ') + '!'; saveNow(); try { Sfx.reward(); } catch (e) {} }
    return got;
  }

  function goldMul() { return 1 + 0.1 * (save.prestige || 0); }
  // Рейтинговые очки: R = 100*g + gm/2 + bm/2, где g — жетоны, gm — золотые медали, bm — бриллиантовые.
  function keyCount(kind) { return (save.keys && save.keys[kind]) || 0; }
  function keyLabel(kind) { return KEY_NAME[kind] || ('ключ ' + kind); }
  function keysText() {
    var ks = save.keys || {};
    return 'обычные ' + (ks.common || 0) + ' · редкие ' + (ks.rare || 0) + ' · эпические ' + (ks.epic || 0) + ' · легендарные ' + (ks.legendary || 0);
  }
  var shopMsgText = '';
  function shopBuyKeys(kind, n) {
    var price = KEY_PRICE[kind] || 5;
    var cost = price * n;
    if (save.gold < cost) { shopMsgText = 'Не хватает золота: нужно ' + cost + ' (у тебя ' + save.gold + ').'; renderShop(); return; }
    save.gold -= cost;
    save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 };
    save.keys[kind] = (save.keys[kind] || 0) + n;
    saveNow(); refreshCoins();
    shopMsgText = 'Куплено: ' + n + ' ' + keyLabel(kind) + ' ключ' + ' за ' + cost + ' золота.';
    try { Sfx.reward(); } catch (e) {}
    renderShop();
  }
  function shopBuyChest(kind, n) {
    var price = CHEST_PRICE[kind] || 15;
    var cost = price * n;
    if (save.coins < cost) { shopMsgText = 'Не хватает жетонов: нужно ' + cost + ' (у тебя ' + save.coins + ').'; renderShop(); return; }
    save.coins -= cost;
    save.inv = save.inv || [];
    for (var i = 0; i < n; i++) save.inv.push(kind);
    saveNow(); refreshCoins();
    shopMsgText = 'Куплено: ' + n + ' × ' + CHESTS[kind].name + ' за ' + cost + ' жетонов. Кейс в инвентаре.';
    try { Sfx.chest(); } catch (e) {}
    renderShop();
  }
  function shopBuyChar(id) {
    if (!G.characters[id]) return;
    if (isUnlocked(id)) { shopMsgText = charName(id) + ' уже открыт.'; renderShop(); return; }
    var rar = charRarity(id);
    var price = CHAR_PRICE[rar] || 1;
    if (!save.medals) save.medals = { gold: 0, dia: 0 };
    if ((save.medals.dia || 0) < price) { shopMsgText = 'Не хватает бриллиантовых звёзд: нужно ' + price + ', у тебя ' + (save.medals.dia || 0) + '.'; renderShop(); return; }
    save.medals.dia -= price;
    save.unlocked.push(id);
    addXp(50);
    saveNow(); refreshCoins();
    shopMsgText = 'Куплен персонаж: ' + charName(id) + ' (' + RARITY_NAME[rar] + ') за ' + price + ' бриллиант. звезд.';
    try { Sfx.reward(); } catch (e) {}
    renderShop();
  }
  function ratingPoints() {
    var g = Math.max(0, save.coins || 0);
    var gm = (save.medals && save.medals.gold) || 0;
    var bm = (save.medals && save.medals.dia) || 0;
    return 100 * g + gm / 2 + bm / 2;
  }
  function fmtRating(v) {
    var r = Math.round(v * 10) / 10;
    var s = (Math.floor(r) === r) ? String(r) : String(r).replace('.', ',');
    return s;
  }
  function starSvg(kind) {
    var dia = kind === 'dia';
    var main = dia ? '#7dd3fc' : '#fbbf24';
    var light = dia ? '#e0f2fe' : '#fef3c7';
    var dark = dia ? '#0284c7' : '#92400e';
    return '<svg class="medal-star ' + (dia ? 'dia' : 'gold') + '" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' +
      '<path d="M12 2.2l3 6.3 6.9.9-5.1 4.8 1.3 6.8L12 17.6 5.9 21l1.3-6.8L2.1 9.4l6.9-.9z" fill="' + main + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M12 5.6l1.8 3.8 4.1.5-3 2.9.8 4.1-3.7-2.1-3.7 2.1.8-4.1-3-2.9 4.1-.5z" fill="' + light + '" opacity="0.65"/></svg>';
  }
  function weekKeyStr() {
    try {
      var d = new Date();
      var t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      var dow = (t.getDay() + 6) % 7;
      t.setDate(t.getDate() - dow);
      function p2(x) { return x < 10 ? '0' + x : '' + x; }
      return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
    } catch (e) { return 'w'; }
  }
  var QUESTS_D = [
    { id: 'dw2', name: 'Выиграй 2 боя', key: 'wins', need: 2, gold: 25 },
    { id: 'dc1', name: 'Открой 1 кейс', key: 'chests', need: 1, gold: 15, keys: 1 },
    { id: 'df5', name: 'Проведи 5 боёв', key: 'fights', need: 5, gold: 20 }
  ];
  var QUESTS_W = [
    { id: 'ww10', name: 'Выиграй 10 боёв за неделю', key: 'wins', need: 10, gold: 120, keys: 1 },
    { id: 'wc5', name: 'Открой 5 кейсов за неделю', key: 'chests', need: 5, gold: 90, keys: 1 },
    { id: 'wf20', name: 'Проведи 20 боёв за неделю', key: 'fights', need: 20, gold: 100 }
  ];
  function questEnsure() {
    if (!save.quests || typeof save.quests !== 'object') save.quests = { day: '', week: '', d: {}, w: {}, cd: {}, cw: {} };
    var q = save.quests;
    if (!q.d) q.d = {}; if (!q.w) q.w = {}; if (!q.cd) q.cd = {}; if (!q.cw) q.cw = {};
    var tk = dayKeyStr(), wk = weekKeyStr();
    if (q.day !== tk) { q.day = tk; q.d = {}; q.cd = {}; }
    if (q.week !== wk) { q.week = wk; q.w = {}; q.cw = {}; }
    return q;
  }
  function questAdd(kind) {
    var q = questEnsure();
    q.d[kind] = (q.d[kind] || 0) + 1;
    q.w[kind] = (q.w[kind] || 0) + 1;
  }
  function questClaim(id, weekly) {
    var q = questEnsure();
    var list = weekly ? QUESTS_W : QUESTS_D;
    var cnt = weekly ? q.w : q.d;
    var cl = weekly ? q.cw : q.cd;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== id) continue;
      var it = list[i];
      if (cl[id]) return 'Награда уже получена.';
      if ((cnt[it.key] || 0) < it.need) return 'Квест ещё не выполнен: ' + (cnt[it.key] || 0) + ' из ' + it.need + '.';
      cl[id] = 1;
      save.gold += it.gold;
      if (it.keys) { save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 }; save.keys.common = (save.keys.common || 0) + it.keys; }
      saveNow();
      try { Sfx.reward(); } catch (e) {}
      return 'Награда: +' + it.gold + ' золота' + (it.keys ? ' и +' + it.keys + ' ключ' : '') + '!';
    }
    return '';
  }
  function saveNow() {
    try {
      var raw = JSON.stringify(save);
      localStorage.setItem(SAVE_KEY, raw);
      localStorage.setItem(SAVE_BACKUP, raw);
    } catch (e) {}
  }

  function curDiff() { if (currentFight && currentFight.diffKey && DIFFS[currentFight.diffKey]) return DIFFS[currentFight.diffKey]; return DIFFS[save.difficulty] || DIFFS.normal; }
  // Итоговая сложность бота на бой: обычная сложность + усиление по режиму
  // (случайные бои и аркада — жёстче, чем карьерная башня).
  function fightDiff() {
    var D = curDiff();
    var f = currentFight || {};
    var k = 1;
    if (f.mode === 'arcade') k = 1.3;
    else if (f.mode === 'career' && f.random) k = 1.5;
    if (k <= 1) return D;
    function cap(v, m) { return Math.min(m, v); }
    return {
      name: D.name, win: D.win, lose: D.lose, desc: D.desc, modeMul: k,
      cooldownBase: D.cooldownBase / k,
      cooldownRand: D.cooldownRand / k,
      superCd: D.superCd / k,
      attackProb: cap(D.attackProb + (k - 1) * 0.35, 1),
      superBias: cap(D.superBias + (k - 1) * 0.45, 1),
      dodgeProb: cap(D.dodgeProb + (k - 1) * 0.4, 0.85),
      aggr: D.aggr * k,
      jumpProb: D.jumpProb * k,
      pressure: cap(D.pressure * k, 1),
      speed: D.speed * (1 + (k - 1) * 0.25),
      interrupt: cap((D.interrupt || 0) + (k - 1) * 0.1, 0.55)
    };
  }
  function isUnlocked(id) { return save.unlocked.indexOf(id) !== -1; }
  function getUpg(charId) {
    var u = save.upgrades[charId] || {};
    return { dmg: u.dmg || 0, hp: u.hp || 0, super: u.super || 0, speed: u.speed || 0, def: u.def || 0 };
  }
  function upgradeCost(charId, kind) {
    var c = UPGRADE_BASE[kind] * (RARITY_FACTOR[charRarity(charId)] || 1);
    if (isWeekend()) c *= 0.75;
    return Math.round(c);
  }
  function charMaxHp(charId) { return 100 + getUpg(charId).hp * 20; }

  function fillMoveDefs(fighter) {
    var u = fighter.isPlayer ? getUpg(fighter.charId) : { dmg: 0, hp: 0, super: 1, speed: 0, def: 0 };
    fighter.dmgBonus = u.dmg || 0;
    fighter.maxHp = 100 + (u.hp || 0) * 20;
    fighter.superAllowed = !!u.super;
    fighter.superCdMax = SUPER_COOLDOWN - Math.max(0, Math.min(2, (u.super || 0) - 1));
    fighter.speedUpgLvl = u.speed || 0;
    fighter.defLvl = u.def || 0;
  }

  function hasSuperMove(def, charId) {
    return !!(def.moves.super || SYNTH_SUPER[charId]);
  }
  function getMoveLabel(def, name) {
    return (def.moves[name] && def.moves[name].label) || name;
  }

  function setBanner(text) {
    if (!text) {
      if (bannerText !== '') { bannerText = ''; el.banner.classList.add('hidden'); }
      return;
    }
    if (bannerText === text) return;
    bannerText = text;
    el.banner.textContent = text;
    el.banner.classList.remove('hidden');
  }

  function getPlayerMove() {
    var m = 0;
    var hs = !!(currentFight && currentFight.hotseat);
    var lk = actKeys('left'), rk = actKeys('right');
    var anyLeft = false, anyRight = false;
    for (var i = 0; i < lk.length; i++) { if (keys.has(lk[i]) && (!hs || lk[i] !== 'ArrowLeft')) anyLeft = true; }
    for (var j = 0; j < rk.length; j++) { if (keys.has(rk[j]) && (!hs || rk[j] !== 'ArrowRight')) anyRight = true; }
    if (anyLeft || btnHold.left || touchHold.left) m -= 1;
    if (anyRight || btnHold.right || touchHold.right) m += 1;
    m += (pad.move || 0);
    return m < -1 ? -1 : (m > 1 ? 1 : m);
  }

  function isBlockHeld() {
    if (currentFight && currentFight.mod === 'noblock') return false;
    var bk = actKeys('block');
    for (var i = 0; i < bk.length; i++) { if (keys.has(bk[i])) return true; }
    return blockHeld || btnHold.block || pad.block;
  }

  var splashActive = true;

  function endSplash() {
    if (!splashActive) return;
    splashActive = false;
    try { el.splashVideo.pause(); } catch (e) {}
    el.splash.classList.add('hidden');
    try { window.focus(); } catch (e) {}
    showNextRevealIfAny();
    if (nickRequired()) openNickGate();
  }

  function startSplash() {
    var v = el.splashVideo;
    if (!v) { endSplash(); return; }
    el.splash.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      endSplash();
    });
    v.addEventListener('ended', endSplash);
    v.addEventListener('error', endSplash);
    try { v.currentTime = 0; } catch (e) {}
    try {
      var p = v.play();
      if (p && p.catch) {
        p.catch(function () {
          // обычный браузер не даёт автозапуск со звуком — показываем заставку без звука
          v.muted = true;
          try { var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (e) {}
        });
      }
    } catch (e) {}
    setTimeout(function () { if (splashActive) endSplash(); }, 9000);
  }

  function handleKeyDown(code) {
    if (splashActive) {
      if (code === 'Enter' || code === 'Space' || code === 'Escape') endSplash();
      return;
    }
    if (roulette.open) {
      if (code === 'Enter' || code === 'Space') roulettePrimary();
      return;
    }
    if (gameState === 'paused') {
      if (code === 'Escape' || code === 'Enter' || code === 'Space') resumeFight();
      return;
    }
    if (code === 'Escape' && (gameState === 'fight' || gameState === 'countdown' || gameState === 'roundover')) {
      pauseFight();
      return;
    }
    if (code === 'Escape' && gameState !== 'menu' && gameState !== 'loading') {
      returnToMenu();
      return;
    }
    if (gameState === 'menu' || gameState === 'loading') {
      if (code === 'Enter' || code === 'Space') startFromMenu();
      return;
    }
    if (gameState === 'over') {
      if (code === 'KeyR' || code === 'Enter') restartAfterMatch();
      return;
    }
    if (gameState !== 'fight') return;
    if (code === 'KeyH' && currentFight && (currentFight.mode === 'train' || currentFight.mode === 'sandbox')) {
      settings().hitbox = !(settings().hitbox !== false); saveNow(); return;
    }
    if (currentFight && currentFight.hotseat) {
      if (code === 'ArrowUp' || code === 'Numpad8') { doBotKey('jump'); return; }
      if (code === 'Numpad1' || code === 'Comma') { doBotKey('hook'); return; }
      if (code === 'Numpad2' || code === 'Period') { doBotKey('kick'); return; }
      if (code === 'Numpad3' || code === 'Slash') { doBotKey('low'); return; }
      if (code === 'Numpad0' || code === 'RightShift') { doBotKey('super'); return; }
      if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowDown') return;
    }
    if (currentFight && currentFight.mode === 'team' && hasAct(code, 'tag')) { teamTag(); return; }
    if (hasAct(code, 'jump')) {
      doJump();
      return;
    }
    if (hasAct(code, 'taunt')) {
      doTaunt();
      return;
    }
    var _acts = ['hook', 'kick', 'low', 'sweep', 'sweep2', 'super'];
    for (var _ai = 0; _ai < _acts.length; _ai++) { if (hasAct(code, _acts[_ai])) { doAttack(_acts[_ai]); return; } }
    var mv = ATTACK_KEYS[code];
    if (mv) doAttack(mv);
  }

  window.addEventListener('keydown', function (e) {
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].indexOf(e.code) !== -1) e.preventDefault();
    if (e.repeat) return;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      try { document.activeElement.blur(); } catch (err) {}
    }
    keys.add(e.code);
    handleKeyDown(e.code);
  });

  window.addEventListener('keyup', function (e) { keys.delete(e.code); });
  window.addEventListener('blur', function () {
    keys.clear();
    btnHold.left = false; btnHold.right = false; btnHold.block = false;
    touchHold.left = false; touchHold.right = false;
    blockHeld = false;
  });

  function resetBotAI() {
    botAI.move = 0; botAI.moveTimer = 0; botAI.decideTimer = 0.45; botAI.cooldown = 1.1; botAI.jumpCd = 0;
  }

  function botAttackChoices(dist) {
    var moves = charMovesForBot(bot);
    var names = Object.keys(moves);
    var pool = names.filter(function (n) {
      return dist <= moves[n].reach + 6;
    });
    return pool.length ? pool : names;
  }

  function botChooseAttack(dist) {
    var D = fightDiff();
    var moves = charMovesForBot(bot);
    var reachPool = Object.keys(moves).filter(function (n) { return dist <= moves[n].reach + 6; });
    if (currentFight && currentFight.mod === 'kicks') reachPool = reachPool.filter(function (n) { return n !== 'hook' && n !== 'low'; });
    if (currentFight && currentFight.mod === 'hooks') reachPool = reachPool.filter(function (n) { return n === 'hook' || n === 'super'; });
    if (!reachPool.length) return null;
    if (moves.super && bot.superCdT <= 0 && dist <= moves.super.reach + 6 && Math.random() < D.superBias) return 'super';
    var others = reachPool.filter(function (n) { return n !== 'super'; });
    if (!others.length) return reachPool[0];
    return others[Math.floor(Math.random() * others.length)];
  }

  function botThink(dt) {
    var D = fightDiff();
    if (bot && bot.enraged) dt = dt * 1.6;
    botAI.cooldown -= dt;
    botAI.jumpCd -= dt;
    if (bot.state === 'ko' || bot.state === 'hit' || bot.state === 'victory' || bot.state === 'taunt') {
      botAI.move = 0;
      return;
    }
    var dx = player.x - bot.x;
    var dist = Math.abs(dx);
    var dir = dx >= 0 ? 1 : -1;

    if (bot.state === 'attack') { botAI.move = 0; return; }

    if (bot.state === 'jump') {
      botAI.move = 0;
      if (dist < 195 && botAI.cooldown <= 0 && Math.random() < 0.09 * D.jumpProb) {
        bot.startAttack('kick', player);
        botAI.cooldown = D.cooldownBase + 0.4;
      }
      return;
    }

    if (botAI.moveTimer > 0) botAI.moveTimer -= dt;
    else botAI.move = 0;

    if (botAI.decideTimer > 0) { botAI.decideTimer -= dt; return; }

    if (dist > 260) {
      botAI.move = dir; botAI.moveTimer = 0.4; botAI.decideTimer = 0.25 / D.aggr;
      if (dist > 380 && botAI.jumpCd <= 0 && player.grounded && Math.random() < 0.22 * D.jumpProb) {
        bot.tryJump(dir);
        botAI.jumpCd = 2.4;
        botAI.move = 0;
      }
      return;
    }

    if (dist > 150) {
      botAI.move = dir; botAI.moveTimer = 0.3; botAI.decideTimer = 0.25 / D.aggr;
      return;
    }

    var inClose = dist < 95;

    // Перебивание: бот встречает атаку игрока своим ударом
    if (player.state === 'attack' && dist < 175 && D.interrupt > 0 && botAI.cooldown <= 0 && Math.random() < D.interrupt) {
      var beatMv = botChooseAttack(dist);
      if (beatMv && bot.startAttack(beatMv, player)) {
        botAI.cooldown = (beatMv === 'super' ? D.superCd : D.cooldownBase) + Math.random() * D.cooldownRand;
        botAI.decideTimer = 0.35 / D.aggr;
        botAI.move = 0;
        return;
      }
    }

    if (player.state === 'attack' && dist < 170 && Math.random() < D.dodgeProb) {
      botAI.move = -dir; botAI.moveTimer = 0.32; botAI.decideTimer = 0.45 / D.aggr;
      return;
    }

    if (botAI.cooldown <= 0 && Math.random() < D.attackProb) {
      var mv = botChooseAttack(dist);
      if (mv && bot.startAttack(mv, player)) {
        botAI.cooldown = (mv === 'super' ? D.superCd : D.cooldownBase) + Math.random() * D.cooldownRand;
        botAI.decideTimer = 0.35 / D.aggr;
        botAI.move = 0;
      }
      return;
    }

    if (inClose && Math.random() < (0.4 * (1 - D.pressure))) {
      botAI.move = -dir; botAI.moveTimer = 0.3; botAI.decideTimer = 0.5 / D.aggr;
    } else {
      botAI.move = dir; botAI.moveTimer = 0.2; botAI.decideTimer = 0.3 / D.aggr;
    }
  }

  function resolveOverlap() {
    if (!player || !bot) return;
    if (player.state === 'ko' || bot.state === 'ko') return;
    if (!player.grounded || !bot.grounded) return;
    var dx = bot.x - player.x;
    var minD = 74;
    if (Math.abs(dx) < minD) {
      var push = (minD - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1);
      player.x = clamp(player.x - push, X_MIN, X_MAX);
      bot.x = clamp(bot.x + push, X_MIN, X_MAX);
    }
  }

  /* ---------------- UI ---------------- */
  function updateNames() {
    el.pName.textContent = player.def.name;
    var bn = bot.def.name;
    if (currentFight && currentFight.mode === 'net') {
      if (net.role === 'host') bn = bn + (net.peerName ? ' · ' + net.peerName : ' · ГОСТЬ');
      else bn = bn + (net.room && net.room.name ? ' · ' + net.room.name : ' · ХОСТ');
    }
    if (currentFight && currentFight.mode === 'career') {
      if (currentFight.random) bn = bn + ' (СЛУЧАЙНЫЙ)';
      else if (currentFight.level === TOWER.length - 1) bn = 'БИГ БОСС ' + bn;
    }
    if (currentFight && currentFight.mode === 'team') bn = bn + ' · ' + ((currentFight.teamBIdx || 0) + 1) + '/2';
    el.bName.textContent = bn;
    if (el.pPortrait) el.pPortrait.src = 'assets/portraits/' + player.charId + '.png';
    if (el.bPortrait) {
      if (bot.isBag) { el.bPortrait.style.display = 'none'; }
      else { el.bPortrait.style.display = ''; el.bPortrait.src = 'assets/portraits/' + bot.charId + '.png'; }
    }
  }

  var superCtrlBtn = null, superCtrlBase = '', superLastCd = -1;

  function updateHud() {
    if (!player || !bot) return;
    var p = Math.max(0, Math.round(player.hp));
    var b = Math.max(0, Math.round(bot.hp));
    var pMax = Math.max(1, Math.round(player.maxHp || 100));
    var bMax = Math.max(1, Math.round(bot.maxHp || 100));
    var isBag = !!bot.isBag;
    el.pHpFill.style.width = Math.max(0, Math.min(100, p / pMax * 100)) + '%';
    el.bHpFill.style.width = isBag ? '100%' : (Math.max(0, Math.min(100, b / bMax * 100)) + '%');
    el.pHpNum.textContent = p + ' / ' + pMax;
    el.bHpNum.textContent = isBag ? ('УРОН: ' + Math.round(trainDamage)) : (b + ' / ' + bMax);
    el.pHpFill.classList.toggle('low', p <= pMax * 0.3);
    el.bHpFill.classList.toggle('low', !isBag && b <= bMax * 0.3);
    var pLbl = 'ИГРОК', bLbl = 'БОТ';
    if (currentFight && currentFight.mode === 'net') {
      pLbl = net.role === 'host' ? 'ХОСТ' : 'ГОСТЬ';
      bLbl = net.role === 'host' ? 'ГОСТЬ' : 'ХОСТ';
    }
    if (currentFight && currentFight.mode === 'train') { pLbl = 'ИГРОК'; bLbl = 'ГРУША'; }
    if (currentFight && currentFight.mode === 'team') { pLbl = 'ТЫ ' + ((currentFight.teamPIdx || 0) + 1) + '/2'; bLbl = 'БОТ ' + ((currentFight.teamBIdx || 0) + 1) + '/2'; }
    el.pTag.textContent = pLbl + (pWins > 0 ? ' · ПОБЕД ' + pWins : '');
    el.bTag.textContent = bLbl + (bWins > 0 ? ' · ПОБЕД ' + bWins : '');
    var trainNow = !!(currentFight && currentFight.mode === 'train');
    var sandNow = !!(currentFight && currentFight.mode === 'sandbox');
    var teamNow = !!(currentFight && currentFight.mode === 'team');
    el.roundLabel.textContent = trainNow ? 'ТРЕНИРОВКА' : (sandNow ? 'ПЕСОЧНИЦА' : (teamNow ? 'КОМАНДНЫЙ БОЙ 2×2' : ('РАУНД ' + roundNum + ' / 3')));
    if (el.roundTimer) {
      if (trainNow || sandNow) {
        el.roundTimer.textContent = '∞';
        el.roundTimer.classList.remove('low');
      } else {
        var rt = Math.max(0, Math.ceil(roundT));
        el.roundTimer.textContent = (rt < 10 ? '0' : '') + rt;
        el.roundTimer.classList.toggle('low', roundT > 0 && roundT <= 10);
      }
    }
    if (el.pMeter) {
      var pmv = 0;
      var pcdm = player.superCdMax || SUPER_COOLDOWN;
      if (player.superAllowed) pmv = pcdm > 0 ? Math.max(0, Math.min(1, 1 - (player.superCdT || 0) / pcdm)) : 1;
      el.pMeter.style.width = Math.round(pmv * 100) + '%';
    }
    if (el.bMeter) {
      var bmv = 0;
      var bcdm = bot.superCdMax || SUPER_COOLDOWN;
      if (!isBag && bot.superAllowed) bmv = bcdm > 0 ? Math.max(0, Math.min(1, 1 - (bot.superCdT || 0) / bcdm)) : 1;
      el.bMeter.style.width = Math.round(bmv * 100) + '%';
    }
    if (el.pStamFill) {
      var psv = Math.max(0, Math.min(1, player.stamina == null ? 1 : player.stamina));
      el.pStamFill.style.width = Math.round(psv * 100) + '%';
      el.pStamFill.classList.toggle('low', psv < STAMINA_COST - 1e-6);
    }
    if (el.bStamFill) {
      var bsv = isBag ? 0 : Math.max(0, Math.min(1, bot.stamina == null ? 1 : bot.stamina));
      el.bStamFill.style.width = Math.round(bsv * 100) + '%';
      el.bStamFill.classList.toggle('low', !isBag && bsv < STAMINA_COST - 1e-6);
    }
    var cd = (player.superCdT && player.superCdT > 0) ? Math.ceil(player.superCdT) : 0;
    if (cd !== superLastCd) {
      superLastCd = cd;
      if (superCtrlBtn) {
        superCtrlBtn.innerHTML = cd > 0 ? ('Супер: ' + cd + ' с') : superCtrlBase;
        superCtrlBtn.classList.toggle('cooling', cd > 0);
      }
      el.btnSuper.textContent = cd > 0 ? ('Супер ' + cd + 'с') : 'Супер';
    }
    if (el.comboBox) {
      var showCombo = comboCount >= COMBO_MIN;
      el.comboBox.classList.toggle('hidden', !showCombo);
      if (showCombo) {
        el.comboNum.textContent = String(comboCount);
        var bonus = Math.round(comboCount * COMBO_BONUS * 100) / 100;
        el.comboBonus.textContent = '+' + bonus + ' к урону';
      }
    }
  }

  function showResult(playerWon) {
    var info = matchResultInfo || {};
    var parts = ['Счёт по раундам: ' + pWins + ' : ' + bWins + '.'];
    if (info.mode === 'career') {
      if (info.random) {
        parts.push('Случайный бой: прохождение башни не меняется.');
      } else if (playerWon === true) {
        if (info.nextLevel != null) parts.push('Уровень пройден! Дальше: ' + charName(TOWER[info.nextLevel]) + '.');
      } else if (playerWon === false) {
        parts.push('Уровень не пройден — попробуй ещё раз.');
      }
      if (playerWon === true && info.completed) parts.push('БИГ БОСС ПОВЕРЖЕН! КАРЬЕРА ПРОЙДЕНА!');
    }
    if (info.rawDelta != null && info.mode === 'career') {
      if (info.rawDelta > 0) parts.push('Награда: +' + info.rawDelta + ' жетонов.');
      else if (info.rawDelta < 0) parts.push('Штраф: ' + info.rawDelta + ' жетонов.');
      if (info.goldGain > 0) parts.push('Золото за победу: +' + info.goldGain + '.');
    } else if (info.mode === 'arcade') {
      parts.push('Аркада: жетоны не начисляются.');
    } else if (info.mode === 'net') {
      if (playerWon === true) parts.push('Ставка ' + info.bet + ' жетонов: выигрыш +' + (info.bet * 2) + ' жетонов!');
      else if (playerWon === false) parts.push('Ставка ' + info.bet + ' жетонов: проигрыш.');
      else parts.push('Ничья: ставка ' + info.bet + ' возвращена.');
      parts.push('Жетоны: ' + save.coins + '.');
    }
    if (info.mode === 'duel') {
      parts.push('ДУЭЛЬ (' + (info.duelName || '') + '): ' + (playerWon === true ? ('выигрыш +' + info.rawDelta + ' жетонов!') : 'ставка проиграна.'));
      parts.push('Жетоны: ' + save.coins + '.');
    } else if (info.mode === 'daily') {
      parts.push('БОЙ ДНЯ: ' + (info.modName || '') + '.' + (playerWon === true ? ' Награда: +' + info.rawDelta + ' жетонов и +' + info.goldGain + ' золота!' : ' Не повезло — попробуй ещё раз.'));
    } else if (info.mode === 'survive') {
      parts.push('ВЫЖИВАНИЕ: продержался волн — ' + (info.surviveWave || 0) + '. Рекорд: ' + ((save.stats && save.stats.survBest) || 0) + '.');
      if (info.goldGain > 0) parts.push('Награда: +' + info.goldGain + ' золота.');
    }
    if (info.mode === 'career' && info.pathRewards && info.pathRewards.length) {
      parts.push('Путь к славе: ' + info.pathRewards.join(' '));
    }
    if (info.mode === 'career') parts.push('Жетоны: ' + save.coins + '.');
    if (info.story) parts.push(info.story);
    if (info.mode === 'team') parts.push(playerWon === true ? ('КОМАНДНЫЙ БОЙ 2×2: твоя команда победила! +' + (info.goldGain || 0) + ' золота.') : 'КОМАНДНЫЙ БОЙ 2×2: команда соперника оказалась сильнее.');
    if (info.noDmg) parts.push('ПОБЕДА БЕЗ УРОНА!');
    if (info.medal) parts.push('МЕДАЛЬ ЗА КАРЬЕРУ: ' + (info.medal === 'dia' ? 'бриллиантовая ★ (МЕГА ХАОС!)' : 'золотая ★ (СЛОЖНЫЙ)') + '. Всего медалей: золотых ' + ((save.medals && save.medals.gold) || 0) + ', бриллиантовых ' + ((save.medals && save.medals.dia) || 0) + '. Рейтинговые очки: ' + fmtRating(ratingPoints()) + '.');
    if (info.srTime) parts.push('Спидран карьеры: ' + info.srTime + ' с' + (save.sr && save.sr.best ? ' (рекорд: ' + save.sr.best + ' с)' : '') + '.');
    if (info.tourChampion) parts.push('ТУРНИР 8 БОЙЦОВ ВЫИГРАН! Приз: Легендарный кейс и +150 золота (кейс в инвентаре)!');
    else if (info.tourNext != null) parts.push('Выход в следующий круг! Соперник: ' + charName(((save.tour || {}).opps || [])[info.tourNext] || '') + '.');
    else if (info.tourOut) parts.push('Вылет из турнира. Начни новый турнир в разделе ТУРНИР.');
    if (info.tutDone) parts.push('АКАДЕМИЯ ПРОЙДЕНА! Награда: +100 золота и обычный ключ.');
    el.resultSub.textContent = parts.join(' ');

    var btnText = 'РЕВАНШ (R)';
    if (info.mode === 'team') btnText = 'РЕВАНШ 2×2 (R)';
    if (info.mode === 'career') {
      if (info.random) btnText = playerWon === true ? 'СЛЕДУЮЩИЙ СЛУЧАЙНЫЙ (R)' : 'ДРУГОЙ СЛУЧАЙНЫЙ (R)';
      else if (playerWon === true) btnText = info.completed ? 'К КАРЬЕРЕ' : 'ДАЛЬШЕ (R)';
      else btnText = 'ЕЩЁ РАЗ (R)';
    }
    el.rematchBtn.textContent = btnText;

    if (playerWon === true) {
      el.resultTitle.textContent = 'ПОБЕДА!';
      el.resultTitle.className = 'win';
    } else if (playerWon === false) {
      el.resultTitle.textContent = 'ПОРАЖЕНИЕ';
      el.resultTitle.className = 'lose';
    } else {
      el.resultTitle.textContent = 'НИЧЬЯ';
      el.resultTitle.className = 'draw';
    }
    el.menuBtn.classList.add('hidden');
    if (el.netSay) el.netSay.classList.add('hidden');
    if (isTouch) el.touch.classList.add('hidden');
    el.result.classList.remove('hidden');
  }

  function buildControls(fighter) {
    el.controls.innerHTML = '';
    superCtrlBtn = null; superCtrlBase = ''; superLastCd = -1;
    function mkBtn(html, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ctrl' + (cls ? ' ' + cls : '');
      b.innerHTML = html;
      el.controls.appendChild(b);
      return b;
    }
    var leftB = mkBtn('←', 'move');
    var rightB = mkBtn('→', 'move');
    leftB.addEventListener('pointerdown', function (e) { e.preventDefault(); btnHold.left = true; leftB.blur(); });
    rightB.addEventListener('pointerdown', function (e) { e.preventDefault(); btnHold.right = true; rightB.blur(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      leftB.addEventListener(ev, function () { btnHold.left = false; });
      rightB.addEventListener(ev, function () { btnHold.right = false; });
    });

    var jumpB = mkBtn('Прыжок <kbd>↑</kbd>');
    jumpB.addEventListener('click', function () { jumpB.blur(); if (gameState === 'fight') doJump(); });

    var blockB = mkBtn('Блок <kbd>S</kbd>', 'move');
    blockB.addEventListener('pointerdown', function (e) { e.preventDefault(); btnHold.block = true; blockB.blur(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      blockB.addEventListener(ev, function () { btnHold.block = false; });
    });

    var order = ['hook', 'kick', 'low', 'sweep', 'sweep2', 'super'];
    order.forEach(function (name) {
      if (name === 'super' && !player.superAllowed) return;
      var d = fighter.def.moves[name];
      if (!d && name === 'super' && SYNTH_SUPER[fighter.charId]) d = SYNTH_SUPER[fighter.charId];
      if (!d) return;
      var b = mkBtn(d.label + ' <kbd>' + (d.key || '') + '</kbd>');
      b.addEventListener('click', function () {
        b.blur();
        if (gameState === 'fight') doAttack(name);
      });
      if (name === 'super') {
        superCtrlBtn = b;
        superCtrlBase = d.label + ' <kbd>' + (d.key || '') + '</kbd>';
      }
    });

    if (fighter.def.victory && !fighter.def.victory.none) {
      var winB = mkBtn('Победа <kbd>T</kbd>');
      winB.addEventListener('click', function () { winB.blur(); if (gameState === 'fight') doTaunt(); });
    }
  }

  /* ---------------- Touch controls ---------------- */
  function buildTouchLayout(fighter) {
    var cfg = FACE_ACTIONS[fighter.charId] || {};
    var btns = el.face.querySelectorAll('.abxy');
    for (var i = 0; i < btns.length; i++) {
      var act = btns[i].getAttribute('data-act');
      var d = cfg[act];
      var cap = btns[i].querySelector('i');
      if (!d) {
        btns[i].classList.add('ghost');
        if (cap) cap.textContent = '';
        btns[i].setAttribute('aria-label', act);
        continue;
      }
      btns[i].classList.remove('ghost');
      if (cap) cap.textContent = d.cap;
      btns[i].setAttribute('aria-label', d.cap);
    }
    var moves = fighter.def.moves || {};
    el.btnLb.classList.toggle('hidden', !moves.sweep2);
    el.btnWin.classList.toggle('hidden', !(fighter.def.victory && !fighter.def.victory.none));
    var hasSuper = !!(moves.super || SYNTH_SUPER[fighter.charId]);
    el.btnSuper.classList.toggle('hidden', !(hasSuper && fighter.superAllowed));
  }

  function handleFaceAction(act) {
    if (gameState !== 'fight' || !player) return;
    if (act === 'win') { doTaunt(); return; }
    if (act === 'lb') { doAttack('sweep2'); return; }
    if (act === 'super') { doAttack('super'); return; }
    var cfg = FACE_ACTIONS[player.charId] || {};
    var d = cfg[act];
    if (!d) return;
    if (d.jumpkick) doJumpKick();
    else if (d.move) doAttack(d.move);
  }

  function bindTouchControls() {
    if (!isTouch) return;
    function pressHold(btn, onDown, onUp) {
      if (!btn) return;
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        btn.classList.add('pressed');
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
        if (onDown) onDown();
      });
      function rel() {
        if (btn.classList.contains('pressed')) {
          btn.classList.remove('pressed');
          if (onUp) onUp();
        }
      }
      btn.addEventListener('pointerup', rel);
      btn.addEventListener('pointercancel', rel);
      btn.addEventListener('lostpointercapture', rel);
    }
    var dpad = el.dpad.querySelectorAll('.dp[data-dir]');
    for (var i = 0; i < dpad.length; i++) {
      (function (btn) {
        var dir = btn.getAttribute('data-dir');
        if (dir === 'left') pressHold(btn, function () { touchHold.left = true; }, function () { touchHold.left = false; });
        else if (dir === 'right') pressHold(btn, function () { touchHold.right = true; }, function () { touchHold.right = false; });
        else if (dir === 'up') pressHold(btn, function () { if (gameState === 'fight') doJump(); });
        else if (dir === 'down') pressHold(btn, function () { if (gameState === 'fight') doBackstep(); });
      })(dpad[i]);
    }
    var face = el.face.querySelectorAll('.abxy');
    for (var j = 0; j < face.length; j++) {
      (function (btn) {
        var act = btn.getAttribute('data-act');
        pressHold(btn, function () { handleFaceAction(act); });
      })(face[j]);
    }
    pressHold(el.btnSuper, function () { handleFaceAction('super'); });
    pressHold(el.btnLb, function () { handleFaceAction('lb'); });
    pressHold(el.btnWin, function () { handleFaceAction('win'); });
    pressHold(el.btnBlock, function () { blockHeld = true; }, function () { blockHeld = false; });
  }

  function fillSelect(sel, ids, value, withRarity) {
    sel.innerHTML = '';
    ids.forEach(function (id) {
      var o = document.createElement('option');
      o.value = id;
      o.textContent = charName(id) + (withRarity ? ' · ' + RARITY_NAME[charRarity(id)] : '');
      sel.appendChild(o);
    });
    if (value && ids.indexOf(value) !== -1) sel.value = value;
    else if (ids.length) sel.value = ids[0];
  }

  function fillMapSelect() {
    if (!el.mapSel) return;
    el.mapSel.innerHTML = '';
    for (var i = 1; i <= MAP_COUNT; i++) {
      var o = document.createElement('option');
      o.value = String(i);
      o.textContent = 'КАРТА ' + i;
      el.mapSel.appendChild(o);
    }
    el.mapSel.value = String(selection.map);
    var strip = document.getElementById('mapThumbs');
    if (strip) {
      strip.innerHTML = '';
      for (var t = 1; t <= MAP_COUNT; t++) {
        (function (num) {
          var im = document.createElement('img');
          im.className = 'map-thumb' + (num === selection.map ? ' sel' : '');
          im.src = 'assets/maps/thumbs/map' + num + '.jpg';
          im.alt = 'КАРТА ' + num;
          im.title = 'КАРТА ' + num;
          im.addEventListener('click', function () {
            selection.map = num;
            el.mapSel.value = String(num);
            var all = strip.querySelectorAll('.map-thumb');
            for (var q = 0; q < all.length; q++) all[q].classList.remove('sel');
            im.classList.add('sel');
          });
          strip.appendChild(im);
        })(t);
      }
    }
  }

  function populateMenu() {
    var ids = Object.keys(G.characters);
    fillSelect(el.playerSel, ids, selection.player, false);
    fillSelect(el.botSel, ids, selection.bot, false);
    fillMapSelect();
    if (el.trainSel) fillSelect(el.trainSel, ids, selection.player, false);
    if (el.trainMap) {
      el.trainMap.innerHTML = '';
      for (var it = 1; it <= MAP_COUNT; it++) {
        var ot = document.createElement('option');
        ot.value = String(it);
        ot.textContent = 'КАРТА ' + it;
        el.trainMap.appendChild(ot);
      }
      el.trainMap.value = String(selection.map);
    }
    if (el.netHostChar) fillSelect(el.netHostChar, ids, selection.player, false);
    if (el.netGuestChar) fillSelect(el.netGuestChar, ids, selection.bot, false);
    if (el.netMap) {
      el.netMap.innerHTML = '';
      for (var ii = 1; ii <= MAP_COUNT; ii++) {
        var oo = document.createElement('option');
        oo.value = String(ii);
        oo.textContent = 'КАРТА ' + ii;
        el.netMap.appendChild(oo);
      }
      el.netMap.value = '1';
    }
  }

  function startFromMenu() {
    if (splashActive || gameState !== 'menu') return;
    if (currentScreen === 'arcade') startArcadeFight();
    else if (currentScreen === 'career') startCareerFight();
    else if (currentScreen === 'train') startTrainFight();
  }

  function startArcadeFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    selection.player = el.playerSel.value;
    selection.bot = el.botSel.value;
    var mirrorChk = document.getElementById('mirrorChk');
    if (mirrorChk && mirrorChk.checked) selection.bot = selection.player;
    var m = parseInt(el.mapSel && el.mapSel.value, 10);
    if (!(m >= 1 && m <= MAP_COUNT)) m = 1;
    selection.map = m;
    var hsChk = document.getElementById('hotseatChk');
    var hsOn = !!(hsChk && hsChk.checked);
    currentFight = { mode: 'arcade', level: 0, player: selection.player, bot: selection.bot, map: m, hotseat: hsOn };
    startMatch(selection.player, selection.bot);
  }

  function startTrainFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    var cid = (el.trainSel && el.trainSel.value) || selection.player;
    if (!G.characters[cid]) cid = selection.player;
    selection.player = cid;
    var m = parseInt(el.trainMap && el.trainMap.value, 10);
    if (!(m >= 1 && m <= MAP_COUNT)) m = 1;
    selection.map = m;
    currentFight = { mode: 'train', level: 0, player: cid, bot: 'bag', map: m };
    startMatch(cid, 'bag');
  }

  function startCareerFight(kind) {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    if (!kind) kind = save.career.done ? 'random' : 'tower';
    var randomBot = (kind === 'random');
    var idx = randomBot ? TOWER.length - 1 : Math.max(0, Math.min(TOWER.length - 1, save.career.level));
    var opp = randomBot ? randomOpponent() : TOWER[idx];
    // Башня: у каждого уровня своя карта (уровень 1 → карта 1, ..., без повторов).
    // Случайный бой: карту выбрать нельзя — она выпадает случайно.
    var mapN = randomBot ? (1 + Math.floor(Math.random() * MAP_COUNT)) : (idx + 1);
    if (!randomBot && idx === 0 && (!save.sr || !save.sr.start)) { if (!save.sr) save.sr = { start: 0, best: 0 }; save.sr.start = Date.now(); srRunSplits = []; saveNow(); }
    if (!randomBot && save.sr && save.sr.start) srRunSplits[idx] = Math.round((Date.now() - save.sr.start) / 100) / 10;
    currentFight = { mode: 'career', level: idx, player: save.char, bot: opp, random: randomBot, map: mapN };
    startMatch(save.char, opp);
  }

  function randomOpponent() {
    var pool = Object.keys(G.characters).filter(function (id) { return id !== save.char; });
    if (!pool.length) pool = Object.keys(G.characters);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function startCareerRandomFight() {
    startCareerFight('random');
  }

  function clearPendingReveals() {
    pendingReveals.length = 0;
  }

  function resetCareer() {
    if (splashActive) return;
    save.career = { level: 0, done: false };
    save.sr = { start: 0, best: (save.sr && save.sr.best) || 0 };
    saveNow();
    renderCareer();
    el.careerNote.textContent = 'Карьера начата заново: снова с Супер Мелочи!';
  }
  function doPrestige() {
    if (splashActive || !save.career.done) return;
    save.prestige = (save.prestige || 0) + 1;
    save.career = { level: 0, done: false };
    save.path = { index: 0, season: 0 };
    save.sr = { start: 0, best: (save.sr && save.sr.best) || 0 };
    saveNow();
    try { Sfx.reward(); } catch (e) {}
    renderCareer();
    el.careerNote.textContent = 'ПРЕСТИЖ ' + save.prestige + '! Карьера и «Путь к славе» сброшены, а золото теперь навсегда +' + (save.prestige * 10) + '%. Значок престижа — в рейтинге.';
  }
  function charCardText(id) {
    var u = getUpg(id);
    var cds = u.super ? (SUPER_COOLDOWN - Math.max(0, Math.min(2, u.super - 1))) : SUPER_COOLDOWN;
    return charName(id) + ' [' + RARITY_NAME[charRarity(id)] + ']: HP ' + (100 + u.hp * 20) + ', урон +' + u.dmg + ', супер кд ' + cds + ' с' + (u.super ? '' : ' (не открыт)') + ', скорость +' + (u.speed * 2) + '%, защита −' + (u.def * 2) + '%';
  }

  function restartAfterMatch() {
    if (!currentFight) return;
    if (currentFight.mode === 'net') { netRematch(); return; }
    if (currentFight.mode === 'duel') { startDuel(currentFight.level || 0); return; }
    if (currentFight.mode === 'daily') { startDailyFight(); return; }
    if (currentFight.mode === 'survive') { startSurviveFight(); return; }
    if (currentFight.mode === 'tour') { if (save.tour && save.tour.active) startTourFight(); else { returnToMenu(); showScreen('tour'); } return; }
    if (currentFight.mode === 'team') { startTeamFight(currentFight.teamP, currentFight.teamB, currentFight.map); return; }
    if (currentFight.mode === 'sandbox') { startSandboxFight(); return; }
    if (currentFight.mode === 'career') {
      if (currentFight.random) {
        startCareerRandomFight();
      } else if (matchResultInfo && matchResultInfo.won === true) {
        if (matchResultInfo.completed) { returnToMenu(); showScreen('career'); return; }
        startCareerFight();
      } else {
        startCareerFight();
      }
    } else {
      startArcadeFight();
    }
  }

  function startMatch(pChar, bChar) {
    if (gameState === 'loading') return;
    if (!currentFight) currentFight = { mode: 'arcade', level: 0, map: 1 };
    currentFight.player = pChar;
    currentFight.bot = bChar;
    currentFight.difficulty = save.difficulty;
    setMap(currentFight.map || 1);
    var D = fightDiff();
    Sfx.init();
    try {
      var mkind = (currentFight && currentFight.mode === 'career' && !currentFight.random && currentFight.level === TOWER.length - 1) ? 'boss' : ((currentFight && currentFight.mode === 'train') ? 'menu' : 'fight');
      Sfx.startMusic(mkind);
      Sfx.botIn();
    } catch (e) {}
    gameState = 'loading';
    el.startBtn.disabled = true;
    el.rematchBtn.disabled = true;
    el.loadNote.textContent = 'Загрузка анимаций…';
    el.result.classList.add('hidden');
    el.menuBtn.classList.add('hidden');
    if (isTouch) el.touch.classList.add('hidden');
    setBanner('');

    destroyFighterVideos(player);
    destroyFighterVideos(bot);
    var mode = (currentFight && currentFight.mode) || 'arcade';
    player = new Fighter(pChar, true, 390, 1);
    bot = (mode === 'train' || bChar === 'bag') ? makeBag() : new Fighter(bChar, false, 890, -1);
    fillMoveDefs(player);
    if (mode === 'arcade' || mode === 'train') {
      // Аркада: оба бойца бьются фулл прокачанными (урон +5, +60 HP, супер открыт)
      player.dmgBonus = UPGRADE_MAX.dmg;
      player.maxHp = 100 + UPGRADE_MAX.hp * 20;
      player.superAllowed = true;
    }
    player.moveSpeed = PLAYER_SPEED * (1 + 0.02 * (player.speedUpgLvl || 0));
    bot.dmgBonus = 0; bot.superAllowed = true; bot.maxHp = 100;
    if (mode === 'train') { bot.superAllowed = false; bot.maxHp = 100; bot.hp = 100; }
    if (mode === 'team') {
      player.dmgBonus = 0; player.maxHp = 100; player.hp = 100; player.superAllowed = true; player.superCdMax = SUPER_COOLDOWN;
      bot.dmgBonus = 0; bot.maxHp = 100; bot.hp = 100; bot.superAllowed = true; bot.superCdMax = SUPER_COOLDOWN;
      if (!currentFight.teamP) currentFight.teamP = [pChar];
      if (!currentFight.teamB) currentFight.teamB = [bChar];
    }
    if (mode === 'sandbox') { player.dmgBonus = 0; player.maxHp = 100; player.hp = 100; player.superAllowed = true; bot.dmgBonus = 0; bot.maxHp = 100; bot.hp = 100; bot.superAllowed = true; bot.superCdMax = SUPER_COOLDOWN; }
    if (mode === 'arcade') {
      // Аркада: равные условия с игроком — 160 HP и +5 к урону у обоих
      bot.dmgBonus = UPGRADE_MAX.dmg;
      bot.maxHp = 100 + UPGRADE_MAX.hp * 20;
    } else if (mode === 'career') {
      if (currentFight.random) {
        // Случайный бой: враг сильнее, но не настолько
        bot.dmgBonus = 4;
        bot.maxHp = 160;
      } else {
        // Башня: враги сильнее с каждым уровнем
        var lv = Math.max(0, Math.min(TOWER.length - 1, currentFight.level || 0));
        bot.dmgBonus = 2 + Math.floor(lv / 2);
        bot.maxHp = 100 + lv * 8;
      }
      // БИГ БОСС Дима Толстяк — HP по сложности: 250 на СЛОЖНОМ, 270 на МЕГА ХАОСЕ
      if (bChar === BOSS_ID) bot.maxHp = bossHpForDiff(currentFight.difficulty || save.difficulty);
      // Огромным Дима бывает только на своём уровне башни (последний этаж);
      // в случайном бою, аркаде и по сети он обычного размера.
      if (!currentFight.random && bChar === BOSS_ID && currentFight.level === TOWER.length - 1) {
        bot.sizeMul = BOSS_SCALE;
      }
    }
    if (mode === 'net') {
      // Схватка по сети: равные условия без прокачки
      player.dmgBonus = 0; player.maxHp = 100; player.superAllowed = true;
      bot.dmgBonus = 0; bot.maxHp = 100; bot.superAllowed = true;
    }
    if (mode === 'survive') {
      var wv = currentFight.wave || 1;
      bot.dmgBonus = 2 + wv; bot.maxHp = 100 + wv * 20; bot.superAllowed = true;
    }
    bot.moveSpeed = mode === 'net' ? PLAYER_SPEED : D.speed;
    if (mode === 'daily') {
      var dmod = currentFight.mod;
      if (dmod === 'half') { player.maxHp = 50; player.hp = 50; bot.maxHp = 50; bot.hp = 50; }
      if (dmod === 'slow') { player.moveSpeed *= 0.65; bot.moveSpeed *= 0.65; }
      if (dmod === 'fast') { player.superCdMax = Math.max(1.5, (player.superCdMax || SUPER_COOLDOWN) * 0.5); bot.superCdMax = Math.max(1.5, (bot.superCdMax || SUPER_COOLDOWN) * 0.5); }
      if (dmod === 'superall') { player.superAllowed = true; bot.superAllowed = true; player.superCdMax = 2; bot.superCdMax = 2; }
    }
    matchSettled = (mode === 'train' || mode === 'sandbox'); matchResultInfo = null;
    try { onMatchStart(mode); } catch (e) {}

    Promise.all([player.prepare(), bot.prepare()]).then(function (res) {
      var ok = res[0].every(Boolean) && res[1].every(Boolean);
      if (!ok) {
        var missing = [];
        [player, bot].forEach(function (f) {
          Object.keys(f.videos).forEach(function (k) {
            var v = f.videos[k];
            if (!(v.readyState >= 2 && v.videoWidth > 0)) missing.push(f.def.clips[k].src);
          });
        });
        el.loadNote.textContent = 'Не загрузились видео: ' + missing.join(', ');
        console.error('Видео не загружены:', missing);
      } else {
        el.loadNote.textContent = '';
      }
      resetFx();
      roundNum = 1; pWins = 0; bWins = 0; roundWinner = null;
      resetCombo(); trainDamage = 0;
      player.reset(390, 1);
      bot.reset(890, -1);
      winner = null; overT = 0; countdownT = 1.15; roundT = ROUND_TIME;
      resetBotAI();
      updateNames();
      updateHud();
      if (isTouch) buildTouchLayout(player);
      else buildControls(player);
      el.menu.classList.add('hidden');
      el.result.classList.add('hidden');
      el.hud.classList.remove('hidden');
      el.controls.classList.remove('hidden');
      el.menuBtn.classList.remove('hidden');
      if (isTouch) el.touch.classList.remove('hidden');
      if (el.netSay) el.netSay.classList.toggle('hidden', !(currentFight && currentFight.mode === 'net'));
      el.startBtn.disabled = false;
      el.rematchBtn.disabled = false;
      gameState = 'countdown';
    });
  }

  var matchSettled = true, matchResultInfo = null;
  var currentFight = null;
  var currentScreen = 'main';
  var pathMsgText = '', upgMsgText = '', backTarget = 'main';

  function finishMatch(playerWon) {
    if (matchSettled) return;
    matchSettled = true;
    if (currentFight && currentFight.mode === 'net') { netHostFinish(playerWon); return; }
    var D = curDiff();
    var isCareer = !!(currentFight && currentFight.mode === 'career');
    var isDuel = !!(currentFight && currentFight.mode === 'duel');
    var isSurv = !!(currentFight && currentFight.mode === 'survive');
    var isDaily = !!(currentFight && currentFight.mode === 'daily');
    var isTour = !!(currentFight && currentFight.mode === 'tour');
    var isTeam = !!(currentFight && currentFight.mode === 'team');
    var isArc = !!(currentFight && currentFight.mode === 'arcade');
    var rawDelta = 0;
    var goldGain = 0;
    var surviveWave = 0;
    // Жетоны и золото зарабатываются только в карьере. В аркаде — никаких начислений и штрафов.
    if (isCareer) {
      if (playerWon === true) { rawDelta = D.win; goldGain = Math.round((D.gold || 0) * goldMul()); }
      else if (playerWon === false) rawDelta = D.lose;
    } else if (isDuel) {
      var ub = currentFight.bet || 0, um = currentFight.mult || 2;
      if (playerWon === true) rawDelta = Math.round(ub * um);
    } else if (isDaily) {
      if (playerWon === true) { rawDelta = 15; goldGain = Math.round(60 * goldMul()); }
    } else if (isTeam) {
      if (playerWon === true) goldGain = Math.round(35 * goldMul());
    } else if (isSurv) {
      surviveWave = Math.max(0, (currentFight.wave || 1) - 1);
      goldGain = Math.round(surviveWave * 6 * goldMul());
      if (!save.stats) save.stats = { wins: 0, losses: 0, streak: 0, bestStreak: 0, bestWin: 0, charWins: {} };
      if (surviveWave > (save.stats.survBest || 0)) save.stats.survBest = surviveWave;
    }
    var before = save.coins;
    save.coins = Math.max(0, save.coins + rawDelta);
    if (rawDelta > 0) save.earned = (save.earned || 0) + rawDelta;
    var goldBefore = save.gold;
    if (goldGain > 0) save.gold += goldGain;
    if (isCareer || isArc || isTeam) {
      if (!save.stats) save.stats = { wins: 0, losses: 0, streak: 0, bestStreak: 0, bestWin: 0, matches: 0, charWins: {} };
      var st = save.stats;
      if (playerWon === true) {
        st.wins = (st.wins || 0) + 1;
        st.streak = (st.streak || 0) + 1;
        if (st.streak > (st.bestStreak || 0)) st.bestStreak = st.streak;
        // «Лучший выигрыш» — самая долгая серия побед подряд
        if (st.streak > (st.bestWin || 0)) st.bestWin = st.streak;
        var pcid = (currentFight && currentFight.player) || save.char;
        st.charWins = st.charWins || {};
        st.charWins[pcid] = (st.charWins[pcid] || 0) + 1;
      } else if (playerWon === false) {
        st.losses = (st.losses || 0) + 1;
        st.streak = 0;
      }
    }
    var isRandom = !!(currentFight && currentFight.random);
    var info = { mode: isCareer ? 'career' : (isDuel ? 'duel' : (isDaily ? 'daily' : (isSurv ? 'survive' : (isTour ? 'tour' : (isTeam ? 'team' : 'arcade'))))), won: playerWon, rawDelta: rawDelta, goldGain: goldGain, goldDelta: save.gold - goldBefore,
      delta: save.coins - before, completed: false, nextLevel: null, pathRewards: [], random: isRandom,
      duelName: isDuel ? (currentFight.duelName || '') : '', modName: isDaily ? (currentFight.modName || '') : '', surviveWave: surviveWave };
    if (isCareer && playerWon === true && !isRandom) {
      if (currentFight.level >= TOWER.length - 1) {
        save.career.done = true;
        info.completed = true;
      } else {
        save.career.level = Math.min(TOWER.length - 1, currentFight.level + 1);
        info.nextLevel = save.career.level;
      }
    }
    // Путь к славе: кейсы и золото выдаются по достижении порога заработанных жетонов
    if (isCareer) info.pathRewards = grantPathRewards(true);
    if (isTour) {
      if (!save.tour) save.tour = { active: false, round: 0, opps: [] };
      if (playerWon === true && save.tour.active) {
        save.tour.round = (save.tour.round || 0) + 1;
        if (save.tour.round >= 3) {
          save.tour.active = false; save.tour.champion = true; save.tourChamp = (save.tourChamp || 0) + 1;
          save.inv = save.inv || []; save.inv.push('legendary');
          save.gold = (save.gold || 0) + Math.round(150 * goldMul());
          info.tourChampion = true;
        } else info.tourNext = save.tour.round;
      } else if (playerWon === false) {
        save.tour.active = false; info.tourOut = true;
      }
    }
    if (playerWon === true && (isCareer || isArc || isTeam || isDuel || isDaily) && matchDmgTaken <= 0) { save.noDmgWins = (save.noDmgWins || 0) + 1; info.noDmg = true; }
    try { trialOnWin(info, playerWon, isCareer); } catch (e) {}
    try { saveReplayDone(); } catch (e) {}
    var ttF = tutEnsure();
    if (playerWon === true && !ttF.done && ttF.step === 5 && (isCareer || (currentFight && currentFight.mode === 'arcade'))) {
      ttF.done = true; ttF.step = 6;
      save.gold += 100;
      save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 };
      save.keys.common = (save.keys.common || 0) + 1;
      info.tutDone = true;
      saveNow();
    }
    questAdd('fights');
    if (playerWon === true) questAdd('wins');
    if (isCareer && playerWon === true && !isRandom && !info.completed) {
      info.story = STORY[Math.min(STORY.length - 1, currentFight.level || 0)];
      info.storyScene = currentFight.level + 1;
    }
    if (isCareer && playerWon === true && info.completed) {
      var dlv = save.difficulty;
      if (dlv === 'hard') save.careerHard = 1;
      if (dlv === 'chaos') save.careerChaos = 1;
      info.storyScene = 15;
      if ((dlv === 'hard' || dlv === 'chaos') && save.medalDay !== dayKeyStr()) {
        if (!save.medals) save.medals = { gold: 0, dia: 0 };
        if (dlv === 'chaos') { save.medals.dia = (save.medals.dia || 0) + 1; info.medal = 'dia'; }
        else { save.medals.gold = (save.medals.gold || 0) + 1; info.medal = 'gold'; }
        save.medalDay = dayKeyStr();
        save.medalLog = save.medalLog || [];
        save.medalLog.push({ d: save.medalDay, t: info.medal, m: (currentFight && currentFight.map) || 1, o: currentFight.bot || '' });
        save.dailyCoin = { day: save.medalDay, star: info.medal };
        info.dailyCoin = true; info.dailyStar = info.medal;
      }
      if (save.sr && save.sr.start) {
        var el2 = Math.max(1, Math.round((Date.now() - save.sr.start) / 1000));
        info.srTime = el2;
        if (!save.sr.best || el2 < save.sr.best) { save.sr.best = el2; save.sr.bestSplits = (srRunSplits || []).slice(); }
        save.sr.start = 0; srRunSplits = [];
      }
    }
    matchResultInfo = info;
    addXp(playerWon === true ? 25 : 10);
    checkAchievements();
    saveNow();
    if (isCareer || (currentFight && currentFight.mode === 'arcade')) lbSendScore();
    showResult(playerWon);
    if (info.storyScene != null) { setTimeout(function () { try { showStoryScene(info.storyScene); } catch (e) {} }, 600); }
    if (info.pathRewards.length) {
      pathMsgText = info.pathRewards.join(' ');
      renderPath();
    }
    showNextRevealIfAny();
  }

  function pathNodeReady(i) {
    var pl = pathNodes();
    return i < pl.length && (save.earned || 0) >= pl[i].at;
  }

  // Выдаёт все доступные награды пути (по порядку). silent=true — тихо, при загрузке/бое.
  function grantPathRewards(silent) {
    var out = [];
    var guard = 0;
    while (guard++ < 500 && pathNodeReady(save.path.index)) {
      var idx = save.path.index;
      var node = pathNodes()[idx];
      if (node.type === 'chest') {
        save.inv.push(node.chest);
        out.push(CHESTS[node.chest].name + ' — в инвентарь!');
      } else {
        var ga = Math.round(node.amount * (isWeekend() ? 2 : 1) * goldMul());
        save.gold += ga;
        out.push('+' + ga + ' золота (путь)!' + (isWeekend() ? ' [×2 выходные]' : ''));
      }
      save.path.index = idx + 1;
    }
    if (out.length) { saveNow(); if (typeof Sfx.reward === 'function') Sfx.reward(); }
    return out;
  }

  function resetCombo() {
    comboCount = 0;
    comboTimer = 0;
  }

  function resetFx() {
    fx = { sparks: [], texts: [], shake: { t: 0, mag: 0 } };
  }

  function beginRound() {
    resetFx();
    try { arenaReset(); } catch (e) {}
    player.reset(390, 1);
    bot.reset(890, -1);
    winner = null; roundWinner = null; overT = 0; countdownT = 1.15; roundT = ROUND_TIME;
    resetCombo();
    if (net) net.remoteBlock = false;
    resetBotAI();
    el.result.classList.add('hidden');
    el.menuBtn.classList.remove('hidden');
    if (isTouch) el.touch.classList.remove('hidden');
    updateHud();
    gameState = 'countdown';
  }

  function endRound() {
    if (currentFight && currentFight.mode === 'survive') {
      if (bot.hp <= 0 && player.hp > 0) { surviveNextWave(); return; }
      roundWinner = bot; gameState = 'over'; overT = 0;
      try { Sfx.ko(); } catch (e) {}
      finishMatch(false);
      return;
    }
    roundWinner = player.hp > 0 ? player : (bot.hp > 0 ? bot : null);
    if (roundWinner === player) pWins++;
    else if (roundWinner === bot) bWins++;
    if (currentFight && currentFight.mode === 'team') { if (roundWinner === player) pWins = 2; else if (roundWinner === bot) bWins = 2; }
    winner = roundWinner;
    gameState = 'roundover';
    overT = 0;
    Sfx.ko();
    if (roundWinner === player) setTimeout(Sfx.win, 380);
    try { Sfx.applause(); } catch (e) {}
    var finRound = (pWins >= 2 || bWins >= 2);
    setBanner(finRound ? 'КАЛБАСНОЕ ДОБИВАНИЕ!' : 'КАЛБАС!');
    updateHud();
  }

  function endRoundTime() {
    roundT = 0;
    var pr = player.hp / Math.max(1, player.maxHp || 100);
    var br = bot.hp / Math.max(1, bot.maxHp || 100);
    if (Math.abs(pr - br) < 0.0005) {
      roundWinner = null;
      winner = null;
    } else {
      roundWinner = pr > br ? player : bot;
      if (roundWinner === player) pWins++;
      else bWins++;
      winner = roundWinner;
    }
    gameState = 'roundover';
    overT = 0;
    Sfx.ko();
    if (roundWinner === player) setTimeout(Sfx.win, 380);
    setBanner(roundWinner === player ? 'ВРЕМЯ! ПОБЕДА' : (roundWinner === bot ? 'ВРЕМЯ! ПОРАЖЕНИЕ' : 'ВРЕМЯ! НИЧЬЯ'));
    updateHud();
  }

  function returnToMenu() {
    if (gameState === 'menu' || gameState === 'loading') return;
    // бой брошен вручную (Esc / «В меню»): в карьере это считается за проигрыш
    var abandoned = false;
    var wasNetMode = !!(currentFight && currentFight.mode === 'net');
    if (wasNetMode) {
      if (!matchSettled) {
        if (!net.payoutDone) { net.payoutDone = true; save.coins += net.bet; saveNow(); }
        netSend({ t: 'bye' });
      }
      netDisconnect();
    }
    if (!matchSettled && currentFight && currentFight.mode === 'career') {
      abandoned = true;
      finishMatch(false);
    }
    matchSettled = true;
    destroyFighterVideos(player);
    destroyFighterVideos(bot);
    player = null; bot = null; winner = null; roundWinner = null;
    keys.clear();
    btnHold.left = false; btnHold.right = false;
    touchHold.left = false; touchHold.right = false;
    resetFx();
    resetCombo();
    setBanner('');
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.menuBtn.classList.add('hidden');
    el.result.classList.add('hidden');
    if (el.netSay) el.netSay.classList.add('hidden');
    if (isTouch) el.touch.classList.add('hidden');
    try { hideMatchExtras(); } catch (e) {}
    replayBuf = null;
    el.menu.classList.remove('hidden');
    el.loadNote.textContent = '';
    el.startBtn.disabled = false;
    el.rematchBtn.disabled = false;
    gameState = 'menu';
    try { Sfx.startMusic('menu'); } catch (e) {}
    var back = 'arcade';
    if (currentFight) {
      if (currentFight.mode === 'career') back = 'career';
      else if (currentFight.mode === 'train') back = 'train';
      else if (currentFight.mode === 'net') back = 'net';
      else if (currentFight.mode === 'team') back = 'team';
      else if (currentFight.mode === 'sandbox') back = 'sandbox';
    }
    if (currentFight && currentFight.mode === 'career' && abandoned) back = 'career';
    currentFight = null;
    showScreen(back);
  }

  /* ---------------- Update ---------------- */
  function update(dt) {
    if (gameState === 'paused') return;
    var realDt = dt;
    if (hitstopT > 0) { hitstopT -= realDt; if (hitstopT < 0) hitstopT = 0; dt = 0; }
    if (slowmoT > 0) { slowmoT -= realDt; if (slowmoT < 0) slowmoT = 0; dt = dt * 0.35; }
    if (fx.shake.t > 0) { fx.shake.t -= dt; if (fx.shake.t <= 0) fx.shake.mag = 0; }
    for (var i = 0; i < fx.sparks.length; i++) fx.sparks[i].t += dt;
    fx.sparks = fx.sparks.filter(function (s) { return s.t < s.life; });
    for (var j = 0; j < fx.texts.length; j++) fx.texts[j].t += dt;
    fx.texts = fx.texts.filter(function (t) { return t.t < t.life; });

    if (!player || !bot) return;
    if (netIsFightGuest()) { netGuestTick(dt); return; }

    if (gameState === 'countdown') {
      countdownT -= dt;
      if (countdownT <= 0.45) setBanner('БОЙ!');
      else {
        var cdMode = currentFight && currentFight.mode;
        setBanner(cdMode === 'train' ? 'ТРЕНИРОВКА' : (cdMode === 'sandbox' ? 'ПЕСОЧНИЦА' : (cdMode === 'team' ? 'КОМАНДНЫЙ БОЙ' : ('РАУНД ' + roundNum))));
      }
      player.update(dt, bot, 0);
      bot.update(dt, player, 0);
      if (countdownT <= 0) { gameState = 'fight'; setBanner(''); }
    } else if (gameState === 'fight') {
      var netHostNow = netIsFightHost();
      var isTrain = !!(currentFight && currentFight.mode === 'train');
      var isSandbox = !!(currentFight && currentFight.mode === 'sandbox');
      var hotseat = !!(currentFight && currentFight.hotseat);
      if (!netHostNow && !isTrain && !hotseat && !isSandbox) botThink(dt);
      var blockNow = isBlockHeld();
      player.guarding = !!(blockNow && player.grounded && (player.state === 'idle' || player.state === 'walk'));
      if (netHostNow) bot.guarding = !!(net.remoteBlock && bot.grounded && (bot.state === 'idle' || bot.state === 'walk'));
      else if (hotseat) bot.guarding = !!(keys.has('ArrowDown') && bot.grounded && (bot.state === 'idle' || bot.state === 'walk'));
      else if (!(currentFight && currentFight.mode === 'net')) bot.guarding = false;
      var pm = player.guarding ? 0 : getPlayerMove();
      matchT += dt;
      var slowP = arenaOnPuddle(player);
      var spdP0 = player.moveSpeed; if (slowP) player.moveSpeed = spdP0 * 0.55;
      player.update(dt, bot, pm);
      if (slowP) player.moveSpeed = spdP0;
      if (tutActive()) {
        var ttU = tutEnsure();
        if (ttU.step === 0 && pm !== 0) tutNext();
        else if (ttU.step === 1 && player.guarding) tutNext();
        if (tutEnsure().step < 5) setBanner(TUT_STEPS[tutEnsure().step].hint);
      }
      var bm = (bot.state === 'idle' || bot.state === 'walk') ? (netHostNow ? net.remoteMove : (hotseat ? hotBotMove() : botAI.move)) : 0;
      if (bot.guarding || bot.isBag) bm = 0;
      var slowB0 = arenaOnPuddle(bot);
      var spdB0 = bot.moveSpeed; if (slowB0) bot.moveSpeed = spdB0 * 0.55;
      bot.update(dt, player, bm);
      if (slowB0) bot.moveSpeed = spdB0;
      resolveOverlap();
      if (currentFight && currentFight.mode === 'team') teamUpdate(dt);
      arenaUpdate(dt);
      replayCapture(dt);
      if (bot && bot.charId === BOSS_ID && !bot.phase2 && bot.maxHp > 0 && bot.hp > 0 && bot.hp <= bot.maxHp * 0.5) bossRage();
      if (comboCount > 0) {
        comboTimer += dt;
        if (comboTimer > COMBO_DROP_TIME) { comboCount = 0; comboTimer = 0; }
      }
      if (isSandbox) { player.hp = player.maxHp; bot.hp = bot.maxHp; }
      if ((currentFight && currentFight.mode === 'team') && teamCheckKO()) { /* вышла замена */ }
      else if (!isTrain && !isSandbox) {
        if (player.hp <= 0 || bot.hp <= 0) endRound();
        else if (gameState === 'fight') {
          roundT -= dt;
          if (roundT <= 0) endRoundTime();
        }
      }
    } else if (gameState === 'roundover') {
      overT += dt;
      player.update(dt, bot, 0);
      bot.update(dt, player, 0);
      resolveOverlap();
      if (roundWinner && overT > 0.55 && roundWinner.state !== 'victory') {
        roundWinner.state = 'victory';
        roundWinner.attack = null;
        roundWinner.vx = 0; roundWinner.vy = 0; roundWinner.y = 0; roundWinner.grounded = true;
        var vd = roundWinner.def.victory;
        roundWinner.playClip(vd.clip, {
          mode: 'victoryloop', startFrame: vd.start,
          loopStartFrame: vd.loopStart, loopEndFrame: vd.loopEnd, rate: vd.rate || 1
        });
      }
      if (overT > 2.4) {
        if (pWins >= 2 || bWins >= 2) {
          gameState = 'over';
          overT = 0;
          winner = pWins > bWins ? player : bot;
          finishMatch(winner === player);
        } else if (!roundWinner) {
          beginRound();
        } else if (roundNum >= 3) {
          gameState = 'over';
          overT = 0;
          winner = pWins > bWins ? player : (bWins > pWins ? bot : null);
          finishMatch(winner === player ? true : (winner === bot ? false : null));
        } else {
          roundNum++;
          beginRound();
        }
      }
    } else if (gameState === 'over') {
      overT += dt;
      player.update(dt, bot, 0);
      bot.update(dt, player, 0);
      resolveOverlap();
    }

    if (player) player.updateVisual();
    if (bot) bot.updateVisual();
    if (player && bot && gameState !== 'menu' && gameState !== 'loading') updateHud();
    if (gameState === 'fight') {
      if (showHitboxesNow()) { try { updateFrameData(); } catch (e) {} }
      if (currentFight && currentFight.mode === 'career' && !currentFight.random) { try { updateGhostHud(); } catch (e) {} }
    }
    if (netIsFightHost()) netHostTick(dt);
  }

  /* ---------------- Render ---------------- */
  function drawBackground() {
    var mapImg = mapImgs[currentMap - 1];
    if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
      var s = Math.max(W / mapImg.width, H / mapImg.height);
      var sw = mapImg.width * s, sh = mapImg.height * s;
      var dx = (W - sw) / 2, dy = H - sh;
      ctx.drawImage(mapImg, dx, dy, sw, sh);
    } else {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#26303f'); g.addColorStop(1, '#10141d');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // лёгкое затемнение по краям и снизу для читаемости бойцов
    var vg = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.25, W / 2, H * 0.52, W * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    var fg = ctx.createLinearGradient(0, GROUND_Y - 120, 0, H);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = fg; ctx.fillRect(0, GROUND_Y - 120, W, H - GROUND_Y + 120);
  }

  function drawFighter(f) {
    if (!f) return;
    if (f.isBag) { drawBag(f); return; }
    var clipInfo = f.def.clips[f.activeKey];
    var v = f.clip ? f.clip.video : null;
    if (!clipInfo || !v) return;
    // Босс Дима Толстяк — крупнее остальных только на своём уровне башни
    var sizeMul = f.sizeMul || 1;
    var k = clipInfo.scale * sizeMul;

    var skn = getSkin(f);
    if (skn && skn.aura) {
      ctx.save();
      var ag = ctx.createRadialGradient(f.x, GROUND_Y - f.y - 130, 10, f.x, GROUND_Y - f.y - 130, 160);
      ag.addColorStop(0, skn.aura + '99'); ag.addColorStop(1, skn.aura + '00');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(f.x, GROUND_Y - f.y - 130, 160, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // тень на полу
    var shScale = 1 - Math.min(0.55, f.y / 300);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND_Y + 6, 56 * shScale * sizeMul, 13 * shScale * sizeMul, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    var py = GROUND_Y - f.y;
    var bobY = 0, tilt = 0;
    if (f.state === 'walk' && !f.def.walk) {
      bobY = -Math.abs(Math.sin(f.walkPhase)) * 7;
      tilt = Math.sin(f.walkPhase) * 0.045;
    } else if (f.state === 'jump') {
      tilt = 0.055 * f.facing;
    }

    var anchorX = clipInfo.cx, anchorY = clipInfo.foot;
    if (clipInfo.track && clipInfo.cxArr && clipInfo.botArr) {
      var fi = Math.floor(v.currentTime * FPS);
      if (fi < 0) fi = 0;
      if (fi > clipInfo.frames - 1) fi = clipInfo.frames - 1;
      if (clipInfo.cxArr[fi] != null) anchorX = clipInfo.cxArr[fi];
      if (clipInfo.botArr[fi] != null) anchorY = clipInfo.botArr[fi];
    }

    ctx.save();
    if (f.state === 'ko') {
      ctx.translate(f.x, GROUND_Y);
      ctx.rotate(-f.facing * 1.45 * f.koAngle);
    } else {
      ctx.translate(f.x, py + bobY);
      if (tilt) ctx.rotate(tilt);
    }
    // направление, в которое клип атакует в оригинале (-1 — влево, +1 — вправо)
    var nativeDir = clipInfo.dir || -1;
    if (f.facing !== nativeDir) ctx.scale(-1, 1);
    // контраст для тёмных (снятых против света) персонажей
    var baseFilter = '';
    if (f.charId === 'motya-spartsmen') baseFilter = 'brightness(1.55) contrast(1.32) saturate(1.2)';
    else if (f.charId === 'super-meloch') baseFilter = 'brightness(1.8) contrast(1.45) saturate(1.2)';
    var skinF = (skn && skn.filter) ? skn.filter : '';
    if (f.flash > 0) {
      ctx.filter = 'brightness(1.7) saturate(1.7) sepia(0.5) hue-rotate(-28deg)' + (baseFilter ? ' ' + baseFilter : '') + (skinF ? ' ' + skinF : '');
    } else if (baseFilter || skinF) {
      ctx.filter = (baseFilter + ' ' + skinF).trim();
    }
    var vw = clipInfo.w, vh = clipInfo.h;
    try {
      var drawable = IS_IOS ? iosKeyedFrame(v, vw, vh) : v;
      ctx.drawImage(drawable, -anchorX * k, -anchorY * k, vw * k, vh * k);
    } catch (e) {}
    ctx.filter = 'none';
    ctx.restore();

    if (f.guarding) {
      var gs = f.sizeMul || 1;
      var gcx = f.x + f.facing * 34 * gs;
      var gcy = GROUND_Y - f.y - 150 * gs;
      var pulse = 0.62 + 0.26 * Math.sin(Date.now() / 110);
      ctx.save();
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(125,211,252,' + pulse.toFixed(3) + ')';
      ctx.fillStyle = 'rgba(56,189,248,0.10)';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(gcx, gcy, 84 * gs, 150 * gs, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFx() {
    for (var i = 0; i < fx.sparks.length; i++) {
      var s = fx.sparks[i];
      var p = s.t / s.life;
      var r = 6 + p * 46;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4 * (1 - p) + 1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.stroke();
      for (var j = 0; j < s.parts.length; j++) {
        var q = s.parts[j];
        var d = q.sp * s.t;
        var px = s.x + Math.cos(q.a) * d;
        var py = s.y + Math.sin(q.a) * d + 140 * s.t * s.t;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, 3.4 * (1 - p) + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (var k = 0; k < fx.texts.length; k++) {
      var t = fx.texts[k];
      var tp = t.t / t.life;
      ctx.save();
      ctx.globalAlpha = 1 - tp * tp;
      ctx.font = 'bold 36px "VCR OSD Mono", Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(t.text, t.x, t.y - tp * 54);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y - tp * 54);
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (fx.shake.t > 0 && fx.shake.mag > 0) {
      ctx.translate((Math.random() - 0.5) * fx.shake.mag * 2, (Math.random() - 0.5) * fx.shake.mag * 2);
    }
    drawBackground();
    try { drawArenaBottom(); } catch (e) {}
    if (bot) drawFighter(bot);
    if (player) drawFighter(player);
    try { drawArenaTop(); } catch (e) {}
    if (showHitboxesNow()) { try { drawHitboxes(); } catch (e) {} }
    drawFx();
    ctx.restore();
  }

  /* ---------------- Main loop ---------------- */
  function frame(ts) {
    requestAnimationFrame(frame);
    var now = ts / 1000;
    var dt = lastTs ? now - lastTs : 0.016;
    lastTs = now;
    if (dt > 0.05) dt = 0.05;
    pollGamepad();
    update(dt);
    render();
  }

  /* ---------------- Меню: экраны, карьера, путь, прокачка ---------------- */
  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function invCount() { return (save.inv || []).length; }

  function refreshCoins() {
    var els = document.querySelectorAll('.coin-num');
    for (var i = 0; i < els.length; i++) els[i].textContent = save.coins;
    var gels = document.querySelectorAll('.gold-num');
    for (var g = 0; g < gels.length; g++) gels[g].textContent = save.gold;
    var n = invCount();
    var label = 'ИНВЕНТАРЬ' + (n ? ' (' + n + ')' : '');
    if (el.toInvBtn) el.toInvBtn.textContent = label;
    if (el.careerInvBtn) el.careerInvBtn.textContent = label;
    var kls = document.querySelectorAll('.key-num');
    for (var qk = 0; qk < kls.length; qk++) { var ks2 = save.keys || {}; kls[qk].textContent = (ks2.common || 0) + '/' + (ks2.rare || 0) + '/' + (ks2.epic || 0) + '/' + (ks2.legendary || 0); }
    var lvs = document.querySelectorAll('.lvl-num');
    for (var ql = 0; ql < lvs.length; ql++) lvs[ql].textContent = xpLevel() + 1;
    var lvl = xpLevel();
    var curXp = save.xp || 0;
    var lo = xpForLevel(lvl), hi = xpForLevel(lvl + 1);
    var pct = hi > lo ? Math.max(0, Math.min(100, Math.round((curXp - lo) / (hi - lo) * 100))) : 0;
    var xf = document.getElementById('xpFill'); if (xf) xf.style.width = pct + '%';
    var xn = document.getElementById('xpNote'); if (xn) xn.textContent = 'УРОВЕНЬ ' + (lvl + 1) + ' · XP ' + (curXp - lo) + '/' + (hi - lo) + (xpMsgText ? ' · ' + xpMsgText : '');
  }
  var questMsgText = '';
  function renderQuests() {
    refreshCoins();
    var q = questEnsure();
    function rows(list, cnt, cl, weekly, box) {
      if (!box) return;
      box.innerHTML = '';
      list.forEach(function (it) {
        var row = document.createElement('div');
        row.className = 'cheat-card';
        var c = document.createElement('div'); c.className = 'cheat-code';
        var cur = Math.min(it.need, cnt[it.key] || 0);
        c.textContent = cl[it.id] ? '✓' : (cur + '/' + it.need);
        var d = document.createElement('div'); d.className = 'cheat-desc';
        d.textContent = it.name + ' — награда: +' + it.gold + ' зол.' + (it.keys ? ' + ' + it.keys + ' ключ' : '');
        row.appendChild(c); row.appendChild(d);
        if (!cl[it.id]) {
          var b = document.createElement('button');
          b.className = 'big-btn small'; b.type = 'button';
          b.textContent = (cnt[it.key] || 0) >= it.need ? 'ЗАБРАТЬ' : 'В ПРОЦЕССЕ';
          b.disabled = (cnt[it.key] || 0) < it.need;
          b.addEventListener('click', function () { questMsgText = questClaim(it.id, weekly); renderQuests(); });
          row.appendChild(b);
        }
        box.appendChild(row);
      });
    }
    rows(QUESTS_D, q.d, q.cd, false, document.getElementById('questDaily'));
    rows(QUESTS_W, q.w, q.cw, true, document.getElementById('questWeekly'));
    var ab = document.getElementById('achList');
    if (ab) {
      ab.innerHTML = '';
      var alist = ACH_LIST.concat([ACH_FULL]);
      var acnt = alist.filter(function (a) { return save.ach && save.ach[a.id]; }).length;
      var ah = document.createElement('div'); ah.className = 'gold-note'; ah.textContent = 'ОТКРЫТО ДОСТИЖЕНИЙ: ' + acnt + ' / ' + alist.length + ' · ПОЛНАЯ КОЛЛЕКЦИЯ: +5000 золота и легендарный ключ!';
      ab.appendChild(ah);
      alist.forEach(function (a) {
        var row = document.createElement('div'); row.className = 'cheat-card';
        var c = document.createElement('div'); c.className = 'cheat-code'; c.textContent = save.ach && save.ach[a.id] ? '✓' : '—';
        var d = document.createElement('div'); d.className = 'cheat-desc'; d.textContent = a.name + ' — награда: +' + a.gold + ' зол.' + (a.key ? (' и ' + keyLabel(a.key)) : '') + ' (выдаётся автоматически)';
        row.appendChild(c); row.appendChild(d); ab.appendChild(row);
      });
    }
    var qm = document.getElementById('questMsg'); if (qm) qm.textContent = questMsgText || '';
  }

  function renderCurrencyNote() {
    if (!el.currencyNote) return;
    if (currencyNoticeText) {
      el.currencyNote.textContent = currencyNoticeText;
      el.currencyNote.classList.remove('hidden');
    } else {
      el.currencyNote.classList.add('hidden');
    }
  }

  function renderDiffUI() {
    var D = curDiff();
    var btns = document.querySelectorAll('.diff-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-diff') === save.difficulty);
    }
    var infos = document.querySelectorAll('.diff-info');
    for (var j = 0; j < infos.length; j++) {
      infos[j].textContent = D.name + ': победа +' + D.win + ' жетонов и +' + (D.gold || 0) + ' золота · проигрыш ' + D.lose + ' жетонов. ' + D.desc;
    }
  }

  function renderCareer() {
    var curLevel = save.career.level;
    var gcEl = document.getElementById('ghostCareer'); if (gcEl) gcEl.textContent = 'ТЕНЬ ЧЕМПИОНА: ' + srBestText();
    el.ladder.innerHTML = '';
    TOWER.forEach(function (id, i) {
      var row = document.createElement('div');
      var cls, st;
      if (save.career.done || i < curLevel) { cls = 'done'; st = '✓ ПРОЙДЕН'; }
      else if (i === curLevel) { cls = 'cur'; st = '▶ БОЙ'; }
      else { cls = 'locked'; st = 'ЗАКРЫТ'; }
      row.className = 'ladder-row ' + cls;
      var isBoss = i === TOWER.length - 1;
      row.innerHTML = '<span class="lvl-num">' + (i + 1) + '</span>' +
        '<span class="lvl-name">' + (isBoss ? 'БИГ БОСС ' : '') + escHtml(charName(id)) + '</span>' +
        '<span class="rar ' + charRarity(id) + '">' + RARITY_NAME[charRarity(id)] + '</span>' +
        '<span class="lvl-st">' + st + '</span>';
      el.ladder.appendChild(row);
    });
    el.careerDoneNote.classList.toggle('hidden', !save.career.done);
    // выбор своего бойца — только открытые
    var ids = save.unlocked.slice();
    // порядок: сначала обычный, потом по редкости/силе
    ids.sort(function (a, b) {
      var ia = TOWER.indexOf(a), ib = TOWER.indexOf(b);
      if (ia === -1) ia = 99; if (ib === -1) ib = 99;
      return ia - ib;
    });
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    fillSelect(el.careerSel, ids, save.char, true);
    el.careerFightBtn.textContent = save.career.done ? 'РЕВАНШ С БОССОМ · КАРТА ' + TOWER.length : 'В БОЙ: УР. ' + (curLevel + 1) + ' / ' + TOWER.length + ' · КАРТА ' + (curLevel + 1);
    el.careerResetBtn.classList.toggle('hidden', !(save.career.done || curLevel > 0));
    if (el.careerPrestigeBtn) {
      el.careerPrestigeBtn.classList.toggle('hidden', !save.career.done);
      el.careerPrestigeBtn.textContent = 'ПРЕСТИЖ ' + (save.prestige || 0) + ' · +' + ((save.prestige || 0) * 10) + '% ЗОЛОТА';
    }
    el.careerNote.textContent = (save.career.done ?
      'Карьера пройдена! Дальше — сколько угодно боёв со СЛУЧАЙНЫМ соперником (жетоны и прогресс пути идут, карта случайная — выбрать её нельзя). Карьеру можно переиграть заново.' :
      'Текущий уровень: ' + charName(TOWER[curLevel]) + ' (' + RARITY_NAME[charRarity(TOWER[curLevel])] + '), карта ' + (curLevel + 1) + ' (в башне у каждого уровня своя карта, за ' + TOWER.length + ' уровней ни одна не повторяется). «СЛУЧАЙНЫЙ БОЙ» — дополнительный бой с любым соперником: жетоны и путь идут, прохождение башни не меняется, карта выпадает случайно и выбрать её нельзя.') +
      ' МЕДАЛИ ЗА КАРЬЕРУ (★): золотых ' + ((save.medals && save.medals.gold) || 0) + ', бриллиантовых ' + ((save.medals && save.medals.dia) || 0) + '. Медаль дают за прохождение башни: на СЛОЖНОМ — золотая ★, на МЕГА ХАОСЕ — бриллиантовая ★ (раз в день). Сегодня: ' + (save.medalDay === dayKeyStr() ? 'медаль уже получена' : 'медали ещё нет') + '. Рейтинговые очки R = 100×жетоны + зол.медали/2 + брил.медали/2 = ' + fmtRating(ratingPoints()) + '. Карточка бойца: ' + charCardText(save.char) + '. Спидран: рекорд ' + (save.sr && save.sr.best ? save.sr.best + ' с' : '—') + '.';
    refreshCoins();
  }

  function renderShop() {
    refreshCoins();
    var box = document.getElementById('shopBody');
    if (!box) return;
    var html = '';
    html += '<div class="scr-subtitle">КЛЮЧИ К КЕЙСАМ · ЦЕНА В ЗОЛОТЕ</div>';
    ['common', 'rare', 'epic', 'legendary'].forEach(function (k) {
      var kp = KEY_PRICE[k] || 5;
      html += '<div class="shop-row"><div class="shop-name">' + keyLabel(k) + ' <b>×' + keyCount(k) + '</b><div class="shop-desc">Цена: ' + kp + ' золота за ключ.</div></div>' +
        '<div class="shop-btns"><button class="big-btn small" type="button" data-buykey="' + k + '" data-n="1">КУПИТЬ · ' + kp + ' ЗОЛ.</button></div></div>';
    });
    html += '<div class="scr-subtitle">КЕЙСЫ · ЦЕНА В ЖЕТОНАХ</div>';
    ['common', 'rare', 'epic', 'legendary'].forEach(function (k) {
      var ch = CHESTS[k];
      html += '<div class="shop-row"><div class="shop-name"><img class="shop-ico" src="' + ch.img + '" alt="">' + ch.name + ' <b>' + (CHEST_PRICE[k] || 0) + ' жет.</b><div class="shop-desc">' + escHtml(ch.desc) + ' Шансы: ' + chestOdds(k) + '.</div></div>' +
        '<div class="shop-btns"><button class="big-btn small" type="button" data-buychest="' + k + '" data-n="1">КУПИТЬ · ' + (CHEST_PRICE[k] || 0) + ' ЖЕТ.</button></div></div>';
    });
    html += '<div class="scr-subtitle">ПЕРСОНАЖИ · ЦЕНА В БРИЛЛИАНТОВЫХ ЗВЁЗДАХ ★</div>';
    var ids = Object.keys(G.characters).sort(function (a, b) {
      var order = { legendary: 0, epic: 1, rare: 2, common: 3 };
      return (order[charRarity(a)] || 9) - (order[charRarity(b)] || 9);
    });
    ids.forEach(function (id) {
      var rar = charRarity(id);
      var price = CHAR_PRICE[rar] || 1;
      var own = isUnlocked(id);
      html += '<div class="shop-row"><div class="shop-name"><img class="shop-ico" src="assets/portraits/' + id + '.png" alt="">' + escHtml(charName(id)) + ' <span class="rar ' + rar + '">' + RARITY_NAME[rar] + '</span><div class="shop-desc">' + starSvg(rar === 'legendary' || rar === 'epic' ? 'dia' : 'gold') + ' ' + price + ' ★ · ' + escHtml(charCardText(id)) + '</div></div>' +
        '<div class="shop-btns">' + (own ? '<span class="shop-owned">✔ ОТКРЫТ</span>' : '<button class="big-btn small" type="button" data-buychar="' + id + '">КУПИТЬ · ' + price + ' ★</button>') + '</div></div>';
    });
    box.innerHTML = html;
    var sm = document.getElementById('shopMsg'); if (sm) sm.textContent = shopMsgText || '';
    var bm = document.getElementById('shopDia'); if (bm) bm.textContent = (save.medals && save.medals.dia) || 0;
  }
  function chestOdds(kind) {
    var c = CHESTS[kind]; if (!c) return '';
    var total = 0; c.drops.forEach(function (d) { total += d.w; });
    var by = {}, order = [];
    c.drops.forEach(function (d) {
      var k = (d.gold != null) ? ('золото ' + d.gold) : (d.keys ? (keyLabel(d.keys) + ' ' + d.kmin + '–' + d.kmax + ' шт.') : (RARITY_NAME[d.char] || d.char));
      if (!by[k]) { by[k] = 0; order.push(k); }
      by[k] += d.w;
    });
    return order.map(function (k) { return k + ' — ' + Math.round(by[k] / total * 100) + '%'; }).join(', ');
  }
  function rerollChest(kind) {
    if (save.coins < 20) { invMsgText = 'Для реролла нужно 20 жетонов.'; renderInv(); return; }
    var inv = save.inv || [];
    var idx = inv.indexOf(kind);
    if (idx === -1) { renderInv(); return; }
    save.coins -= 20;
    var r = Math.random();
    var nk = r < 0.45 ? 'common' : (r < 0.75 ? 'rare' : (r < 0.93 ? 'epic' : 'legendary'));
    inv[idx] = nk;
    saveNow(); refreshCoins();
    invMsgText = 'Реролл: ' + CHESTS[kind].name + ' → ' + CHESTS[nk].name + '.';
    try { Sfx.reward(); } catch (e) {}
    renderInv();
  }
  function rollChest(kind) {
    var c = CHESTS[kind];
    var total = 0;
    c.drops.forEach(function (d) { total += d.w; });
    var r = Math.random() * total, acc = 0, pick = c.drops[0];
    for (var i = 0; i < c.drops.length; i++) {
      acc += c.drops[i].w;
      if (r <= acc) { pick = c.drops[i]; break; }
    }
    var pity = save.pity || 0;
    var isRarePlus = (pick.char === 'rare' || pick.char === 'epic' || pick.char === 'legendary');
    var isKeyDrop = !!pick.keys;
    if (isRarePlus) save.pity = 0;
    else if (kind !== 'common') {
      pity++;
      if (pity >= 20) {
        var gopts = c.drops.filter(function (d) { return d.char === 'rare' || d.char === 'epic' || d.char === 'legendary'; });
        if (gopts.length) { pick = gopts[Math.floor(Math.random() * gopts.length)]; save.pity = 0; } else save.pity = pity;
      } else save.pity = pity;
    }
    if (pick.gold != null) {
      var ggw = Math.round(pick.gold * goldMul());
      save.gold += ggw;
      return { kind: 'gold', amount: ggw, text: '+' + ggw + ' золота!' + (save.pity >= 15 ? ' (гарантия редкого через ' + (20 - save.pity) + ' кейсов)' : '') };
    }
    if (pick.keys) {
      var kn = pick.kmin + Math.floor(Math.random() * (pick.kmax - pick.kmin + 1));
      save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 };
      save.keys[pick.keys] = (save.keys[pick.keys] || 0) + kn;
      return { kind: 'keys', keysKind: pick.keys, amount: kn, text: '+' + kn + ' ' + keyLabel(pick.keys) + '!' };
    }
    var candidates = Object.keys(G.characters).filter(function (id) { return charRarity(id) === pick.char; });
    var id = candidates[Math.floor(Math.random() * candidates.length)];
    var rar = charRarity(id);
    if (isUnlocked(id)) {
      var dup = DUP_GOLD[rar] || 15;
      save.gold += dup;
      return { kind: 'dup', charId: id, gold: dup, text: 'Повтор: ' + charName(id) + ' уже есть → +' + dup + ' золота!' };
    }
    save.unlocked.push(id);
    addXp(50);
    return { kind: 'char', charId: id, text: 'НОВЫЙ ПЕРСОНАЖ: ' + charName(id) + ' (' + RARITY_NAME[rar] + ')!' };
  }

  function renderPath() {
    var cur = save.path.index;
    var earned = save.earned || 0;
    el.pathTrack.innerHTML = '';
    var PL = pathNodes();
    PL.forEach(function (n, i) {
      var chip = document.createElement('div');
      chip.className = 'path-chip ' + (i < cur ? 'done' : (pathNodeReady(i) ? 'cur' : ''));
      chip.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (n.type === 'chest' ? 'КЕЙС' : '+' + n.amount + ' ЗОЛ.') +
        '<span class="num">' + n.at + '</span>';
      el.pathTrack.appendChild(chip);
    });
    el.pathProgress.textContent = 'ЗАРАБОТАНО ЖЕТОНОВ: ' + earned + ' / ' + PL[PL.length - 1].at +
      (cur >= PL.length ? ' · ПУТЬ ПРОЙДЕН!' : ' · ЭТАП ' + (cur + 1) + ' / ' + PL.length) + (save.path.season ? ' · СЕЗОН 2' : ' · СЕЗОН 1');
    el.pathMsg.textContent = pathMsgText || '';
    if (cur >= PL.length) {
      el.pathNodeTitle.textContent = 'ПУТЬ К СЛАВЕ ПРОЙДЕН!';
      el.pathNodeDesc.textContent = 'Все награды сезона собраны. Возвращайся в карьеру за новыми боями!';
      el.pathBoxImg.classList.add('hidden');
      el.pathCoinBig.classList.add('hidden');
      if (!save.path.season) {
        el.pathBtn.classList.remove('hidden');
        el.pathBtn.disabled = false;
        el.pathBtn.textContent = 'НОВЫЙ СЕЗОН — ЗОЛОТАЯ ЛИХОРАДКА';
      } else {
        el.pathBtn.classList.add('hidden');
      }
    } else {
      el.pathBtn.classList.remove('hidden');
      var n = PL[cur];
      var left = Math.max(0, n.at - earned);
      var ready = pathNodeReady(cur);
      if (n.type === 'chest') {
        var ch = CHESTS[n.chest];
        el.pathBoxImg.src = ch.img;
        el.pathBoxImg.classList.remove('hidden');
        el.pathCoinBig.classList.add('hidden');
        el.pathNodeTitle.textContent = ch.name + ' · за ' + n.at + ' заработанных жетонов';
        el.pathNodeDesc.textContent = ch.desc + ' Кейс отправится в инвентарь — открыть его можно в разделе «ИНВЕНТАРЬ». В кейсе выпадает персонаж или золото (слитки), повтор персонажа даёт золото: обычный 15, редкий 25, эпический 45, легендарный 80.';
        el.pathBtn.textContent = ready ? 'ПОЛУЧИТЬ КЕЙС' : 'ЕЩЁ ' + left + ' ЖЕТОНОВ';
      } else {
        el.pathBoxImg.classList.add('hidden');
        el.pathCoinBig.classList.remove('hidden');
        el.pathCoinBig.textContent = '+' + n.amount;
        el.pathNodeTitle.textContent = 'Награда: +' + n.amount + ' золота (слитки) · за ' + n.at + ' заработанных жетонов';
        el.pathNodeDesc.textContent = 'Золото (слитки) нужно для прокачки персонажей в разделе «ПРОКАЧКА». Жетоны за бои на прокачку не тратятся.';
        el.pathBtn.textContent = ready ? 'ЗАБРАТЬ +' + n.amount + ' ЗОЛОТА' : 'ЕЩЁ ' + left + ' ЖЕТОНОВ';
      }
      el.pathBtn.disabled = !ready;
    }
    var curChip = el.pathTrack.querySelector('.path-chip.cur');
    if (curChip && curChip.scrollIntoView) { try { curChip.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
    refreshCoins();
  }

  // Открыть/забрать награду, если порог заработанных жетонов достигнут
  function pathAction() {
    var idx = save.path.index;
    var PL = pathNodes();
    if (idx >= PL.length) {
      if (!save.path.season) { save.path.season = 1; save.path.index = 0; saveNow(); pathMsgText = 'Открыт сезон 2 «ЗОЛОТАЯ ЛИХОРАДКА»!'; renderPath(); }
      return;
    }
    if (!pathNodeReady(idx)) {
      var n = PL[idx];
      pathMsgText = 'Нужно заработать ещё ' + (n.at - (save.earned || 0)) + ' жетонов в карьере.';
      renderPath();
      return;
    }
    var out = grantPathRewards(true);
    pathMsgText = out.join(' ');
    renderPath();
    showNextRevealIfAny();
  }

  function upgradeSpent(id) {
    var u = getUpg(id);
    var s = 0;
    ['dmg', 'hp', 'super', 'speed', 'def'].forEach(function (k) { s += (u[k] || 0) * (UPGRADE_BASE[k] || 0); });
    return Math.round(s * (RARITY_FACTOR[charRarity(id)] || 1));
  }

  function renderUpgrade() {
    var ids = save.unlocked.slice();
    ids.sort(function (a, b) {
      var ia = TOWER.indexOf(a), ib = TOWER.indexOf(b);
      if (ia === -1) ia = 99; if (ib === -1) ib = 99;
      return ia - ib;
    });
    // Прокачивается только один выбранный боец (save.char) — экран всегда открывается на нём
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    fillSelect(el.upgSel, ids, save.char, true);
    var id = save.char;
    var rar = charRarity(id);
    var u = getUpg(id);
    var wk = isWeekend();
    var cdText = u.super ? ((SUPER_COOLDOWN - Math.max(0, Math.min(2, u.super - 1))) + ' с') : 'закрыт';
    el.upgInfo.innerHTML = '<b>' + escHtml(charName(id)) + '</b> · ' + RARITY_NAME[rar] +
      ' · HP ' + (100 + u.hp * 20) + ' · урон +' + u.dmg + ' · супер ' + cdText +
      ' · скорость +' + (u.speed * 2) + '% · защита +' + (u.def * 2) + '%' +
      (wk ? ' · СКИДКА ВЫХОДНЫХ −25%' : '') +
      (RARITY_FACTOR[rar] !== 1 ? ' · цены ×' + String(RARITY_FACTOR[rar]).replace('.', ',') : '');

    function setRow(stateEl, btnEl, cur, max, kind, fmt) {
      if (!stateEl || !btnEl) return;
      stateEl.textContent = fmt(cur, max);
      if (cur >= max) { btnEl.textContent = 'МАКС.'; btnEl.disabled = true; return; }
      var cost = upgradeCost(id, kind);
      btnEl.textContent = 'КУПИТЬ · ' + cost + ' ЗОЛ.';
      btnEl.disabled = save.gold < cost;
    }
    setRow(el.upgDmgState, el.upgDmgBtn, u.dmg, UPGRADE_MAX.dmg, 'dmg', function (c, m) { return 'Урон +' + c + ' (макс. ' + m + ')'; });
    setRow(el.upgHpState, el.upgHpBtn, u.hp, UPGRADE_MAX.hp, 'hp', function (c, m) { return '+20 HP ×' + c + ' (макс. ' + m + ')'; });
    setRow(el.upgSuperState, el.upgSuperBtn, u.super, UPGRADE_MAX.super, 'super', function (c, m) { return c >= m ? 'кулдаун 3 с' : (c === 0 ? 'не открыт' : 'кулдаун ' + (SUPER_COOLDOWN - (c - 1)) + ' с'); });
    setRow(document.getElementById('upgSpeedState'), document.getElementById('upgSpeedBtn'), u.speed, UPGRADE_MAX.speed, 'speed', function (c, m) { return 'Скорость +' + (c * 2) + '% (макс. ' + m + ')'; });
    setRow(document.getElementById('upgDefState'), document.getElementById('upgDefBtn'), u.def, UPGRADE_MAX.def, 'def', function (c, m) { return 'Защита −' + (c * 2) + '% урона (макс. ' + m + ')'; });
    el.upgMsg.textContent = upgMsgText || '';
    var rb = document.getElementById('upgResetBtn');
    if (rb) {
      var spent = upgradeSpent(id);
      rb.disabled = spent <= 0;
      rb.textContent = 'СБРОСИТЬ ПРОКАЧКУ (+' + Math.round(spent * 0.5) + ' ЗОЛ.)';
    }
    refreshCoins();
  }

  function resetUpgrades() {
    var id = save.char;
    if (!id || !G.characters[id]) { return; }
    var spent = upgradeSpent(id);
    if (spent <= 0) { upgMsgText = 'У этого бойца нечего сбрасывать.'; renderUpgrade(); return; }
    var back = Math.round(spent * 0.5);
    delete save.upgrades[id];
    save.gold += back;
    saveNow();
    upgMsgText = 'Прокачка ' + charName(id) + ' сброшена: возвращено ' + back + ' золота (50%).';
    renderUpgrade();
  }

  function buyUpgrade(kind) {
    var id = save.char;
    if (!id || !G.characters[id] || !isUnlocked(id)) { upgMsgText = 'Персонаж не открыт.'; renderUpgrade(); return; }
    var u = getUpg(id);
    if (u[kind] >= UPGRADE_MAX[kind]) { upgMsgText = 'Уже максимальный уровень.'; renderUpgrade(); return; }
    var cost = upgradeCost(id, kind);
    if (save.gold < cost) { upgMsgText = 'Не хватает золота: нужно ' + cost + '. У тебя ' + save.gold + '.'; renderUpgrade(); return; }
    save.gold -= cost;
    u[kind]++;
    if (u.super > UPGRADE_MAX.super) u.super = UPGRADE_MAX.super;
    save.upgrades[id] = u;
    saveNow();
    var msg = {
      dmg: 'урон +1', hp: 'здоровье +20',
      super: u.super === 1 ? 'супер-удар открыт (кулдаун 5 с)' : ('кулдаун супера: ' + (SUPER_COOLDOWN - (u.super - 1)) + ' с'),
      speed: 'скорость +2%', def: 'защита: −' + (u.def * 2) + '% входящего урона'
    };
    upgMsgText = charName(id) + ': ' + msg[kind] + ' за ' + cost + ' золота.';
    try { Sfx.reward(); } catch (e) {}
    renderUpgrade();
  }

  /* ---------------- Рейтинг ---------------- */
  function renderRating() {
    refreshCoins();
    var st = save.stats || {};
    var alb = document.getElementById('medalAlbum');
    if (alb) {
      var log = save.medalLog || [];
      var lginfo = leagueInfo(ratingPoints());
      var aheader = '<div class="league-badge" style="border-color:' + lginfo.color + '">ЛИГА: <b>' + lginfo.name + '</b> · сезон ' + bpSeasonNum() + ' · до следующей лиги: ' + (lginfo.next ? (lginfo.next - Math.floor(ratingPoints())) + ' R' : 'максимум') + '</div>';
      aheader += '<div class="medal-day gold">' + starSvg('gold') + '<span>ЗВЕЗДА ДНЯ: ' + ((save.dailyCoin && save.dailyCoin.day === dayKeyStr()) ? (save.dailyCoin.star === 'dia' ? 'бриллиантовая' : 'золотая') : 'ещё не получена') + ' · КАРТА ДНЯ ' + dayCardNum() + '</span></div>';
      if (!log.length) alb.innerHTML = aheader + '<div class="inv-empty">Пока звёзд нет. Получай медали за карьеру на СЛОЖНОМ (золотые) и МЕГА ХАОСЕ (бриллиантовые) — они появятся здесь.</div>';
      else {
        var ah = aheader;
        for (var ai = log.length - 1; ai >= 0; ai--) {
          var ee = log[ai] || {};
          var dd = String(ee.d || '').split('-');
          var ds = dd.length === 3 ? (dd[2] + '.' + dd[1] + '.' + dd[0]) : String(ee.d || '');
          var isDia = ee.t === 'dia';
          ah += '<div class="medal-day ' + (isDia ? 'dia' : 'gold') + '">' + starSvg(isDia ? 'dia' : 'gold') + '<span>' + ds + ' · ' + (isDia ? 'БРИЛЛИАНТОВАЯ' : 'ЗОЛОТАЯ') + ' · КАРТА ' + (ee.m || dayCardNumFor(ee.d)) + '</span></div>';
        }
        alb.innerHTML = ah;
      }
    }
    if (el.ratingMedals) {
      var mg = (save.medals && save.medals.gold) || 0, mb = (save.medals && save.medals.dia) || 0;
      el.ratingMedals.innerHTML =
        '<div class="medal-box rating-box"><div class="medal-icons"><b class="rating-big">' + fmtRating(ratingPoints()) + '</b></div><div class="medal-cap">РЕЙТИНГОВЫЕ ОЧКИ R</div><div class="medal-formula">R = 100×жетоны + золотые/2 + бриллиантовые/2</div></div>' +
        '<div class="medal-box"><div class="medal-icons">' + starSvg('gold') + '<b>' + mg + '</b></div><div class="medal-cap">ЗОЛОТЫЕ МЕДАЛИ · СЛОЖНЫЙ</div></div>' +
        '<div class="medal-box"><div class="medal-icons">' + starSvg('dia') + '<b>' + mb + '</b></div><div class="medal-cap">БРИЛЛИАНТОВЫЕ · МЕГА ХАОС</div></div>';
    }
    if (el.ratingStats) {
      var cells = [
        ['РЕЙТИНГОВЫЕ ОЧКИ R', fmtRating(ratingPoints())],
        ['ЖЕТОНЫ (g)', save.coins || 0],
        ['ЗОЛОТЫЕ МЕДАЛИ (gm)', (save.medals && save.medals.gold) || 0],
        ['БРИЛЛИАНТОВЫЕ МЕДАЛИ (bm)', (save.medals && save.medals.dia) || 0],
        ['ПОБЕД', st.wins || 0],
        ['ПОРАЖЕНИЙ', st.losses || 0],
        ['ПОБЕД ПОДРЯД', st.streak || 0],
        ['ЛУЧШАЯ СЕРИЯ', st.bestStreak || 0],
        ['ЖЕТОНОВ ЗАРАБОТАНО', save.earned || 0],
        ['УРОВЕНЬ АККАУНТА', xpLevel() + 1],
        ['ПРЕСТИЖ', (save.prestige || 0) ? ('★ ' + save.prestige) : 0],
        ['СПИДРАН КАРЬЕРЫ, С', (save.sr && save.sr.best) ? save.sr.best : 0],
        ['ВЫЖИВАНИЕ, ВОЛН', (st.survBest || 0)],
        ['ЛИГА', leagueInfo(ratingPoints()).name],
        ['СЕЗОННЫЙ ПРОПУСК', bpLevel() + ' / 10'],
        ['ДОСТИЖЕНИЯ', achCount() + ' / ' + (ACH_LIST.length + 1)]
      ];
      var html = '';
      for (var i = 0; i < cells.length; i++) {
        html += '<div class="rating-cell"><div class="rating-num">' + escHtml(String(cells[i][1])) + '</div><div class="rating-cap">' + escHtml(cells[i][0]) + '</div></div>';
      }
      el.ratingStats.innerHTML = html;
    }
    if (el.ratingList) {
      el.ratingList.innerHTML = '';
      var cw = (st.charWins && typeof st.charWins === 'object') ? st.charWins : {};
      var rows = Object.keys(cw).filter(function (id) { return G.characters[id] && cw[id] > 0; })
        .sort(function (a, b) { return cw[b] - cw[a]; });
      if (!rows.length) {
        var empty = document.createElement('div');
        empty.className = 'inv-empty';
        empty.textContent = 'Пока пусто: выиграй бой в карьере или аркаде — и боец появится в рейтинге.';
        el.ratingList.appendChild(empty);
      } else {
        for (var r = 0; r < rows.length; r++) {
          var id = rows[r];
          var card = document.createElement('div');
          card.className = 'cheat-card';
          var c = document.createElement('div');
          c.className = 'cheat-code'; c.textContent = '#' + (r + 1);
          var d = document.createElement('div');
          d.className = 'cheat-desc'; d.textContent = charName(id) + ' — побед: ' + cw[id];
          card.appendChild(c); card.appendChild(d);
          el.ratingList.appendChild(card);
        }
      }
    }
    lbRenderBoard();
    lbSendScore();
    lbLoadBoard(false);
  }

  function resetRating() {
    save.stats = { wins: 0, losses: 0, streak: 0, bestStreak: 0, bestWin: 0, charWins: {} };
    saveNow();
    renderRating();
  }

  /* ---------------- Глобальный рейтинг всех игроков (dreamlo.com) ---------------- */
  // Бесплатный лидерборд-сервис dreamlo.com: запись — через private-код, чтение — через public-код.
  // Отправка идёт GET-запросом картинки (без CORS), чтение — XHR (сервер отдаёт CORS *).
  // На https-хостинге браузер блокирует http-запросы к dreamlo (mixed content) — идём через HTTPS-прокси.
  function lbHttpsUrl(url) {
    try {
      if (location.protocol === 'https:') return 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url);
    } catch (e) {}
    return url;
  }
  var LB_URL = 'http://dreamlo.com/lb/';
  var LB_PUBLIC = '6b2997ff8f40bb1b94eb34da';
  var LB_PRIVATE = '9zK-7kfGG0i7lR2wo5OIZA4H7xuGM7tk2XKzo9dmypXQ';
  var globalBoard = { state: 'idle', entries: [], loadedAt: 0 };
  var globalMsgText = '';
  var lbSendTimer = 0, lbLastSent = '', lbLastLoadAt = 0, lbMsgStamp = 0;

  function lbNick() {
    if (!save.nick) {
      save.nick = 'Боец' + (1000 + Math.floor(Math.random() * 9000));
      saveNow();
    }
    return save.nick;
  }

  // ---------- Фильтр мата и оскорблений для ников ----------
  // Нормализуем строку: латинские двойники → кириллица, цифры/символы → буквы,
  // убираем всё лишнее, сжимаем повторы. Затем ищем запрещённые корни.
  var NICK_BAD_RU = ['хуй','хуе','хуё','хуя','пизд','бля','бляд','блят','еба','ебал','ебан','ебет','ебёт','ебут','ебыр','сука','суки','суч','мудак','мудил','долбоеб','долбоёб','залуп','гандон','гондон','пидор','пидар','пидр','шлюх','манда','говн','срака','срать','секс','педик','педик','гомик','нацист','гитлер','свастик','калбасн','негр', 'нигг', 'нигер', 'нигга', 'негра', 'черномаз', 'хуй', 'хуя', 'хуе', 'хуё', 'хую', 'хуи', 'пизд', 'пизж', 'писд', 'бляд', 'блят',
    'ебал', 'ебан', 'ебат', 'ебаш', 'ебарь', 'ебуч', 'ебля', 'ебли', 'еблю', 'ебло', 'ебёт', 'еби', 'ебись', 'ебок', 'ебы',
    'уеб', 'заебу', 'наебу', 'выебу', 'отебу', 'ебусь',
    'ёб', 'долбоеб', 'долбаеб', 'далбаеб', 'муда', 'муди', 'мудя', 'мудо', 'мудл', 'гандон', 'гондон', 'гандош', 'залуп',
    'мандавош', 'пидор', 'пидар', 'пидр', 'педик', 'педерас', 'педир', 'шлюх', 'шалав', 'проститут',
    'сука', 'сучк', 'сучон', 'сучь', 'херн', 'херов', 'нахер'];
  var NICK_BAD_EN = ['fuck','fck','shit','bitch','cunt','nigg','nigga','dick','cock','pussy','whore','slut','fag','faggot','rape','kike','spic','chink','retard','hitler','nazi','fuck', 'fuk', 'fck', 'phuck', 'shit', 'bitch', 'btch', 'cunt', 'whore', 'slut', 'pussy', 'dick', 'porn',
    'nigg', 'negr', 'negro', 'negath', 'fag', 'asshole', 'wank',
    'huy', 'xuy', 'blyat', 'blyad', 'pizd', 'pisd', 'ebal', 'ebat', 'eban', 'ebash', 'ebuch', 'eblan', 'zaeb', 'naeb', 'ueb',
    'suka', 'mudak', 'mudil', 'pidor', 'pidar', 'peder', 'gandon', 'gondon', 'zalup', 'dolboeb', 'dolbaeb'];

  function nickProfane(raw) {
    var s0 = String(raw == null ? '' : raw).toLowerCase();
    // 1) кириллическая нормализация: латинские двойники → кириллица, цифры/символы → буквы
    var lat = { 'a': 'а', 'b': 'б', 'c': 'с', 'e': 'е', 'h': 'х', 'k': 'к', 'm': 'м', 'o': 'о', 'p': 'р', 't': 'т', 'x': 'х', 'y': 'у', 'u': 'у', '0': 'о', '1': 'и', '3': 'з', '4': 'ч', '5': 'с', '6': 'б', '7': 'т', '8': 'в', '@': 'а', '$': 'с', '!': 'и' };
    var cyr0 = '';
    for (var i = 0; i < s0.length; i++) { var ch = s0.charAt(i); cyr0 += (lat[ch] || ch); }
    cyr0 = cyr0.replace(/[^а-яё]/g, '');
    // исключения: где корень мата случайно встречается в обычном слове
    cyr0 = cyr0.replace(/чебур/g, '').replace(/греб/g, '').replace(/скреб/g, '');
    var cyr = cyr0.replace(/(.)\1+/g, '$1');
    if (cyr === 'бля' || cyr0 === 'бля' || cyr === 'манда' || cyr0 === 'манда') return true;
    for (var a = 0; a < NICK_BAD_RU.length; a++) {
      if (cyr.indexOf(NICK_BAD_RU[a]) !== -1 || cyr0.indexOf(NICK_BAD_RU[a]) !== -1) return true;
    }
    // 2) латинская нормализация (английский мат и русский мат латиницей)
    var en0 = s0.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/@/g, 'a').replace(/\$/g, 's').replace(/!/g, 'i');
    en0 = en0.replace(/[^a-z]/g, '');
    var en = en0.replace(/(.)\1+/g, '$1');
    for (var b = 0; b < NICK_BAD_EN.length; b++) {
      if (en.indexOf(NICK_BAD_EN[b]) !== -1 || en0.indexOf(NICK_BAD_EN[b]) !== -1) return true;
    }
    return false;
  }

  // Проверка ника: пусто / коротко / запрещённые знаки / мат.
  function nickCheck(raw) {
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return { ok: false, nick: '', msg: 'Впиши ник — без ника в игру нельзя.' };
    var n = lbCleanNick(text);
    if (n.length < 2) return { ok: false, nick: n, msg: 'Ник — от 2 до 16 символов, без * / \\ ? # % + = и подобных знаков.' };
    if (nickProfane(n)) return { ok: false, nick: n, msg: 'Такой ник нельзя: маты и оскорбления запрещены. Придумай другой.' };
    return { ok: true, nick: n, msg: '' };
  }

  function lbCleanNick(v) {
    var n = String(v == null ? '' : v).replace(/[*\/\\?&#%+=]/g, '').replace(/\s+/g, ' ').trim();
    if (n.length > 16) n = n.slice(0, 16);
    return n;
  }

  function lbParse(data) {
    var lb = data && data.dreamlo && data.dreamlo.leaderboard;
    var e = lb && lb.entry;
    if (!e) return [];
    if (!(e instanceof Array)) e = [e];
    var out = [];
    for (var i = 0; i < e.length; i++) {
      var x = e[i] || {};
      out.push({ name: String(x.name || ''), score: parseInt(x.score, 10) || 0, seconds: parseInt(x.seconds, 10) || 0, text: String(x.text || '') });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  // Отправка своего результата (всего побед) в общий рейтинг.
  // dreamlo для одного ника хранит лучший результат — с каждой новой победой отправляем новое число.
  function lbSendScore() {
    if (!save.stats) return;
    var rpts = ratingPoints();
    if (!(rpts > 0) && !(save.stats.wins > 0)) return;
    if (lbSendTimer) clearTimeout(lbSendTimer);
    lbSendTimer = setTimeout(function () {
      lbSendTimer = 0;
      var name = lbNick();
      var wins = save.stats.wins || 0;
      var ser = save.stats.bestStreak || 0;
      var score10 = Math.round(ratingPoints() * 10);
      var key = name + '|' + score10 + '|' + ser + '|' + wins;
      if (key === lbLastSent) return;
      lbLastSent = key;
      var plat = '';
      try { plat = netHasAndroid() ? '' : ' · веб'; } catch (e) {}
      var url = LB_URL + LB_PRIVATE + '/add/' + encodeURIComponent(name) + '/' + score10 + '/' + ser + '/' + encodeURIComponent('побед ' + wins + ' · серия ' + ser + plat);
      var img = new Image();
      img.onload = img.onerror = function () { img.onload = img.onerror = null; };
      img.src = lbHttpsUrl(url);
    }, 1200);
  }

  function lbRenderBoard() {
    if (el.lbNickInput && document.activeElement !== el.lbNickInput) el.lbNickInput.value = lbNick();
    if (el.globalMsg) el.globalMsg.textContent = globalMsgText || '';
    if (!el.globalList) return;
    el.globalList.innerHTML = '';
    var list = globalBoard.entries || [];
    if (!list.length) {
      if (globalBoard.state === 'ok') {
        var empty = document.createElement('div');
        empty.className = 'inv-empty';
        empty.textContent = 'Пока в глобальном рейтинге никого. Выиграй бой — и твой ник появится здесь.';
        el.globalList.appendChild(empty);
      }
      return;
    }
    var me = String(save.nick || '').toLowerCase();
    for (var i = 0; i < list.length && i < 30; i++) {
      var en = list[i];
      var isMe = en.name.toLowerCase() === me;
      var card = document.createElement('div');
      card.className = 'cheat-card' + (isMe ? ' lb-me' : '');
      var c = document.createElement('div');
      c.className = 'cheat-code'; c.textContent = '#' + (i + 1);
      var d = document.createElement('div');
      d.className = 'cheat-desc';
      var lg2 = leagueInfo(en.score / 10);
      d.textContent = en.name + (isMe ? ' (ты)' : '') + ' [' + lg2.name + '] — рейтинг: ' + fmtRating(en.score / 10) + ' очк.' + (en.text ? ' · ' + en.text : (en.seconds > 0 ? ' · серия: ' + en.seconds : ''));
      card.appendChild(c); card.appendChild(d);
      el.globalList.appendChild(card);
    }
  }

  function lbLoadBoard(force) {
    var now = Date.now();
    if (globalBoard.state === 'loading') return;
    if (!force && now - lbLastLoadAt < 4000) return;
    lbLastLoadAt = now;
    var startedAt = now;
    globalBoard.state = 'loading';
    globalMsgText = 'Загружаем глобальный рейтинг…';
    lbRenderBoard();
    var xhr = new XMLHttpRequest();
    var done = false;
    function fail(msg) {
      if (done) return;
      done = true;
      globalBoard.state = 'err';
      if (lbMsgStamp <= startedAt) globalMsgText = msg || 'Не удалось загрузить глобальный рейтинг. Нужен интернет — проверь подключение и нажми «ОБНОВИТЬ».';
      lbRenderBoard();
    }
    try {
      xhr.open('GET', lbHttpsUrl(LB_URL + LB_PUBLIC + '/json?t=' + now), true);
      xhr.timeout = 9000;
      xhr.onload = function () {
        if (done) return;
        var txt = String(xhr.responseText || '');
        if (txt.indexOf('SAME REQUEST') !== -1) { fail('Сервис рейтинга просит подождать секунду — нажми «ОБНОВИТЬ» ещё раз.'); return; }
        if (xhr.status !== 200 || txt.indexOf('ERROR') === 0) { fail(); return; }
        try {
          globalBoard.entries = lbParse(JSON.parse(txt));
        } catch (e) { fail(); return; }
        done = true;
        globalBoard.state = 'ok';
        globalBoard.loadedAt = Date.now();
        if (lbMsgStamp <= startedAt) globalMsgText = globalBoard.entries.length ? '' : 'Пока в глобальном рейтинге никого — сыграй бой и стань первым!';
        lbRenderBoard();
      };
      xhr.onerror = function () { fail(); };
      xhr.ontimeout = function () { fail('Сервис рейтинга не ответил. Проверь интернет и нажми «ОБНОВИТЬ».'); };
      xhr.send();
    } catch (e) { fail(); }
  }

  function lbSaveNick() {
    var res = nickCheck(el.lbNickInput ? el.lbNickInput.value : '');
    if (!res.ok) {
      globalMsgText = res.msg;
      lbMsgStamp = Date.now();
      lbRenderBoard();
      return;
    }
    var n = res.nick;
    if (n !== save.nick) {
      save.nick = n;
      saveNow();
      lbLastSent = '';
      globalMsgText = 'Ник сохранён: ' + n + '. Результат отправляется в глобальный рейтинг…';
      lbRenderBoard();
      lbSendScore();
      lbLastLoadAt = 0;
      lbLoadBoard(true);
    } else {
      globalMsgText = 'Ник не изменился.';
      lbRenderBoard();
    }
  }

  // ---------- Вход в игру: без ника не пускаем ----------
  var nickGateMsg = '';

  function nickRequired() {
    if (!save.nick) return true;
    return !nickCheck(save.nick).ok;
  }

  function openNickGate() {
    if (!el.nickGate || !el.nickGate.classList.contains('hidden')) return;
    if (el.gateNickInput) el.gateNickInput.value = save.nick || '';
    nickGateMsg = '';
    if (el.gateNickMsg) el.gateNickMsg.textContent = '';
    el.nickGate.classList.remove('hidden');
    setTimeout(function () { try { if (el.gateNickInput) el.gateNickInput.focus(); } catch (e) {} }, 60);
  }

  function closeNickGate() {
    if (el.nickGate) el.nickGate.classList.add('hidden');
  }

  function gateNickSubmit() {
    var res = nickCheck(el.gateNickInput ? el.gateNickInput.value : '');
    if (!res.ok) {
      nickGateMsg = res.msg;
      if (el.gateNickMsg) el.gateNickMsg.textContent = nickGateMsg;
      return;
    }
    save.nick = res.nick;
    saveNow();
    lbLastSent = '';
    closeNickGate();
    lbSendScore();
    if (currentScreen === 'rating') renderRating();
  }

  /* ---------------- Читы ---------------- */
  var CHEATS = {
    '9G=FREECAGESE': {
      code: '9G=FreeCageSE',
      desc: '3 легендарных кейса · 3 эпических кейса · 2 редких кейса · 1 обычный кейс · +10 000 золота · все кейсы — в инвентарь',
      gold: 10000,
      chests: ['legendary', 'legendary', 'legendary', 'rare', 'rare', 'common', 'epic', 'epic', 'epic']
    }
  };
  var cheatMsgText = '';

  function renderCheats() {
    refreshCoins();
    // Коды читов нигде не показываются — их нужно ввести самому, если знаешь.
    if (el.cheatList) el.cheatList.innerHTML = '';
    if (el.cheatMsg) el.cheatMsg.textContent = cheatMsgText;
  }

  function applyCheat(raw) {
    var code = String(raw == null ? '' : raw).trim().toUpperCase().replace(/\s+/g, '');
    var ch = CHEATS[code];
    if (!code) {
      cheatMsgText = 'Введи код чита.';
      renderCheats();
      return false;
    }
    if (!ch) {
      cheatMsgText = 'Неверный код: «' + code + '».';
      renderCheats();
      return false;
    }
    save.gold += (ch.gold || 0);
    var won = [];
    ch.chests.forEach(function (kind) {
      save.inv.push(kind);
      won.push(CHESTS[kind].name);
    });
    saveNow();
    cheatMsgText = 'Код ' + ch.code + ' активирован: +' + String(ch.gold).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') + ' золота, ' + won.length + ' кейсов отправлены в инвентарь (' + won.join(', ') + ')!';
    if (el.cheatInput) el.cheatInput.value = '';
    renderCheats();
    refreshCoins();
    return true;
  }

  /* ---------------- Инвентарь: кейсы из «Пути к славе» ---------------- */
  var invMsgText = '';

  function renderInv() {
    refreshCoins();
    if (!el.invList) return;
    el.invList.innerHTML = '';
    var inv = save.inv || [];
    if (!inv.length) {
      var empty = document.createElement('div');
      empty.className = 'inv-empty';
      empty.textContent = 'Инвентарь пуст. Кейсы за награды «Пути к славе» будут складываться сюда — открыть их можно тут.';
      el.invList.appendChild(empty);
    } else {
      var order = ['legendary', 'epic', 'rare', 'common', 'start'];
      var counts = {};
      inv.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
      order.forEach(function (kind) {
        if (!counts[kind]) return;
        var ch = CHESTS[kind];
        if (!ch) return;
        var card = document.createElement('div');
        card.className = 'inv-card';
        var img = document.createElement('img');
        img.className = 'inv-img'; img.src = ch.img; img.alt = '';
        var info = document.createElement('div');
        info.className = 'inv-info';
        var nm = document.createElement('div');
        nm.className = 'inv-name'; nm.textContent = ch.name + ' ×' + counts[kind];
        var ds = document.createElement('div');
        ds.className = 'inv-desc'; ds.textContent = ch.desc + ' Шансы: ' + chestOdds(kind) + (kind !== 'start' ? ' Нужен ' + keyLabel(kind) + ' ключ (есть: ' + keyCount(kind) + ').' : ' Открывается без ключа.');
        info.appendChild(nm); info.appendChild(ds);
        var b = document.createElement('button');
        b.className = 'big-btn small'; b.type = 'button'; b.textContent = 'ОТКРЫТЬ';
        b.addEventListener('click', function () { openInvChest(kind); });
        card.appendChild(img); card.appendChild(info);
        var ops = document.createElement('div'); ops.className = 'inv-ops';
        ops.appendChild(b);
        var rb = document.createElement('button');
        rb.className = 'big-btn small secondary'; rb.type = 'button'; rb.textContent = 'РЕРОЛЛ · 20 ЖЕТ.';
        rb.addEventListener('click', function () { rerollChest(kind); });
        ops.appendChild(rb);
        card.appendChild(ops);
        el.invList.appendChild(card);
      });
    }
    if (el.invMsg) el.invMsg.textContent = invMsgText || '';
  }

  function openInvChest(kind) {
    if (roulette.open || gameState !== 'menu') return;
    var inv = save.inv || [];
    var idx = inv.indexOf(kind);
    if (idx === -1 || !CHESTS[kind]) { renderInv(); return; }
    var needKey = (kind === 'start') ? 'common' : kind;
    if (kind !== 'start' && !(keyCount(needKey) > 0)) { invMsgText = 'Нужен ' + keyLabel(needKey) + '! Ключи можно купить в МАГАЗИНЕ.'; renderInv(); return; }
    if (kind !== 'start') save.keys[needKey]--;
    inv.splice(idx, 1);
    var res = rollChest(kind);
    save.chestsOpened = (save.chestsOpened || 0) + 1;
    questAdd('chests');
    try { Sfx.chest(); } catch (e) {}
    saveNow();
    invMsgText = '';
    renderInv();
    openRoulette({ chest: kind, result: res });
  }

  function renderScreen(name) {
    refreshCoins();
    if (name === 'main') { renderDiffUI(); renderCurrencyNote(); }
    else if (name === 'arcade') { renderDiffUI(); }
    else if (name === 'career') { renderCareer(); renderDiffUI(); }
    else if (name === 'path') { renderPath(); }
    else if (name === 'upgrade') { renderUpgrade(); }
    else if (name === 'cheats') { renderCheats(); }
    else if (name === 'inv') { renderInv(); }
    else if (name === 'rating') { renderRating(); }
    else if (name === 'net') { renderNet(); }
    else if (name === 'quests') { renderQuests(); }
    else if (name === 'shop') { renderShop(); }
    else if (name === 'tutorial') { renderTutorial(); }
    else if (name === 'duel') { renderDuel(); }
    else if (name === 'tour') { renderTour(); }
    else if (name === 'card') { renderCard(); }
    else if (name === 'team') { renderTeam(); }
    else if (name === 'sandbox') { renderSandbox(); }
    else if (name === 'skins') { renderSkins(); }
    else if (name === 'pass') { renderPass(); }
    else if (name === 'trials') { renderTrials(); }
    else if (name === 'settings') { renderSettings(); }
    else if (name === 'replay') { stopReplay(); renderReplayScreen(); }
  }

  var SCREEN_IDS = { main: 'scrMain', arcade: 'scrArcade', train: 'scrTrain', career: 'scrCareer', path: 'scrPath', upgrade: 'scrUpgrade', cheats: 'scrCheats', inv: 'scrInv', rating: 'scrRating', net: 'scrNet', quests: 'scrQuests', shop: 'scrShop', tutorial: 'scrTutorial', duel: 'scrDuel', tour: 'scrTour', card: 'scrCard', team: 'scrTeam', sandbox: 'scrSandbox', skins: 'scrSkins', pass: 'scrPass', trials: 'scrTrials', settings: 'scrSettings', replay: 'scrReplay' };
  function showScreen(name) {
    if (!SCREEN_IDS[name]) name = 'main';
    try { dayRollover(); } catch (e) {}
    currentScreen = name;
    Object.keys(SCREEN_IDS).forEach(function (k) {
      var node = document.getElementById(SCREEN_IDS[k]);
      if (node) node.classList.toggle('hidden', k !== name);
    });
    el.menu.classList.remove('hidden');
    renderScreen(name);
    if (!splashActive && nickRequired()) openNickGate();
  }

  /* ---------------- Рулетка кейсов ---------------- */
  var pendingReveals = [];
  var rouletteAutoTimer = 0;
  var roulette = { open: false, animating: false, done: false, t: 0, dur: 4.4, target: 0, cellW: 100, winIdx: 44, reveal: null };

  function rarCharIds(rar) {
    return Object.keys(G.characters).filter(function (id) { return charRarity(id) === rar; });
  }

  function cellInfoFromDrop(drop) {
    if (drop.gold != null) return { main: '+' + drop.gold, cap: 'золото', cls: 'coins', img: null };
    if (drop.keys) return { main: 'КЛЮЧИ', cap: keyLabel(drop.keys), cls: 'keys', img: null };
    var ids = rarCharIds(drop.char);
    var id = ids.length ? ids[Math.floor(Math.random() * ids.length)] : 'super-meloch';
    return { main: charName(id), cap: RARITY_NAME[drop.char], cls: drop.char, img: 'assets/portraits/' + id + '.png' };
  }

  function cellInfoFromResult(res) {
    if (res.kind === 'gold') return { main: '+' + res.amount, cap: 'золото', cls: 'coins', img: null };
    if (res.kind === 'keys') return { main: '+' + res.amount, cap: keyLabel(res.keysKind), cls: 'keys', img: null };
    var id = res.charId;
    var rar = charRarity(id);
    if (res.kind === 'dup') return { main: charName(id), cap: 'повтор +' + res.gold + ' зол.', cls: rar, img: 'assets/portraits/' + id + '.png' };
    return { main: charName(id), cap: 'НОВЫЙ · ' + RARITY_NAME[rar], cls: rar, img: 'assets/portraits/' + id + '.png' };
  }

  function buildRouletteCell(info) {
    var c = document.createElement('div');
    c.className = 'roulette-cell rar-' + info.cls;
    if (info.img) {
      var img = document.createElement('img');
      img.className = 'rc-img'; img.src = info.img; img.alt = ''; img.draggable = false;
      c.appendChild(img);
    } else {
      var coin = document.createElement('div');
      coin.className = 'rc-coin'; coin.textContent = info.main;
      c.appendChild(coin);
    }
    var m = document.createElement('div');
    m.className = 'rc-main'; m.textContent = info.main;
    var s = document.createElement('div');
    s.className = 'rc-cap'; s.textContent = info.cap;
    c.appendChild(m); c.appendChild(s);
    return c;
  }

  var rouletteTicker = 0;
  function nowMs() { return (window.performance && window.performance.now) ? window.performance.now() : Date.now(); }
  function stopRouletteTicker() { if (rouletteTicker) { clearInterval(rouletteTicker); rouletteTicker = 0; } }

  function openRoulette(reveal) {
    var chest = CHESTS[reveal.chest];
    var winIdx = 44;
    var total = winIdx + 7;
    var strip = el.rouletteStrip;
    strip.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var info = (i === winIdx) ? cellInfoFromResult(reveal.result)
        : cellInfoFromDrop(chest.drops[Math.floor(Math.random() * chest.drops.length)]);
      strip.appendChild(buildRouletteCell(info));
    }
    el.rouletteTitle.textContent = chest.name.toUpperCase();
    el.rouletteResult.textContent = '';
    el.rouletteBtn.textContent = 'КРУТИТЬ!';
    el.rouletteBtn.disabled = false;
    el.roulette.classList.remove('hidden');
    var winW = el.rouletteWindow.clientWidth || 560;
    var cellW = Math.max(92, Math.round(winW / 4.6));
    var cells = strip.children;
    for (var j = 0; j < cells.length; j++) { cells[j].style.width = cellW + 'px'; }
    var jitter = (Math.random() * 0.5 - 0.25) * cellW;
    var target = winIdx * cellW + cellW / 2 - winW / 2 + jitter;
    if (target < 0) target = 0;
    strip.style.transform = 'translateX(0px)';
    roulette.open = true;
    roulette.animating = false;
    roulette.done = false;
    roulette.t = 0;
    roulette.dur = 4.4;
    roulette.target = target;
    roulette.cellW = cellW;
    roulette.winW = winW;
    roulette.winIdx = winIdx;
    roulette.centerIdx = -1;
    roulette.reveal = reveal;
    if (rouletteAutoTimer) clearTimeout(rouletteAutoTimer);
    rouletteAutoTimer = setTimeout(function () {
      if (roulette.open && !roulette.animating && !roulette.done) spinRoulette();
    }, 450);
  }

  function spinRoulette() {
    if (!roulette.open || roulette.animating || roulette.done) return;
    if (rouletteAutoTimer) { clearTimeout(rouletteAutoTimer); rouletteAutoTimer = 0; }
    roulette.animating = true;
    roulette.t = 0;
    roulette.startMs = nowMs();
    roulette.centerIdx = -1;
    el.rouletteBtn.disabled = true;
    el.rouletteBtn.textContent = 'КРУТИМ…';
    el.rouletteResult.textContent = '';
    stopRouletteTicker();
    rouletteTicker = setInterval(rouletteStep, 16);
    rouletteStep();
  }

  function rouletteStep() {
    if (!roulette.animating) { stopRouletteTicker(); return; }
    var e = (nowMs() - roulette.startMs) / 1000;
    roulette.t = e;
    var p = Math.min(1, e / roulette.dur);
    var eased = 1 - Math.pow(1 - p, 4);
    var x = roulette.target * eased;
    el.rouletteStrip.style.transform = 'translateX(' + (-x) + 'px)';
    var idx = Math.floor((x + roulette.winW / 2) / roulette.cellW);
    if (idx !== roulette.centerIdx) {
      var prev = el.rouletteStrip.children[roulette.centerIdx];
      if (prev) prev.classList.remove('passing');
      roulette.centerIdx = idx;
      var cur = el.rouletteStrip.children[idx];
      if (cur) cur.classList.add('passing');
      if (p < 0.985) { try { Sfx.roulette(); } catch (err) {} }
    }
    if (p >= 1) finishRoulette();
  }

  function finishRoulette() {
    roulette.animating = false;
    roulette.done = true;
    roulette.t = roulette.dur;
    stopRouletteTicker();
    el.rouletteStrip.style.transform = 'translateX(' + (-roulette.target) + 'px)';
    var prev = el.rouletteStrip.children[roulette.centerIdx];
    if (prev) prev.classList.remove('passing');
    var winCell = el.rouletteStrip.children[roulette.winIdx];
    if (winCell) winCell.classList.add('win');
    var res = roulette.reveal && roulette.reveal.result;
    el.rouletteResult.textContent = res ? 'ВЫПАЛО: ' + res.text : '';
    el.rouletteBtn.disabled = false;
    el.rouletteBtn.textContent = 'ЗАБРАТЬ';
    try { Sfx.reward(); } catch (e) {}
  }

  function closeRoulette() {
    if (!roulette.open) return;
    if (rouletteAutoTimer) { clearTimeout(rouletteAutoTimer); rouletteAutoTimer = 0; }
    stopRouletteTicker();
    roulette.open = false; roulette.animating = false; roulette.done = false;
    el.roulette.classList.add('hidden');
    refreshCoins();
    showNextRevealIfAny();
    renderScreen(currentScreen);
  }

  function roulettePrimary() {
    if (!roulette.open) return;
    if (roulette.done) closeRoulette();
    else if (!roulette.animating) spinRoulette();
  }

  function showNextRevealIfAny() {
    if (roulette.open || !pendingReveals.length) return;
    if (gameState !== 'menu' && gameState !== 'over') return;
    var rev = pendingReveals.shift();
    openRoulette(rev);
  }


  /* ================= ЛОКАЛЬНАЯ СХВАТКА ПО СЕТИ (Wi-Fi/хотспот, Bluetooth) ================= */
  var net = {
    role: null, mode: 'wifi', listening: false, connecting: false, connected: false,
    name: '', peerName: '', room: null, guestReady: false,
    hostChar: null, guestChar: null, myChar: null, bet: 0, map: 1, betChoice: 0, mapChoice: 1,
    hostInfo: null, hosts: [], devices: [], scanning: false, msg: '',
    remoteMove: 0, lastMvSent: 0, snapAcc: 0, lastGs: '', lastPw: 0,
    inMatch: false, payoutDone: true, closedHandled: false,
    web: null
  };
  var simNet = null;

  function netHasAndroid() {
    return !!(window.MKAndroid && typeof window.MKAndroid.netStart === 'function');
  }

  function netEnsureSim() {
    if (simNet || typeof BroadcastChannel === 'undefined') return;
    simNet = (function () {
      var ch = new BroadcastChannel('mk_local_net_v1');
      var myId = 't' + Math.random().toString(36).slice(2, 10);
      var st = { host: false, peer: null, connected: false };
      ch.onmessage = function (e) {
        var m = e.data;
        if (!m || m.from === myId) return;
        if (m.kind === 'hello' && m.to === myId) {
          netHandleEvent({ ev: 'host', ip: m.from, port: m.port || 47800, name: m.name || 'ХОСТ (тест)' });
          return;
        }
        if (m.kind === 'discover') {
          if (st.host && !st.connected) {
            ch.postMessage({ kind: 'hello', from: myId, to: m.from, name: 'ХОСТ (тест)', port: 47800, ips: ['127.0.0.1'] });
          }
        } else if (m.kind === 'connect' && m.to === myId) {
          if (st.host && !st.connected) {
            st.connected = true; st.peer = m.from;
            netHandleEvent({ ev: 'connected', mode: 'wifi', name: 'ГОСТЬ (тест)' });
            ch.postMessage({ kind: 'connected', from: myId, to: m.from, name: 'ХОСТ (тест)' });
          }
        } else if (m.kind === 'connected' && m.to === myId) {
          st.connected = true; st.peer = m.from;
          netHandleEvent({ ev: 'connected', mode: 'wifi', name: m.name || 'ХОСТ (тест)' });
        } else if (m.kind === 'line' && m.to === myId) {
          netHandleEvent({ ev: 'line', data: m.payload });
        } else if (m.kind === 'bye' && m.to === myId) {
          if (st.connected) { st.connected = false; st.peer = null; netHandleEvent({ ev: 'closed' }); }
        }
      };
      return {
        id: myId,
        start: function () {
          st.host = true; st.connected = false; st.peer = null;
          setTimeout(function () {
            netHandleEvent({ ev: 'listening', mode: 'wifi', port: 47800, ips: ['127.0.0.1'], name: 'ХОСТ (тест)' });
          }, 60);
        },
        connect: function (target) {
          var tid = String(target || '').split(':')[0];
          st.connected = false; st.peer = tid; st.host = false;
          ch.postMessage({ kind: 'connect', from: myId, to: tid });
          setTimeout(function () {
            if (!st.connected && net.connecting) netHandleEvent({ ev: 'error', msg: 'Хост не отвечает. В тестовом режиме открой игру во второй вкладке этого же браузера.' });
          }, 2500);
        },
        discover: function () {
          net.scanning = true;
          ch.postMessage({ kind: 'discover', from: myId });
          setTimeout(function () { if (net.scanning) netHandleEvent({ ev: 'discoverDone' }); }, 1800);
        },
        send: function (s) {
          if (st.connected && st.peer) ch.postMessage({ kind: 'line', from: myId, to: st.peer, payload: s });
        },
        disconnect: function () {
          if (st.peer) ch.postMessage({ kind: 'bye', from: myId, to: st.peer });
          st.host = false; st.connected = false; st.peer = null;
        }
      };
    })();
  }

  /* ---- v2.51: общая сеть через HTTP-релей (iPhone + Android + ПК-сервер в «Мортал Калбас.exe») ---- */
  var webNet = null;

  function netNormServer(s) {
    s = String(s || '').trim();
    if (!s) return '';
    if (!/^https?:\/\//i.test(s)) s = 'http://' + s;
    s = s.replace(/\/+$/, '');
    if (/^https?:\/\/[^\/:]+$/i.test(s)) s += ':8787';
    return s;
  }
  function netSavedServer() {
    try { return netNormServer(localStorage.getItem('mk_net_srv') || ''); } catch (e) { return ''; }
  }
  function netDefaultServer() {
    try {
      if ((location.protocol === 'http:' || location.protocol === 'https:') && location.host) return location.protocol + '//' + location.host;
    } catch (e) {}
    return netSavedServer();
  }
  function netIsWeb() {
    if (net.web !== null && net.web !== undefined) return !!net.web;
    if (/[?&]net=web/.test(location.search)) return true;
    if (netHasAndroid()) return false;
    return true;
  }
  function netServerForUi() {
    var def = netDefaultServer();
    if (def) return def;
    var v = el.netSrvInput ? String(el.netSrvInput.value || '').trim() : '';
    return netNormServer(v);
  }
  function webXhr(method, url, body, timeout, cb) {
    var x = null;
    try {
      x = new XMLHttpRequest();
      x.open(method, url, true);
      x.timeout = timeout || 20000;
      if (method === 'POST') x.setRequestHeader('Content-Type', 'text/plain;charset=UTF-8');
      x.onload = function () { cb(null, x.responseText || '', x.status); };
      x.onerror = function () { cb('net'); };
      x.ontimeout = function () { cb('timeout'); };
      x.send(body || null);
    } catch (e) { cb('xhr'); return null; }
    return x;
  }
  function webNetStop() {
    if (webNet) {
      webNet.stopped = true;
      try { if (webNet.pollXhr) webNet.pollXhr.abort(); } catch (e) {}
    }
    webNet = null;
  }
  function webNetPoll() {
    var w = webNet;
    if (!w || w.stopped) return;
    var url = w.server + '/net/poll?id=' + encodeURIComponent(w.id) + '&last=' + w.last;
    w.pollXhr = webXhr('GET', url, null, 25000, function (err, txt) {
      if (!w || w.stopped) return;
      if (err) {
        w.fails = (w.fails || 0) + 1;
        if (w.fails > 5) netSetMsg('Связь с сервером прервалась — пробую переподключиться…');
        setTimeout(function () { webNetPoll(); }, 900);
        return;
      }
      w.fails = 0;
      var r = null;
      try { r = JSON.parse(txt); } catch (e) {}
      if (r && r.ok) {
        if (typeof r.next === 'number') w.last = r.next;
        var msgs = r.msgs || [];
        for (var i = 0; i < msgs.length; i++) {
          var m = msgs[i];
          if (m.e === 'line') { try { netHandleEvent({ ev: 'line', data: m.data }); } catch (e) {} }
          else if (m.e === 'connected') { netHandleEvent({ ev: 'connected', name: m.name || 'Соперник' }); }
          else if (m.e === 'closed') { w.stopped = true; netHandleEvent({ ev: 'closed' }); return; }
        }
      } else if (r && r.gone) { w.stopped = true; netHandleEvent({ ev: 'closed' }); return; }
      webNetPoll();
    });
  }
  function netWebStartFlow() {
    var srv = netServerForUi();
    if (!srv) { netSetMsg('Укажи адрес компьютера, где запущен «Мортал Калбас.exe» (например 192.168.0.12:8787).'); net.listening = false; net.connecting = false; renderNet(); return; }
    webNetStop();
    var id = 'c' + Math.random().toString(36).slice(2, 10);
    webNet = { id: id, server: srv, last: 0, stopped: false, role: 'host' };
    webXhr('POST', srv + '/net/host?id=' + id + '&name=' + encodeURIComponent(net.name || 'ХОСТ'), '', 12000, function (err, txt) {
      if (!webNet) return;
      if (err) { netHandleEvent({ ev: 'error', msg: 'Сервер недоступен по адресу ' + srv }); return; }
      var r = null; try { r = JSON.parse(txt); } catch (e) {}
      if (!r || !r.ok) { netHandleEvent({ ev: 'error', msg: (r && r.err) || 'Сервер отказал' }); return; }
      netHandleEvent({ ev: 'listening', mode: 'wifi', port: 0, ips: [], web: true, code: r.code, server: srv, name: 'ХОСТ' });
      webNetPoll();
    });
  }
  function netWebDiscover() {
    var srv = netServerForUi();
    if (!srv) { net.scanning = false; netSetMsg('Сервер недоступен: запусти «Мортал Калбас.exe» или укажи его адрес.'); renderNet(); return; }
    webXhr('GET', srv + '/net/rooms', null, 8000, function (err, txt) {
      if (err) { net.scanning = false; netSetMsg('Сервер недоступен по адресу ' + srv); renderNet(); return; }
      var r = null; try { r = JSON.parse(txt); } catch (e) {}
      net.hosts = [];
      if (r && r.ok && r.rooms) {
        for (var i = 0; i < r.rooms.length; i++) {
          var m = r.rooms[i];
          net.hosts.push({ ip: m.code, port: 0, code: m.code, name: m.name || 'Хост', web: true });
        }
      }
      net.scanning = false;
      renderNet();
    });
  }
  function netWebJoinFlow(target) {
    var srv = netServerForUi();
    if (!srv) { netSetMsg('Укажи адрес компьютера, где запущен «Мортал Калбас.exe» (например 192.168.0.12:8787).'); net.connecting = false; renderNet(); return; }
    webNetStop();
    var code = String(target || '').replace(/[^0-9a-zA-Z]/g, '');
    if (!code) { netHandleEvent({ ev: 'error', msg: 'Введи код комнаты, который показывает хост' }); return; }
    var id = 'c' + Math.random().toString(36).slice(2, 10);
    webNet = { id: id, server: srv, last: 0, stopped: false, role: 'guest' };
    webXhr('POST', srv + '/net/join?id=' + id + '&name=' + encodeURIComponent(net.name || 'ГОСТЬ') + '&code=' + encodeURIComponent(code), '', 12000, function (err, txt) {
      if (!webNet) return;
      if (err) { netHandleEvent({ ev: 'error', msg: 'Сервер недоступен по адресу ' + srv }); return; }
      var r = null; try { r = JSON.parse(txt); } catch (e) {}
      if (!r || !r.ok) { netHandleEvent({ ev: 'error', msg: (r && r.err) || 'Комната не найдена' }); return; }
      netHandleEvent({ ev: 'connected', name: r.peer || 'ХОСТ' });
      webNetPoll();
    });
  }

  /* ---- v2.54: P2P-сеть напрямую между телефонами (WebRTC, без ПК и сервера) ---- */
  var p2p = { pc: null, dc: null, role: null, stage: '' };
  var P2P_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];

  function p2pSupported() { return typeof RTCPeerConnection === 'function'; }
  function p2pEncode(sdp) { try { return btoa(unescape(encodeURIComponent(sdp))); } catch (e) { return ''; } }
  function p2pDecode(code) {
    try {
      code = String(code || '').trim();
      var k = code.indexOf('MKP1:');
      if (k >= 0) code = code.slice(k + 5);
      code = code.replace(/\s+/g, '');
      return decodeURIComponent(escape(atob(code)));
    } catch (e) { return ''; }
  }
  function p2pStop() {
    try { if (p2p.dc) { p2p.dc.onopen = p2p.dc.onmessage = p2p.dc.onclose = p2p.dc.onerror = null; try { p2p.dc.close(); } catch (e) {} } } catch (e) {}
    try { if (p2p.pc) { p2p.pc.ondatachannel = p2p.pc.onconnectionstatechange = null; try { p2p.pc.close(); } catch (e) {} } } catch (e) {}
    p2p.pc = null; p2p.dc = null; p2p.role = null; p2p.stage = '';
  }
  function p2pWaitIce(pc) {
    return new Promise(function (res) {
      if (pc.iceGatheringState === 'complete') return res();
      var done = false;
      function finish() { if (done) return; done = true; try { pc.removeEventListener('icegatheringstatechange', onch); } catch (e) {} res(); }
      function onch() { if (pc.iceGatheringState === 'complete') finish(); }
      try { pc.addEventListener('icegatheringstatechange', onch); } catch (e) {}
      setTimeout(finish, 2500);
    });
  }
  function p2pShowOut(code, title) {
    if (el.p2pTitle) el.p2pTitle.textContent = title || '';
    if (el.p2pOut) el.p2pOut.value = code || '';
    if (el.p2pPanel) el.p2pPanel.classList.remove('hidden');
    renderNet();
  }
  function p2pCopyOut() {
    var t = el.p2pOut ? el.p2pOut.value : '';
    if (!t) return;
    var ok = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); ok = true; } } catch (e) {}
    try { if (!ok) { el.p2pOut.focus(); el.p2pOut.select(); document.execCommand('copy'); } } catch (e) {}
    netSetMsg('Код скопирован. Отправь его другу (WhatsApp / Telegram / СМС).');
  }
  function p2pWire(pc, dc, role) {
    dc.onopen = function () {
      if (p2p.pc !== pc) return;
      p2p.stage = 'open';
      netHandleEvent({ ev: 'connected', p2p: true, name: role === 'guest' ? 'ХОСТ' : 'СОПЕРНИК' });
    };
    dc.onmessage = function (e) { try { netHandleEvent({ ev: 'line', data: String(e.data) }); } catch (er) {} };
    dc.onclose = function () { if (p2p.pc === pc) { p2pStop(); netHandleEvent({ ev: 'closed' }); } };
    pc.onconnectionstatechange = function () {
      if (p2p.pc !== pc) return;
      var st = pc.connectionState;
      if (st === 'failed' || st === 'disconnected' || st === 'closed') { p2pStop(); netHandleEvent({ ev: 'closed' }); }
    };
  }
  function p2pHostStart() {
    if (!p2pSupported()) { netHandleEvent({ ev: 'error', msg: 'Этот браузер не поддерживает P2P-соединение' }); return; }
    p2pStop();
    var pc = new RTCPeerConnection({ iceServers: P2P_ICE });
    var dc = pc.createDataChannel('mk', { ordered: true });
    p2p.pc = pc; p2p.dc = dc; p2p.role = 'host'; p2p.stage = 'offer';
    p2pWire(pc, dc, 'host');
    pc.createOffer().then(function (off) { return pc.setLocalDescription(off); })
      .then(function () { return p2pWaitIce(pc); })
      .then(function () {
        if (p2p.pc !== pc) return;
        p2pShowOut('MKP1:' + p2pEncode(pc.localDescription.sdp), '1) Отправь другу КОД-ПРИГЛАШЕНИЕ (кнопка «СКОПИРОВАТЬ КОД»). 2) Вставь его КОД-ОТВЕТ в поле ниже и нажми «ПОДКЛЮЧИТЬ».');
        netHandleEvent({ ev: 'listening', mode: 'wifi', port: 0, ips: [], p2p: true, name: 'ХОСТ' });
      }).catch(function (e) { netHandleEvent({ ev: 'error', msg: 'P2P: ' + (e && e.message ? e.message : e) }); });
  }
  function p2pHostAcceptAnswer(code) {
    if (!p2p.pc || p2p.role !== 'host') { netSetMsg('Сначала нажми «СОЗДАТЬ ИГРУ».'); return; }
    var sdp = p2pDecode(code);
    if (!sdp || sdp.indexOf('v=0') !== 0) { netSetMsg('Это не код-ответ. Вставь код, который друг прислал вторым.'); return; }
    p2p.stage = 'connecting';
    p2p.pc.setRemoteDescription({ type: 'answer', sdp: sdp }).catch(function (e) { p2p.stage = 'offer'; netSetMsg('Ошибка кода: ' + (e && e.message ? e.message : e)); });
  }
  function p2pGuestJoin(code) {
    if (!p2pSupported()) { netHandleEvent({ ev: 'error', msg: 'Этот браузер не поддерживает P2P-соединение' }); return; }
    var sdp = p2pDecode(code);
    if (!sdp || sdp.indexOf('v=0') !== 0) { netHandleEvent({ ev: 'error', msg: 'Неверный код приглашения. Нужен КОД-ПРИГЛАШЕНИЕ от хоста (начинается с MKP1:).' }); return; }
    p2pStop();
    var pc = new RTCPeerConnection({ iceServers: P2P_ICE });
    p2p.pc = pc; p2p.role = 'guest'; p2p.stage = 'answer';
    pc.ondatachannel = function (e) { p2p.dc = e.channel; p2pWire(pc, e.channel, 'guest'); };
    pc.setRemoteDescription({ type: 'offer', sdp: sdp })
      .then(function () { return pc.createAnswer(); })
      .then(function (ans) { return pc.setLocalDescription(ans); })
      .then(function () { return p2pWaitIce(pc); })
      .then(function () {
        if (p2p.pc !== pc) return;
        p2pShowOut('MKP1:' + p2pEncode(pc.localDescription.sdp), 'КОД-ОТВЕТ: скопируй и отправь хосту. Соединение установится само — жди.');
      }).catch(function (e) { netHandleEvent({ ev: 'error', msg: 'P2P: ' + (e && e.message ? e.message : e) }); });
  }
  function p2pApplyCode() {
    var code = el.p2pIn ? String(el.p2pIn.value || '').trim() : '';
    if (!code) { netSetMsg('Вставь код от друга в поле «Код от друга».'); return; }
    try { if (splashActive) endSplash(); } catch (e) {}
    var sdp = p2pDecode(code);
    if (!sdp || sdp.indexOf('v=0') !== 0) { netSetMsg('Не удалось прочитать код. Скопируй код целиком (начинается с MKP1:).'); return; }
    if (p2p.pc && p2p.role === 'host') { p2pHostAcceptAnswer(code); return; }
    if (p2p.pc && p2p.role === 'guest') { p2pStop(); }
    if (net.connected || net.connecting || net.listening) { try { netDisconnect(); } catch (e) {} net.role = null; }
    netGuestConnect(code);
  }

  function netSetMsg(t) {
    net.msg = t || '';
    if (el.netMsg) el.netMsg.textContent = net.msg;
  }

  function netActionStart() {
    if (netIsWeb()) { p2pHostStart(); return; }
    if (netHasAndroid()) { try { MKAndroid.netStart(net.mode); } catch (e) { netSetMsg('Ошибка: ' + e); } return; }
    netEnsureSim();
    if (!simNet) { netSetMsg('Сеть доступна только в приложении на телефоне'); return; }
    simNet.start();
  }
  function netActionConnect(target) {
    if (netIsWeb()) { p2pGuestJoin(target); return; }
    if (netHasAndroid()) { try { MKAndroid.netConnect(net.mode, target); } catch (e) { netSetMsg('Ошибка: ' + e); } return; }
    netEnsureSim();
    if (!simNet) { netSetMsg('Сеть доступна только в приложении на телефоне'); return; }
    simNet.connect(target);
  }
  function netActionDiscover() {
    if (netIsWeb()) { net.scanning = false; netSetMsg('В P2P-сети код вводится вручную: попроси у хоста КОД-ПРИГЛАШЕНИЕ и вставь его в поле «Код от друга».'); renderNet(); return; }
    if (netHasAndroid()) { try { MKAndroid.netDiscover(net.mode); } catch (e) { netSetMsg('Ошибка: ' + e); } return; }
    netEnsureSim();
    if (!simNet) { netSetMsg('Сеть доступна только в приложении на телефоне'); return; }
    simNet.discover();
  }
  function netSend(obj) {
    var s;
    try { s = JSON.stringify(obj); } catch (e) { return; }
    try {
      if (netIsWeb()) {
        if (p2p.dc && p2p.dc.readyState === 'open') { try { p2p.dc.send(s); } catch (e) {} }
        return;
      }
      if (netHasAndroid()) MKAndroid.netSend(s);
      else if (simNet) simNet.send(s);
    } catch (e) {}
  }
  function netDisconnect() {
    try {
      webNetStop();
      p2pStop();
      if (!netIsWeb()) {
        if (netHasAndroid()) MKAndroid.netDisconnect();
        else if (simNet) simNet.disconnect();
      }
    } catch (e) {}
    net.connected = false; net.listening = false; net.connecting = false;
    net.guestReady = false; net.room = null; net.peerName = '';
    net.remoteMove = 0; net.hosts = []; net.devices = []; net.scanning = false;
  }

  // События из Android-моста или тестового транспорта
  window.MKNet = { _onEvent: function (jsonStr) { try { netHandleEvent(JSON.parse(jsonStr)); } catch (e) {} } };

  function netHandleEvent(ev) {
    if (!ev || !ev.ev) return;
    if (ev.ev === 'listening') {
      net.listening = true; net.connected = false; net.connecting = false; net.role = 'host';
      if (ev.name && !ev.web && !ev.p2p) net.name = ev.name;
      if (ev.p2p) net.hostInfo = { p2p: true, port: 0, ips: [] };
      else if (ev.web && ev.code) net.hostInfo = { web: true, code: ev.code, server: ev.server || '', port: 0, ips: [] };
      else net.hostInfo = { port: ev.port || 47800, ips: ev.ips || [] };
      net.scanning = false;
      if (ev.web || ev.p2p) netSetMsg('');
      renderNet();
    } else if (ev.ev === 'connected') {
      net.connected = true; net.listening = false; net.connecting = false;
      if (ev.name && net.role === 'guest' && !ev.p2p) net.name = ev.name;
      if (net.role === 'host') net.peerName = '';
      netSetMsg('');
      if (net.role === 'guest') {
        netSend({ t: 'join', name: net.name || 'Гость', char: net.myChar || el.netGuestChar.value });
      }
      renderNet();
    } else if (ev.ev === 'closed') {
      netOnClosed();
    } else if (ev.ev === 'error') {
      net.connecting = false; net.listening = false;
      webNetStop();
      p2pStop();
      netSetMsg('Ошибка: ' + (ev.msg || 'неизвестная'));
      renderNet();
    } else if (ev.ev === 'host') {
      var found = false;
      for (var i = 0; i < net.hosts.length; i++) if (net.hosts[i].ip === ev.ip && net.hosts[i].port === (ev.port || 47800)) found = true;
      if (!found) net.hosts.push({ ip: ev.ip, port: ev.port || 47800, name: ev.name || ('Хост ' + ev.ip) });
      renderNet();
    } else if (ev.ev === 'device') {
      var exists = false;
      for (var j = 0; j < net.devices.length; j++) if (net.devices[j].addr === ev.addr) { net.devices[j].name = ev.name || net.devices[j].name; exists = true; }
      if (!exists) net.devices.push({ addr: ev.addr, name: ev.name || ev.addr, bonded: !!ev.bonded });
      renderNet();
    } else if (ev.ev === 'discoverDone') {
      net.scanning = false;
      renderNet();
    } else if (ev.ev === 'line') {
      netHandleLine(ev.data);
    }
  }

  var NET_SAY = ['ХА-ХА!', 'СДАВАЙСЯ!', 'ДЕРЖИСЬ!', 'КАЛБАС!'];
  var sayTimer = 0;
  function showSay(i) {
    var box = document.getElementById('sayBox');
    if (!box) return;
    var t = NET_SAY[i] || '';
    if (!t) return;
    box.textContent = t; box.classList.remove('hidden');
    if (sayTimer) clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { box.classList.add('hidden'); }, 1600);
  }
  function netSay(i) {
    if (!(currentFight && currentFight.mode === 'net')) return;
    showSay(i);
    try { netSend({ t: 'say', i: i }); } catch (e) {}
    try { Sfx.whoosh(); } catch (e) {}
  }
  function netHandleLine(text) {
    var m = null;
    try { m = JSON.parse(text); } catch (e) { return; }
    if (!m || !m.t) return;
    if (m.t === 'join') {
      if (net.role !== 'host') return;
      net.peerName = m.name || 'Соперник';
      net.guestChar = (m.char && G.characters[m.char]) ? m.char : 'super-meloch';
      net.guestReady = false;
      netSend({ t: 'room', name: net.name || 'Хост', char: net.hostChar, bet: net.bet, map: net.map });
      renderNet();
    } else if (m.t === 'room') {
      if (net.role !== 'guest') return;
      net.room = { name: m.name || 'Хост', char: m.char, bet: Number(m.bet) || 0, map: Number(m.map) || 1 };
      net.guestReady = false;
      renderNet();
    } else if (m.t === 'accept') {
      if (net.role !== 'host') return;
      if (m.char && G.characters[m.char]) net.guestChar = m.char;
      net.guestReady = true;
      renderNet();
    } else if (m.t === 'start') {
      if (net.role !== 'guest') return;
      net.hostChar = (m.h && G.characters[m.h]) ? m.h : net.hostChar;
      net.guestChar = (m.g && G.characters[m.g]) ? m.g : (net.myChar || el.netGuestChar.value);
      net.bet = Number(m.bet) || 0;
      net.map = Number(m.map) || 1;
      if (save.coins < net.bet) { netSend({ t: 'deny', why: 'coins' }); netSetMsg('Не хватает жетонов на ставку ' + net.bet); renderNet(); return; }
      save.coins -= net.bet; saveNow();
      netBeginFight({ myChar: net.guestChar, oppChar: net.hostChar, hostChar: net.hostChar, guestChar: net.guestChar, bet: net.bet, map: net.map });
    } else if (m.t === 'deny') {
      if (net.role === 'host' && !matchSettled) {
        save.coins += net.bet; saveNow();
        netSetMsg('У соперника не хватает жетонов — ставка ' + net.bet + ' возвращена.');
        refreshCoins(); renderNet();
      }
    } else if (m.t === 'mv') {
      if (net.role !== 'host') return;
      var d = Number(m.d) || 0;
      net.remoteMove = d < 0 ? -1 : (d > 0 ? 1 : 0);
    } else if (m.t === 'act') {
      if (net.role !== 'host') return;
      var actName = String(m.a || '');
      if (actName === 'block') { net.remoteBlock = !!m.on; return; }
      netHostGuestAct(actName);
    } else if (m.t === 's') {
      if (net.role === 'guest') netApplySnap(m);
    } else if (m.t === 'over') {
      if (net.role === 'guest') netGuestOver(m);
    } else if (m.t === 'want') {
      if (net.role === 'host') netHostRematch();
    } else if (m.t === 'rematch') {
      if (net.role !== 'guest') return;
      net.hostChar = (m.h && G.characters[m.h]) ? m.h : net.hostChar;
      net.guestChar = (m.g && G.characters[m.g]) ? m.g : net.guestChar;
      net.bet = Number(m.bet) || 0; net.map = Number(m.map) || 1;
      if (save.coins < net.bet) { netSend({ t: 'deny', why: 'coins' }); netSetMsg('Не хватает жетонов на реванш (' + net.bet + ').'); return; }
      save.coins -= net.bet; saveNow();
      netBeginFight({ myChar: net.guestChar, oppChar: net.hostChar, hostChar: net.hostChar, guestChar: net.guestChar, bet: net.bet, map: net.map });
    } else if (m.t === 'say') {
      showSay(Number(m.i) || 0);
    } else if (m.t === 'bye') {
      netOnClosed();
    }
  }

  // Общие действия игрока (для гостя — отправка хосту)
  function doAttack(name) {
    if (netIsFightGuest()) { netSend({ t: 'act', a: name }); return; }
    if (gameState === 'fight' && player && !player.guarding) player.startAttack(name, bot);
  }
  function doJump() {
    if (netIsFightGuest()) { netSend({ t: 'act', a: 'jump' }); return; }
    if (gameState === 'fight' && player && !player.guarding) player.tryJump(getPlayerMove());
  }
  function doBackstep() {
    if (netIsFightGuest()) { netSend({ t: 'act', a: 'backstep' }); return; }
    if (gameState === 'fight' && player && !player.guarding) player.tryBackstep();
  }
  function doJumpKick() {
    if (netIsFightGuest()) { netSend({ t: 'act', a: 'jumpkick' }); return; }
    if (gameState === 'fight' && player && !player.guarding) player.startJumpKick(bot);
  }
  function doTaunt() {
    if (netIsFightGuest()) { netSend({ t: 'act', a: 'taunt' }); return; }
    if (gameState === 'fight' && player && !player.guarding) player.tryTaunt();
  }

  function netIsFightHost() { return !!(currentFight && currentFight.mode === 'net' && currentFight.role === 'host'); }
  function netIsFightGuest() { return !!(currentFight && currentFight.mode === 'net' && currentFight.role === 'guest'); }

  function netHostGuestAct(a) {
    if (!bot || !player || gameState !== 'fight') return;
    if (a === 'jump') bot.tryJump(net.remoteMove || 0);
    else if (a === 'backstep') bot.tryBackstep();
    else if (a === 'jumpkick') bot.startJumpKick(player);
    else if (a === 'taunt') bot.tryTaunt();
    else if (a) bot.startAttack(a, player);
  }

  function netFighterSnap(f) {
    if (!f) return null;
    var key = f.activeKey || 'idle';
    if (!f.videos || !f.videos[key]) {
      var ks = f.videos ? Object.keys(f.videos) : [];
      key = ks.length ? ks[0] : 'idle';
    }
    var v = f.videos ? f.videos[key] : null;
    return [
      Math.round(f.x * 10) / 10,
      Math.round((f.y || 0) * 10) / 10,
      f.facing || 1,
      Math.round(f.hp),
      f.state || 'idle',
      key,
      v ? Math.round((v.currentTime || 0) * 100) / 100 : 0,
      v ? Math.round((v.playbackRate || 1) * 100) / 100 : 1,
      (v && v.paused) ? 1 : 0,
      f.guarding ? 1 : 0,
      Math.round((f.stamina == null ? 1 : f.stamina) * 100)
    ];
  }

  function netSnapObj() {
    return {
      t: 's', gs: gameState, r: roundNum, pw: pWins, bw: bWins,
      cd: Math.max(0, Math.round(countdownT * 100) / 100),
      rt: Math.max(0, Math.round(roundT * 100) / 100),
      h: netFighterSnap(player), g: netFighterSnap(bot),
      win: gameState === 'over' ? (winner === player ? 'h' : (winner === bot ? 'g' : 'd')) : null
    };
  }

  function netHostTick(dt) {
    if (!net.connected) return;
    if (gameState === 'loading') return;
    net.snapAcc += dt;
    if (net.snapAcc < 0.032) return;
    net.snapAcc = 0;
    netSend(netSnapObj());
  }

  function netGuestTick(dt) {
    if (!player || !bot) return;
    var mv = getPlayerMove();
    if (mv !== net.lastMvSent) {
      net.lastMvSent = mv;
      netSend({ t: 'mv', d: mv });
    }
    if (player.flash > 0) player.flash = Math.max(0, player.flash - dt);
    if (bot.flash > 0) bot.flash = Math.max(0, bot.flash - dt);
    var bg = !!(isBlockHeld() && player.grounded && (player.state === 'idle' || player.state === 'walk'));
    player.guarding = bg;
    if (bg !== net.lastBlockSent) { net.lastBlockSent = bg; netSend({ t: 'act', a: 'block', on: bg }); }
    updateHud();
  }

  function netApplyFighterSnap(f, s) {
    if (!f || !s) return;
    var hp = s[3];
    if (hp < f.hp - 0.01) { f.flash = 0.2; try { Sfx.hit(); } catch (e) {} }
    var st = s[4];
    if (st === 'ko' && f.state !== 'ko') { try { Sfx.ko(); } catch (e) {} }
    f.x = s[0]; f.y = s[1]; f.facing = s[2]; f.hp = hp; f.state = st;
    f.guarding = !!s[9];
    if (s[10] != null) f.stamina = s[10] / 100;
    if (f.attack) f.attack = null;
    var vids = f.videos || {};
    var key = s[5];
    var v = vids[key];
    if (!v) {
      key = f.activeKey || Object.keys(vids)[0];
      v = vids[key];
    }
    if (!v) return;
    var vt = s[6] || 0, rate = s[7] || 1, paused = !!s[8];
    if (f.activeKey !== key || !f.clip || f.clip.video !== v) {
      Object.keys(vids).forEach(function (k) { if (k !== key) { try { vids[k].pause(); } catch (e) {} } });
      f.activeKey = key;
      try { v.loop = true; } catch (e) {}
      f.clip = { key: key, video: v, mode: 'net', rate: rate, loopStart: 0, loopEnd: 1e9, end: 1e9 };
      try { v.currentTime = vt; } catch (e) {}
      try { v.playbackRate = rate; } catch (e) {}
      if (paused) { try { v.pause(); } catch (e) {} }
      else { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    } else {
      if (Math.abs((v.currentTime || 0) - vt) > 0.12) { try { v.currentTime = vt; } catch (e) {} }
      if (Math.abs((v.playbackRate || 1) - rate) > 0.02) { try { v.playbackRate = rate; } catch (e) {} }
      if (paused) { if (!v.paused) { try { v.pause(); } catch (e) {} } }
      else if (v.paused) { try { var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (e) {} }
    }
  }

  function netApplySnap(s) {
    if (!player || !bot) return;
    if (net.role !== 'guest') return;
    if (s.gs === 'loading') return;
    gameState = s.gs || gameState;
    if (s.r != null) roundNum = s.r;
    if (s.pw != null) pWins = s.pw;
    if (s.bw != null) bWins = s.bw;
    if (s.cd != null) countdownT = s.cd;
    if (s.rt != null) roundT = s.rt;
    netApplyFighterSnap(bot, s.h);
    netApplyFighterSnap(player, s.g);
    if (gameState === 'countdown') {
      if (countdownT <= 0.45) setBanner('БОЙ!'); else setBanner('РАУНД ' + roundNum);
    } else if (gameState === 'fight' || gameState === 'roundover' || gameState === 'over') {
      setBanner('');
    }
    if (gameState === 'roundover' && net.lastGs !== 'roundover') {
      try { Sfx.ko(); } catch (e) {}
      if ((s.pw || 0) > (net.lastPw || 0)) setTimeout(Sfx.win, 380);
    }
    net.lastGs = gameState;
    net.lastPw = s.pw || 0;
    updateHud();
  }

  function netHostFinish(playerWon) {
    var w = playerWon === true ? 'h' : (playerWon === false ? 'g' : 'd');
    net.payoutDone = true;
    if (w === 'h') save.coins += net.bet * 2;
    else if (w === 'd') save.coins += net.bet;
    saveNow();
    refreshCoins();
    netSend({ t: 'over', w: w, bet: net.bet });
    matchResultInfo = { mode: 'net', won: playerWon, bet: net.bet };
    showResult(playerWon);
  }

  function netGuestOver(m) {
    if (net.payoutDone) return;
    net.payoutDone = true;
    var won = m.w === 'g' ? true : (m.w === 'h' ? false : null);
    if (m.w === 'g') save.coins += net.bet * 2;
    else if (m.w === 'd') save.coins += net.bet;
    saveNow();
    refreshCoins();
    matchSettled = true;
    matchResultInfo = { mode: 'net', won: won, bet: net.bet };
    showResult(won);
  }

  function netCleanupFight() {
    destroyFighterVideos(player);
    destroyFighterVideos(bot);
    player = null; bot = null; winner = null; roundWinner = null;
    keys.clear();
    btnHold.left = false; btnHold.right = false;
    touchHold.left = false; touchHold.right = false;
    resetFx();
    setBanner('');
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.menuBtn.classList.add('hidden');
    el.result.classList.add('hidden');
    if (isTouch) el.touch.classList.add('hidden');
    el.menu.classList.remove('hidden');
    el.startBtn.disabled = false;
    el.rematchBtn.disabled = false;
    el.loadNote.textContent = '';
  }

  function netOnClosed() {
    net.connected = false; net.listening = false; net.connecting = false;
    if (net.closedHandled) return;
    net.closedHandled = true;
    setTimeout(function () { net.closedHandled = false; }, 400);
    var inFight = !!(currentFight && currentFight.mode === 'net' && !matchSettled);
    if (inFight) {
      if (!net.payoutDone) { net.payoutDone = true; save.coins += net.bet; saveNow(); }
      matchSettled = true;
      netCleanupFight();
      netSetMsg('Связь потеряна — ставка ' + net.bet + ' жетонов возвращена.');
      gameState = 'menu';
      currentFight = null;
      showScreen('net');
    } else {
      netSetMsg('Соединение закрыто.');
      renderNet();
    }
  }

  function netBeginFight(cfg) {
    net.inMatch = true;
    net.payoutDone = false;
    net.remoteMove = 0; net.lastMvSent = 0;
    net.snapAcc = 0; net.lastGs = ''; net.lastPw = 0;
    net.hostChar = cfg.hostChar; net.guestChar = cfg.guestChar;
    net.bet = cfg.bet; net.map = cfg.map || 1;
    currentFight = { mode: 'net', role: net.role, bet: cfg.bet, map: cfg.map || 1, hostChar: cfg.hostChar, guestChar: cfg.guestChar };
    el.result.classList.add('hidden');
    startMatch(cfg.myChar, cfg.oppChar);
  }

  function netPickMode(mode) {
    if (net.connected || net.listening || net.connecting) return;
    net.mode = (mode === 'bt') ? 'bt' : 'wifi';
    net.hosts = []; net.devices = []; net.scanning = false;
    netSetMsg('');
    renderNet();
  }

  function netLeaveScreen() {
    if (net.connected || net.listening || net.connecting) {
      if (net.connected) netSend({ t: 'bye' });
      netDisconnect(); net.role = null;
    }
    netSetMsg('');
    showScreen('main');
  }

  function netHostButton() {
    if (net.connected || net.listening || net.connecting) {
      if (net.connected) netSend({ t: 'bye' });
      netDisconnect(); net.role = null; net.room = null; net.guestReady = false; net.peerName = '';
      netSetMsg('');
      renderNet();
      return;
    }
    netHostStart();
  }

  function netHostStart() {
    if (gameState !== 'menu' || splashActive) return;
    if (net.connected || net.listening || net.connecting) return;
    var hc = el.netHostChar.value;
    var bet = parseInt(el.netBet.value, 10) || 0;
    var mp = parseInt(el.netMap.value, 10) || 1;
    if (!G.characters[hc]) hc = 'super-meloch';
    if (bet < 1) { netSetMsg('Мало жетонов для ставки — нужен хотя бы 1.'); return; }
    if (save.coins < bet) { netSetMsg('Недостаточно жетонов для ставки ' + bet + '.'); return; }
    net.role = 'host'; net.hostChar = hc; net.bet = bet; net.map = mp; net.betChoice = bet; net.mapChoice = mp;
    net.guestChar = null; net.guestReady = false; net.peerName = ''; net.room = null;
    net.hosts = []; net.devices = []; net.scanning = false;
    netSetMsg((net.mode === 'bt' ? 'Запуск Bluetooth-сервера…' : 'Запуск сервера Wi-Fi…'));
    renderNet();
    netActionStart();
  }

  function netGuestConnect(target) {
    if (gameState !== 'menu' || splashActive) return;
    target = (target || '').trim();
    if (!target) { netSetMsg('Введи IP хоста или выбери игру из списка.'); return; }
    if (net.connected || net.connecting || net.listening) { netSetMsg('Уже есть активное подключение — сначала отмени.'); return; }
    var gc = el.netGuestChar.value;
    if (!G.characters[gc]) gc = 'super-meloch';
    net.role = 'guest'; net.myChar = gc; net.room = null; net.guestReady = false; net.peerName = '';
    net.connecting = true;
    netSetMsg(netIsWeb() ? 'Подключение… (обмен кодами P2P)' : ('Подключение к ' + target + '…'));
    renderNet();
    netActionConnect(target);
  }

  function netGuestAccept() {
    if (net.role !== 'guest' || !net.connected || !net.room || net.guestReady) return;
    var gc = el.netGuestChar.value;
    if (!G.characters[gc]) gc = 'super-meloch';
    if (save.coins < net.room.bet) { netSetMsg('Не хватает жетонов: нужно ' + net.room.bet + ', у тебя ' + save.coins + '.'); renderNet(); return; }
    net.myChar = gc; net.guestChar = gc; net.guestReady = true;
    netSend({ t: 'accept', char: gc });
    netSetMsg('');
    renderNet();
  }

  function netFind() {
    if (gameState !== 'menu' || splashActive) return;
    if (net.connected || net.listening || net.connecting) return;
    if (netIsWeb()) { netSetMsg('Сеть напрямую (P2P): хост жмёт «СОЗДАТЬ ИГРУ» и присылает тебе КОД-ПРИГЛАШЕНИЕ; вставь его в поле «Код от друга» и нажми «ПОДКЛЮЧИТЬ».'); renderNet(); return; }
    net.scanning = true;
    if (net.mode === 'bt') { net.devices = []; } else { net.hosts = []; }
    netSetMsg('');
    renderNet();
    netActionDiscover();
  }

  function netHostStartFight() {
    if (net.role !== 'host' || !net.connected || !net.guestReady) return;
    if (gameState === 'loading') return;
    if (save.coins < net.bet) { netSetMsg('Недостаточно жетонов для ставки ' + net.bet + '.'); return; }
    save.coins -= net.bet; saveNow(); refreshCoins();
    netSend({ t: 'start', h: net.hostChar, g: net.guestChar, bet: net.bet, map: net.map });
    netBeginFight({ myChar: net.hostChar, oppChar: net.guestChar, hostChar: net.hostChar, guestChar: net.guestChar, bet: net.bet, map: net.map });
  }

  function netRematch() {
    if (!currentFight || currentFight.mode !== 'net') return;
    if (!net.connected) { netSetMsg('Соединение потеряно.'); returnToMenu(); return; }
    if (net.role === 'host') netHostRematch();
    else netSend({ t: 'want' });
  }

  function netHostRematch() {
    if (net.role !== 'host' || !net.connected || gameState === 'loading') return;
    if (save.coins < net.bet) { netSetMsg('Недостаточно жетонов для реванша (' + net.bet + ').'); return; }
    save.coins -= net.bet; saveNow(); refreshCoins();
    netSend({ t: 'rematch', h: net.hostChar, g: net.guestChar, bet: net.bet, map: net.map });
    netBeginFight({ myChar: net.hostChar, oppChar: net.guestChar, hostChar: net.hostChar, guestChar: net.guestChar, bet: net.bet, map: net.map });
  }

  function renderNet() {
    if (!el.netScreen) return;
    refreshCoins();
    var mbtns = document.querySelectorAll('.net-mode');
    for (var i = 0; i < mbtns.length; i++) {
      mbtns[i].classList.toggle('active', mbtns[i].getAttribute('data-netmode') === net.mode);
    }
    var isBt = net.mode === 'bt';
    var webOn = netIsWeb();
    if (el.netWebChk) el.netWebChk.checked = webOn;
    if (el.netSrvRow) el.netSrvRow.classList.add('hidden');
    if (el.p2pPanel) el.p2pPanel.classList.toggle('hidden', !webOn);
    if (el.netHint) el.netHint.textContent = webOn
      ? 'СЕТЬ НАПРЯМУЮ (P2P, БЕЗ ПК И СЕРВЕРА): Хост: «СОЗДАТЬ ИГРУ» → появится КОД-ПРИГЛАШЕНИЕ (скопируй и отправь другу в мессенджере). Гость: вставь этот код в поле «Код от друга» и нажми «ПОДКЛЮЧИТЬ» → получится КОД-ОТВЕТ, отправь его хосту. Хост вставляет КОД-ОТВЕТ в поле «Код от друга» и жмёт «ПОДКЛЮЧИТЬ».'
      : (isBt
        ? 'Bluetooth: включи Bluetooth на обоих телефонах. Хост: «СОЗДАТЬ ИГРУ» и разреши телефону быть видимым (5 мин). Гость: «НАЙТИ УСТРОЙСТВА» и выбери телефон хоста.'
        : 'Wi-Fi / хотспот: подключи оба телефона к одной Wi-Fi сети (или включи хотспот на одном). Хост: «СОЗДАТЬ ИГРУ» и покажи сопернику адрес. Гость: введи IP или нажми «НАЙТИ ИГРЫ».');
    if (el.netIpRow) el.netIpRow.classList.toggle('hidden', webOn || isBt);
    if (el.netIpInput) el.netIpInput.placeholder = 'IP хоста, напр. 192.168.1.5';
    if (el.netFindBtn) el.netFindBtn.textContent = isBt ? 'НАЙТИ УСТРОЙСТВА' : 'НАЙТИ ИГРЫ';
    if (el.netFindBtn) el.netFindBtn.classList.toggle('hidden', webOn);

    // Ставки
    var bets = [];
    [10, 25, 50, 100, 250, 500, 1000].forEach(function (v) { if (v <= save.coins) bets.push(v); });
    if (save.coins >= 1 && bets.indexOf(save.coins) === -1) bets.push(save.coins);
    if (el.netBet) {
      el.netBet.innerHTML = '';
      if (!bets.length) {
        var o0 = document.createElement('option');
        o0.value = '0'; o0.textContent = 'мало жетонов';
        el.netBet.appendChild(o0);
      } else {
        bets.forEach(function (v) {
          var o = document.createElement('option');
          o.value = String(v); o.textContent = v + ' жет.';
          el.netBet.appendChild(o);
        });
        if (bets.indexOf(net.betChoice) !== -1) el.netBet.value = String(net.betChoice);
        else { net.betChoice = bets[0]; el.netBet.value = String(bets[0]); }
      }
    }

    // Хост
    var hn = [];
    if (net.role === 'host' && net.listening) {
      if (net.hostInfo && net.hostInfo.p2p) hn.push('Ждём ответа друга: скопируй КОД-ПРИГЛАШЕНИЕ из поля ниже и отправь ему; потом вставь его КОД-ОТВЕТ в поле «Код от друга» и нажми «ПОДКЛЮЧИТЬ».');
      else if (net.hostInfo && net.hostInfo.web) hn.push('Ждём соперника. КОД КОМНАТЫ: ' + net.hostInfo.code + ' — введи его на втором телефоне (iPhone или Android) и нажми «ВОЙТИ».');
      else if (isBt) hn.push('Ждём соперника по Bluetooth… (телефон видим 5 минут)');
      else {
        var ips = (net.hostInfo && net.hostInfo.ips) || [];
        hn.push('Ждём соперника. Адрес для подключения: ' + (ips.length ? ips.join(' / ') : '—') + ':' + ((net.hostInfo && net.hostInfo.port) || 47800));
      }
    }
    if (net.role === 'host' && net.connected) {
      if (net.peerName) hn.push('Соперник: ' + net.peerName + (net.guestReady ? ' · боец: ' + charName(net.guestChar) : ' (выбирает бойца…)'));
      else hn.push('Соперник подключился…');
      if (net.guestReady) hn.push('Ставка: ' + net.bet + ' жетонов. Твой боец: ' + charName(net.hostChar) + '. Жми «НАЧАТЬ БОЙ».');
    }
    if (el.netHostNote) el.netHostNote.textContent = hn.join(' ');
    if (el.netStartBtn) el.netStartBtn.classList.toggle('hidden', !(net.role === 'host' && net.connected && net.guestReady));
    if (el.netHostBtn) el.netHostBtn.textContent = (net.role === 'host' && (net.listening || net.connected || net.connecting)) ? 'ОТМЕНИТЬ' : 'СОЗДАТЬ ИГРУ';

    // Гость
    var gn = [];
    if (net.role === 'guest' && net.connecting) gn.push('Подключение…');
    if (net.role === 'guest' && net.connected) {
      if (net.room) {
        gn.push('Хост: ' + net.room.name + ' · боец: ' + charName(net.room.char) + ' · ставка: ' + net.room.bet + ' жетонов.');
        if (save.coins < net.room.bet) gn.push('Не хватает жетонов на такую ставку!');
        else if (!net.guestReady) gn.push('Нажми «ПРИНЯТЬ СТАВКУ И В БОЙ».');
        else gn.push('Ставка принята — ждём, пока хост начнёт бой…');
      } else gn.push('Подключено, ждём данные комнаты…');
    }
    if (el.netGuestNote) el.netGuestNote.textContent = gn.join(' ');
    if (el.netAcceptBtn) {
      var showAccept = net.role === 'guest' && net.connected && !!net.room && !net.guestReady;
      el.netAcceptBtn.classList.toggle('hidden', !showAccept);
      el.netAcceptBtn.disabled = !(showAccept && save.coins >= net.room.bet);
    }

    // Список найденного
    if (el.netList) {
      el.netList.innerHTML = '';
      var addItem = function (label, target) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'net-item';
        b.setAttribute('data-net-target', target);
        b.textContent = label;
        el.netList.appendChild(b);
      };
      if (isBt) {
        net.devices.forEach(function (d) {
          addItem((d.name || 'Без имени') + (d.bonded ? ' · сопряжён' : '') + ' [' + d.addr + ']', d.addr);
        });
      } else {
        net.hosts.forEach(function (h) {
          if (h.web || h.code) addItem((h.name || 'Хост') + ' · код ' + (h.code || h.ip), String(h.code || h.ip));
          else addItem(h.name + ' · ' + h.ip + ':' + h.port, h.ip + ':' + h.port);
        });
      }
      if (!el.netList.children.length && net.scanning) {
        var sc = document.createElement('div');
        sc.className = 'net-scanning';
        sc.textContent = 'Поиск…';
        el.netList.appendChild(sc);
      }
    }

    var st = '';
    if (net.role === 'host' && (net.listening || net.connected)) st = net.connected ? 'ХОСТ · СОПЕРНИК ПОДКЛЮЧЁН' : 'ХОСТ · ЖДЁМ СОПЕРНИКА';
    else if (net.role === 'guest' && net.connected) st = 'ГОСТЬ · ПОДКЛЮЧЕНО';
    else if (net.role === 'guest' && net.connecting) st = 'ГОСТЬ · ПОДКЛЮЧЕНИЕ…';
    if (el.netStatus) el.netStatus.textContent = st;
    if (el.netMsg) el.netMsg.textContent = net.msg || '';
  }

  /* ================= v2.46: пауза, академия, выживание, дуэли, турнир, бой дня ================= */
  function pauseFight() {
    if (gameState !== 'fight' && gameState !== 'countdown' && gameState !== 'roundover') return;
    pausedFrom = gameState;
    gameState = 'paused';
    var pz = document.getElementById('pauseBox');
    if (pz) pz.classList.remove('hidden');
    var pm = document.getElementById('pauseMsg');
    if (pm) pm.textContent = (currentFight && currentFight.mode === 'career') ? 'В карьере «Сдаться» = поражение в этом бою.' : 'Пауза.';
    try { Sfx.tick(); } catch (e) {}
  }
  function resumeFight() {
    if (gameState !== 'paused') return;
    gameState = pausedFrom || 'fight';
    var pz = document.getElementById('pauseBox');
    if (pz) pz.classList.add('hidden');
  }
  function pauseSettings() {
    Sfx.init();
    Sfx.setMuted(!Sfx.isMuted());
    var mb = document.getElementById('muteBtn');
    if (mb) mb.textContent = Sfx.isMuted() ? 'ЗВУК: ВЫКЛ' : 'БЕЗ ЗВУКА';
    var pm = document.getElementById('pauseMsg');
    if (pm) pm.textContent = 'Звук: ' + (Sfx.isMuted() ? 'выключен' : 'включён') + (pad.on ? ' · Геймпад подключён' : ' · Геймпад: нажми кнопку на геймпаде');
  }
  function pauseSurrender() {
    if (gameState !== 'paused') return;
    var pz = document.getElementById('pauseBox'); if (pz) pz.classList.add('hidden');
    gameState = pausedFrom || 'fight';
    returnToMenu();
  }

  function pollGamepad() {
    if (!navigator.getGamepads) return;
    var g = null;
    try { var gs = navigator.getGamepads(); for (var i = 0; i < gs.length; i++) if (gs[i] && gs[i].connected) { g = gs[i]; break; } } catch (e) {}
    if (!g) { if (pad.on) { pad.on = false; pad.move = 0; pad.block = false; pad.prev = {}; } return; }
    pad.on = true;
    var b = g.buttons || [];
    function pr(i) { return !!(b[i] && b[i].pressed); }
    var ax = (g.axes && g.axes.length) ? g.axes[0] : 0;
    var mv = 0;
    if (ax < -0.35 || pr(14)) mv = -1; else if (ax > 0.35 || pr(15)) mv = 1;
    pad.move = mv;
    pad.block = pr(4) || pr(5) || pr(6);
    if (gameState === 'fight') {
      var acts = { 0: 'jump', 1: 'hook', 2: 'kick', 3: 'low', 7: 'sweep', 11: 'super', 13: 'super' };
      for (var k in acts) {
        var np = pr(parseInt(k, 10));
        if (np && !pad.prev[k]) { if (acts[k] === 'jump') doJump(); else doAttack(acts[k]); }
        pad.prev[k] = np;
      }
    }
    if ((pr(9) || pr(8)) && !pad.prev[9]) { pad.prev[9] = true; handleKeyDown('Escape'); }
    else if (!(pr(9) || pr(8))) pad.prev[9] = false;
  }

  /* --- Академия (обучение) --- */
  var TUT_STEPS = [
    { key: 'move', title: 'ХОДЬБА', hint: 'ХОДЬБА: нажми ← / → (A / D)' },
    { key: 'block', title: 'БЛОК', hint: 'БЛОК: зажми S / Shift (или кнопку БЛОК)' },
    { key: 'hook', title: 'ХУК', hint: 'ХУК: нажми J — попади по груше' },
    { key: 'combo', title: 'КОМБО', hint: 'КОМБО: попади 3 раза подряд' },
    { key: 'super', title: 'СУПЕР', hint: 'СУПЕР: нажми U (нужен открытый супер)' },
    { key: 'fight', title: 'ПЕРВЫЙ БОЙ', hint: 'ОБУЧЕНИЕ: выйди в меню и выиграй бой в АРКАДЕ или КАРЬЕРЕ' }
  ];
  function tutActive() { return !!(currentFight && currentFight.tutorial); }
  function tutEnsure() {
    if (!save.tut || typeof save.tut !== 'object') save.tut = { step: 0, done: false };
    return save.tut;
  }
  function tutNext() {
    var t = tutEnsure();
    if (t.done) return;
    if (t.step < 5) t.step++;
    saveNow();
    try { Sfx.reward(); } catch (e) {}
    if (t.step === 5) setBanner('ОБУЧЕНИЕ ПРОЙДЕНО! ТЕПЕРЬ ПЕРВЫЙ БОЙ');
  }
  function renderTutorial() {
    refreshCoins();
    var t = tutEnsure();
    var box = document.getElementById('tutList');
    if (box) {
      var h = '';
      for (var i = 0; i < TUT_STEPS.length; i++) {
        var done = t.done || i < t.step;
        var cur = !t.done && i === t.step;
        h += '<div class="cheat-card"><div class="cheat-code">' + (done ? '✓' : (cur ? '▶' : (i + 1))) + '</div><div class="cheat-desc">' + escHtml(TUT_STEPS[i].hint) + (cur ? ' ← сейчас' : '') + '</div></div>';
      }
      box.innerHTML = h;
    }
    var tm = document.getElementById('tutMsg');
    if (tm) tm.textContent = t.done ? 'Академия пройдена! Награда получена: +100 золота и обычный ключ.' : (t.step === 5 ? 'Шаги в академии выполнены! Осталось выиграть бой в АРКАДЕ или КАРЬЕРЕ — и награда твоя.' : 'Пройди шаги по порядку: тренировка на груше, затем первый бой.');
    var b = document.getElementById('tutStartBtn');
    if (b) { b.disabled = !!t.done; b.textContent = t.done ? 'ОБУЧЕНИЕ ПРОЙДЕНО' : (t.step >= 5 ? 'В ПЕРВЫЙ БОЙ: ОТКРОЙ АРКАДУ ИЛИ КАРЬЕРУ' : 'ПРОДОЛЖИТЬ ОБУЧЕНИЕ'); }
  }
  function tutStartFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    var t = tutEnsure();
    if (t.done) { renderTutorial(); return; }
    if (t.step >= 5) { tutMsgShow('Шаги академии пройдены — выиграй бой в АРКАДЕ или КАРЬЕРЕ!'); return; }
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    currentFight = { mode: 'train', level: 0, player: save.char, bot: 'bag', map: 1, tutorial: true };
    startMatch(save.char, 'bag');
  }
  function tutMsgShow(m) { var tm = document.getElementById('tutMsg'); if (tm) tm.textContent = m; }

  /* --- Фаза 2 босса --- */
  function bossRage() {
    if (!bot || bot.phase2) return;
    bot.phase2 = true; bot.enraged = true;
    bot.moveSpeed = (bot.moveSpeed || BOT_SPEED) * 1.3;
    bot.dmgBonus = (bot.dmgBonus || 0) + 2;
    botAI.cooldown = 0;
    setBanner('ЯРОСТЬ БОССА!');
    addShake(16, 0.25);
    try { Sfx.botIn(); } catch (e) {}
  }

  /* --- Выживание: волны на одном HP --- */
  function startSurviveFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    var opp = randomOpponent();
    currentFight = { mode: 'survive', level: 0, wave: 1, player: save.char, bot: opp, map: 1 + Math.floor(Math.random() * MAP_COUNT) };
    startMatch(save.char, opp);
  }
  function surviveNextWave() {
    if (!currentFight || currentFight.mode !== 'survive') return;
    var st = save.stats || (save.stats = {});
    var cleared = (currentFight.wave || 1);
    if (cleared > (st.survBest || 0)) st.survBest = cleared;
    currentFight.wave = cleared + 1;
    var w = currentFight.wave;
    bot.maxHp = 100 + w * 20;
    bot.reset(890, -1);
    bot.hp = bot.maxHp;
    bot.dmgBonus = 2 + w;
    resetBotAI();
    roundT = ROUND_TIME;
    gameState = 'fight';
    setBanner('ВОЛНА ' + w);
    try { Sfx.botIn(); } catch (e) {}
    saveNow();
    updateHud();
  }

  /* --- Дуэли на ставку --- */
  var DUELS = [
    { name: 'НОВИЧОК', bet: 10, mult: 2, diff: 'easy', desc: 'Слабый бот. Победа: возврат ставки ×2.' },
    { name: 'ЛЮБИТЕЛЬ', bet: 25, mult: 2, diff: 'normal', desc: 'Средний бот. Победа: ×2 ставки.' },
    { name: 'ПРОФИ', bet: 50, mult: 2.5, diff: 'hard', desc: 'Сильный бот. Победа: ×2,5 ставки.' },
    { name: 'ЛЕГЕНДА', bet: 100, mult: 3, diff: 'chaos', desc: 'МЕГА ХАОС. Победа: ×3 ставки.' }
  ];
  var duelMsgText = '';
  function renderDuel() {
    refreshCoins();
    var box = document.getElementById('duelList');
    if (!box) return;
    var h = '';
    for (var i = 0; i < DUELS.length; i++) {
      var d = DUELS[i];
      var can = save.coins >= d.bet;
      h += '<div class="cheat-card"><div class="cheat-code">★' + (i + 1) + '</div><div class="cheat-desc">' + escHtml(d.name) + ' · ставка ' + d.bet + ' жетонов · выигрыш ' + Math.round(d.bet * d.mult) + ' жетонов. ' + escHtml(d.desc) + '</div>' +
        '<button class="big-btn small" type="button" data-duel="' + i + '"' + (can ? '' : ' disabled') + '>СТАВКА ' + d.bet + ' ЖЕТ.</button></div>';
    }
    box.innerHTML = h;
    var dm = document.getElementById('duelMsg'); if (dm) dm.textContent = duelMsgText || '';
  }
  function startDuel(i) {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    var d = DUELS[i]; if (!d) return;
    if (save.coins < d.bet) { duelMsgText = 'Не хватает жетонов на ставку ' + d.bet + '.'; renderDuel(); return; }
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    save.coins -= d.bet; saveNow();
    var opp = randomOpponent();
    currentFight = { mode: 'duel', level: i, player: save.char, bot: opp, map: 1 + Math.floor(Math.random() * MAP_COUNT), bet: d.bet, mult: d.mult, diffKey: d.diff, duelName: d.name };
    startMatch(save.char, opp);
  }

  /* --- Турнир на 8 бойцов --- */
  var tourMsgText = '';
  var TOUR_ROUNDS = ['1/4 ФИНАЛА', '1/2 ФИНАЛА', 'ФИНАЛ'];
  function startTournament() {
    if (splashActive) return;
    var pool = Object.keys(G.characters).filter(function (id) { return id !== 'bag'; });
    for (var i = pool.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[k]; pool[k] = t; }
    save.tour = { active: true, round: 0, opps: pool.slice(0, 3) };
    tourMsgText = 'Турнир начат! Три победы подряд — и приз твой.';
    saveNow();
    renderTour();
  }
  function startTourFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    var tr = save.tour || { active: false };
    if (!tr.active || !tr.opps || !tr.opps.length) { tourMsgText = 'Сначала начни новый турнир.'; renderTour(); return; }
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    var opp = tr.opps[tr.round];
    if (!G.characters[opp]) { tourMsgText = 'Ошибка турнира — начни новый.'; renderTour(); return; }
    currentFight = { mode: 'tour', level: tr.round, player: save.char, bot: opp, map: 1 + tr.round * 4 };
    startMatch(save.char, opp);
  }
  function renderTour() {
    refreshCoins();
    var tr = save.tour || { active: false, round: 0, opps: [] };
    var box = document.getElementById('tourBody');
    if (box) {
      var h = '';
      if (!tr.active) {
        h = '<div class="inv-empty">Турнир не идёт. Нажми «НОВЫЙ ТУРНИР» — соберётся сетка из 8 бойцов: игрок + 7 случайных соперников. Плей-офф: 1/4 → 1/2 → финал. Приз — Легендарный кейс и 150 золота.</div>';
      } else {
        h += '<div class="cheat-card"><div class="cheat-code">ТЫ</div><div class="cheat-desc">' + escHtml(charName(save.char)) + ' — ' + TOUR_ROUNDS[Math.min(2, tr.round || 0)] + '</div></div>';
        for (var i = 0; i < 3; i++) {
          var opp = tr.opps[i] || '';
          var st = i < (tr.round || 0) ? '✓ пройден' : (i === (tr.round || 0) ? '▶ следующий соперник' : 'дальше');
          h += '<div class="cheat-card"><div class="cheat-code">' + (i + 1) + '</div><div class="cheat-desc">' + TOUR_ROUNDS[i] + ': ' + escHtml(charName(opp)) + ' (' + RARITY_NAME[charRarity(opp)] + ') — ' + st + '</div></div>';
        }
      }
      box.innerHTML = h;
    }
    var tm = document.getElementById('tourMsg'); if (tm) tm.textContent = tourMsgText || '';
    var fb = document.getElementById('tourFightBtn');
    if (fb) {
      fb.disabled = !tr.active;
      fb.textContent = tr.active ? ('В БОЙ: ' + TOUR_ROUNDS[Math.min(2, tr.round || 0)] + ' · ' + charName(tr.opps[tr.round])) : 'В БОЙ';
    }
  }

  /* --- Бой дня (ежедневный модификатор) --- */
  var DAILY_MODS = [
    { id: 'kicks', name: 'ТОЛЬКО НОГИ', desc: 'Разрешены только удар ногой (K), подсечки и супер; хук и удар снизу запрещены.' },
    { id: 'hooks', name: 'ТОЛЬКО ХУКИ', desc: 'Разрешены только хук (J) и супер; удары ногой и снизу запрещены.' },
    { id: 'noblock', name: 'БЕЗ БЛОКА', desc: 'Блок отключён у обоих бойцов.' },
    { id: 'x2', name: 'ДВОЙНОЙ УРОН', desc: 'Все удары наносят ×2 урона.' },
    { id: 'half', name: 'ХРУПКИЕ БОЙЦЫ', desc: 'У обоих бойцов всего 50 HP.' },
    { id: 'slow', name: 'МЕДЛЕННЫЕ БОЙЦЫ', desc: 'Скорость передвижения у обоих ×0,65.' },
    { id: 'fast', name: 'БЫСТРЫЕ КУЛДАУНЫ', desc: 'Супер заряжается вдвое быстрее.' },
    { id: 'superall', name: 'СУПЕР ДЛЯ ВСЕХ', desc: 'Супер открыт обоим бойцам, кулдаун 2 секунды.' },
    { id: 'infinite', name: 'БЕСКОНЕЧНАЯ СТАМИНА', desc: 'Удары не тратят стамину.' },
    { id: 'nojump', name: 'ТОЛЬКО ЗЕМЛЯ', desc: 'Прыжки и воздушные удары запрещены.' }
  ];
  // Выбор по дате: у всех игроков в один день один и тот же модификатор, но день ото дня он меняется псевдослучайно.
  function dailyMod() { return DAILY_MODS[hashStr32('mod|' + dayKeyStr()) % DAILY_MODS.length]; }
  function refreshDailyNote() {
    var el2 = document.getElementById('dailyNote');
    if (el2) { var m = dailyMod(); el2.textContent = 'БОЙ ДНЯ: ' + m.name + ' — ' + m.desc + ' Награда: 15 жетонов и 60 золота.'; }
  }
  function startDailyFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    if (!isUnlocked(save.char)) save.char = save.unlocked[0];
    var m = dailyMod();
    var opp = randomOpponent();
    currentFight = { mode: 'daily', level: 0, player: save.char, bot: opp, map: 1 + Math.floor(Math.random() * MAP_COUNT), mod: m.id, modName: m.name };
    startMatch(save.char, opp);
  }

  /* --- Hot-seat: второй игрок на том же устройстве --- */
  function hotBotMove() {
    var m = 0;
    if (keys.has('ArrowLeft')) m -= 1;
    if (keys.has('ArrowRight')) m += 1;
    return m;
  }
  function doBotKey(a) {
    if (!(gameState === 'fight' && player && bot && !bot.isBag)) return;
    if (a === 'jump') bot.tryJump(hotBotMove());
    else if (a === 'super') { if (!bot.guarding) bot.startAttack('super', player); }
    else if (!bot.guarding) bot.startAttack(a, player);
  }

  /* --- Визуальная карточка бойца --- */
  function renderCard() {
    refreshCoins();
    var ids = save.unlocked.slice();
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    var sel = document.getElementById('cardSel');
    if (sel) fillSelect(sel, ids, save.char, true);
    var id = (sel && sel.value && isUnlocked(sel.value)) ? sel.value : save.char;
    var box = document.getElementById('cardBody');
    if (!box || !G.characters[id]) return;
    var u = getUpg(id), rar = charRarity(id);
    var hp = 100 + u.hp * 20;
    var dmg = 5 + u.dmg;
    var moves = (G.characters[id] && G.characters[id].moves) || {};
    var maxReach = 0, names = Object.keys(moves);
    for (var i = 0; i < names.length; i++) { var r = moves[names[i]].reach || 0; if (r > maxReach) maxReach = r; }
    var air = G.characters[id].air; if (air && air.reach > maxReach) maxReach = air.reach;
    var cds = u.super ? (SUPER_COOLDOWN - Math.max(0, Math.min(2, u.super - 1))) : 0;
    var spd = Math.round(100 * (1 + 0.02 * u.speed));
    function bar(lbl, val, max, txt) {
      var p = Math.max(4, Math.min(100, Math.round(val / max * 100)));
      return '<div class="card-row"><div class="card-lbl">' + lbl + '</div><div class="card-bar"><div class="card-fill" style="width:' + p + '%"></div></div><div class="card-val">' + escHtml(String(txt)) + '</div></div>';
    }
    box.innerHTML = '<div class="card-head"><img class="card-portrait" src="assets/portraits/' + id + '.png" alt=""><div><div class="card-name">' + escHtml(charName(id)) + '</div><div class="rar ' + rar + '">' + RARITY_NAME[rar] + '</div></div></div>' +
      bar('HP', hp, 160, hp + ' HP') +
      bar('УРОН', dmg, 15, '+' + u.dmg + ' (база ' + dmg + ')') +
      bar('СКОРОСТЬ', spd, 106, spd + '%') +
      bar('ДАЛЬНОСТЬ', maxReach, 200, maxReach + ' px') +
      bar('СУПЕР', u.super ? (4 - cds) : 0, 3, u.super ? ('кд ' + cds + ' с') : 'не открыт') +
      bar('ЗАЩИТА', 100 - u.def * 2, 100, '−' + (u.def * 2) + '% урона');
  }

  /* ---------------- v2.56: офлайн-режим (service worker + кэш файлов) ---------------- */
  function offlineNote(t) {
    var n = document.getElementById('offlineNote');
    if (n) n.textContent = t || '';
  }
  function initOffline() {
    if (!('serviceWorker' in navigator)) return;
    try {
      if (location.protocol !== 'https:' && location.protocol !== 'http:') return;
      if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    } catch (e) { return; }
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      function startPrecache(sw) {
        if (!sw || !sw.postMessage) return;
        function onMsg(ev) {
          var d = ev.data || {};
          if (d.type === 'precache-progress') offlineNote('Офлайн-загрузка: ' + d.done + ' / ' + d.total + '…');
          else if (d.type === 'precache-done') {
            try { navigator.serviceWorker.removeEventListener('message', onMsg); } catch (e) {}
            offlineNote(d.ok >= d.total ? 'Офлайн-режим готов — можно играть без интернета.' : 'Офлайн-кэш: ' + d.ok + ' / ' + d.total + ' (не всё скачалось — проверь интернет).');
          }
        }
        offlineNote('Офлайн-загрузка…');
        navigator.serviceWorker.addEventListener('message', onMsg);
        sw.postMessage({ cmd: 'precache', ios: IS_IOS });
      }
      if (reg.active) { startPrecache(reg.active); return; }
      var w = reg.installing || reg.waiting;
      if (!w) return;
      w.addEventListener('statechange', function () {
        if (w.state === 'activated') startPrecache(w);
      });
    }).catch(function () {});
  }
  try { window.addEventListener('load', initOffline); } catch (e) {}

  /* ================= v2.61: достижения, зал славы, сюжет, команды, песочница, реплеи, скины, пропуск, лиги, арены, хитбоксы, испытания, настройки ================= */
  var KEY_DEFAULT = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['ArrowUp', 'KeyW', 'Space'],
    block: ['KeyS', 'ShiftLeft'], hook: ['KeyJ', 'KeyZ'], kick: ['KeyK', 'KeyX'], low: ['KeyL', 'KeyC'],
    sweep: ['KeyI'], sweep2: ['KeyO'], super: ['KeyU'], taunt: ['KeyT'], tag: ['KeyQ']
  };
  var KEY_ACTIONS = [
    { id: 'left', name: 'Влево' }, { id: 'right', name: 'Вправо' }, { id: 'jump', name: 'Прыжок' },
    { id: 'block', name: 'Блок' }, { id: 'hook', name: 'Хук' }, { id: 'kick', name: 'Удар ногой' },
    { id: 'low', name: 'Удар снизу' }, { id: 'sweep2', name: 'Подсечка 2' }, { id: 'super', name: 'Супер' }, { id: 'taunt', name: 'Победа' }
  ];
  var keyCaptureAction = '';
  var setMsgText = '';
  function settings() { if (!save.settings) save.settings = { vibro: true, keyScale: 1, keyX: 0, keyY: 0, keys: {}, hitbox: true }; return save.settings; }
  function actKeys(action) {
    var st = settings();
    var custom = st.keys && st.keys[action];
    var def = (KEY_DEFAULT[action] || []).slice();
    if (custom && def.indexOf(custom) === -1) def.push(custom);
    return def;
  }
  function hasAct(code, action) { return actKeys(action).indexOf(code) !== -1; }
  function keyName(code) {
    if (!code) return '—';
    return String(code).replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num').replace(/^Arrow/, '');
  }
  function vibro(ms) {
    try { if (isTouch && settings().vibro !== false && navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {}
  }
  function applyTouchLayoutPrefs() {
    var st = settings();
    if (!el.touch) return;
    var sc = Math.max(0.6, Math.min(1.6, +st.keyScale || 1));
    el.touch.style.transformOrigin = '50% 100%';
    el.touch.style.transform = 'translate(' + Math.round(+st.keyX || 0) + 'px,' + Math.round(+st.keyY || 0) + 'px) scale(' + sc.toFixed(2) + ')';
  }

  /* ---------- Скины и косметика ---------- */
  function achCount() { try { return Object.keys(save.ach || {}).length; } catch (e) { return 0; } }
  var SKINS = [
    { id: 'default', name: 'Классика', desc: 'Обычный вид бойца.', need: '', filter: '', aura: '', test: function () { return true; } },
    { id: 'gold', name: 'Золотой', desc: 'Золотое свечение.', need: '5 достижений', filter: 'hue-rotate(35deg) saturate(1.45) brightness(1.08)', aura: '#fbbf24', test: function () { return achCount() >= 5; } },
    { id: 'neon', name: 'Неон', desc: 'Кислотный неоновый оттенок.', need: 'уровень аккаунта 5', filter: 'hue-rotate(185deg) saturate(1.7) contrast(1.1)', aura: '#22d3ee', test: function () { return xpLevel() >= 4; } },
    { id: 'toxic', name: 'Токсик', desc: 'Ядовито-зелёная аура.', need: '1 медаль', filter: 'hue-rotate(80deg) saturate(1.5)', aura: '#a3e635', test: function () { return ((save.medals && ((save.medals.gold || 0) + (save.medals.dia || 0))) || 0) >= 1; } },
    { id: 'scarlet', name: 'Алый', desc: 'Боевой алый оттенок.', need: '10 медалей', filter: 'hue-rotate(-45deg) saturate(1.5) contrast(1.08)', aura: '#ef4444', test: function () { return ((save.medals && ((save.medals.gold || 0) + (save.medals.dia || 0))) || 0) >= 10; } },
    { id: 'ice', name: 'Ледяной', desc: 'Холодное сияние.', need: 'пройти башню на СЛОЖНОМ', filter: 'hue-rotate(200deg) saturate(0.65) brightness(1.18)', aura: '#7dd3fc', test: function () { return !!save.careerHard; } },
    { id: 'legend', name: 'Легенда', desc: 'Фиолетовое пламя легенды.', need: 'полная коллекция (19 бойцов)', filter: 'hue-rotate(275deg) saturate(1.6) brightness(1.05)', aura: '#c084fc', test: function () { return !!save.fullCollection || Object.keys(G.characters).filter(function (id) { return save.unlocked.indexOf(id) !== -1; }).length >= Object.keys(G.characters).length; } },
    { id: 'shadow', name: 'Тень', desc: 'Чёрно-белый силуэт чемпиона.', need: '20 побед', filter: 'grayscale(1) contrast(1.35) brightness(1.05)', aura: '#94a3b8', test: function () { return (save.stats.wins || 0) >= 20; } }
  ];
  function skinById(id) { for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i]; return SKINS[0]; }
  function skinUnlocked(sk) { try { return !!sk.test(); } catch (e) { return sk.id === 'default'; } }
  function getSkin(f) {
    if (!f || f.isBag) return null;
    var id = (save.skins && save.skins[f.charId]) || save.skinActive || 'default';
    var sk = skinById(id);
    if (!skinUnlocked(sk)) sk = SKINS[0];
    return sk;
  }
  var skinMsgText = '';
  function renderSkins() {
    refreshCoins();
    var sel = document.getElementById('skinSel');
    var box = document.getElementById('skinList');
    if (!sel || !box) return;
    var ids = save.unlocked.slice().sort(function (a, b) { var ia = TOWER.indexOf(a), ib = TOWER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    var cur = (sel.value && ids.indexOf(sel.value) !== -1) ? sel.value : save.char;
    fillSelect(sel, ids, cur, true);
    var cid = sel.value;
    var active = (save.skins && save.skins[cid]) || 'default';
    var html = '';
    SKINS.forEach(function (sk) {
      var un = skinUnlocked(sk);
      var on = active === sk.id;
      html += '<div class="cheat-card' + (on ? ' lb-me' : '') + '"><div class="cheat-code">' + (on ? '✓' : (un ? '○' : '×')) + '</div><div class="cheat-desc"><b>' + escHtml(sk.name) + '</b> — ' + escHtml(sk.desc) + (un ? '' : ' · ОТКРЫТЬ: ' + escHtml(sk.need)) + '</div><button type="button" class="big-btn small' + (un ? '' : ' secondary') + '" data-skin="' + sk.id + '" data-char="' + cid + '"' + (un ? '' : ' disabled') + '>' + (on ? 'НАДЕТО' : 'НАДЕТЬ') + '</button></div>';
    });
    box.innerHTML = html;
    var msg = document.getElementById('skinMsg');
    if (msg) msg.textContent = skinMsgText || ('Открыто скинов: ' + SKINS.filter(skinUnlocked).length + ' из ' + SKINS.length + '. Скины меняют только вид — на характеристики не влияют.');
  }
  function setSkin(cid, sid) {
    if (!G.characters[cid]) return;
    var sk = skinById(sid);
    if (!skinUnlocked(sk)) { skinMsgText = 'Скин «' + sk.name + '» ещё закрыт: ' + sk.need + '.'; renderSkins(); return; }
    save.skins = save.skins || {};
    save.skins[cid] = sk.id; save.skinActive = sk.id; saveNow();
    skinMsgText = charName(cid) + ': надет скин «' + sk.name + '».';
    renderSkins();
  }

  /* ---------- Сезонный пропуск ---------- */
  var BP_LEVELS = 10, BP_XP_PER = 40;
  var BP_FREE = [
    { gold: 40 }, { key: 'common' }, { gold: 80 }, { key: 'rare' }, { gold: 150 },
    { chest: 'rare' }, { gold: 200 }, { key: 'epic' }, { gold: 300 }, { chest: 'epic' }
  ];
  var BP_PAID = [
    { gold: 150 }, { key: 'rare' }, { gold: 300 }, { key: 'epic' }, { gold: 500 },
    { chest: 'epic' }, { key: 'legendary' }, { gold: 1000 }, { chest: 'legendary' }, { gold: 2000, key: 'legendary' }
  ];
  var BP_PREM_COST = 5;
  function dayNumberLocal() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function bpEpochDay() { if (!save.bpEpoch) save.bpEpoch = dayNumberLocal(); return save.bpEpoch; }
  function bpSeasonNum() { return Math.floor((dayNumberLocal() - bpEpochDay()) / 30) + 1; }
  function bpDaysLeft() { return 30 - ((dayNumberLocal() - bpEpochDay()) % 30); }
  function bpEnsure() {
    var s = bpSeasonNum();
    if (!save.bp || save.bp.season !== s) {
      var prev = save.bp;
      save.bp = { season: s, xp: 0, claimedFree: {}, claimedPaid: {}, prem: false };
      if (prev && prev.season && prev.season <= s + 1) save.bpMsg = 'Начался новый сезон пропуска (сезон ' + s + ')!';
    }
    return save.bp;
  }
  function bpLevel() { var b = bpEnsure(); return Math.max(0, Math.min(BP_LEVELS, Math.floor((b.xp || 0) / BP_XP_PER))); }
  function bpAddXp(n) {
    var b = bpEnsure();
    var before = bpLevel();
    b.xp = Math.max(0, (b.xp || 0) + (n || 0));
    if (bpLevel() > before) save.bpMsg = 'СЕЗОННЫЙ ПРОПУСК: достигнут уровень ' + bpLevel() + '!';
  }
  function bpGrantReward(r) {
    if (!r) return '';
    var out = [];
    if (r.gold) { save.gold = (save.gold || 0) + r.gold; out.push('+' + r.gold + ' золота'); }
    if (r.key) { save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 }; save.keys[r.key] = (save.keys[r.key] || 0) + 1; out.push('+' + keyLabel(r.key)); }
    if (r.chest) { save.inv = save.inv || []; save.inv.push(r.chest); out.push((CHESTS[r.chest] ? CHESTS[r.chest].name : 'кейс') + ' в инвентарь'); }
    return out.join(', ');
  }
  function bpClaim(paid, idx) {
    var b = bpEnsure();
    var lvl = idx + 1;
    if (lvl > bpLevel()) { save.bpMsg = 'Уровень ' + lvl + ' ещё не достигнут.'; renderPass(); return false; }
    if (paid) {
      if (!b.prem) { save.bpMsg = 'Купи премиум-ветку, чтобы забирать платные награды.'; renderPass(); return false; }
      b.claimedPaid = b.claimedPaid || {};
      if (b.claimedPaid[idx]) { save.bpMsg = 'Уже получено.'; renderPass(); return false; }
      b.claimedPaid[idx] = 1;
      save.bpMsg = 'Премиум · уровень ' + lvl + ': ' + bpGrantReward(BP_PAID[idx]) + '.';
    } else {
      b.claimedFree = b.claimedFree || {};
      if (b.claimedFree[idx]) { save.bpMsg = 'Уже получено.'; renderPass(); return false; }
      b.claimedFree[idx] = 1;
      save.bpMsg = 'Бесплатно · уровень ' + lvl + ': ' + bpGrantReward(BP_FREE[idx]) + '.';
    }
    saveNow(); try { Sfx.reward(); } catch (e) {} checkAchievements(); renderPass(); return true;
  }
  function bpBuyPrem() {
    var b = bpEnsure();
    if (b.prem) { save.bpMsg = 'Премиум-ветка уже открыта.'; renderPass(); return false; }
    if (!save.medals) save.medals = { gold: 0, dia: 0 };
    if ((save.medals.dia || 0) < BP_PREM_COST) { save.bpMsg = 'Нужно ' + BP_PREM_COST + ' бриллиантовые ★ (есть ' + (save.medals.dia || 0) + '). Их дают за карьеру на МЕГА ХАОСЕ.'; renderPass(); return false; }
    save.medals.dia -= BP_PREM_COST; b.prem = true; saveNow();
    save.bpMsg = 'Премиум-ветка открыта! Забирай награды на достигнутых уровнях.';
    renderPass(); return true;
  }
  function renderPass() {
    refreshCoins();
    var b = bpEnsure();
    var box = document.getElementById('passBody');
    if (!box) return;
    var lvl = bpLevel();
    var html = '<div class="gold-note">Сезон ' + b.season + ' · до конца сезона: ' + bpDaysLeft() + ' дн. · Уровень пропуска: <b>' + lvl + ' / ' + BP_LEVELS + '</b> · XP: ' + Math.min(b.xp || 0, BP_LEVELS * BP_XP_PER) + ' / ' + (BP_LEVELS * BP_XP_PER) + (b.prem ? ' · <span style="color:#fbbf24">ПРЕМИУМ ОТКРЫТ</span>' : ' · премиум закрыт') + '</div>';
    html += '<div class="bp-row bp-head"><div class="bp-lvl">УР.</div><div class="bp-free">БЕСПЛАТНАЯ ВЕТКА</div><div class="bp-paid">ПРЕМИУМ-ВЕТКА</div></div>';
    function rw(r) {
      var p = [];
      if (r.gold) p.push('+' + r.gold + ' зол.');
      if (r.key) p.push(keyLabel(r.key));
      if (r.chest) p.push(CHESTS[r.chest] ? CHESTS[r.chest].name : 'кейс');
      return p.join(' + ');
    }
    for (var i = 0; i < BP_LEVELS; i++) {
      var open = (i + 1) <= lvl;
      var cf = b.claimedFree && b.claimedFree[i], cp = b.claimedPaid && b.claimedPaid[i];
      html += '<div class="bp-row' + (open ? ' bp-open' : '') + '"><div class="bp-lvl">' + (i + 1) + '</div>' +
        '<div class="bp-free">' + escHtml(rw(BP_FREE[i])) + ' <button type="button" class="big-btn small' + (open && !cf ? '' : ' secondary') + '" data-bp="free" data-idx="' + i + '"' + (open && !cf ? '' : ' disabled') + '>' + (cf ? '✓' : (open ? 'ЗАБРАТЬ' : 'ЗАКРЫТО')) + '</button></div>' +
        '<div class="bp-paid">' + escHtml(rw(BP_PAID[i])) + ' <button type="button" class="big-btn small' + (open && !cp && b.prem ? '' : ' secondary') + '" data-bp="paid" data-idx="' + i + '"' + (open && !cp && b.prem ? '' : ' disabled') + '>' + (cp ? '✓' : (!b.prem ? 'ПРЕМИУМ' : (open ? 'ЗАБРАТЬ' : 'ЗАКРЫТО'))) + '</button></div></div>';
    }
    box.innerHTML = html;
    var msg = document.getElementById('passMsg'); if (msg) msg.textContent = save.bpMsg || '';
    var bb = document.getElementById('passBuyBtn');
    if (bb) { bb.disabled = !!b.prem; bb.textContent = b.prem ? 'ПРЕМИУМ ОТКРЫТ' : ('ОТКРЫТЬ ПРЕМИУМ-ВЕТКУ · ' + BP_PREM_COST + ' ★'); }
  }

  /* ---------- Лиги глобального рейтинга ---------- */
  var LEAGUES = [
    { name: 'БРОНЗА', min: 0, color: '#cd7f32', reward: { gold: 100 } },
    { name: 'СЕРЕБРО', min: 10000, color: '#c0c0c0', reward: { gold: 250, key: 'common' } },
    { name: 'ЗОЛОТО', min: 50000, color: '#fbbf24', reward: { gold: 500, key: 'rare' } },
    { name: 'ПЛАТИНА', min: 150000, color: '#67e8f9', reward: { gold: 1000, key: 'epic' } },
    { name: 'АЛМАЗ', min: 400000, color: '#a78bfa', reward: { gold: 2000, key: 'legendary' } },
    { name: 'ЛЕГЕНДА', min: 1000000, color: '#f87171', reward: { gold: 5000, key: 'legendary', chest: 'legendary' } }
  ];
  function leagueInfo(r) {
    r = Math.max(0, +r || 0);
    var idx = 0;
    for (var i = 0; i < LEAGUES.length; i++) if (r >= LEAGUES[i].min) idx = i;
    var cur = LEAGUES[idx], next = LEAGUES[idx + 1] || null;
    return { idx: idx, name: cur.name, color: cur.color, next: next ? next.min : 0, nextName: next ? next.name : '', reward: cur.reward };
  }
  function leagueEnsure() {
    var s = bpSeasonNum();
    if (!save.league) save.league = { season: s, last: '' };
    if (save.league.season !== s) {
      if (save.league.season > s + 1) {
        save.league = { season: s, last: '' };
        saveNow();
      } else {
        var li = leagueInfo(ratingPoints());
        var got = bpGrantReward(li.reward);
        save.league = { season: s, last: 'Сезон ' + (s - 1) + ' завершён! Лига ' + li.name + ': ' + got + '.' };
        save.bpMsg = save.league.last;
        saveNow();
      }
    }
    return save.league;
  }
  function bpSeasonCheck() { try { bpEnsure(); leagueEnsure(); } catch (e) {} }

  /* ---------- Зал славы: карта дня ---------- */
  function dayCardNumFor(dstr) { var k = String(dstr || dayKeyStr()); return 1 + (hashStr32('mapd|' + k) % MAP_COUNT); }
  function dayCardNum() { return dayCardNumFor(dayKeyStr()); }

  /* ---------- Интерактивные арены ---------- */
  var arena = { puddles: [], barrels: [], plat: null, platT: 0, kalT: 7, kal: [], barrelT: 4, cfg: null };
  function mapArena(i) { return { puddle: false, barrel: false, plat: false, kalbas: false, off: true }; }
  function mapArenaName(i) { return ''; }
  function arenaReset() {
    arena.puddles = []; arena.barrels = []; arena.plat = null; arena.kal = []; arena.kalT = 7; arena.barrelT = 4; arena.platT = 0;
    var mp = (currentFight && currentFight.map) ? currentFight.map : (currentMap || 1);
    var cfg = mapArena(mp);
    arena.cfg = cfg;
    if (cfg.puddle) arena.puddles = [{ x: 420, w: 230 }, { x: 860, w: 230 }];
    if (cfg.plat) { arena.plat = { x: 640, w: 170, h: 120, lastX: 640 }; }
  }
  function arenaOnPuddle(f) {
    if (!f || !f.grounded || f.y > 4) return false;
    for (var i = 0; i < arena.puddles.length; i++) { var p = arena.puddles[i]; if (Math.abs(f.x - p.x) <= p.w / 2) return true; }
    return false;
  }
  function arenaDamage(f, dmg, dir, text) {
    if (!f || f.state === 'ko') return;
    f.takeHit({ dmg: dmg, knock: 22, stun: 0.45 }, dir || 1);
    if (f.isPlayer) matchDmgTaken += dmg;
    fx.texts.push({ x: f.x, y: GROUND_Y - f.y - 190, t: 0, life: 0.8, text: text || ('-' + dmg), color: '#fb923c' });
  }
  function arenaUpdate(dt) {
    if (!currentFight || currentFight.mode === 'train' || currentFight.mode === 'sandbox') return;
    var cfg = arena.cfg || mapArena(currentMap);
    if (cfg.kalbas) {
      arena.kalT -= dt;
      if (arena.kalT <= 0) { arena.kalT = 11 + Math.random() * 4; arena.kal.push({ x: 320 + Math.random() * 640, y: -60, vy: 120 }); }
      for (var i = arena.kal.length - 1; i >= 0; i--) {
        var k = arena.kal[i];
        k.vy += 1600 * dt; k.y += k.vy * dt;
        if (k.y >= GROUND_Y - 30) {
          var hx = k.x;
          [player, bot].forEach(function (f) { if (f && f.state !== 'ko' && Math.abs(f.x - hx) < 70 && f.y < 120) arenaDamage(f, 12, f.x >= hx ? 1 : -1, 'КАЛБАС! -12'); });
          addShake(10, 0.15);
          fx.sparks.push({ x: hx, y: GROUND_Y - 30, t: 0, life: 0.4, color: '#fb923c', parts: makeParts() });
          try { Sfx.hit(); } catch (e) {}
          arena.kal.splice(i, 1);
        }
      }
    }
    if (cfg.barrel) {
      arena.barrelT -= dt;
      if (arena.barrelT <= 0 && arena.barrels.length < 2) {
        arena.barrelT = 10 + Math.random() * 3;
        var fromLeft = Math.random() < 0.5;
        arena.barrels.push({ x: fromLeft ? 60 : 1220, dir: fromLeft ? 1 : -1 });
      }
      for (var b = arena.barrels.length - 1; b >= 0; b--) {
        var br = arena.barrels[b];
        br.x += br.dir * 130 * dt;
        var boom = false;
        [player, bot].forEach(function (f) {
          if (!f || boom) return;
          if (f.state === 'attack' && f.attack && f.attack.elapsed >= f.attack.hitStartT && f.attack.elapsed <= f.attack.hitEndT + 0.05 && Math.abs(br.x - f.x) < (f.attack.def.reach || 140) + 30 && (br.x - f.x) * f.facing > -40) boom = true;
          if (Math.abs(br.x - f.x) < 58 && f.y < 60) boom = true;
        });
        if (boom) {
          var bx = br.x;
          [player, bot].forEach(function (f) { if (f && f.state !== 'ko' && Math.abs(bx - f.x) < 130) arenaDamage(f, 15, f.x >= bx ? 1 : -1, 'БУМ! -15'); });
          spawnHitFx(bx, GROUND_Y - 70, 15, true);
          addShake(12, 0.18);
          try { Sfx.hit(); } catch (e) {}
          arena.barrels.splice(b, 1);
          continue;
        }
        if (br.x < 40 || br.x > 1240) arena.barrels.splice(b, 1);
      }
    }
    if (arena.plat) {
      arena.platT += dt;
      arena.plat.x = 640 + Math.sin(arena.platT * 0.8) * 230;
      var plx = arena.plat.x, plw = arena.plat.w, plh = arena.plat.h, pd = plx - (arena.plat.lastX != null ? arena.plat.lastX : plx);
      [player, bot].forEach(function (f) {
        if (!f || f.state === 'ko') return;
        if (!f.grounded && Math.abs(f.x - plx) < plw / 2 && f.y <= plh + 18 && f.y > plh - 40 && f.vy < 0) {
          f.y = plh; f.vy = 0; f.grounded = true;
          if (f.state === 'jump') { f.state = 'idle'; f.playIdle(true); }
        }
        if (f.grounded && Math.abs(f.x - plx) < plw / 2 && Math.abs(f.y - plh) < 12) f.x = clamp(f.x + pd, X_MIN, X_MAX);
        else if (f.grounded && f.y > 0) { f.grounded = false; f.state = 'jump'; f.vy = 0; }
      });
      arena.plat.lastX = plx;
    }
  }
  function drawArenaBottom() {
    var a = arena; if (!a || !a.cfg) return;
    for (var i = 0; i < a.puddles.length; i++) {
      var p = a.puddles[i];
      ctx.save();
      ctx.fillStyle = 'rgba(56,189,248,0.28)'; ctx.strokeStyle = 'rgba(125,211,252,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, GROUND_Y + 6, p.w / 2, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (a.plat) {
      var pl = a.plat;
      ctx.save();
      ctx.fillStyle = 'rgba(148,163,184,0.85)'; ctx.fillRect(pl.x - pl.w / 2, GROUND_Y - pl.h, pl.w, 16);
      ctx.fillStyle = 'rgba(71,85,105,0.9)'; ctx.fillRect(pl.x - pl.w / 2, GROUND_Y - pl.h + 16, pl.w, 6);
      ctx.fillStyle = 'rgba(226,232,240,0.6)'; ctx.font = 'bold 14px "VCR OSD Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('ПЛАТФОРМА', pl.x, GROUND_Y - pl.h - 8);
      ctx.restore();
    }
    for (var b = 0; b < a.barrels.length; b++) {
      var br = a.barrels[b];
      ctx.save();
      ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(br.x, GROUND_Y - 34, 34, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(br.x - 34, GROUND_Y - 40, 68, 8);
      ctx.restore();
    }
  }
  function drawArenaTop() {
    var a = arena; if (!a) return;
    for (var i = 0; i < a.kal.length; i++) {
      var k = a.kal[i];
      ctx.save();
      ctx.fillStyle = 'rgba(251,146,60,0.25)';
      ctx.beginPath(); ctx.ellipse(k.x, GROUND_Y + 4, 54, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(k.x, k.y, 22, 58, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------- Хитбоксы и фрейм-дата ---------- */
  function showHitboxesNow() {
    if (!currentFight) return false;
    var m = currentFight.mode;
    return (m === 'train' || m === 'sandbox') && settings().hitbox !== false;
  }
  function drawHitboxes() {
    if (!player || !bot) return;
    var list = [player, bot];
    for (var i = 0; i < list.length; i++) {
      var f = list[i]; if (!f || f.isBag) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(59,130,246,0.16)'; ctx.strokeStyle = 'rgba(96,165,250,0.9)'; ctx.lineWidth = 2;
      ctx.fillRect(f.x - 42, GROUND_Y - f.y - 220, 84, 220);
      ctx.strokeRect(f.x - 42, GROUND_Y - f.y - 220, 84, 220);
      ctx.restore();
      if (f.state === 'attack' && f.attack) {
        var at = f.attack, d = at.def;
        var isActive = at.elapsed >= at.hitStartT && at.elapsed <= at.hitEndT;
        var isStartup = at.elapsed < at.hitStartT;
        var col = isActive ? 'rgba(34,197,94,0.9)' : (isStartup ? 'rgba(250,204,21,0.9)' : 'rgba(239,68,68,0.8)');
        ctx.save();
        ctx.fillStyle = isActive ? 'rgba(34,197,94,0.22)' : 'rgba(250,204,21,0.10)';
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        var rw = (d.reach || 140) + 30;
        var x0 = f.facing > 0 ? f.x - 20 : f.x - rw;
        ctx.fillRect(x0, GROUND_Y - f.y - 210, rw, 180);
        ctx.strokeRect(x0, GROUND_Y - f.y - 210, rw, 180);
        ctx.fillStyle = col; ctx.font = 'bold 16px "VCR OSD Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillText(at.name + (isActive ? ' · ХИТ!' : ''), x0 + rw / 2, GROUND_Y - f.y - 220);
        ctx.restore();
      }
    }
  }
  function frameDataText(f, label) {
    if (!f) return label + ': —';
    if (f.state === 'attack' && f.attack) {
      var at = f.attack, d = at.def;
      var fr = Math.floor(at.elapsed * FPS * (d.rate || 1)) + (d.start || 0);
      var phase = at.elapsed < at.hitStartT ? 'замах' : (at.elapsed <= at.hitEndT ? 'АКТИВНЫЙ' : 'восстановление');
      return label + ': ' + at.name + ' · кадр ' + fr + ' (' + phase + ') · start ' + d.start + ' · hit ' + d.hitStart + '-' + d.hitEnd + ' · end ' + d.end + ' · урон ' + d.dmg + ' · стан ' + d.stun + ' с · дальн. ' + d.reach + ' px';
    }
    return label + ': ' + (f.state || 'idle') + ' · урон ' + (f.dmgBonus || 0) + ' · HP ' + Math.round(f.hp) + '/' + Math.round(f.maxHp) + ' · x ' + Math.round(f.x) + ' · y ' + Math.round(f.y);
  }
  function updateFrameData() {
    var box = document.getElementById('frameData'); if (!box) return;
    if (!showHitboxesNow()) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = '<div>' + escHtml(frameDataText(player, 'ИГРОК')) + '</div><div>' + escHtml(frameDataText(bot, 'СОПЕРНИК')) + '</div><div>Жёлтая зона — замах, зелёная — удар (hitStart-hitEnd), красная — восстановление; синяя рамка — тело. H — скрыть/показать.</div>';
  }

  /* ---------- Реплеи ---------- */
  var replayBuf = null, replayPlaying = false, replayRaf = 0;
  function replayStart() {
    replayBuf = { map: currentMap, mode: currentFight ? currentFight.mode : 'arcade', t: 0, acc: 0, frames: [], pName: player ? player.charId : '', bName: bot ? bot.charId : '' };
  }
  function replayCapture(dt) {
    if (!replayBuf || !player || !bot) return;
    if (replayBuf.frames.length > 1200) return;
    replayBuf.t += dt; replayBuf.acc += dt;
    if (replayBuf.acc < 0.08) return;
    replayBuf.acc = 0;
    function snap(f) { return { x: Math.round(f.x), y: Math.round(f.y || 0), hp: Math.round(f.hp), mh: Math.round(f.maxHp || 100), s: f.state, f: f.facing }; }
    replayBuf.frames.push({ t: Math.round(replayBuf.t * 100) / 100, p: snap(player), b: bot.isBag ? null : snap(bot) });
  }
  function saveReplayDone() {
    if (!replayBuf || replayBuf.frames.length < 20) { replayBuf = null; return; }
    var b = replayBuf;
    save.replay = { map: b.map, mode: b.mode, p: b.pName, b: b.bName, frames: b.frames.slice(0, 900), won: matchResultInfo ? matchResultInfo.won : null, at: Date.now() };
    replayBuf = null;
    try { saveNow(); } catch (e) {}
  }
  function renderReplayScreen() {
    refreshCoins();
    var box = document.getElementById('replayBody'); if (!box) return;
    var r = save.replay;
    if (!r || !r.frames || !r.frames.length) { box.innerHTML = '<div class="inv-empty">Повтора пока нет. Проведи любой бой — он запишется автоматически (хранится последний бой).</div>'; return; }
    var d = new Date(r.at || Date.now());
    var ds = (d.getDate() < 10 ? '0' : '') + d.getDate() + '.' + ((d.getMonth() + 1) < 10 ? '0' : '') + (d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    box.innerHTML = '<div class="cheat-card"><div class="cheat-code">▶</div><div class="cheat-desc">Последний бой: ' + escHtml(charName(r.p) || r.p || '?') + ' против ' + escHtml(charName(r.b) || r.b || '?') + ' · карта ' + (r.map || 1) + ' · ' + (r.won === true ? 'ПОБЕДА' : (r.won === false ? 'ПОРАЖЕНИЕ' : 'БОЙ')) + ' · ' + escHtml(ds) + ' · кадров: ' + r.frames.length + '</div></div>' +
      '<div class="cheat-card"><div class="cheat-code">★</div><div class="cheat-desc">ТЕНЬ ЧЕМПИОНА: ' + escHtml(srBestText()) + '</div></div>';
  }
  function stopReplay() {
    replayPlaying = false;
    if (replayRaf) { try { cancelAnimationFrame(replayRaf); } catch (e) {} replayRaf = 0; }
    var rb = document.getElementById('replayBar'); if (rb) rb.classList.add('hidden');
    if (gameState === 'menu' && el.menu) el.menu.classList.remove('hidden');
  }
  function drawReplayAt(t) {
    var r = save.replay; if (!r || !r.frames.length) return;
    var fr = r.frames[0];
    for (var i = 0; i < r.frames.length; i++) { if (r.frames[i].t <= t) fr = r.frames[i]; else break; }
    var mapImg = mapImgs[(r.map || 1) - 1];
    ctx.clearRect(0, 0, W, H);
    if (mapImg && mapImg.complete && mapImg.naturalWidth > 0) {
      var s = Math.max(W / mapImg.width, H / mapImg.height);
      ctx.drawImage(mapImg, (W - mapImg.width * s) / 2, H - mapImg.height * s, mapImg.width * s, mapImg.height * s);
    } else { ctx.fillStyle = '#10141d'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
    function fig(sn, name, isP) {
      if (!sn) return;
      ctx.save();
      var px = sn.x, gy = GROUND_Y - (sn.y || 0);
      ctx.fillStyle = isP ? 'rgba(250,204,21,0.9)' : 'rgba(248,113,113,0.9)';
      ctx.beginPath(); ctx.ellipse(px, gy - 90, 28, 92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px, gy - 205, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 22px "VCR OSD Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(charName(name) || name, px, gy - 252);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(px - 60, gy - 238, 120, 10);
      ctx.fillStyle = isP ? '#facc15' : '#f87171'; ctx.fillRect(px - 60, gy - 238, 120 * Math.max(0, Math.min(1, sn.hp / Math.max(1, sn.mh))), 10);
      ctx.restore();
    }
    fig(fr.b, r.b, false);
    fig(fr.p, r.p, true);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 30px "VCR OSD Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('ПОВТОР · ' + t.toFixed(1) + ' с / ' + r.frames[r.frames.length - 1].t.toFixed(1) + ' с', W / 2, 60);
  }
  function playReplay() {
    var r = save.replay;
    if (!r || !r.frames || !r.frames.length) { renderReplayScreen(); return; }
    if (gameState !== 'menu' || splashActive) return;
    stopReplay();
    try { if (el.menu) el.menu.classList.add('hidden'); } catch (e) {}
    try { if (el.hud) el.hud.classList.add('hidden'); } catch (e) {}
    var rb = document.getElementById('replayBar'); if (rb) rb.classList.remove('hidden');
    replayPlaying = true;
    var last = 0;
    function tick(ts) {
      if (!replayPlaying) return;
      var t = ts / 1000 - last;
      drawReplayAt(Math.max(0, t));
      var maxT = r.frames[r.frames.length - 1].t;
      if (t > maxT + 1.2) { stopReplay(); renderReplayScreen(); return; }
      replayRaf = requestAnimationFrame(tick);
    }
    replayRaf = requestAnimationFrame(function (ts) { last = ts / 1000; tick(ts); });
  }

  /* ---------- Тень чемпиона ---------- */
  var srRunSplits = [];
  function srBestText() {
    if (!save.sr) save.sr = { start: 0, best: 0 };
    if (!save.sr.best) return 'рекорда пока нет — пройди башню на время (старт с 1-го этажа).';
    var cur = save.sr.start ? Math.round((Date.now() - save.sr.start) / 1000) : 0;
    return 'рекорд ' + save.sr.best + ' с' + (cur ? ' · сейчас ' + cur + ' с' : '') + '.';
  }
  function updateGhostHud() {
    var g = document.getElementById('ghostNote'); if (!g) return;
    if (!currentFight || currentFight.mode !== 'career' || currentFight.random || !save.sr || !save.sr.bestSplits || !save.sr.start) { g.classList.add('hidden'); return; }
    var lv = currentFight.level || 0;
    var split = save.sr.bestSplits[lv];
    if (split == null) { g.classList.add('hidden'); return; }
    var el2 = (Date.now() - save.sr.start) / 1000;
    var d = el2 - split;
    g.classList.remove('hidden');
    g.style.color = d <= 0 ? '#4ade80' : '#f87171';
    g.textContent = 'ТЕНЬ ЧЕМПИОНА: ' + (d <= 0 ? '−' : '+') + Math.abs(d).toFixed(1) + ' с к рекорду (' + save.sr.best + ' с)';
  }

  /* ---------- Сюжетные диалоги ---------- */
  var STORY_DLG = [
    'Подвал позади. Первый этаж башни — вперёд, к славе!',
    'Ты кто такой? Дальше первого этажа не пройдёшь!',
    'Диктор объявляет твоё имя — трибуны гудят, как холодильник.',
    'Слышал, ты кого-то уложил хуком? Сегодня проверим!',
    'Лестница всё круче. Зато и я стал сильнее.',
    'Тут тебе не подвал. Пощады не жди.',
    'В воздухе пахнет победой и чебуреками.',
    'Половина башни позади? Ха, это только разогрев.',
    'Руки помнят хук, ноги — подсечку. Работаем!',
    'Мне обещали, что ты сдашься. Проверим?',
    'Сдаваться — это не про меня.',
    'Ещё пара этажей — и ты у трона. Но со мной так просто не выйдет.',
    'Кто-то сверху кричит: «Давай!» — кажется, это твоя удача.',
    'Я почти чувствую запах финала. Не подведи — подерись интересно.',
    'Последний обычный этаж. Дальше — БИГ БОСС. Соберись!',
    'Я — Дима Толстяк, БИГ БОСС башни. Последний батон в магазине — и то сдался не сразу.'
  ];
  var STORY_CHOICE = [
    { q: 'Что скажешь башне?', a: 'Вперёд, к славе!', ra: 'Боевой настрой — половина победы!', b: 'Спокойно разберёмся', rb: 'Хладнокровие тоже сила.' },
    { q: 'Соперник напирает. Ответ?', a: 'Хукну первым!', ra: 'Дерзко! Только не промахнись.', b: 'Сначала блок', rb: 'Умный ход. Береги стамину.' },
    { q: 'Трибуны шумят. Как отвечаешь?', a: 'Показать им зрелище!', ra: 'Толпа это любит!', b: 'Не отвлекаться на шум', rb: 'Фокус — главное в бою.' },
    { q: 'Что важнее на ринге?', a: 'Скорость', ra: 'Быстрый бьёт первым.', b: 'Точность', rb: 'Один точный удар лучше трёх пустых.' },
    { q: 'Противник большой. План?', a: 'Бить в корпус', ra: 'Тяжеловесы этого не любят.', b: 'Держать дистанцию', rb: 'Не подпускай его слишком близко.' },
    { q: 'Соперник грозит пощады не ждать. Ты?', a: 'Пусть не ждёт и он', ra: 'Честный бой — без пощады!', b: 'Сначала присмотрюсь', rb: 'Изучи привычки врага.' },
    { q: 'Чем пахнет победа?', a: 'Чебуреками!', ra: 'Сытый боец — сильный боец.', b: 'Тяжёлым трудом', rb: 'Труд всегда в почёте.' },
    { q: 'Ты уже на середине. Что дальше?', a: 'Ускоряемся!', ra: 'Главное — не терять темп.', b: 'Экономить силы', rb: 'Разумная осторожность.' },
    { q: 'Как настроить кулаки?', a: 'На максимум!', ra: 'Заряд есть — теперь бей!', b: 'Вспомнить технику', rb: 'Техника бьёт силу.' },
    { q: 'Соперник уверен в себе. Ответ?', a: 'Сбить спесь!', ra: 'Ха! Пусть проверит.', b: 'Дать ему ошибиться', rb: 'Самоуверенность наказуема.' },
    { q: 'Ты не сдаёшься. Почему?', a: 'Ради мечты', ra: 'Мечта ведёт вперёд!', b: 'Ради друзей и трибун', rb: 'За тебя болеют!' },
    { q: 'Идёшь ва-банк?', a: 'Супер-удар!', ra: 'Смело! Готовь супер заранее.', b: 'Хитрость и подсечка', rb: 'Подсечка решает.' },
    { q: 'Удача на твоей стороне. Используешь?', a: 'Конечно!', ra: 'Лови момент!', b: 'Сделаю всё сам', rb: 'Надежда на себя — сильнее.' },
    { q: 'Финал близко. Как держишься?', a: 'Собранно', ra: 'Хладнокровие — оружие.', b: 'С азартом', rb: 'Азарт тоже помогает!' },
    { q: 'Последний обычный этаж. Что скажешь?', a: 'Я готов к БОССУ', ra: 'Вот это уверенность!', b: 'Ещё один соперник', rb: 'Спокойствие — твой козырь.' },
    { q: 'БИГ БОСС ждёт. Твой ответ?', a: 'Я тебя побежу!', ra: 'Смело! Дима любит смелых... и батоны.', b: 'Посмотрим на ринге', rb: 'Ринг рассудит.' }
  ];
  function showStoryScene(idx) {
    idx = Math.max(0, Math.min(STORY_DLG.length - 1, idx | 0));
    var box = document.getElementById('storyDlg'); if (!box) return;
    var opp = TOWER[Math.max(0, Math.min(TOWER.length - 1, idx))] || 'super-meloch';
    var cid = opp, nm = charName(opp);
    if (idx === 0 || idx === 2 || idx === 4 || idx === 8 || idx === 10 || idx === 14) { cid = 'super-meloch'; nm = charName('super-meloch'); }
    else if (idx === 15) { cid = BOSS_ID; nm = 'БИГ БОСС ' + charName(BOSS_ID); }
    var c = STORY_CHOICE[idx % STORY_CHOICE.length];
    box.innerHTML = '<div class="menu-card story-card">' +
      '<div class="scr-subtitle">ЭТАЖ ' + (idx + 1) + ' / ' + TOWER.length + ' · СЦЕНА</div>' +
      '<div class="story-row"><img class="story-portrait" src="assets/portraits/' + cid + '.png" alt=""><div class="story-text"><div class="story-name">' + escHtml(nm) + '</div><div class="story-line">' + escHtml(STORY_DLG[idx]) + '</div><div class="story-reply" id="storyReply"></div></div></div>' +
      '<div class="story-q" id="storyQ">' + escHtml(c.q) + '</div>' +
      '<div class="mode-btns small" id="storyOpts"><button type="button" class="big-btn small" data-stopt="0">' + escHtml(c.a) + '</button><button type="button" class="big-btn small secondary" data-stopt="1">' + escHtml(c.b) + '</button></div>' +
      '<div class="mode-btns"><button type="button" class="big-btn" id="storyNext">ДАЛЬШЕ</button></div></div>';
    box.classList.remove('hidden');
    var opts = box.querySelectorAll('[data-stopt]');
    for (var i = 0; i < opts.length; i++) opts[i].addEventListener('click', function () {
      var k = parseInt(this.getAttribute('data-stopt'), 10) || 0;
      var rep = document.getElementById('storyReply'); if (rep) rep.textContent = (k === 0 ? c.ra : c.rb);
      var qq = document.getElementById('storyQ'); if (qq) qq.style.display = 'none';
      var oo = document.getElementById('storyOpts'); if (oo) oo.style.display = 'none';
      var nx = document.getElementById('storyNext'); if (nx) { nx.style.display = ''; }
    });
    var hasPick = false;
    var nx2 = document.getElementById('storyNext');
    if (nx2) nx2.addEventListener('click', function () { closeStory(); });
    if (save.story && save.story.seen) save.story.seen[idx] = 1;
  }
  function closeStory() { var box = document.getElementById('storyDlg'); if (box) box.classList.add('hidden'); }

  /* ---------- Командный бой 2×2 ---------- */
  var teamMsgText = '';
  function renderTeam() {
    refreshCoins();
    var ids = save.unlocked.slice().sort(function (a, b) { var ia = TOWER.indexOf(a), ib = TOWER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    var p1 = document.getElementById('teamP1'), p2 = document.getElementById('teamP2'), b1 = document.getElementById('teamB1'), b2 = document.getElementById('teamB2'), mp = document.getElementById('teamMap');
    if (!p1) return;
    fillSelect(p1, ids, (p1.value && ids.indexOf(p1.value) !== -1) ? p1.value : ids[0], true);
    fillSelect(p2, ids, (p2.value && ids.indexOf(p2.value) !== -1) ? p2.value : (ids[1] || ids[0]), true);
    var allIds = Object.keys(G.characters);
    if (b1) fillSelect(b1, allIds, (b1.value && G.characters[b1.value]) ? b1.value : 'andrey-rubaha', true);
    if (b2) fillSelect(b2, allIds, (b2.value && G.characters[b2.value]) ? b2.value : 'zhorik-rubaha', true);
    if (mp && !mp.options.length) { for (var i = 1; i <= MAP_COUNT; i++) { var o = document.createElement('option'); o.value = String(i); o.textContent = 'КАРТА ' + i; mp.appendChild(o); } mp.value = '1'; }
    var msg = document.getElementById('teamMsg'); if (msg) msg.textContent = teamMsgText || 'Собери две пары бойцов. В бою смена — кнопка «СМЕНА» или клавиша Q; бот тоже меняется, когда у него мало HP.';
  }
  function startTeamFight(teamP, teamB, map) {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    if (!teamP) {
      var p1 = (document.getElementById('teamP1') || {}).value || save.char, p2 = (document.getElementById('teamP2') || {}).value || p1;
      var b1 = (document.getElementById('teamB1') || {}).value || 'andrey-rubaha', b2 = (document.getElementById('teamB2') || {}).value || b1;
      if (!G.characters[p1]) p1 = save.char; if (!G.characters[p2]) p2 = p1;
      if (!G.characters[b1]) b1 = 'andrey-rubaha'; if (!G.characters[b2]) b2 = b1;
      teamP = [p1, p2]; teamB = [b1, b2];
      var mm = parseInt((document.getElementById('teamMap') || {}).value, 10) || 1;
      map = Math.max(1, Math.min(MAP_COUNT, mm));
    }
    currentFight = { mode: 'team', level: 0, player: teamP[0], bot: teamB[0], teamP: teamP.slice(), teamB: teamB.slice(), teamPIdx: 0, teamBIdx: 0, map: map || 1, tagCd: 0 };
    startMatch(teamP[0], teamB[0]);
  }
  function teamSwitch(side) {
    var cf = currentFight; if (!cf || cf.mode !== 'team') return false;
    if (side === 'p') {
      if ((cf.teamPIdx || 0) + 1 >= (cf.teamP || []).length) return false;
      cf.teamPIdx = (cf.teamPIdx || 0) + 1;
      var nf = new Fighter(cf.teamP[cf.teamPIdx], true, player ? player.x : 390, 1);
      fillMoveDefs(nf); nf.dmgBonus = 0; nf.maxHp = 100; nf.hp = 100; nf.superAllowed = true; nf.superCdMax = SUPER_COOLDOWN;
      nf.moveSpeed = PLAYER_SPEED;
      try { destroyFighterVideos(player); } catch (e) {}
      player = nf;
      setBanner('СМЕНА: ' + nf.def.name);
      try { Sfx.botIn(); } catch (e) {}
      nf.prepare().then(function () { nf.playIdle(true); });
      updateHud();
      return true;
    } else {
      if ((cf.teamBIdx || 0) + 1 >= (cf.teamB || []).length) return false;
      cf.teamBIdx = (cf.teamBIdx || 0) + 1;
      var nb = new Fighter(cf.teamB[cf.teamBIdx], false, bot ? bot.x : 890, -1);
      fillMoveDefs(nb); nb.dmgBonus = 0; nb.maxHp = 100; nb.hp = 100; nb.superAllowed = true; nb.superCdMax = SUPER_COOLDOWN;
      nb.moveSpeed = PLAYER_SPEED;
      try { destroyFighterVideos(bot); } catch (e) {}
      bot = nb;
      setBanner('СОПЕРНИК МЕНЯЕТ БОЙЦА: ' + nb.def.name);
      try { Sfx.botIn(); } catch (e) {}
      nb.prepare().then(function () { nb.playIdle(true); });
      updateHud();
      return true;
    }
  }
  function teamTag() {
    var cf = currentFight; if (!cf || cf.mode !== 'team' || gameState !== 'fight') return;
    if ((cf.tagCd || 0) > 0) return;
    if (player && (player.state === 'ko' || player.state === 'hit')) return;
    if (teamSwitch('p')) cf.tagCd = 4;
  }
  function teamUpdate(dt) {
    var cf = currentFight; if (!cf || cf.mode !== 'team') return;
    if (cf.tagCd > 0) cf.tagCd -= dt;
    if (bot && bot.state !== 'ko' && bot.hp > 0 && (cf.teamBIdx || 0) + 1 < (cf.teamB || []).length && bot.hp <= bot.maxHp * 0.35) teamSwitch('b');
    var tb = document.getElementById('btnTag');
    if (tb) tb.classList.toggle('hidden', (cf.teamPIdx || 0) + 1 >= (cf.teamP || []).length);
  }
  function teamCheckKO() {
    var cf = currentFight; if (!cf || cf.mode !== 'team') return false;
    var sw = false;
    if (bot && bot.hp <= 0 && (cf.teamBIdx || 0) + 1 < (cf.teamB || []).length) { teamSwitch('b'); sw = true; }
    if (player && player.hp <= 0 && (cf.teamPIdx || 0) + 1 < (cf.teamP || []).length) { teamSwitch('p'); sw = true; }
    return sw;
  }

  /* ---------- Песочница ---------- */
  var sandMsgText = '';
  function renderSandbox() {
    refreshCoins();
    var ids = save.unlocked.slice();
    if (ids.indexOf(save.char) === -1) save.char = ids[0];
    var p = document.getElementById('sandP'), b = document.getElementById('sandB'), mp = document.getElementById('sandMap');
    if (!p) return;
    fillSelect(p, ids, (p.value && ids.indexOf(p.value) !== -1) ? p.value : save.char, true);
    var allIds = Object.keys(G.characters);
    if (b) fillSelect(b, allIds, (b.value && G.characters[b.value]) ? b.value : 'andrey-rubaha', true);
    if (mp && !mp.options.length) { for (var i = 1; i <= MAP_COUNT; i++) { var o = document.createElement('option'); o.value = String(i); o.textContent = 'КАРТА ' + i; mp.appendChild(o); } mp.value = '1'; }
    var ch = document.getElementById('sandHitChk'); if (ch) ch.checked = settings().hitbox !== false;
    var msg = document.getElementById('sandMsg'); if (msg) msg.textContent = sandMsgText || 'Бесконечное HP, без таймера. Кнопки в бою: заставить бота ударить, сбросить позиции. H — хитбоксы и фрейм-дата.';
  }
  function startSandboxFight() {
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    var p = ((document.getElementById('sandP') || {}).value) || save.char;
    var b = ((document.getElementById('sandB') || {}).value) || 'andrey-rubaha';
    var mm = parseInt((document.getElementById('sandMap') || {}).value, 10) || 1;
    if (!G.characters[p]) p = save.char; if (!G.characters[b]) b = 'andrey-rubaha';
    currentFight = { mode: 'sandbox', level: 0, player: p, bot: b, map: Math.max(1, Math.min(MAP_COUNT, mm)) };
    startMatch(p, b);
  }
  function sandBotMove(name) {
    if (!currentFight || currentFight.mode !== 'sandbox' || !bot || !player) return;
    if (bot.state === 'idle' || bot.state === 'walk') { bot.facing = player.x >= bot.x ? 1 : -1; bot.startAttack(name, player); }
  }
  function sandReset() {
    if (!currentFight || currentFight.mode !== 'sandbox') return;
    if (player) { player.reset(390, 1); player.hp = player.maxHp; }
    if (bot) { bot.reset(890, -1); bot.hp = bot.maxHp; }
    resetCombo(); resetFx();
  }

  /* ---------- Испытания приёмов ---------- */
  var trialMsgText = '';
  var TRIALS = [
    { id: 'combo5', name: '5 ударов подряд', desc: 'В тренировке набить комбо 5 по груше подряд.', gold: 50, key: '' },
    { id: 'combo10', name: '10 ударов подряд', desc: 'В тренировке набить комбо 10 подряд.', gold: 120, key: '' },
    { id: 'super_sweep', name: 'Супер после подсечки', desc: 'В тренировке: подсечка (I) → сразу супер (U), пока комбо не сгорело.', gold: 80, key: 'common' },
    { id: 'win20', name: 'Победа за 20 секунд', desc: 'В аркаде победить соперника быстрее 20 секунд.', gold: 150, key: 'common' },
    { id: 'nodmg', name: 'Победа без урона', desc: 'В аркаде победить, не получив ни удара.', gold: 120, key: 'rare' },
    { id: 'train3000', name: '3000 урона в тренировке', desc: 'Суммарно нанести 3000 урона по груше.', gold: 200, key: 'epic' }
  ];
  var trialLastMove = '', trialLastMoveAt = 0;
  function trialById(id) { for (var i = 0; i < TRIALS.length; i++) if (TRIALS[i].id === id) return TRIALS[i]; return null; }
  function renderTrials() {
    refreshCoins();
    var box = document.getElementById('trialList'); if (!box) return;
    var html = '';
    TRIALS.forEach(function (t) {
      var done = !!(save.trial && save.trial[t.id]);
      var prog = '';
      if (t.id === 'train3000') prog = ' (сейчас: ' + (save.trainDmgTotal || 0) + ' / 3000)';
      if (t.id === 'combo5' || t.id === 'combo10') prog = ' (рекорд комбо: ' + (save.comboMax || 0) + ')';
      html += '<div class="cheat-card"><div class="cheat-code">' + (done ? '✓' : '—') + '</div><div class="cheat-desc"><b>' + escHtml(t.name) + '</b>' + prog + ' — ' + escHtml(t.desc) + ' Награда: +' + t.gold + ' зол.' + (t.key ? (' и ' + keyLabel(t.key)) : '') + '</div>' +
        (done ? '' : '<button type="button" class="big-btn small" data-trial="' + t.id + '">НАЧАТЬ</button>') + '</div>';
    });
    box.innerHTML = html;
    var msg = document.getElementById('trialMsg'); if (msg) msg.textContent = trialMsgText || 'Испытания можно повторять; награда выдаётся один раз за каждое.';
  }
  function startTrial(id) {
    var t = trialById(id); if (!t) return;
    if (splashActive || gameState !== 'menu' || gameState === 'loading') return;
    if (save.trial && save.trial[id]) { trialMsgText = 'Уже выполнено!'; renderTrials(); return; }
    if (t.id === 'combo5' || t.id === 'combo10' || t.id === 'super_sweep' || t.id === 'train3000') {
      currentFight = { mode: 'train', level: 0, player: save.char, bot: 'bag', map: 1, trial: id };
      startMatch(save.char, 'bag');
    } else {
      currentFight = { mode: 'arcade', level: 0, player: save.char, bot: 'andrey-rubaha', map: 1, trial: id };
      startMatch(save.char, 'andrey-rubaha');
    }
    trialMsgText = '';
  }
  function trialComplete(id) {
    var t = trialById(id); if (!t) return;
    if (save.trial && save.trial[id]) return;
    save.trial = save.trial || {};
    save.trial[id] = 1;
    save.gold = (save.gold || 0) + t.gold;
    if (t.key) { save.keys = save.keys || { common: 0, rare: 0, epic: 0, legendary: 0 }; save.keys[t.key] = (save.keys[t.key] || 0) + 1; }
    trialMsgText = 'ИСПЫТАНИЕ ПРОЙДЕНО: ' + t.name + '! Награда: +' + t.gold + ' зол.' + (t.key ? (' и ' + keyLabel(t.key)) : '') + '.';
    saveNow(); try { Sfx.reward(); } catch (e) {}
  }
  function trialOnPlayerHit(moveName, combo) {
    if (currentFight && currentFight.trial === 'super_sweep') {
      if (moveName === 'sweep' || moveName === 'sweep2' || moveName === 'low') { trialLastMove = moveName; trialLastMoveAt = Date.now(); }
      else if (moveName === 'super' && trialLastMove && Date.now() - trialLastMoveAt < 3000) trialComplete('super_sweep');
    }
    if ((save.comboMax || 0) >= 5) trialComplete('combo5');
    if ((save.comboMax || 0) >= 10) trialComplete('combo10');
    if ((save.trainDmgTotal || 0) >= 3000) trialComplete('train3000');
    if (currentFight && currentFight.trial === 'combo5' && combo >= 5) trialComplete('combo5');
    if (currentFight && currentFight.trial === 'combo10' && combo >= 10) trialComplete('combo10');
  }
  function trialOnWin(info, playerWon, isCareer) {
    if (playerWon !== true) return;
    if (currentFight && currentFight.trial === 'win20' && matchT < 20) trialComplete('win20');
    if (currentFight && currentFight.trial === 'nodmg' && matchDmgTaken <= 0) trialComplete('nodmg');
  }

  /* ---------- Настройки ---------- */
  function renderSettings() {
    refreshCoins();
    var st = settings();
    var kb = document.getElementById('setKeys');
    if (kb) {
      var h = '';
      KEY_ACTIONS.forEach(function (a) {
        var codes = (KEY_DEFAULT[a.id] || []);
        var custom = (st.keys && st.keys[a.id]) || '';
        var cur = custom ? keyName(custom) : codes.map(keyName).join(' / ');
        h += '<div class="cheat-card"><div class="cheat-code">' + escHtml(a.name) + '</div><div class="cheat-desc">Клавиша: <b>' + escHtml(cur) + '</b></div><button type="button" class="big-btn small' + (keyCaptureAction === a.id ? '' : ' secondary') + '" data-keyact="' + a.id + '">' + (keyCaptureAction === a.id ? 'НАЖМИ КЛАВИШУ…' : 'ИЗМЕНИТЬ') + '</button></div>';
      });
      kb.innerHTML = h;
    }
    var vib = document.getElementById('setVibro'); if (vib) vib.checked = st.vibro !== false;
    var sc = document.getElementById('setKeyScale');
    if (sc) { sc.value = String(Math.round((+st.keyScale || 1) * 100)); var scn = document.getElementById('setKeyScaleNote'); if (scn) scn.textContent = Math.round((+st.keyScale || 1) * 100) + '%'; }
    var kx = document.getElementById('setKeyX'); if (kx) kx.value = String(Math.round(+st.keyX || 0));
    var ky = document.getElementById('setKeyY'); if (ky) ky.value = String(Math.round(+st.keyY || 0));
    var msg = document.getElementById('setMsg'); if (msg) msg.textContent = setMsgText || '';
  }

  /* ---------- Общие хуки боя ---------- */
  var matchDmgTaken = 0, matchT = 0;
  function onMatchStart(mode) {
    matchDmgTaken = 0; matchT = 0;
    hideMatchExtras();
    try { arenaReset(); } catch (e) {}
    try { replayStart(); } catch (e) {}
    var sp = document.getElementById('sandPanel'); if (sp) sp.classList.toggle('hidden', mode !== 'sandbox');
    var tb = document.getElementById('btnTag'); if (tb) tb.classList.toggle('hidden', mode !== 'team');
    var g = document.getElementById('ghostNote'); if (g) g.classList.add('hidden');
    var fd = document.getElementById('frameData'); if (fd) fd.classList.toggle('hidden', !showHitboxesNow());
  }
  function hideMatchExtras() {
    ['sandPanel', 'frameData', 'ghostNote', 'replayBar'].forEach(function (id) { var n = document.getElementById(id); if (n) n.classList.add('hidden'); });
    var tb = document.getElementById('btnTag'); if (tb) tb.classList.add('hidden');
    try { stopReplay(); } catch (e) {}
  }

  function showDailyPopup() {
    var box = document.getElementById('dailyDlg'); if (!box) return;
    var inf = lastDailyInfo || { day: (save.daily && save.daily.streak) || 1, gold: 0, total: DAILY_GIFTS.length, reset: false };
    var html = '<div class="menu-card story-card daily-card"><div class="scr-title">ЕЖЕДНЕВНЫЙ БОНУС</div>' +
      '<div class="daily-day">ДЕНЬ ' + inf.day + ' / ' + inf.total + '</div>' +
      '<div class="daily-gold">+' + inf.gold + ' ЗОЛОТА</div>' +
      '<div class="daily-list">';
    for (var i = 0; i < DAILY_GIFTS.length; i++) {
      html += '<span class="daily-cell' + ((i + 1) === inf.day ? ' cur' : ((i + 1) < inf.day ? ' was' : '')) + '">' + (i + 1) + '<b>' + DAILY_GIFTS[i] + '</b></span>';
    }
    html += '</div><div class="arcade-note">' + (inf.reset ? 'Ты пропустил день — серия началась заново с 1-го дня. ' : '') + 'Заходи каждый день: на 10-й день — +10 000 золота. Пропустишь день — серия начнётся заново.</div>' +
      '<div class="mode-btns"><button type="button" class="big-btn" id="dailyOkBtn">ЗАБРАТЬ</button></div></div>';
    box.innerHTML = html;
    box.classList.remove('hidden');
    var ok = document.getElementById('dailyOkBtn');
    if (ok) ok.addEventListener('click', function () { box.classList.add('hidden'); });
    try { Sfx.reward(); } catch (e) {}
  }
  function bindV261() {
    function on(id, fn) { var n = document.getElementById(id); if (n) n.addEventListener('click', function (e) { try { this.blur(); } catch (er) {} fn.call(this, e); }); }
    on('toTeamBtn', function () { showScreen('team'); });
    on('toSandboxBtn', function () { showScreen('sandbox'); });
    on('toSkinsBtn', function () { skinMsgText = ''; showScreen('skins'); });
    on('toPassBtn', function () { save.bpMsg = ''; showScreen('pass'); });
    on('toTrialsBtn', function () { showScreen('trials'); });
    on('toSettingsBtn', function () { setMsgText = ''; showScreen('settings'); });
    on('toReplayBtn', function () { showScreen('replay'); });
    on('backFromTeam', function () { showScreen('main'); });
    on('backFromSandbox', function () { showScreen('main'); });
    on('backFromSkins', function () { showScreen('main'); });
    on('backFromPass', function () { showScreen('main'); });
    on('backFromTrials', function () { showScreen('main'); });
    on('backFromSettings', function () { showScreen('main'); });
    on('backFromReplay', function () { showScreen('main'); });
    on('teamStartBtn', function () { startTeamFight(); });
    on('sandStartBtn', function () { startSandboxFight(); });
    on('passBuyBtn', function () { bpBuyPrem(); });
    on('replayPlayBtn', function () { playReplay(); });
    on('replayStopBtn', function () { stopReplay(); });
    on('setResetKeys', function () { settings().keys = {}; saveNow(); setMsgText = 'Клавиши сброшены по умолчанию.'; renderSettings(); });
    on('careerStoryBtn', function () { showStoryScene(save.career.done ? 15 : Math.min(15, save.career.level || 0)); });
    on('storyClose', function () { closeStory(); });
    var skinList = document.getElementById('skinList');
    if (skinList) skinList.addEventListener('click', function (e) { var t = e.target; while (t && t !== skinList && !(t.getAttribute && t.getAttribute('data-skin'))) t = t.parentNode; if (t && t !== skinList && !t.disabled) setSkin(t.getAttribute('data-char'), t.getAttribute('data-skin')); });
    var skinSel = document.getElementById('skinSel'); if (skinSel) skinSel.addEventListener('change', function () { skinMsgText = ''; renderSkins(); });
    var passBody = document.getElementById('passBody');
    if (passBody) passBody.addEventListener('click', function (e) { var t = e.target; while (t && t !== passBody && !(t.getAttribute && t.getAttribute('data-bp'))) t = t.parentNode; if (t && t !== passBody && !t.disabled) bpClaim(t.getAttribute('data-bp') === 'paid', parseInt(t.getAttribute('data-idx'), 10) || 0); });
    var trialList = document.getElementById('trialList');
    if (trialList) trialList.addEventListener('click', function (e) { var t = e.target; while (t && t !== trialList && !(t.getAttribute && t.getAttribute('data-trial'))) t = t.parentNode; if (t && t !== trialList) startTrial(t.getAttribute('data-trial')); });
    var sandHit = document.getElementById('sandHitChk'); if (sandHit) sandHit.addEventListener('change', function () { settings().hitbox = !!this.checked; saveNow(); });
    var trainHit = document.getElementById('trainHitboxChk');
    if (trainHit) { trainHit.checked = settings().hitbox !== false; trainHit.addEventListener('change', function () { settings().hitbox = !!this.checked; saveNow(); }); }
    var kb = document.getElementById('setKeys');
    if (kb) kb.addEventListener('click', function (e) { var t = e.target; while (t && t !== kb && !(t.getAttribute && t.getAttribute('data-keyact'))) t = t.parentNode; if (t && t !== kb) { keyCaptureAction = t.getAttribute('data-keyact'); setMsgText = 'Нажми новую клавишу…'; renderSettings(); } });
    var vib = document.getElementById('setVibro'); if (vib) vib.addEventListener('change', function () { settings().vibro = !!this.checked; saveNow(); try { vibro(30); } catch (e) {} });
    function bindRange(id, fn) { var n = document.getElementById(id); if (n) n.addEventListener('input', function () { fn(this.value); saveNow(); renderSettings(); }); }
    bindRange('setKeyScale', function (v) { settings().keyScale = Math.max(0.6, Math.min(1.6, (+v || 100) / 100)); applyTouchLayoutPrefs(); });
    bindRange('setKeyX', function (v) { settings().keyX = Math.max(-200, Math.min(200, +v || 0)); applyTouchLayoutPrefs(); });
    bindRange('setKeyY', function (v) { settings().keyY = Math.max(-200, Math.min(200, +v || 0)); applyTouchLayoutPrefs(); });
    var sp = document.getElementById('sandPanel');
    if (sp) sp.addEventListener('click', function (e) { var t = e.target; while (t && t !== sp && !(t.getAttribute && (t.getAttribute('data-sandmove') || t.getAttribute('data-sand') != null))) t = t.parentNode; if (!t || t === sp) return; var mv = t.getAttribute('data-sandmove'); if (mv) { sandBotMove(mv); return; } if (t.getAttribute('data-sand') === 'reset') sandReset(); });
    var tb = document.getElementById('btnTag'); if (tb) tb.addEventListener('pointerdown', function (e) { e.preventDefault(); teamTag(); });
    window.addEventListener('keydown', function (e) {
      if (!keyCaptureAction) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var act = keyCaptureAction; keyCaptureAction = '';
      settings().keys = settings().keys || {}; settings().keys[act] = e.code;
      saveNow(); setMsgText = 'Клавиша для «' + act + '»: ' + keyName(e.code) + '.';
      renderSettings();
    }, true);
    applyTouchLayoutPrefs();
    try { bpSeasonCheck(); } catch (e) {}
  }

  /* ---------------- Init ---------------- */
  if (isTouch) {
    document.body.classList.add('touch');
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  bindTouchControls();
  populateMenu();
  try { Sfx.startMusic('menu'); } catch (e) {}
  startSplash();
  var startPathRewards = grantPathRewards(true);
  if (startPathRewards.length) pathMsgText = startPathRewards.join(' ');
  showScreen('main');
  var _dtxt = claimDaily();
  if (_dtxt && el.currencyNote) { el.currencyNote.textContent = _dtxt; el.currencyNote.classList.remove('hidden'); }
  try { if (_dtxt) showDailyPopup(); } catch (e) {}
  try { refreshDailyNote(); } catch (e) {}
  try { startDayRolloverWatch(); } catch (e) {}
  el.startBtn.addEventListener('click', function () { el.startBtn.blur(); startArcadeFight(); });
  el.rematchBtn.addEventListener('click', function () {
    el.rematchBtn.blur();
    if (gameState === 'over') restartAfterMatch();
  });
  el.menuBtn.addEventListener('click', function () {
    el.menuBtn.blur();
    if (gameState === 'fight' || gameState === 'countdown' || gameState === 'roundover') pauseFight(); else returnToMenu();
  });
  el.toMenuBtn.addEventListener('click', function () { el.toMenuBtn.blur(); returnToMenu(); });
  el.playerSel.addEventListener('change', function () { selection.player = el.playerSel.value; });
  el.botSel.addEventListener('change', function () { selection.bot = el.botSel.value; });
  if (el.mapSel) el.mapSel.addEventListener('change', function () { selection.map = parseInt(el.mapSel.value, 10) || 1; });
  // Навигация по экранам меню
  document.getElementById('toCareerBtn').addEventListener('click', function () { showScreen('career'); });
  document.getElementById('toArcadeBtn').addEventListener('click', function () { showScreen('arcade'); });
  document.getElementById('toTrainBtn').addEventListener('click', function () { showScreen('train'); });
  document.getElementById('backFromTrain').addEventListener('click', function () { showScreen('main'); });
  (function () {
    var sb = document.getElementById('upgSpeedBtn'); if (sb) sb.addEventListener('click', function () { sb.blur(); buyUpgrade('speed'); });
    var db = document.getElementById('upgDefBtn'); if (db) db.addEventListener('click', function () { db.blur(); buyUpgrade('def'); });
    var rb = document.getElementById('upgResetBtn'); if (rb) rb.addEventListener('click', function () { rb.blur(); resetUpgrades(); });
    var vr = document.getElementById('volRange');
    if (vr) vr.addEventListener('input', function () { Sfx.init(); Sfx.setVolume(Number(vr.value) / 100); });
    var mb = document.getElementById('muteBtn');
    if (mb) mb.addEventListener('click', function () { Sfx.init(); var mm = !Sfx.isMuted(); Sfx.setMuted(mm); mb.textContent = mm ? 'ЗВУК: ВЫКЛ' : 'БЕЗ ЗВУКА'; });
    var ex = document.getElementById('exchBtn');
    if (ex) ex.addEventListener('click', function () {
      ex.blur();
      if (save.coins < 10) { if (el.currencyNote) { el.currencyNote.textContent = 'Для обмена нужно 10 жетонов.'; el.currencyNote.classList.remove('hidden'); } return; }
      save.coins -= 10; save.gold += 30; saveNow(); refreshCoins();
      try { Sfx.reward(); } catch (e) {}
      if (el.currencyNote) { el.currencyNote.textContent = 'Обмен: −10 жетонов, +30 золота.'; el.currencyNote.classList.remove('hidden'); }
    });
  })();

  el.trainStartBtn.addEventListener('click', function () { el.trainStartBtn.blur(); startTrainFight(); });
  document.getElementById('toPathBtn').addEventListener('click', function () { backTarget = 'main'; showScreen('path'); });
  document.getElementById('toInvBtn').addEventListener('click', function () { backTarget = 'main'; invMsgText = ''; showScreen('inv'); });
  document.getElementById('toRatingBtn').addEventListener('click', function () { showScreen('rating'); });
  document.getElementById('toQuestsBtn').addEventListener('click', function () { questMsgText = ''; showScreen('quests'); });
  document.getElementById('toShopBtn').addEventListener('click', function () { shopMsgText = ''; showScreen('shop'); });
  document.getElementById('toTutorialBtn').addEventListener('click', function () { showScreen('tutorial'); });
  document.getElementById('backFromTutorial').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('tutStartBtn').addEventListener('click', function () { el.tutStartBtn && el.tutStartBtn.blur(); tutStartFight(); });
  document.getElementById('toDuelBtn').addEventListener('click', function () { duelMsgText = ''; showScreen('duel'); });
  document.getElementById('backFromDuel').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('duelList').addEventListener('click', function (e) {
    var t = e.target; while (t && t !== this && !(t.getAttribute && t.getAttribute('data-duel') != null)) t = t.parentNode;
    if (t && t !== this) startDuel(parseInt(t.getAttribute('data-duel'), 10) || 0);
  });
  document.getElementById('toTourBtn').addEventListener('click', function () { showScreen('tour'); });
  document.getElementById('backFromTour').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('tourNewBtn').addEventListener('click', function () { startTournament(); });
  document.getElementById('tourFightBtn').addEventListener('click', function () { if (save.tour && save.tour.active) startTourFight(); else startTournament(); });
  document.getElementById('toCardBtn').addEventListener('click', function () { showScreen('card'); });
  document.getElementById('backFromCard').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('cardSel').addEventListener('change', function () { save.char = this.value; saveNow(); renderCard(); });
  document.getElementById('toSurviveBtn').addEventListener('click', function () { this.blur(); startSurviveFight(); });
  document.getElementById('toDailyBtn').addEventListener('click', function () { this.blur(); startDailyFight(); });
  document.getElementById('pauseResume').addEventListener('click', function () { this.blur(); resumeFight(); });
  document.getElementById('pauseSettings').addEventListener('click', function () { this.blur(); pauseSettings(); });
  document.getElementById('pauseSurrender').addEventListener('click', function () { this.blur(); pauseSurrender(); });
  document.getElementById('backFromShop').addEventListener('click', function () { showScreen('main'); });
  var shopBodyEl = document.getElementById('shopBody');
  if (shopBodyEl) shopBodyEl.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== shopBodyEl && !(t.getAttribute && (t.getAttribute('data-buykey') || t.getAttribute('data-buychest') || t.getAttribute('data-buychar')))) t = t.parentNode;
    if (!t || t === shopBodyEl) return;
    var bk = t.getAttribute('data-buykey'), bc = t.getAttribute('data-buychest'), bp = t.getAttribute('data-buychar');
    if (bk) { shopBuyKeys(bk, parseInt(t.getAttribute('data-n'), 10) || 1); return; }
    if (bc) { shopBuyChest(bc, parseInt(t.getAttribute('data-n'), 10) || 1); return; }
    if (bp) { shopBuyChar(bp); }
  });
  document.getElementById('backFromQuests').addEventListener('click', function () { showScreen('main'); });
  if (el.careerPrestigeBtn) el.careerPrestigeBtn.addEventListener('click', function () { el.careerPrestigeBtn.blur(); doPrestige(); });
  if (el.netSay) el.netSay.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== el.netSay && !(t.getAttribute && t.getAttribute('data-say') != null)) t = t.parentNode;
    if (t && t !== el.netSay) netSay(parseInt(t.getAttribute('data-say'), 10) || 0);
  });
  document.getElementById('backFromRating').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('ratingResetBtn').addEventListener('click', function () { resetRating(); });
  if (el.lbRefresh) el.lbRefresh.addEventListener('click', function () { el.lbRefresh.blur(); lbLoadBoard(true); });
  if (el.lbNickSave) el.lbNickSave.addEventListener('click', function () { el.lbNickSave.blur(); lbSaveNick(); });
  if (el.lbNickInput) el.lbNickInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { lbSaveNick(); el.lbNickInput.blur(); } });
  if (el.gateNickBtn) el.gateNickBtn.addEventListener('click', function () { el.gateNickBtn.blur(); gateNickSubmit(); });
  if (el.gateNickInput) el.gateNickInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); gateNickSubmit(); } });
  el.careerInvBtn.addEventListener('click', function () { el.careerInvBtn.blur(); backTarget = 'career'; invMsgText = ''; showScreen('inv'); });
  document.getElementById('backFromInv').addEventListener('click', function () { showScreen(backTarget || 'main'); });
  document.getElementById('backFromArcade').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('backFromCareer').addEventListener('click', function () { showScreen('main'); });
  document.getElementById('backFromPath').addEventListener('click', function () { showScreen(backTarget); });
  document.getElementById('backFromUpg').addEventListener('click', function () { showScreen('career'); });
  el.careerFightBtn.addEventListener('click', function () { el.careerFightBtn.blur(); startCareerFight('tower'); });
  el.careerRandomBtn.addEventListener('click', function () { el.careerRandomBtn.blur(); startCareerRandomFight(); });
  el.careerResetBtn.addEventListener('click', function () { el.careerResetBtn.blur(); resetCareer(); });
  el.careerUpgBtn.addEventListener('click', function () { el.careerUpgBtn.blur(); backTarget = 'career'; showScreen('upgrade'); });
  el.careerPathBtn.addEventListener('click', function () { el.careerPathBtn.blur(); backTarget = 'career'; showScreen('path'); });
  el.careerCheatsBtn.addEventListener('click', function () { el.careerCheatsBtn.blur(); cheatMsgText = ''; showScreen('cheats'); });
  el.cheatApplyBtn.addEventListener('click', function () { el.cheatApplyBtn.blur(); applyCheat(el.cheatInput.value); });
  el.cheatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); applyCheat(el.cheatInput.value); }
  });
  document.getElementById('backFromCheats').addEventListener('click', function () { showScreen('career'); });
  el.careerSel.addEventListener('change', function () { save.char = el.careerSel.value; saveNow(); });
  el.upgSel.addEventListener('change', function () { upgMsgText = ''; save.char = el.upgSel.value; saveNow(); renderUpgrade(); });
  el.upgDmgBtn.addEventListener('click', function () { el.upgDmgBtn.blur(); buyUpgrade('dmg'); });
  el.upgHpBtn.addEventListener('click', function () { el.upgHpBtn.blur(); buyUpgrade('hp'); });
  el.upgSuperBtn.addEventListener('click', function () { el.upgSuperBtn.blur(); buyUpgrade('super'); });
  el.pathBtn.addEventListener('click', function () { el.pathBtn.blur(); pathAction(); });
  el.rouletteBtn.addEventListener('click', function () { el.rouletteBtn.blur(); roulettePrimary(); });
  // Выбор сложности (делегирование по всем экранам)
  el.menu.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== el.menu && !(t.classList && t.classList.contains('diff-btn'))) t = t.parentNode;
    if (t && t !== el.menu && t.classList && t.classList.contains('diff-btn')) {
      var d = t.getAttribute('data-diff');
      if (DIFFS[d]) { save.difficulty = d; saveNow(); renderDiffUI(); }
    }
  });

  // Локальная схватка по сети: обработчики экрана
  el.toNetBtn.addEventListener('click', function () { el.toNetBtn.blur(); netSetMsg(''); renderNet(); showScreen('net'); });
  document.getElementById('backFromNet').addEventListener('click', function () { netLeaveScreen(); });
  el.netScreen.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== el.netScreen && !(t.getAttribute && (t.getAttribute('data-netmode') || t.getAttribute('data-net-target')))) t = t.parentNode;
    if (!t || t === el.netScreen) return;
    var nm = t.getAttribute('data-netmode');
    if (nm) { netPickMode(nm); return; }
    var tgt = t.getAttribute('data-net-target');
    if (tgt) netGuestConnect(tgt);
  });
  el.netHostBtn.addEventListener('click', function () { el.netHostBtn.blur(); netHostButton(); });
  el.netStartBtn.addEventListener('click', function () { el.netStartBtn.blur(); netHostStartFight(); });
  el.netAcceptBtn.addEventListener('click', function () { el.netAcceptBtn.blur(); netGuestAccept(); });
  el.netIpBtn.addEventListener('click', function () { el.netIpBtn.blur(); netGuestConnect((el.netIpInput.value || '').trim()); });
  el.netIpInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); netGuestConnect((el.netIpInput.value || '').trim()); } });
  if (el.netWebChk) el.netWebChk.addEventListener('change', function () { net.web = !!el.netWebChk.checked; netSetMsg(''); renderNet(); });
  if (el.netSrvInput) {
    try { el.netSrvInput.value = netSavedServer().replace(/^https?:\/\//, ''); } catch (e) {}
    el.netSrvInput.addEventListener('change', function () {
      var v = netNormServer(el.netSrvInput.value);
      el.netSrvInput.value = v.replace(/^https?:\/\//, '');
      try { localStorage.setItem('mk_net_srv', v); } catch (e) {}
    });
  }
  el.netFindBtn.addEventListener('click', function () { el.netFindBtn.blur(); netFind(); });
  if (el.p2pCopyBtn) el.p2pCopyBtn.addEventListener('click', function () { el.p2pCopyBtn.blur(); p2pCopyOut(); });
  if (el.p2pApplyBtn) el.p2pApplyBtn.addEventListener('click', function () { el.p2pApplyBtn.blur(); p2pApplyCode(); });
  el.netBet.addEventListener('change', function () { net.betChoice = parseInt(el.netBet.value, 10) || 0; });
  el.netMap.addEventListener('change', function () { net.mapChoice = parseInt(el.netMap.value, 10) || 1; });

  try { bindV261(); } catch (e) {}

  requestAnimationFrame(frame);

  // Отладочный доступ (используется для автотестов)
  window.MK = {
    dayRollover: dayRollover,
    get achList() { return ACH_LIST.concat([ACH_FULL]); },
    get arena() { return arena; },
    get skinMsg() { return skinMsgText; },
    SKINS: SKINS,
    get trial() { return save.trial || {}; },
    TRIALS: TRIALS,
    get replay() { return save.replay; },
    bpSeasonNum: bpSeasonNum, bpLevel: bpLevel, bpClaim: bpClaim, bpBuyPrem: bpBuyPrem, bpEnsure: bpEnsure, renderPass: renderPass,
    leagueInfo: leagueInfo, leagueEnsure: leagueEnsure, bpSeasonCheck: bpSeasonCheck,
    startTeamFight: startTeamFight, teamSwitch: teamSwitch, teamTag: teamTag,
    startSandboxFight: startSandboxFight, sandBotMove: sandBotMove, sandReset: sandReset,
    startTrial: startTrial, renderTrials: renderTrials,
    showStoryScene: showStoryScene, STORY_DLG: STORY_DLG, STORY_CHOICE: STORY_CHOICE,
    playReplay: playReplay, stopReplay: stopReplay, renderReplayScreen: renderReplayScreen,
    renderSkins: renderSkins, setSkin: setSkin, getSkin: getSkin, renderSettings: renderSettings, renderTeam: renderTeam, renderSandbox: renderSandbox,
    bpAddXp: bpAddXp, settings: settings, actKeys: actKeys, dayCardNum: dayCardNum,
    updateFrameData: updateFrameData, showHitboxesNow: showHitboxesNow, srBestText: srBestText,
    saveReplayDone: saveReplayDone, onMatchStart: onMatchStart, showDailyPopup: showDailyPopup, mapArena: mapArena, bpEpochDay: bpEpochDay, bpDaysLeft: bpDaysLeft, get lastDaily() { return lastDailyInfo; },
    get tower() { return TOWER.slice(); },
    get dailyHero() { return DAILY_HERO; },
    get dayKey() { return _dayKeyNow; },
    get state() { return gameState; },
    get player() { return player; },
    get bot() { return bot; },
    get combo() { return { count: comboCount, timer: comboTimer, dmg: trainDamage }; },
    get winner() { return winner; },
    get selection() { return selection; },
    startMatch: startMatch,
    startTrainFight: startTrainFight,
    startFromMenu: startFromMenu,
    keyDown: handleKeyDown,
    keyUp: function (code) { keys.delete(code); },
    setKey: function (code, down) {
      if (down) { keys.add(code); handleKeyDown(code); } else { keys.delete(code); }
    },
    setHp: function (p, b) {
      if (p != null && player) player.hp = p;
      if (b != null && bot) bot.hp = b;
      updateHud();
    },
    step: function (dt, n) {
      var steps = n || 1;
      for (var i = 0; i < steps; i++) update(dt || 0.016);
      render();
    },
    faceAction: handleFaceAction,
    isTouch: isTouch,
    touchHold: touchHold,
    endSplash: endSplash,
    get splashActive() { return splashActive; },
    returnToMenu: returnToMenu,
    get round() { return { roundNum: roundNum, pWins: pWins, bWins: bWins, roundWinner: roundWinner === player ? 'player' : (roundWinner === bot ? 'bot' : null) }; },
    get save() { return save; },
    get screen() { return currentScreen; },
    get fight() { return currentFight; },
    get map() { return currentMap; },
    get selectionMap() { return selection.map; },
    MAP_COUNT: MAP_COUNT,
    get resultInfo() { return matchResultInfo; },
    showScreen: showScreen,
    startCareerFight: startCareerFight,
    startCareerRandomFight: startCareerRandomFight,
    resetCareer: resetCareer,
    startArcadeFight: startArcadeFight,
    pathAction: pathAction,
    applyCheat: applyCheat,
    CHEATS: CHEATS,
    get inv() { return (save.inv || []).slice(); },
    invCount: invCount,
    openInvChest: openInvChest,
    renderRating: renderRating,
    lbSendScore: lbSendScore,
    lbLoadBoard: lbLoadBoard,
    lbSaveNick: lbSaveNick,
    lbParse: lbParse,
    nickProfane: nickProfane,
    nickCheck: nickCheck,
    gateNickSubmit: gateNickSubmit,
    get nickGateOpen() { return !!(el.nickGate && !el.nickGate.classList.contains('hidden')); },
    get globalBoard() { return globalBoard; },
    get currencyNoticeText() { return currencyNoticeText; },
    renderInv: renderInv,
    get fightDiffNow() { return fightDiff(); },
    rollChest: rollChest,
    buyUpgrade: buyUpgrade,
    renderUpgrade: renderUpgrade,
    upgradeCost: upgradeCost,
    getUpg: getUpg,
    finishMatch: finishMatch,
    applyStrike: applyStrike,
    pauseFight: pauseFight,
    resumeFight: resumeFight,
    pauseSurrender: pauseSurrender,
    tutEnsure: tutEnsure,
    tutNext: tutNext,
    tutStartFight: tutStartFight,
    renderTutorial: renderTutorial,
    bossRage: bossRage,
    startSurviveFight: startSurviveFight,
    surviveNextWave: surviveNextWave,
    DUELS: DUELS,
    startDuel: startDuel,
    renderDuel: renderDuel,
    startTournament: startTournament,
    startTourFight: startTourFight,
    renderTour: renderTour,
    dailyMod: dailyMod,
    startDailyFight: startDailyFight,
    START_DAILY: startDailyFight,
    renderCard: renderCard,
    renderRating: renderRating,
    refreshCoins: refreshCoins,
    xpForLevel: xpForLevel,
    addXp: addXp,
    pollGamepad: pollGamepad,
    pad: pad,
    hotBotMove: hotBotMove,
    doBotKey: doBotKey,
    get hitstopT() { return hitstopT; },
    get slowmoT() { return slowmoT; },
    TUT_STEPS: TUT_STEPS,
    net: net,
    netHostStart: netHostStart,
    netGuestConnect: netGuestConnect,
    netGuestAccept: netGuestAccept,
    netHostStartFight: netHostStartFight,
    netRematch: netRematch,
    netDisconnect: netDisconnect,
    netFind: netFind,
    netLeaveScreen: netLeaveScreen,
    get roulette() { return { open: roulette.open, animating: roulette.animating, done: roulette.done, t: roulette.t, target: roulette.target, cellW: roulette.cellW, winIdx: roulette.winIdx }; },
    get pendingReveals() { return pendingReveals.length; },
    spinRoulette: spinRoulette,
    closeRoulette: closeRoulette,
    roulettePrimary: roulettePrimary,
    grantPathRewards: grantPathRewards,
    showNextRevealIfAny: showNextRevealIfAny,
    saveNow: saveNow,
    TOWER: TOWER,
    DIFFS: DIFFS,
    PATH_NODES: PATH_NODES,
    pathNodes: pathNodes,
    questEnsure: questEnsure,
    questAdd: questAdd,
    questClaim: questClaim,
    renderQuests: renderQuests,
    chestOdds: chestOdds,
    rerollChest: rerollChest,
    renderShop: renderShop,
    shopBuyKeys: shopBuyKeys,
    shopBuyChest: shopBuyChest,
    shopBuyChar: shopBuyChar,
    keyCount: keyCount,
    keysText: keysText,
    CHEST_PRICE: CHEST_PRICE,
    CHAR_PRICE: CHAR_PRICE,
    doPrestige: doPrestige,
    resetUpgrades: resetUpgrades,
    xpLevel: xpLevel,
    checkAchievements: checkAchievements,
    claimDaily: claimDaily,
    isWeekend: isWeekend,
    goldMul: goldMul,
    ratingPoints: ratingPoints,
    fmtRating: fmtRating,
    starSvg: starSvg,
    CHESTS: CHESTS,
    data: G
  };
})();
