// =========================================================================
// 1. GLOBAL STATE & CONFIGURATION
// =========================================================================
const state = {
  // Function Generator
  ch1: { enabled: true, wave: 'sine', freq: 500, amp: 4.0, offset: 0.0 },
  ch2: { enabled: true, wave: 'sine', freq: 500, amp: 4.0, offset: 0.0, phase: 90 },
  editingChannel: 1,

  // Oscilloscope
  mode: 'YT', // 'YT' or 'XY'
  vDiv: 1.0,  // Volts per division
  tDiv: 0.5,  // ms per division
  coupling: 'DC', // 'DC', 'AC', 'GND'
  triggerLevel: 0.0,
  triggerLocked: true,
  running: true,
  autoPhaseSweep: false,

  // UI & Audio
  voiceEnabled: true,
  audioEnabled: false,
  audioVolume: -18,
  labelsVisible: true,
  drawerOpen: !LabLayout.narrow.matches,
  lastSpeechText: '歡迎來到 3D 電子物理實驗室！你可以直接點擊實驗桌上的函數波產生器、示波器或現場的老師與同學，也可以用右側面板調整波形、頻率與李賽氏圖形。',
  activeTip: '提示：觀察示波器上的每格電壓 (V/DIV) 與時間 (TIME/DIV)！',

  // Missions completion status
  missions: { m1: false, m2: false, m3: false, m4: false }
};

// Camera Presets
const cameraPresets = {
  overview: { pos: [0.2, 2.35, 4.35], target: [0.0, 1.15, -0.35] },
  fg:       { pos: [-0.95, 1.48, 1.38], target: [-0.88, 1.14, 0.05] },
  scope:    { pos: [0.92, 1.48, 1.32], target: [0.85, 1.15, 0.05] },
  bench:    { pos: [0.0, 1.65, 2.25], target: [0.0, 1.12, 0.05] },
  board:    { pos: [0.0, 2.15, 2.35], target: [0.0, 2.15, -1.75] },
  teacher:  { pos: [-1.8, 1.95, 1.35], target: [-2.15, 1.55, -0.65] },
  xiaoyu:   { pos: [-1.35, 1.75, 2.25], target: [-1.95, 1.35, 0.85] },
  xiaoqing: { pos: [1.35, 1.75, 2.25], target: [1.95, 1.35, 0.85] },
  bobo:     { pos: [1.65, 1.95, 1.45], target: [2.05, 1.65, -0.55] }
};

// =========================================================================
// 2. PEDAGOGICAL DATA (Guide, Presets, Missions)
// =========================================================================
const guideItems = [
  // Function Generator
  {
    id: 'fg_screen', group: 'fg', icon: '🖥️', name: '函數波螢幕',
    cam: 'fg', speaker: '陳老師', avatar: '👨‍🏫',
    desc: '顯示目前 CH1 與 CH2 輸出的波形、頻率(Hz)、峰對峰電壓(Vpp)與直流偏壓。',
    analogy: '💡 就像冷氣遙控器的螢幕，讓你一眼確認現在設定的數值。',
    speech: '這是函數波產生器的液晶螢幕，它會即時顯示兩個通道的波形、頻率與振幅，幫你確認送出去的訊號是否正確。'
  },
  {
    id: 'fg_wave', group: 'fg', icon: '∿', name: '波形選擇鍵',
    cam: 'fg', speaker: '小宇', avatar: '🧑‍🎓',
    desc: '可切換正弦波、方波、三角波與鋸齒波。正弦波最平滑，方波常用在數位電路時脈。',
    analogy: '💡 就像電子琴切換音色：長笛接近正弦波，復古遊戲機音效接近方波！',
    speech: '按這裡可以切換正弦波、方波、三角波和鋸齒波！如果把聲音打開，你還會聽出每種波形的音色完全不一樣喔。'
  },
  {
    id: 'fg_freq', group: 'fg', icon: '🎛️', name: '頻率與振幅旋鈕',
    cam: 'fg', speaker: '陳老師', avatar: '👨‍🏫',
    desc: '頻率 f 代表每秒震動幾次 (Hz)，週期 T = 1/f；振幅 Vpp 代表波峰到波谷的總電壓。',
    analogy: '💡 頻率決定聲音的「音高」，振幅決定聲音的「音量大小」。',
    speech: '這兩顆大旋鈕分別控制頻率與振幅。頻率越高，螢幕上的波就會越密集；振幅越大，波峰和波谷就會拉得越高。'
  },
  {
    id: 'fg_bnc', group: 'fg', icon: '🔌', name: 'BNC 訊號輸出端',
    cam: 'fg', speaker: '波波', avatar: '🤖',
    desc: '透過同軸電纜 (BNC 線) 將產生的電訊號傳送到示波器，外層金屬網可隔離雜訊。',
    analogy: '💡 就像水管接頭，把電訊號安全輸送到示波器裡觀察。',
    speech: '這裡是 BNC 輸出接頭！注意看桌上的訊號線，當輸出開啟時，代表電訊號的光點就會順著導線流向示波器喔！'
  },
  // Oscilloscope
  {
    id: 'scope_screen', group: 'scope', icon: '📺', name: '示波器格線螢幕',
    cam: 'scope', speaker: '陳老師', avatar: '👨‍🏫',
    desc: '螢幕分成水平 10 格、垂直 8 格。水平軸代表時間，垂直軸代表電壓，用來精準量測波形。',
    analogy: '💡 就像透明方格紙，數一數波佔了幾格，乘上刻度就能算出週期與電壓！',
    speech: '示波器螢幕上有水平十格、垂直八格的網格。把波形佔的格數乘上刻度，就能輕鬆算出真實的電壓和週期。'
  },
  {
    id: 'scope_vdiv', group: 'scope', icon: '↕️', name: 'VOLTS/DIV 垂直刻度',
    cam: 'scope', speaker: '小晴', avatar: '👩‍🎓',
    desc: '設定垂直方向「每一格代表幾伏特」。調小數字會把波形上下放大，調大則縮小。',
    analogy: '💡 就像地圖的比例尺，波形太大超出螢幕時，就把 VOLTS/DIV 調大！',
    speech: 'VOLTS per DIV 決定垂直方向每一格代表多少伏特。如果波形太小看不清楚，就把每格電壓調小來放大它。'
  },
  {
    id: 'scope_tdiv', group: 'scope', icon: '↔️', name: 'TIME/DIV 水平掃描',
    cam: 'scope', speaker: '小晴', avatar: '👩‍🎓',
    desc: '設定水平方向「每一格代表多少毫秒(ms)」。用來展開或壓縮波形，方便看清 1~2 個完整週期。',
    analogy: '💡 就像影片的慢動作播放，把時間軸拉開就能看清快速震動的波！',
    speech: 'TIME per DIV 控制水平時間刻度。調小它就像開慢動作，能把擠在一起的高頻波形拉開來看清楚。'
  },
  {
    id: 'scope_trig', group: 'scope', icon: '🎯', name: 'TRIGGER 觸發準位',
    cam: 'scope', speaker: '小宇', avatar: '🧑‍🎓',
    desc: '設定一個電壓門檻，讓示波器每次都在相同位置開始畫圖。若超出波形範圍，畫面就會左右亂跑！',
    analogy: '💡 就像跑步比賽的起跑線，沒有對齊起跑線，疊出來的畫面就會模糊亂飄。',
    speech: '我以前最常遇到波形在螢幕上一直亂跑！後來才知道只要把 Trigger 觸發準位調回波形的電壓範圍內，畫面就會乖乖定格了。'
  },
  {
    id: 'scope_coup', group: 'scope', icon: '⚡', name: 'AC / DC / GND 耦合',
    cam: 'scope', speaker: '陳老師', avatar: '👨‍🏫',
    desc: 'DC 顯示完整訊號；AC 會濾除直流偏壓，只留交流波動；GND 直接接地成 0V 水平線方便校正。',
    analogy: '💡 AC 就像幫訊號「扣掉底座高度」，只觀察它的上下起伏。',
    speech: '耦合模式很實用！DC 會保留直流偏壓，AC 會把直流偏壓濾掉讓波形回到正中央，GND 則是接地歸零線。'
  },
  {
    id: 'scope_xy', group: 'scope', icon: '🌀', name: 'X-Y 李賽氏模式',
    cam: 'scope', speaker: '小晴', avatar: '👩‍🎓',
    desc: '關閉時間軸，改以 CH1 當 X 座標、CH2 當 Y 座標繪圖，兩個正弦波會交織出美麗的李賽氏圖形！',
    analogy: '💡 就像兩根互相垂直的單擺同時畫畫，頻率比決定花紋的對稱數。',
    speech: '切換到 X-Y 模式後，CH1 控制左右、CH2 控制上下，就能畫出超美的李賽氏圖形，還能用來測量未知頻率喔！'
  }
];

const characterGuides = [
  {
    id: 'char_teacher', icon: '👨‍🏫', name: '陳老師', role: '物理/電子老師',
    cam: 'teacher', speaker: '陳老師', avatar: '👨‍🏫',
    desc: '負責講解示波器格線量測、週期公式 f = 1/T、觸發原理與 AC/DC 耦合概念。',
    analogy: '💡 隨時點擊實驗室裡的陳老師，複習核心物理觀念！',
    speech: '同學你好，我是陳老師！操作示波器時記得先看每格刻度，再確認觸發有沒有鎖定，有任何問題都可以點我喔。'
  },
  {
    id: 'char_xiaoyu', icon: '🧑‍🎓', name: '小宇', role: '高一學生',
    cam: 'xiaoyu', speaker: '小宇', avatar: '🧑‍🎓',
    desc: '最懂新手的困惑！分享如何解決波形亂跑、找不到波形（Auto-Set 救星）等實用技巧。',
    analogy: '💡 波形不見了？按一下黃色的 Auto-Set 就能一鍵自動對焦！',
    speech: '嗨！我是小宇。剛學示波器時旋鈕超多很容易慌張，偷偷告訴你，如果波形跑不見了，按一下 Auto-Set 就會自動幫你調好喔！'
  },
  {
    id: 'char_xiaoqing', icon: '👩‍🎓', name: '小晴', role: '高一學生',
    cam: 'xiaoqing', speaker: '小晴', avatar: '👩‍🎓',
    desc: '熱愛數學與幾何之美！帶你探索李賽氏圖形的頻率比 (1:1、1:2、2:3) 與相位差變化。',
    analogy: '💡 試著在 X-Y 模式打開「自動相位掃描」，看圖形立體旋轉！',
    speech: '嗨！我是小晴。我最喜歡 X-Y 模式的李賽氏圖形了！只要改變兩個通道的頻率比和相位差，圓形就會變成八字形或編織紋喔。'
  },
  {
    id: 'char_bobo', icon: '🤖', name: '波波機器人', role: '實驗室助教',
    cam: 'bobo', speaker: '波波', avatar: '🤖',
    desc: '懸浮實驗助教！負責發佈 4 個高一動手挑戰任務，並即時檢查你的儀器設定是否過關。',
    analogy: '💡 點擊面板的「🎯 實驗任務」分頁，開始挑戰成為示波器大師！',
    speech: '嗶嗶！我是助教機器人波波！準備好接受四個實驗挑戰了嗎？切換到實驗任務分頁，完成任務我會為你歡呼喔！'
  }
];

const appPresets = [
  {
    id: 'lissajous_1_1', icon: '⭕', title: '李賽氏 1:1 (正圓與斜線)',
    subtitle: 'f1:f2 = 1:1，Δφ = 90°（支援自動相位掃描）',
    speaker: '小晴', avatar: '👩‍🎓',
    tip: '李賽氏 1:1：相位差 90° 為正圓，0° 或 180° 為斜線！',
    speech: '這是最經典的一比一李賽氏圖形！當兩個通道頻率相同、相位差九十度時會畫出完美的正圓。我已經幫你開啟自動相位掃描，看看它怎麼在斜線、橢圓和正圓之間變形吧！',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 500, amp: 5.0, offset: 0 };
      state.ch2 = { enabled: true, wave: 'sine', freq: 500, amp: 5.0, offset: 0, phase: 90 };
      state.mode = 'XY'; state.vDiv = 1.0; state.coupling = 'DC'; state.running = true;
      state.autoPhaseSweep = true;
      flyCamera('scope');
    }
  },
  {
    id: 'lissajous_1_2', icon: '♾️', title: '李賽氏 1:2 (經典 8 字形)',
    subtitle: 'f1:f2 = 1:2 (500Hz vs 1000Hz)',
    speaker: '小晴', avatar: '👩‍🎓',
    tip: '李賽氏 1:2：水平切點 1 個、垂直切點 2 個，形成 8 字形！',
    speech: '當 CH2 的頻率是 CH1 的兩倍時，X-Y 螢幕就會畫出經典的八字形！在真實實驗室中，我們可以靠數圖形的波峰個數來反推未知的頻率喔。',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 500, amp: 5.0, offset: 0 };
      state.ch2 = { enabled: true, wave: 'sine', freq: 1000, amp: 5.0, offset: 0, phase: 0 };
      state.mode = 'XY'; state.vDiv = 1.0; state.coupling = 'DC'; state.running = true;
      state.autoPhaseSweep = true;
      flyCamera('scope');
    }
  },
  {
    id: 'lissajous_2_3', icon: '🥨', title: '李賽氏 2:3 (對稱編織紋)',
    subtitle: 'f1:f2 = 2:3 (400Hz vs 600Hz)',
    speaker: '小晴', avatar: '👩‍🎓',
    tip: '李賽氏 2:3：400Hz 與 600Hz 交織出優雅的對稱幾何紋！',
    speech: '這是二比三的李賽氏圖形，由四百赫茲與六百赫茲的正弦波交織而成，看起來是不是像立體旋轉的蝴蝶結呢？',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 400, amp: 5.2, offset: 0 };
      state.ch2 = { enabled: true, wave: 'sine', freq: 600, amp: 5.2, offset: 0, phase: 45 };
      state.mode = 'XY'; state.vDiv = 1.0; state.coupling = 'DC'; state.running = true;
      state.autoPhaseSweep = true;
      flyCamera('scope');
    }
  },
  {
    id: 'lissajous_3_4', icon: '🕸️', title: '李賽氏 3:4 (進階諧波結)',
    subtitle: 'f1:f2 = 3:4 (600Hz vs 800Hz)',
    speaker: '小晴', avatar: '👩‍🎓',
    tip: '李賽氏 3:4：高階整數比呈現更繁複的諧波網格！',
    speech: '三比四的諧波結非常迷人！只要兩個頻率呈現簡單整數比，圖形就會封閉且穩定。',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 600, amp: 5.2, offset: 0 };
      state.ch2 = { enabled: true, wave: 'sine', freq: 800, amp: 5.2, offset: 0, phase: 30 };
      state.mode = 'XY'; state.vDiv = 1.0; state.coupling = 'DC'; state.running = true;
      state.autoPhaseSweep = true;
      flyCamera('scope');
    }
  },
  {
    id: 'a4_440', icon: '🎵', title: '標準音高 A4 (440Hz 正弦波)',
    subtitle: 'T ≈ 2.27ms，開啟「訊號音效」可聽見標準 La 音！',
    speaker: '陳老師', avatar: '👨‍🏫',
    tip: 'A4 = 440Hz，週期 T = 1/440 ≈ 2.27ms（約佔 4.5 格 @ 0.5ms/DIV）',
    speech: '四百四十赫茲是音樂界國際標準音高 A4！週期大約是二點二七毫秒。你可以點上方按鈕開啟訊號音效，聽聽看純淨正弦波的聲音。',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 440, amp: 4.0, offset: 0 };
      state.ch2.enabled = false;
      state.mode = 'YT'; state.vDiv = 1.0; state.tDiv = 0.5; state.coupling = 'DC';
      state.triggerLevel = 0.0; state.running = true; state.autoPhaseSweep = false;
      flyCamera('bench');
    }
  },
  {
    id: 'ac_dc_test', icon: '⚖️', title: 'AC vs DC 耦合實測',
    subtitle: '加上 +2.0V 直流偏壓，試著切換 DC / AC / GND 觀察！',
    speaker: '陳老師', avatar: '👨‍🏫',
    tip: '目前 CH1 有 +2V 直流偏壓！試著切到 AC 耦合，看波形瞬間歸中！',
    speech: '現在我幫正弦波加上了正二伏特的直流偏壓，所以整個波形往上飄了兩格。請試著在儀器操作面板切換到 AC 耦合，看看直流偏壓怎麼被濾掉！',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 500, amp: 3.0, offset: 2.0 };
      state.ch2.enabled = false;
      state.mode = 'YT'; state.vDiv = 1.0; state.tDiv = 0.5; state.coupling = 'DC';
      state.triggerLevel = 2.0; state.running = true; state.autoPhaseSweep = false;
      flyCamera('scope');
    }
  },
  {
    id: 'clock_1k', icon: '⏱️', title: '數位時脈方波 (1kHz Square)',
    subtitle: '電腦與微控制器的心跳訊號，週期 T = 1.0ms',
    speaker: '波波', avatar: '🤖',
    tip: '1kHz 方波：每 1ms 震動一次，高低電位代表數位 1 與 0！',
    speech: '嗶嗶！這是一千赫茲的數位時脈方波，高電壓代表一、低電壓代表零，是電腦和像我一樣的機器人運作的心跳節奏喔！',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'square', freq: 1000, amp: 5.0, offset: 0 };
      state.ch2.enabled = false;
      state.mode = 'YT'; state.vDiv = 2.0; state.tDiv = 0.5; state.coupling = 'DC';
      state.triggerLevel = 0.0; state.running = true; state.autoPhaseSweep = false;
      flyCamera('scope');
    }
  },
  {
    id: 'trigger_unlock', icon: '🌪️', title: '觸發失鎖模擬 (波形亂跑)',
    subtitle: '故意將觸發準位調太高，體驗波形失控並練習馴服它！',
    speaker: '小宇', avatar: '🧑‍🎓',
    tip: '觸發準位 (+3.8V) 高於波形最高點 (+2.0V)，請把觸發準位往下調！',
    speech: '哇！波形開始瘋狂左右亂跑了！因為現在觸發準位設在三點八伏特，超過了波形的最高點。快去儀器操作把觸發準位調回零伏特附近，把它鎖住吧！',
    apply: () => {
      state.ch1 = { enabled: true, wave: 'sine', freq: 600, amp: 4.0, offset: 0 };
      state.ch2.enabled = false;
      state.mode = 'YT'; state.vDiv = 1.0; state.tDiv = 0.5; state.coupling = 'DC';
      state.triggerLevel = 3.8; state.running = true; state.autoPhaseSweep = false;
      flyCamera('scope');
    }
  }
];

const missionDefs = [
  {
    id: 'm1', title: '任務 1：調出標準正弦波',
    desc: '開啟 CH1 正弦波，頻率設為 500Hz (±20Hz)，振幅 4.0Vpp (±0.5V)，並處於 Y-T 模式。',
    hint: '在「儀器操作」中選擇 CH1，點選正弦波，拉動頻率到 500Hz、振幅到 4.0Vpp。',
    check: () => state.mode === 'YT' && state.ch1.enabled && state.ch1.wave === 'sine' &&
                 Math.abs(state.ch1.freq - 500) <= 20 && Math.abs(state.ch1.amp - 4.0) <= 0.5
  },
  {
    id: 'm2', title: '任務 2：馴服亂跑的波形',
    desc: '在 Y-T 模式且 CH1 開啟時，讓觸發準位落回波形電壓範圍內，使畫面呈現「已鎖定」。',
    hint: '如果還沒亂跑，可以先到「應用實例」點「觸發失鎖模擬」，再把 Trigger 調回 0V 附近！',
    check: () => state.mode === 'YT' && state.ch1.enabled && state.triggerLocked
  },
  {
    id: 'm3', title: '任務 3：畫出 1:2 李賽氏「8字形」',
    desc: '切換至 X-Y 模式，CH1 與 CH2 皆開啟正弦波，且兩者頻率比為 1:2 或 2:1。',
    hint: '例如 CH1 設 500Hz、CH2 設 1000Hz，兩個通道都開 ON 並切換成 X-Y 模式。',
    check: () => {
      if (state.mode !== 'XY' || !state.ch1.enabled || !state.ch2.enabled) return false;
      if (state.ch1.wave !== 'sine' || state.ch2.wave !== 'sine') return false;
      const r = state.ch2.freq / state.ch1.freq;
      return Math.abs(r - 2.0) < 0.08 || Math.abs(r - 0.5) < 0.04;
    }
  },
  {
    id: 'm4', title: '任務 4：消除直流偏壓',
    desc: '當 CH1 具有直流偏壓 (|Offset| ≥ 1.0V) 時，將示波器輸入耦合切換至 AC 讓波形歸零居中。',
    hint: '將 CH1 的 DC Offset 拉到 2.0V，再把示波器耦合切到「AC 交流」就過關囉！',
    check: () => state.ch1.enabled && Math.abs(state.ch1.offset) >= 1.0 && state.coupling === 'AC'
  }
];

// =========================================================================
// 3. TONE.JS AUDIO ENGINE & WEB SPEECH API
// =========================================================================
let toneReady = false;
let sigOsc = null;
let sigGain = null;
let uiSynth = null;

async function initTone() {
  if (toneReady) return;
  try {
    await Tone.start();
    sigGain = new Tone.Gain(0).toDestination();
    sigOsc = new Tone.Oscillator({
      frequency: state.ch1.freq,
      type: state.ch1.wave,
      volume: state.audioVolume
    }).connect(sigGain);
    sigOsc.start();

    uiSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.08, sustain: 0, release: 0.08 },
      volume: -14
    }).toDestination();

    toneReady = true;
  } catch (e) {
    console.warn('Tone init skipped:', e);
  }
}

function playClickSound(pitch = 'C5') {
  if (!toneReady || !uiSynth) return;
  try { uiSynth.triggerAttackRelease(pitch, '32n'); } catch (e) {}
}

function playSuccessChime() {
  if (!toneReady || !uiSynth) return;
  try {
    const now = Tone.now();
    uiSynth.triggerAttackRelease('C5', '16n', now);
    uiSynth.triggerAttackRelease('E5', '16n', now + 0.09);
    uiSynth.triggerAttackRelease('G5', '16n', now + 0.18);
    uiSynth.triggerAttackRelease('C6', '8n', now + 0.27);
  } catch (e) {}
}

function updateToneSignal() {
  if (!toneReady || !sigOsc || !sigGain) return;
  const active = state.audioEnabled && state.ch1.enabled && state.coupling !== 'GND';
  sigOsc.frequency.rampTo(state.ch1.freq, 0.04);
  if (sigOsc.type !== state.ch1.wave) sigOsc.type = state.ch1.wave;
  sigOsc.volume.rampTo(state.audioVolume, 0.05);
  const ampScale = Math.min(1, state.ch1.amp / 10);
  sigGain.gain.rampTo(active ? (0.15 + 0.65 * ampScale) : 0, 0.05);
}

function speakText(text, speaker = '陳老師', avatar = '👨‍🏫') {
  state.lastSpeechText = text;
  document.getElementById('speaker-name').textContent = speaker;
  document.getElementById('speaker-avatar').textContent = avatar;
  document.getElementById('subtitle-text').textContent = text;

  if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = parseFloat(document.getElementById('voice-rate').value) || 1.05;
    utter.pitch = speaker === '波波' ? 1.25 : (speaker === '小晴' ? 1.15 : 1.0);
    const voices = window.speechSynthesis.getVoices();
    const twVoice = voices.find(v => v.lang.includes('zh-TW') || v.lang.includes('zh_TW')) ||
                    voices.find(v => v.lang.includes('zh'));
    if (twVoice) utter.voice = twVoice;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.warn('Speech error:', e);
  }
}

function showToast(msg, icon = '🎉') {
  const box = document.getElementById('toast-box');
  document.getElementById('toast-msg').textContent = msg;
  document.getElementById('toast-icon').textContent = icon;
  box.classList.remove('opacity-0', '-translate-y-2');
  box.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    box.classList.add('opacity-0', '-translate-y-2');
    box.classList.remove('opacity-100', 'translate-y-0');
  }, 3200);
}

// =========================================================================
// 4. THREE.JS 3D LABORATORY SCENE
// =========================================================================
let scene, camera, renderer, controls, raycaster, pointer;
const interactiveMeshes = [];
const floatingLabels = [];
const animatedKnobs = {};
const cablePulses = [];
const characters = {};
let fanBlades = null;
let breadboardLED = null;
let highlightRing = null;

// Dynamic CanvasTextures
let scopeCanvas, scopeCtx, scopeTexture;
let fgCanvas, fgCtx, fgTexture;
let boardCanvas, boardCtx, boardTexture;
let psuCanvas, psuCtx, psuTexture;

function initThreeScene() {
  const container = document.getElementById('canvas-container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1120);
  scene.fog = new THREE.FogExp2(0x0b1120, 0.055);

  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(...cameraPresets.overview.pos);

  renderer = LabLayout.createRenderer(THREE, { antialias: true, powerPreference: 'high-performance' });
  LabLayout.resize3D(camera, renderer);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // OrbitControls (Desktop drag/wheel + Mobile 1-finger rotate / 2-finger pinch zoom)
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(...cameraPresets.overview.target);
  controls.minDistance = 0.75;
  controls.maxDistance = 8.5;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN
  };

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();

  buildLights();
  buildLabRoom();
  buildWorkbenchAndProps();
  buildWallTeachingBoard();
  buildFunctionGenerator();
  buildOscilloscope();
  buildBNCCables();
  buildCharacters();
  buildHighlightRing();

  setupRaycasting();
  window.addEventListener('resize', onWindowResize);
}

function buildLights() {
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
  scene.add(hemi);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
  dirLight.position.set(2.5, 5.2, 3.2);
  dirLight.castShadow = true;
  const shadowSize = LabLayout.narrow.matches ? 1024 : 2048;      dirLight.shadow.mapSize.set(shadowSize, shadowSize);
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 15;
  dirLight.shadow.camera.left = -4.5;
  dirLight.shadow.camera.right = 4.5;
  dirLight.shadow.camera.top = 4.5;
  dirLight.shadow.camera.bottom = -4.5;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  const benchGlow = new THREE.PointLight(0x38bdf8, 0.55, 6);
  benchGlow.position.set(0, 2.3, 0.6);
  scene.add(benchGlow);

  // Overhead hanging LED light bars
  [-1.4, 1.4].forEach(x => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.06, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0xbae6fd, emissiveIntensity: 1.6 })
    );
    bar.position.set(x, 3.35, 0.1);
    scene.add(bar);
  });
}

function buildLabRoom() {
  // Procedural tiled floor texture
  const fCanvas = document.createElement('canvas');
  fCanvas.width = 256; fCanvas.height = 256;
  const fCtx = fCanvas.getContext('2d');
  fCtx.fillStyle = '#1e293b';
  fCtx.fillRect(0, 0, 256, 256);
  fCtx.strokeStyle = '#334155';
  fCtx.lineWidth = 4;
  fCtx.strokeRect(0, 0, 256, 256);
  fCtx.fillStyle = '#253347';
  fCtx.fillRect(6, 6, 120, 120);
  fCtx.fillRect(130, 130, 120, 120);
  const floorTex = new THREE.CanvasTexture(fCanvas);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(10, 10);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6, metalness: 0.1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Back & side walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.85 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), wallMat);
  backWall.position.set(0, 2.5, -2.0);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), wallMat);
  leftWall.position.set(-4.5, 2.5, 1.5);
  leftWall.rotation.y = Math.PI / 2;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), wallMat);
  rightWall.position.set(4.5, 2.5, 1.5);
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);

  // Safety Poster on Left Wall
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 256; pCanvas.height = 340;
  const pCtx = pCanvas.getContext('2d');
  pCtx.fillStyle = '#0f172a'; pCtx.fillRect(0, 0, 256, 340);
  pCtx.strokeStyle = '#f59e0b'; pCtx.lineWidth = 8; pCtx.strokeRect(8, 8, 240, 324);
  pCtx.fillStyle = '#f59e0b'; pCtx.font = 'bold 26px sans-serif'; pCtx.fillText('⚡ 實驗室安全', 36, 56);
  pCtx.fillStyle = '#e2e8f0'; pCtx.font = '18px sans-serif';
  pCtx.fillText('1. 確認接地與電壓', 28, 115);
  pCtx.fillText('2. 輕轉旋鈕勿硬扳', 28, 160);
  pCtx.fillText('3. 波形失控調 Trigger', 28, 205);
  pCtx.fillText('4. 實驗後關閉電源', 28, 250);
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.25),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pCanvas) })
  );
  poster.position.set(-3.1, 2.05, -1.96);
  scene.add(poster);
}

function buildWorkbenchAndProps() {
  const benchGroup = new THREE.Group();

  // Sturdy ESD Tabletop
  const topMat = new THREE.MeshStandardMaterial({ color: 0x26354d, roughness: 0.45, metalness: 0.15 });
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.09, 1.35), topMat);
  tableTop.position.set(0, 0.86, 0.05);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  benchGroup.add(tableTop);

  // ESD Mat
  const esdMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.012, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x0f4c5c, roughness: 0.75 })
  );
  esdMat.position.set(0, 0.91, 0.08);
  esdMat.receiveShadow = true;
  benchGroup.add(esdMat);

  // Steel Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 });
  [[-1.6, -0.52], [1.6, -0.52], [-1.6, 0.62], [1.6, 0.62]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), legMat);
    leg.position.set(x, 0.43, z);
    leg.castShadow = true;
    benchGroup.add(leg);
  });

  // Power Strip with glowing red LED switch
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.045, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  strip.position.set(-1.35, 0.94, -0.35);
  benchGroup.add(strip);
  const stripLED = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.02, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff2222, emissiveIntensity: 2.0 })
  );
  stripLED.position.set(-1.5, 0.965, -0.35);
  benchGroup.add(stripLED);

  // Breadboard with pulsing LED
  const bb = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.022, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 })
  );
  bb.position.set(0.0, 0.925, 0.38);
  benchGroup.add(bb);

  breadboardLED = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 })
  );
  breadboardLED.position.set(0.0, 0.96, 0.38);
  benchGroup.add(breadboardLED);

  // Bench DC Power Supply (left back corner)
  psuCanvas = document.createElement('canvas');
  psuCanvas.width = 256; psuCanvas.height = 128;
  psuCtx = psuCanvas.getContext('2d');
  psuTexture = new THREE.CanvasTexture(psuCanvas);
  drawPSUScreen();

  const psu = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.24, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.5 })
  );
  psu.position.set(-1.42, 1.03, 0.15);
  psu.castShadow = true;
  benchGroup.add(psu);

  const psuScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.11),
    new THREE.MeshBasicMaterial({ map: psuTexture })
  );
  psuScreen.position.set(-1.42, 1.06, 0.312);
  benchGroup.add(psuScreen);

  // Rotating Cooling Fan Prop (right back corner)
  const fanStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
  );
  fanStand.position.set(1.48, 1.02, -0.25);
  benchGroup.add(fanStand);

  fanBlades = new THREE.Group();
  fanBlades.position.set(1.48, 1.02, -0.205);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.01), bladeMat);
    blade.rotation.z = (i * Math.PI) / 2;
    fanBlades.add(blade);
  }
  benchGroup.add(fanBlades);

  scene.add(benchGroup);
}

function drawPSUScreen() {
  psuCtx.fillStyle = '#050a14';
  psuCtx.fillRect(0, 0, 256, 128);
  psuCtx.fillStyle = '#ef4444';
  psuCtx.font = 'bold 34px monospace';
  psuCtx.fillText('12.00 V', 18, 52);
  psuCtx.fillStyle = '#22c55e';
  psuCtx.font = 'bold 30px monospace';
  psuCtx.fillText('0.45 A', 18, 102);
  psuTexture.needsUpdate = true;
}

function buildWallTeachingBoard() {
  boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1024;
  boardCanvas.height = 512;
  boardCtx = boardCanvas.getContext('2d');
  boardTexture = new THREE.CanvasTexture(boardCanvas);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.85, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
  );
  frame.position.set(0, 2.2, -1.92);
  scene.add(frame);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 1.72),
    new THREE.MeshBasicMaterial({ map: boardTexture })
  );
  screen.position.set(0, 2.2, -1.875);
  scene.add(screen);

  updateWallTeachingBoard();
}

function updateWallTeachingBoard() {
  if (!boardCtx) return;
  const ctx = boardCtx;
  ctx.fillStyle = '#071324';
  ctx.fillRect(0, 0, 1024, 512);

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
  for (let y = 0; y < 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }

  // Header
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
  ctx.fillText('⚡ 高一物理實驗室｜波形與李賽氏圖形即時看板', 36, 56);

  // Left column: Core Formulas
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(36, 84, 460, 270);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 84, 460, 270);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
  ctx.fillText('核心公式', 58, 126);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px monospace';
  const T1 = (1000 / state.ch1.freq).toFixed(2);
  ctx.fillText(`f = 1 / T   ⇒   T₁ = ${T1} ms`, 58, 175);
  ctx.fillStyle = '#67e8f9';
  ctx.fillText(`x(t) = A sin(2πf₁t)`, 58, 225);
  ctx.fillText(`y(t) = B sin(2πf₂t + Δφ)`, 58, 265);
  ctx.fillStyle = '#34d399';
  ctx.fillText(`頻率比 f₁:f₂ = ${state.ch1.freq}:${state.ch2.freq}`, 58, 320);

  // Right column: Live Telemetry
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(528, 84, 460, 270);
  ctx.strokeStyle = '#10b981';
  ctx.strokeRect(528, 84, 460, 270);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
  ctx.fillText('即時儀器狀態', 550, 126);

  ctx.fillStyle = '#fde047';
  ctx.font = '22px monospace';
  ctx.fillText(`CH1: ${state.ch1.enabled ? 'ON' : 'OFF'} | ${state.ch1.freq}Hz | ${state.ch1.amp.toFixed(1)}Vpp`, 550, 176);

  ctx.fillStyle = '#67e8f9';
  ctx.fillText(`CH2: ${state.ch2.enabled ? 'ON' : 'OFF'} | ${state.ch2.freq}Hz | Δφ=${Math.round(state.ch2.phase)}°`, 550, 222);

  ctx.fillStyle = '#a7f3d0';
  ctx.fillText(`模式: ${state.mode} | 耦合: ${state.coupling}`, 550, 272);
  ctx.fillText(`刻度: ${state.vDiv}V/div | ${state.tDiv}ms/div`, 550, 318);

  // Bottom Tip Bar
  ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
  ctx.fillRect(36, 382, 952, 94);
  ctx.strokeStyle = '#f59e0b';
  ctx.strokeRect(36, 382, 952, 94);

  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.fillText('💡 ' + state.activeTip, 58, 438);

  boardTexture.needsUpdate = true;
}

function registerInteractive(mesh, guideId, labelText = null, labelOffset = [0, 0.25, 0]) {
  mesh.userData.guideId = guideId;
  interactiveMeshes.push(mesh);
  if (labelText) {
    const el = document.createElement('div');
    el.className = 'label-3d glass px-2 py-0.5 rounded-lg text-[11px] font-bold text-sky-100 border border-sky-400/50 shadow-md whitespace-nowrap';
    el.textContent = labelText;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerGuideById(guideId);
    });
    document.getElementById('labels-layer').appendChild(el);
    floatingLabels.push({ mesh, el, offset: new THREE.Vector3(...labelOffset) });
  }
}

function buildFunctionGenerator() {
  const fg = new THREE.Group();
  fg.position.set(-0.68, 0.915, 0.02);

  // Main Chassis
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.5), bodyMat);
  body.position.set(0, 0.17, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  fg.add(body);

  // Dark Front Bezel
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.30, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  bezel.position.set(0, 0.17, 0.252);
  fg.add(bezel);

  // Dynamic LCD Screen
  fgCanvas = document.createElement('canvas');
  fgCanvas.width = 512; fgCanvas.height = 256;
  fgCtx = fgCanvas.getContext('2d');
  fgTexture = new THREE.CanvasTexture(fgCanvas);

  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.18),
    new THREE.MeshBasicMaterial({ map: fgTexture })
  );
  lcd.position.set(-0.14, 0.20, 0.265);
  fg.add(lcd);
  registerInteractive(lcd, 'fg_screen', '⚡ 函數波產生器', [0, 0.22, 0]);

  // Waveform Buttons
  const btnMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.02), btnMat);
    btn.position.set(-0.27 + i * 0.075, 0.07, 0.265);
    fg.add(btn);
    if (i === 1) registerInteractive(btn, 'fg_wave');
  }

  // Rotating Knobs (Freq & Amp)
  const knobMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.3 });
  const indicatorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  function createKnob(x, y, radius, key, guideId) {
    const g = new THREE.Group();
    g.position.set(x, y, 0.27);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, 0.035, 24), knobMat);
    cyl.rotation.x = Math.PI / 2;
    g.add(cyl);
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.006, radius * 0.8, 0.008), indicatorMat);
    line.position.set(0, radius * 0.4, 0.018);
    g.add(line);
    fg.add(g);
    animatedKnobs[key] = g;
    registerInteractive(cyl, guideId);
  }

  createKnob(0.15, 0.22, 0.045, 'fg_freq', 'fg_freq');
  createKnob(0.28, 0.22, 0.032, 'fg_amp', 'fg_freq');
  createKnob(0.28, 0.13, 0.028, 'fg_phase', 'fg_freq');

  // BNC Output Ports (CH1 & CH2)
  const bncMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  [0.12, 0.22].forEach((x, idx) => {
    const bnc = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 16), bncMat);
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(x, 0.065, 0.27);
    fg.add(bnc);
    if (idx === 0) registerInteractive(bnc, 'fg_bnc');
  });

  scene.add(fg);
  updateFGScreen();
}

function updateFGScreen() {
  if (!fgCtx) return;
  const ctx = fgCtx;
  ctx.fillStyle = '#041221';
  ctx.fillRect(0, 0, 512, 256);

  // CH1 Panel
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`CH1 [${state.ch1.enabled ? 'ON' : 'OFF'}] ${state.ch1.wave.toUpperCase()}`, 16, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px monospace';
  ctx.fillText(`${state.ch1.freq} Hz`, 16, 86);
  ctx.font = '20px monospace';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText(`Amp: ${state.ch1.amp.toFixed(1)}Vpp  Off: ${state.ch1.offset.toFixed(1)}V`, 16, 118);

  // Divider
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, 134); ctx.lineTo(500, 134); ctx.stroke();

  // CH2 Panel
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`CH2 [${state.ch2.enabled ? 'ON' : 'OFF'}] ${state.ch2.wave.toUpperCase()}`, 16, 168);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(`${state.ch2.freq} Hz   Δφ:${Math.round(state.ch2.phase)}°`, 16, 214);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#a5f3fc';
  ctx.fillText(`Amp: ${state.ch2.amp.toFixed(1)}Vpp`, 16, 242);

  fgTexture.needsUpdate = true;
}

function buildOscilloscope() {
  const sc = new THREE.Group();
  sc.position.set(0.68, 0.915, 0.02);

  // Main Housing
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.42, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.15 })
  );
  body.position.set(0, 0.21, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  sc.add(body);

  // Front Panel
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.38, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  panel.position.set(0, 0.21, 0.242);
  sc.add(panel);

  // High-Res Dynamic Oscilloscope Screen
  scopeCanvas = document.createElement('canvas');
  scopeCanvas.width = 640; scopeCanvas.height = 480;
  scopeCtx = scopeCanvas.getContext('2d');
  scopeTexture = new THREE.CanvasTexture(scopeCanvas);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.33),
    new THREE.MeshBasicMaterial({ map: scopeTexture })
  );
  screenMesh.position.set(-0.15, 0.21, 0.255);
  sc.add(screenMesh);
  registerInteractive(screenMesh, 'scope_screen', '📺 數位示波器', [0, 0.26, 0]);

  // Knobs on right side of scope
  const knobMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.3 });
  function createScopeKnob(x, y, radius, colorHex, key, guideId) {
    const g = new THREE.Group();
    g.position.set(x, y, 0.26);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, 0.032, 24), knobMat);
    cyl.rotation.x = Math.PI / 2;
    g.add(cyl);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.006, radius * 0.8, 0.008), new THREE.MeshBasicMaterial({ color: colorHex }));
    cap.position.set(0, radius * 0.4, 0.017);
    g.add(cap);
    sc.add(g);
    animatedKnobs[key] = g;
    registerInteractive(cyl, guideId);
  }

  createScopeKnob(0.18, 0.30, 0.034, 0xfde047, 'scope_vdiv', 'scope_vdiv');
  createScopeKnob(0.31, 0.30, 0.034, 0x38bdf8, 'scope_tdiv', 'scope_tdiv');
  createScopeKnob(0.31, 0.19, 0.030, 0xf59e0b, 'scope_trig', 'scope_trig');

  // Buttons: Coupling & XY Mode
  const coupBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.035, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
  );
  coupBtn.position.set(0.18, 0.19, 0.258);
  sc.add(coupBtn);
  registerInteractive(coupBtn, 'scope_coup');

  const xyBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.035, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3 })
  );
  xyBtn.position.set(0.18, 0.13, 0.258);
  sc.add(xyBtn);
  registerInteractive(xyBtn, 'scope_xy');

  // BNC Input Jacks
  const bncMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  [0.16, 0.28].forEach(x => {
    const bnc = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 16), bncMat);
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(x, 0.065, 0.26);
    sc.add(bnc);
  });

  scene.add(sc);
}

function buildBNCCables() {
  // CH1 Yellow Cable & CH2 Cyan Cable
  const specs = [
    {
      ch: 1, color: 0xeab308,
      pts: [
        new THREE.Vector3(-0.56, 0.98, 0.30),
        new THREE.Vector3(-0.42, 0.94, 0.56),
        new THREE.Vector3(0.32, 0.94, 0.56),
        new THREE.Vector3(0.84, 0.98, 0.30)
      ]
    },
    {
      ch: 2, color: 0x06b6d4,
      pts: [
        new THREE.Vector3(-0.46, 0.98, 0.30),
        new THREE.Vector3(-0.28, 0.94, 0.64),
        new THREE.Vector3(0.45, 0.94, 0.64),
        new THREE.Vector3(0.96, 0.98, 0.30)
      ]
    }
  ];

  specs.forEach(s => {
    const curve = new THREE.CatmullRomCurve3(s.pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.009, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    scene.add(tube);

    // Animated glowing pulse beads
    for (let i = 0; i < 3; i++) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 12, 12),
        new THREE.MeshBasicMaterial({ color: s.color })
      );
      scene.add(bead);
      cablePulses.push({ mesh: bead, curve, ch: s.ch, t: i / 3 });
    }
  });
}

function buildCharacters() {
  function makeHuman(id, name, pos, rotY, coatColor, shirtColor, hairColor, hasGlasses = false) {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.y = rotY;

    // Torso
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.62, 16),
      new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.6 })
    );
    torso.position.y = 1.05;
    torso.castShadow = true;
    g.add(torso);

    // Inner shirt accent
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.45, 0.05),
      new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    shirt.position.set(0, 1.08, 0.17);
    g.add(shirt);

    // Legs
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    [-0.09, 0.09].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.75, 12), legMat);
      leg.position.set(lx, 0.38, 0);
      leg.castShadow = true;
      g.add(leg);
    });

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.52, 0);
    const skull = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.5 })
    );
    skull.castShadow = true;
    head.add(skull);

    // Hair
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.168, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.7 })
    );
    hair.position.y = 0.02;
    head.add(hair);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.055, 0.055].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
      eye.position.set(ex, 0.01, 0.145);
      head.add(eye);
    });

    if (hasGlasses) {
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.8, roughness: 0.2 });
      [-0.055, 0.055].forEach(ex => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 8, 16), glassMat);
        rim.position.set(ex, 0.01, 0.155);
        head.add(rim);
      });
    }

    g.add(head);
    scene.add(g);
    characters[id] = { group: g, head, baseY: pos[1] };
    registerInteractive(torso, id, name, [0, 0.78, 0]);
    registerInteractive(skull, id);
  }

  // 1. 陳老師 (Lab coat & glasses)
  makeHuman('char_teacher', '👨‍🏫 陳老師', [-2.2, 0, -0.65], 0.55, 0xf8fafc, 0x0284c7, 0x334155, true);
  // 2. 小宇 (High school boy)
  makeHuman('char_xiaoyu', '🧑‍🎓 小宇', [-2.0, 0, 0.85], 0.95, 0x2563eb, 0xf8fafc, 0x1e293b, false);
  // 3. 小晴 (High school girl)
  makeHuman('char_xiaoqing', '👩‍🎓 小晴', [2.0, 0, 0.85], -0.95, 0xec4899, 0xfef3c7, 0x292524, false);

  // 4. 波波 (Floating Assistant Robot)
  const bobo = new THREE.Group();
  bobo.position.set(2.1, 1.55, -0.55);
  bobo.rotation.y = -0.65;

  const rBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.25 })
  );
  rBody.castShadow = true;
  bobo.add(rBody);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
  );
  visor.position.set(0, 0.03, 0.20);
  bobo.add(visor);

  const ant = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.16, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 })
  );
  ant.position.y = 0.28;
  bobo.add(ant);

  const antBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  antBall.position.y = 0.37;
  bobo.add(antBall);

  scene.add(bobo);
  characters.char_bobo = { group: bobo, head: bobo, baseY: 1.55, isRobot: true };
  registerInteractive(rBody, 'char_bobo', '🤖 波波助教', [0, 0.45, 0]);
}

function buildHighlightRing() {
  highlightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.15, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  highlightRing.visible = false;
  scene.add(highlightRing);
}

// =========================================================================
// 5. SIGNAL MATH & LIVE OSCILLOSCOPE RENDERER
// =========================================================================
let simTime = 0;
let driftPhase = 0;

function evalWave(type, phaseRad) {
  const p = ((phaseRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const norm = p / (2 * Math.PI); // [0, 1)
  switch (type) {
    case 'sine': return Math.sin(p);
    case 'square': return norm < 0.5 ? 1 : -1;
    case 'triangle': return norm < 0.25 ? 4 * norm : (norm < 0.75 ? 2 - 4 * norm : 4 * norm - 4);
    case 'sawtooth': return 2 * norm - 1;
    default: return Math.sin(p);
  }
}

function getCoupledVoltage(chObj, phaseRad) {
  if (!chObj.enabled || state.coupling === 'GND') return 0;
  const ac = (chObj.amp / 2) * evalWave(chObj.wave, phaseRad);
  return state.coupling === 'AC' ? ac : ac + chObj.offset;
}

function updateTriggerStatus() {
  if (!state.ch1.enabled || state.coupling === 'GND') {
    state.triggerLocked = true;
    return;
  }
  const center = state.coupling === 'AC' ? 0 : state.ch1.offset;
  const half = state.ch1.amp / 2;
  const minV = center - half;
  const maxV = center + half;
  state.triggerLocked = (state.triggerLevel >= minV && state.triggerLevel <= maxV);
}

function drawOscilloscopeScreen(dt) {
  if (!scopeCtx) return;
  const ctx = scopeCtx;
  const W = scopeCanvas.width, H = scopeCanvas.height;

  updateTriggerStatus();

  if (state.running) {
    simTime += dt;
    if (!state.triggerLocked) {
      driftPhase += dt * 11.5; // Realistic horizontal scrolling when trigger is unlocked
    }
    if (state.autoPhaseSweep) {
      state.ch2.phase = (state.ch2.phase + dt * 45) % 360;
      const pSlider = document.getElementById('ctrl-phase');
      if (pSlider) pSlider.value = Math.round(state.ch2.phase);
      const pVal = document.getElementById('val-phase');
      if (pVal) pVal.textContent = `${Math.round(state.ch2.phase)}°`;
    }
  }

  // Phosphor persistence effect in X-Y mode, crisp clear in Y-T mode
  if (state.mode === 'XY') {
    ctx.fillStyle = 'rgba(3, 14, 18, 0.35)';
  } else {
    ctx.fillStyle = '#030e14';
  }
  ctx.fillRect(0, 0, W, H);

  // 10x8 Graticule Grid
  const divX = W / 10;
  const divY = H / 8;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath(); ctx.moveTo(i * divX, 0); ctx.lineTo(i * divX, H); ctx.stroke();
  }
  for (let j = 1; j < 8; j++) {
    ctx.beginPath(); ctx.moveTo(0, j * divY); ctx.lineTo(W, j * divY); ctx.stroke();
  }

  // Center axes
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();

  if (state.mode === 'YT') {
    // Draw Trigger Level line & arrow
    const trigY = H / 2 - (state.triggerLevel / state.vDiv) * divY;
    if (trigY >= 0 && trigY <= H) {
      ctx.strokeStyle = state.triggerLocked ? 'rgba(245, 158, 11, 0.45)' : 'rgba(239, 68, 68, 0.75)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(0, trigY); ctx.lineTo(W, trigY); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = state.triggerLocked ? '#f59e0b' : '#ef4444';
      ctx.beginPath();
      ctx.moveTo(W, trigY); ctx.lineTo(W - 14, trigY - 7); ctx.lineTo(W - 14, trigY + 7);
      ctx.fill();
    }

    const totalTimeSec = (state.tDiv * 10) / 1000; // 10 horizontal divisions
    const phaseOffset = state.triggerLocked ? 0 : driftPhase;

    // Draw CH1 (Yellow) & CH2 (Cyan)
    const drawTrace = (chObj, color, extraPhaseRad) => {
      if (!chObj.enabled) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      const steps = 320;
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * W;
        const t = (i / steps) * totalTimeSec;
        const ph = 2 * Math.PI * chObj.freq * t + extraPhaseRad + phaseOffset;
        const v = getCoupledVoltage(chObj, ph);
        const y = H / 2 - (v / state.vDiv) * divY;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    drawTrace(state.ch1, '#fde047', 0);
    drawTrace(state.ch2, '#22d3ee', (state.ch2.phase * Math.PI) / 180);

  } else {
    // X-Y Mode: Lissajous Figure (Luminous Emerald Green)
    if (state.ch1.enabled || state.ch2.enabled) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const steps = 600;
      const phaseRad2 = (state.ch2.phase * Math.PI) / 180;
      const basePeriod = 1 / Math.min(state.ch1.freq, state.ch2.freq);
      const span = basePeriod * 4; // enough cycles to close ratios like 3:4
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * span;
        const vx = getCoupledVoltage(state.ch1, 2 * Math.PI * state.ch1.freq * t);
        const vy = getCoupledVoltage(state.ch2, 2 * Math.PI * state.ch2.freq * t + phaseRad2);
        const px = W / 2 + (vx / state.vDiv) * divX;
        const py = H / 2 - (vy / state.vDiv) * divY;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  // On-Screen HUD Readouts
  ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.fillRect(0, 0, W, 36);
  ctx.fillRect(0, H - 34, W, 34);

  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = '#fde047';
  ctx.fillText(`CH1 ${state.vDiv}V/div`, 12, 24);
  ctx.fillStyle = '#22d3ee';
  ctx.fillText(`CH2 ${state.vDiv}V/div`, 165, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(state.mode === 'YT' ? `T: ${state.tDiv}ms/div` : `MODE: X-Y`, 320, 24);

  ctx.fillStyle = state.running ? (state.triggerLocked ? '#34d399' : '#f87171') : '#f59e0b';
  ctx.fillText(state.running ? (state.triggerLocked ? '● TRIG' : '⚠ UNLOCK') : '⏸ HOLD', 515, 24);

  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`COUP: ${state.coupling}  |  f1: ${state.ch1.freq}Hz  |  Vpp: ${state.ch1.amp.toFixed(1)}V`, 12, H - 11);

  scopeTexture.needsUpdate = true;
}

// =========================================================================
// 6. CAMERA FLY-TO, RAYCASTING & UI SYNCHRONIZATION
// =========================================================================
function flyCamera(presetKey) {
  const p = cameraPresets[presetKey];
  if (!p) return;
  gsap.to(camera.position, { x: p.pos[0], y: p.pos[1], z: p.pos[2], duration: 1.05, ease: 'power3.inOut' });
  gsap.to(controls.target, { x: p.target[0], y: p.target[1], z: p.target[2], duration: 1.05, ease: 'power3.inOut' });
}

function setupRaycasting() {
  let downPos = { x: 0, y: 0 };
  const dom = renderer.domElement;

  dom.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  dom.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 8) return; // Ignore drags

    const rect = dom.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const guideId = hits[0].object.userData.guideId;
      if (guideId) {
        triggerGuideById(guideId, hits[0].point);
      }
    }
  });
}

function triggerGuideById(id, hitPoint = null) {
  initTone().then(() => playClickSound('E5'));
  const item = [...guideItems, ...characterGuides].find(x => x.id === id);
  if (!item) return;

  if (item.cam) flyCamera(item.cam);

  // Update Guide Card
  document.getElementById('guide-card-badge').textContent = item.role || '儀器部位';
  document.getElementById('guide-card-title').textContent = `${item.icon} ${item.name}`;
  document.getElementById('guide-card-desc').textContent = item.desc;
  document.getElementById('guide-card-analogy').textContent = item.analogy;

  // Show highlight ring briefly
  if (hitPoint && highlightRing) {
    highlightRing.position.copy(hitPoint);
    highlightRing.lookAt(camera.position);
    highlightRing.visible = true;
    gsap.fromTo(highlightRing.scale, { x: 0.5, y: 0.5, z: 0.5 }, { x: 1.35, y: 1.35, z: 1.35, duration: 0.5, yoyo: true, repeat: 1 });
  }

  speakText(item.speech, item.speaker, item.avatar);
}

function animateKnobsToState() {
  if (animatedKnobs.fg_freq) {
    gsap.to(animatedKnobs.fg_freq.rotation, { z: -((state.ch1.freq - 100) / 1900) * Math.PI * 1.6, duration: 0.35 });
  }
  if (animatedKnobs.fg_amp) {
    gsap.to(animatedKnobs.fg_amp.rotation, { z: -(state.ch1.amp / 10) * Math.PI * 1.5, duration: 0.35 });
  }
  if (animatedKnobs.fg_phase) {
    gsap.to(animatedKnobs.fg_phase.rotation, { z: -(state.ch2.phase / 360) * Math.PI * 2, duration: 0.35 });
  }
  if (animatedKnobs.scope_vdiv) {
    gsap.to(animatedKnobs.scope_vdiv.rotation, { z: -state.vDiv * 0.5, duration: 0.35 });
  }
  if (animatedKnobs.scope_tdiv) {
    gsap.to(animatedKnobs.scope_tdiv.rotation, { z: -state.tDiv * 0.5, duration: 0.35 });
  }
  if (animatedKnobs.scope_trig) {
    gsap.to(animatedKnobs.scope_trig.rotation, { z: -state.triggerLevel * 0.35, duration: 0.35 });
  }
}

function syncAllUI() {
  const ch = state.editingChannel === 1 ? state.ch1 : state.ch2;

  // Channel Output Buttons
  const b1 = document.getElementById('btn-ch1-out');
  b1.textContent = state.ch1.enabled ? 'CH1 ON' : 'CH1 OFF';
  b1.className = state.ch1.enabled
    ? 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/30 text-emerald-200 border border-emerald-400/60'
    : 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 border border-slate-600';

  const b2 = document.getElementById('btn-ch2-out');
  b2.textContent = state.ch2.enabled ? 'CH2 ON' : 'CH2 OFF';
  b2.className = state.ch2.enabled
    ? 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/30 text-emerald-200 border border-emerald-400/60'
    : 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400 border border-slate-600';

  // Edit channel tabs
  document.getElementById('sel-edit-ch1').className = state.editingChannel === 1
    ? 'text-xs font-bold py-1 rounded-lg bg-yellow-500/25 text-yellow-200 border border-yellow-400/50'
    : 'text-xs font-bold py-1 rounded-lg text-slate-400 hover:text-yellow-200';
  document.getElementById('sel-edit-ch2').className = state.editingChannel === 2
    ? 'text-xs font-bold py-1 rounded-lg bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
    : 'text-xs font-bold py-1 rounded-lg text-slate-400 hover:text-cyan-200';

  // Wave buttons
  document.querySelectorAll('.wave-btn').forEach(btn => {
    const active = btn.dataset.wave === ch.wave;
    btn.className = active
      ? 'wave-btn text-xs py-1.5 rounded-lg bg-sky-500/30 text-white border border-sky-400/60 font-semibold'
      : 'wave-btn text-xs py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700';
  });

  // Sliders
  document.getElementById('ctrl-freq').value = ch.freq;
  document.getElementById('val-freq').textContent = `${ch.freq} Hz`;
  document.getElementById('ctrl-amp').value = ch.amp;
  document.getElementById('val-amp').textContent = `${ch.amp.toFixed(1)} Vpp`;
  document.getElementById('ctrl-offset').value = ch.offset;
  document.getElementById('val-offset').textContent = `${ch.offset.toFixed(1)} V`;
  document.getElementById('ctrl-phase').value = Math.round(state.ch2.phase);
  document.getElementById('val-phase').textContent = `${Math.round(state.ch2.phase)}°`;

  // Scope Mode
  document.getElementById('btn-mode-yt').className = state.mode === 'YT'
    ? 'text-xs font-bold py-1.5 rounded-xl bg-emerald-500/30 text-emerald-100 border border-emerald-400/60'
    : 'text-xs font-bold py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700';
  document.getElementById('btn-mode-xy').className = state.mode === 'XY'
    ? 'text-xs font-bold py-1.5 rounded-xl bg-emerald-500/30 text-emerald-100 border border-emerald-400/60'
    : 'text-xs font-bold py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700';

  // Phase sweep
  const psBtn = document.getElementById('btn-phase-sweep');
  psBtn.textContent = state.autoPhaseSweep ? '掃描中' : '關閉';
  psBtn.className = state.autoPhaseSweep
    ? 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-cyan-500/30 text-cyan-100 border border-cyan-400/60'
    : 'text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-600';

  // Selects & Trigger
  document.getElementById('ctrl-vdiv').value = String(state.vDiv);
  document.getElementById('ctrl-tdiv').value = String(state.tDiv);
  document.getElementById('ctrl-trig').value = state.triggerLevel;
  updateTriggerStatus();
  document.getElementById('val-trig').textContent = `${state.triggerLevel.toFixed(1)} V (${state.triggerLocked ? '已鎖定' : '失鎖亂跑'})`;
  document.getElementById('val-trig').className = state.triggerLocked ? 'font-mono font-bold text-emerald-300' : 'font-mono font-bold text-red-400';

  // Coupling
  document.querySelectorAll('.coup-btn').forEach(btn => {
    const active = btn.dataset.coupling === state.coupling;
    btn.className = active
      ? 'coup-btn text-xs font-bold py-1.5 rounded-xl bg-emerald-500/30 text-emerald-100 border border-emerald-400/60'
      : 'coup-btn text-xs font-bold py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700';
  });

  // Run/Hold
  document.getElementById('btn-runhold').textContent = state.running ? '⏸ 暫停' : '▶ 繼續';

  updateFGScreen();
  updateWallTeachingBoard();
  updateToneSignal();
  animateKnobsToState();
  checkMissions();
}

function checkMissions() {
  let completedCount = 0;
  missionDefs.forEach(m => {
    if (!state.missions[m.id] && m.check()) {
      state.missions[m.id] = true;
      playSuccessChime();
      showToast(`恭喜完成：${m.title}！`, '🏆');
      speakText(`太棒了！你成功完成了${m.title}！繼續挑戰下一個實驗任務吧！`, '波波', '🤖');
    }
    if (state.missions[m.id]) completedCount++;
  });
  document.getElementById('mission-badge').textContent = `${completedCount}/4`;
  renderMissions();
}

// =========================================================================
// 7. BUILD UI LISTS & BIND EVENTS
// =========================================================================
function renderDynamicLists() {
  // Guide lists
  const fgList = document.getElementById('guide-list-fg');
  const scList = document.getElementById('guide-list-scope');
  const chList = document.getElementById('guide-list-chars');

  guideItems.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'text-left p-2 rounded-xl bg-slate-800/80 hover:bg-sky-500/25 border border-slate-700/80 hover:border-sky-400/50 transition flex items-center gap-2';
    btn.innerHTML = `<span class="text-base">${item.icon}</span><span class="text-xs font-semibold text-slate-100 truncate">${item.name}</span>`;
    btn.addEventListener('click', () => triggerGuideById(item.id));
    (item.group === 'fg' ? fgList : scList).appendChild(btn);
  });

  characterGuides.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'text-left p-2 rounded-xl bg-slate-800/80 hover:bg-amber-500/25 border border-slate-700/80 hover:border-amber-400/50 transition flex items-center gap-2';
    btn.innerHTML = `<span class="text-base">${item.icon}</span><div class="min-w-0"><div class="text-xs font-bold text-slate-100 truncate">${item.name}</div><div class="text-[10px] text-slate-400 truncate">${item.role}</div></div>`;
    btn.addEventListener('click', () => triggerGuideById(item.id));
    chList.appendChild(btn);
  });

  // Presets list
  const pCont = document.getElementById('presets-container');
  appPresets.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'w-full text-left p-3 rounded-2xl bg-slate-800/80 hover:bg-sky-500/20 border border-slate-700 hover:border-sky-400/50 transition flex items-start gap-3';
    btn.innerHTML = `
      <div class="text-2xl shrink-0 mt-0.5">${p.icon}</div>
      <div class="min-w-0">
        <div class="text-xs sm:text-sm font-bold text-white">${p.title}</div>
        <div class="text-[11px] text-slate-300 mt-0.5">${p.subtitle}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      initTone().then(() => playClickSound('G5'));
      state.activeTip = p.tip;
      p.apply();
      syncAllUI();
      speakText(p.speech, p.speaker, p.avatar);
    });
    pCont.appendChild(btn);
  });

  renderMissions();
}

function renderMissions() {
  const mCont = document.getElementById('missions-container');
  mCont.innerHTML = '';
  missionDefs.forEach(m => {
    const done = state.missions[m.id];
    const card = document.createElement('div');
    card.className = done
      ? 'p-3 rounded-2xl bg-emerald-950/50 border border-emerald-400/60 space-y-1'
      : 'p-3 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-1';
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs sm:text-sm font-bold ${done ? 'text-emerald-300' : 'text-white'}">${done ? '✅' : '⬜'} ${m.title}</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${done ? 'bg-emerald-500/30 text-emerald-200' : 'bg-slate-800 text-slate-400'}">${done ? '已完成' : '進行中'}</span>
      </div>
      <p class="text-[11px] text-slate-300 leading-relaxed">${m.desc}</p>
      <p class="text-[11px] text-sky-300/90">💡 提示：${m.hint}</p>
    `;
    mCont.appendChild(card);
  });
}

function bindEvents() {
  // Header buttons
  document.getElementById('btn-home-view').addEventListener('click', () => {
    initTone().then(() => playClickSound('C5'));
    flyCamera('overview');
  });

  document.getElementById('btn-voice-toggle').addEventListener('click', (e) => {
    state.voiceEnabled = !state.voiceEnabled;
    if (!state.voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    e.currentTarget.innerHTML = state.voiceEnabled
      ? '<span>🗣️</span><span class="hidden sm:inline">語音開</span>'
      : '<span>🔇</span><span class="hidden sm:inline">語音關</span>';
  });

  const toggleAudio = async () => {
    await initTone();
    state.audioEnabled = !state.audioEnabled;
    updateToneSignal();
    const hdrBtn = document.getElementById('btn-audio-toggle');
    hdrBtn.innerHTML = state.audioEnabled
      ? '<span>🔊</span><span class="hidden sm:inline">訊號音開</span>'
      : '<span>🔇</span><span class="hidden sm:inline">訊號音關</span>';
    const ctrlBtn = document.getElementById('ctrl-audio-btn');
    ctrlBtn.textContent = state.audioEnabled ? '關閉聲音' : '開啟聲音';
    ctrlBtn.className = state.audioEnabled
      ? 'text-xs font-bold px-3 py-1 rounded-xl bg-amber-500/35 text-amber-100 border border-amber-400/70 transition'
      : 'text-xs font-bold px-3 py-1 rounded-xl bg-slate-800 text-slate-200 border border-slate-600 hover:bg-amber-500/30 transition';
  };
  document.getElementById('btn-audio-toggle').addEventListener('click', toggleAudio);
  document.getElementById('ctrl-audio-btn').addEventListener('click', toggleAudio);

  document.getElementById('ctrl-audio-vol').addEventListener('input', (e) => {
    state.audioVolume = parseInt(e.target.value, 10);
    document.getElementById('val-audio-vol').textContent = `${state.audioVolume}dB`;
    updateToneSignal();
  });

  document.getElementById('btn-labels-toggle').addEventListener('click', () => {
    state.labelsVisible = !state.labelsVisible;
    document.getElementById('labels-layer').style.display = state.labelsVisible ? 'block' : 'none';
  });

  const syncDrawer = () => {
    LabLayout.setPanel(state.drawerOpen);
    document.getElementById('drawer-toggle-text').textContent = state.drawerOpen ? '收合面板' : '開啟面板';
  };
  const toggleDrawer = () => {
    state.drawerOpen = !state.drawerOpen;
    syncDrawer();
  };
  syncDrawer();
  document.getElementById('btn-drawer-toggle').addEventListener('click', toggleDrawer);
  document.getElementById('mobile-sheet-header').addEventListener('click', toggleDrawer);

  // Quick camera buttons
  document.querySelectorAll('.cam-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      initTone().then(() => playClickSound('D5'));
      flyCamera(btn.dataset.cam);
    });
  });

  // Replay speech
  document.getElementById('btn-replay-speech').addEventListener('click', () => {
    speakText(state.lastSpeechText, document.getElementById('speaker-name').textContent, document.getElementById('speaker-avatar').textContent);
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      initTone().then(() => playClickSound('A4'));
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.className = b === btn
          ? 'tab-btn active-tab text-xs font-bold py-2 px-1 rounded-xl bg-sky-500/25 text-sky-200 border border-sky-400/50 transition flex flex-col items-center gap-0.5 relative'
          : 'tab-btn text-xs font-bold py-2 px-1 rounded-xl bg-slate-800/60 text-slate-300 border border-transparent hover:bg-slate-700/60 transition flex flex-col items-center gap-0.5 relative';
      });
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
      document.getElementById(`tab-${target}`).classList.remove('hidden');
    });
  });

  // Instrument Controls
  document.getElementById('btn-ch1-out').addEventListener('click', () => { state.ch1.enabled = !state.ch1.enabled; syncAllUI(); });
  document.getElementById('btn-ch2-out').addEventListener('click', () => { state.ch2.enabled = !state.ch2.enabled; syncAllUI(); });
  document.getElementById('sel-edit-ch1').addEventListener('click', () => { state.editingChannel = 1; syncAllUI(); });
  document.getElementById('sel-edit-ch2').addEventListener('click', () => { state.editingChannel = 2; syncAllUI(); });

  document.querySelectorAll('.wave-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = state.editingChannel === 1 ? state.ch1 : state.ch2;
      ch.wave = btn.dataset.wave;
      syncAllUI();
    });
  });

  document.getElementById('ctrl-freq').addEventListener('input', (e) => {
    const ch = state.editingChannel === 1 ? state.ch1 : state.ch2;
    ch.freq = parseInt(e.target.value, 10);
    syncAllUI();
  });

  document.getElementById('ctrl-amp').addEventListener('input', (e) => {
    const ch = state.editingChannel === 1 ? state.ch1 : state.ch2;
    ch.amp = parseFloat(e.target.value);
    syncAllUI();
  });

  document.getElementById('ctrl-offset').addEventListener('input', (e) => {
    const ch = state.editingChannel === 1 ? state.ch1 : state.ch2;
    ch.offset = parseFloat(e.target.value);
    syncAllUI();
  });

  document.getElementById('ctrl-phase').addEventListener('input', (e) => {
    state.ch2.phase = parseInt(e.target.value, 10);
    syncAllUI();
  });

  // Scope controls
  document.getElementById('btn-mode-yt').addEventListener('click', () => { state.mode = 'YT'; state.autoPhaseSweep = false; syncAllUI(); });
  document.getElementById('btn-mode-xy').addEventListener('click', () => { state.mode = 'XY'; syncAllUI(); });
  document.getElementById('btn-phase-sweep').addEventListener('click', () => { state.autoPhaseSweep = !state.autoPhaseSweep; syncAllUI(); });
  document.getElementById('ctrl-vdiv').addEventListener('change', (e) => { state.vDiv = parseFloat(e.target.value); syncAllUI(); });
  document.getElementById('ctrl-tdiv').addEventListener('change', (e) => { state.tDiv = parseFloat(e.target.value); syncAllUI(); });
  document.getElementById('ctrl-trig').addEventListener('input', (e) => { state.triggerLevel = parseFloat(e.target.value); syncAllUI(); });

  document.querySelectorAll('.coup-btn').forEach(btn => {
    btn.addEventListener('click', () => { state.coupling = btn.dataset.coupling; syncAllUI(); });
  });

  document.getElementById('btn-runhold').addEventListener('click', () => { state.running = !state.running; syncAllUI(); });

  document.getElementById('btn-autoset').addEventListener('click', () => {
    initTone().then(() => playClickSound('A5'));
    state.mode = 'YT';
    state.running = true;
    state.vDiv = state.ch1.amp > 5 ? 2.0 : 1.0;
    state.tDiv = state.ch1.freq >= 1000 ? 0.2 : (state.ch1.freq >= 400 ? 0.5 : 1.0);
    state.triggerLevel = state.coupling === 'AC' ? 0 : state.ch1.offset;
    syncAllUI();
    showToast('Auto-Set 已自動對焦並鎖定波形！', '⚡');
  });
}

// =========================================================================
// 8. ANIMATION LOOP & RESIZE
// =========================================================================
const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

function updateFloatingLabels() {
  if (!state.labelsVisible) return;
  const w = window.innerWidth, h = window.innerHeight;
  floatingLabels.forEach(item => {
    item.mesh.getWorldPosition(projVec).add(item.offset);
    projVec.project(camera);
    if (projVec.z > 1) {
      item.el.style.opacity = '0';
      return;
    }
    const x = (projVec.x * 0.5 + 0.5) * w;
    const y = (-projVec.y * 0.5 + 0.5) * h;
    item.el.style.opacity = '1';
    item.el.style.left = `${x}px`;
    item.el.style.top = `${y}px`;
  });
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  controls.update();
  drawOscilloscopeScreen(dt);

  // Animate cooling fan
  if (fanBlades) fanBlades.rotation.z += dt * 9.0;

  // Animate breadboard LED pulsing with CH1
  if (breadboardLED) {
    const pulse = state.ch1.enabled ? (0.5 + 0.5 * Math.sin(elapsed * 8)) : 0.05;
    breadboardLED.material.emissiveIntensity = pulse * 2.2;
  }

  // Animate BNC cable signal pulse beads
  cablePulses.forEach(p => {
    const chObj = p.ch === 1 ? state.ch1 : state.ch2;
    p.mesh.visible = chObj.enabled;
    if (chObj.enabled) {
      const speed = 0.25 + (chObj.freq / 2000) * 0.85;
      p.t = (p.t + dt * speed) % 1;
      p.curve.getPointAt(p.t, p.mesh.position);
    }
  });

  // Animate Characters (breathing, nodding, floating robot)
  Object.values(characters).forEach((c, idx) => {
    if (c.isRobot) {
      c.group.position.y = c.baseY + Math.sin(elapsed * 2.5) * 0.06;
      c.group.rotation.y = -0.65 + Math.sin(elapsed * 1.1) * 0.15;
    } else {
      c.head.rotation.x = Math.sin(elapsed * 1.6 + idx) * 0.06;
      c.group.position.y = c.baseY + Math.sin(elapsed * 2.0 + idx) * 0.01;
    }
  });

  updateFloatingLabels();
  renderer.render(scene, camera);
}

function onWindowResize() {
  LabLayout.resize3D(camera, renderer);
}

// Boot on window load
window.onload = function () {
  initThreeScene();
  renderDynamicLists();
  bindEvents();
  syncAllUI();
  animate();
};
