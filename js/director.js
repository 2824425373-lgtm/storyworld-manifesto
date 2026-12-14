import * as THREE from '../vendor/three.module.js';
import { createStoryWorld } from './world.js';
import { CinemaAudioEngine } from './audioEngine.js';

export const ACTS = [
  {
    index: 0,
    title: '第一幕 · 雨院踩手',
    short: '雨院踩手',
    duration: 22.8,
    indoor: false,
    bystanderRole: '廊下端茶小厮',
    clueId: 'clue_bribe',
    clueName: '廊下密谋',
    clueDetail: '大管家私塞银袋给打手，踩手羞辱是为逼你交出苏氏旧布行印鉴！',
    mainCues: [
      { t: 0.2, end: 7.35, id: 'a1_m1', speaker: '苏承安 · 纨绔表哥', text: '“哟，这不是以前风光无限的苏家姑爷吗？怎么，现在连十两银子都拿不出来了？”' },
      { t: 7.5, end: 14.0, id: 'a1_m2', speaker: '苏承安 · 纨绔表哥', text: '“哈哈哈！你们看他现在这副跪地讨食的样子，哪还有半点苏家姑爷的体面！”' },
      { t: 14.2, end: 22.6, id: 'a1_m3', speaker: '宁渊 · 第一视角内心', text: '“雨灌进袖口，手背在靴底渗血……可真正刺骨的，是满院子没一个人敢抬头看我。”' },
    ],
    whisperCue: {
      t: 0.6,
      end: 18.0,
      id: 'a1_b1',
      speaker: '🕵 路人偷听 · 廊下大管家',
      text: '“小声点，别真把他的手踩废了。大少爷交代过，今夜只为逼他交出旧布行的印鉴！”',
    },
  },
  {
    index: 1,
    title: '第二幕 · 中堂甩契',
    short: '中堂甩契',
    duration: 18.8,
    indoor: true,
    bystanderRole: '屏风后端茶丫鬟',
    clueId: 'clue_ledger',
    clueName: '焚毁真账',
    clueDetail: '布行三万两亏空系大房暗中挪走，心腹正在屏风后炭盆焚毁真账嫁祸于你！',
    mainCues: [
      { t: 0.2, end: 8.5, id: 'a2_m1', speaker: '苏镇远 · 苏家家主', text: '“苏家这些年给你铺子、给你银子、给你人脉！结果苏氏布行到你手里，竟赔得一干二净！”' },
      { t: 8.7, end: 18.4, id: 'a2_m2', speaker: '苏镇远 · 苏家家主', text: '“城南菜市口，还剩一个卖皮蛋的小摊。拿着地契滚出苏府，以后就靠卖皮蛋养活自己吧！”' },
    ],
    whisperCue: {
      t: 0.8,
      end: 16.5,
      id: 'a2_b1',
      speaker: '🕵 路人偷听 · 屏风后大房心腹',
      text: '“快把这本真账烧干净！布行亏空的三万两全是大房挪走的，今夜烧完，这口黑锅宁渊背定了！”',
    },
  },
  {
    index: 2,
    title: '第三幕 · 故交闭门',
    short: '故交闭门',
    duration: 17.5,
    indoor: false,
    bystanderRole: '街角卖伞老汉',
    clueId: 'clue_carriage',
    clueName: '暗巷封口',
    clueDetail: '苏家大房鎏金马车停在赵府后门送了红封，逼全城故交封死你的退路！',
    mainCues: [
      { t: 2.2, end: 7.3, id: 'a3_m1', speaker: '宁渊 · 你', text: '“赵兄，恭喜高升，今夜落难至此，特来借步一叙……”' },
      { t: 7.45, end: 14.3, id: 'a3_m2', speaker: '赵明远 · 昔日故交', text: '“哎呀宁兄，真是不巧！今日府上贵客满座，实在——没有多余的位置了！”' },
      { t: 14.5, end: 17.3, id: 'a3_m3', speaker: '宁渊 · 你', text: '“……那就不打扰赵兄了。”' },
    ],
    whisperCue: {
      t: 1.0,
      end: 15.8,
      id: 'a3_b1',
      speaker: '🕵 路人偷听 · 后巷苏府管事',
      text: '“赵大人收好这份红封。大少爷放了话，江宁城里谁敢收留宁渊半宿，就是跟苏家大房作对！”',
    },
  },
  {
    index: 3,
    title: '第四幕 · 朱门诀别',
    short: '朱门诀别',
    duration: 20.2,
    indoor: false,
    bystanderRole: '苏府门内护院小卒',
    clueId: 'clue_letter',
    clueName: '门后密信',
    clueDetail: '妻子绝情离去实为演戏自保！她躲在门后含泪托人将真账副本密信与玉佩送去城南旧摊！',
    mainCues: [
      { t: 0.3, end: 12.55, id: 'a4_m1', speaker: '苏清婉 · 妻子', text: '“如今你连苏氏布行都没了。我继续留在你身边，只会让你压力更大……难道你真打算，让我陪你在街边卖皮蛋吗？”' },
      { t: 12.75, end: 19.8, id: 'a4_m2', speaker: '苏清婉 · 妻子', text: '“如果有一天，你还能重新在江宁站起来……我们，或许还可以再见。”' },
    ],
    whisperCue: {
      t: 3.5,
      end: 19.6,
      id: 'a4_b1',
      speaker: '🕵 路人偷听 · 门后苏清婉（哽咽）',
      text: '“快！从后墙塞进城南旧摊门缝！大房逼我演这场绝情戏，真账副本和印鉴全在这封密信里，一定要交到宁渊手里！”',
    },
  },
];

const ENDING_DURATIONS = { grit: 10.2, blocked: 9.2, tableflip: 16.5 };

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Controlled character AI response engine for free-text viewer intervention */
export function evaluateFreeSpeech(rawInput, cluesSet) {
  const text = String(rawInput || '').trim();
  const hasClues = cluesSet.size > 0;
  const hasLedger = cluesSet.has('clue_ledger');
  const hasLetter = cluesSet.has('clue_letter');

  if (!text) return null;

  if (/账|三万两|贪|挪|烧|火盆|嫁祸|冤/.test(text)) {
    return {
      speaker: hasLedger ? '苏清婉 · 瞳孔骤震（轻声）' : '苏承安 · 门缝冷笑',
      reply: hasLedger
        ? '“你连屏风后烧毁真账的事都看见了？！快收好声息，大房的眼线就在门廊上——真账副本我已经藏进了密信，今夜就能翻盘！”'
        : '“空口白牙说什么真账？有本事拿出铁证来！（提示：切到第二幕『路人视角』偷看屏风后的炭盆！）”',
      reaction: hasLedger ? 'wife_shock' : 'cousin_mock',
      unlockFlip: hasLedger,
    };
  }
  if (/演戏|密信|玉佩|后墙|委屈|别走|保护|相信你|知道/.test(text)) {
    return {
      speaker: hasLetter ? '苏清婉 · 眼眶泛红（压低声）' : '苏清婉 · 强忍镇定',
      reply: hasLetter
        ? '“宁渊……门后那一幕，原来你真的看见了。别在这里硬拼，拿上密信与半块羊脂玉佩，明日堂上我们当众掀了大房的桌子！”'
        : '“别说傻话了。这苏府里里外外都是大房的眼睛……你若真想看清真相，不妨换一双眼睛看看门后。”',
      reaction: 'wife_moved',
      unlockFlip: hasLetter,
    };
  }
  if (/印鉴|银子|打手|管家|做局|踩|滚|报官|死|弄死|狗/.test(text)) {
    return {
      speaker: hasClues ? '苏镇远 · 门内沉声喝止' : '苏承安 · 嚣张逼视',
      reply: hasClues
        ? '“慢着！宁渊，你方才说的印鉴与私挪公银之事，究竟从何得知？把人叫进来，当堂对质！”'
        : '“哈哈！落魄姑爷嘴倒是挺硬！可惜空口无凭，江宁城里谁会信一个卖皮蛋的？来人，关门！”',
      reaction: hasClues ? 'patriarch_alert' : 'cousin_mock',
      unlockFlip: hasClues,
    };
  }
  if (/赵|马车|红封|故交|兄弟/.test(text)) {
    const hasCarriage = cluesSet.has('clue_carriage');
    return {
      speaker: hasCarriage ? '苏清婉 · 微微颔首' : '苏清婉 · 轻叹一声',
      reply: hasCarriage
        ? '“连赵府后巷的马车都被你撞破了……大房今夜封死了江宁所有退路，唯独漏算了你早已看穿他们的布局。”'
        : '“江宁城的世态炎凉，岂止赵府一家？你若去第三幕切进【路人视角】看一眼后巷，便知是谁截断了你的退路。”',
      reaction: 'wife_moved',
      unlockFlip: hasCarriage,
    };
  }

  return {
    speaker: hasClues ? '苏清婉 · 压低声音' : '苏清婉 · 隔雨回眸',
    reply: hasClues
      ? `“听见你说的「${text.slice(0, 14)}」，我便安心了。手里的暗线铁证足够撕开大房的假面——现在就由你决定，今夜是忍，还是掀桌！”`
      : `“「${text.slice(0, 14)}」……可在这座雨夜苏府里，单凭第一视角所见，永远只是一半真相。试试切到『路人视角』，听听墙角背后真正的声音。”`,
    reaction: hasClues ? 'wife_moved' : 'wife_cool',
    unlockFlip: false,
  };
}

export class StoryWorldDirector {
  constructor(canvas, uiCallbacks = {}) {
    this.canvas = canvas;
    this.ui = uiCallbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // Enables crisp deterministic capture for MP4 export
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.world = createStoryWorld(this.scene);
    this.audio = new CinemaAudioEngine();

    // Playback & Story State
    this.actIndex = 0;
    this.actTime = 0;
    this.globalTime = 0;
    this.playing = true;
    this.camMode = 'pov'; // 'pov' | 'cam' | 'bystander'
    this.phase = 'story'; // 'story' | 'climax' | 'ending'
    this.endingType = null; // 'grit' | 'blocked' | 'tableflip'
    this.endingTime = 0;

    // Look-around offset (user drag / touch parallax inside 3D world!)
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;

    // Clues discovered via Bystander Perspective
    this.clues = new Set();
    this.bystanderDwell = [0, 0, 0, 0];

    // Visual feedback states
    this.shutterFlash = 0;
    this.painFlash = 0;
    this.customReaction = null;
    this.customReactionTimer = 0;
    this.captureMode = false;

    this._lastTs = 0;
    this._heartbeatTimer = 0;
    this._raf = null;

    this.resize();
  }

  async init() {
    try {
      await this.audio.loadManifest('./audio/manifest.json');
    } catch {
      // Offline fallback if opened via file:// without server
    }
    this._applySceneState(0, 0, 'pov', 0);
    this.startLoop();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(360, Math.round(rect.height));
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    Object.values(this.world.cameras).forEach((cam) => {
      cam.aspect = aspect;
      cam.updateProjectionMatrix();
    });
  }

  async unlockAudio() {
    const ok = await this.audio.unlock();
    if (ok && this.ui.onAudioUnlock) this.ui.onAudioUnlock();
    return ok;
  }

  setCameraMode(mode, silent = false) {
    if (!['pov', 'cam', 'bystander'].includes(mode)) return;
    if (this.camMode !== mode) {
      this.camMode = mode;
      this.shutterFlash = 1.0;
      this.targetYaw = 0;
      this.targetPitch = 0;
      this.audio.setPerspective(mode, silent);
      if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
    }
  }

  jumpToAct(idx) {
    this.actIndex = clamp(idx, 0, ACTS.length - 1);
    this.actTime = 0;
    this.phase = 'story';
    this.endingType = null;
    this.endingTime = 0;
    this.playing = true;
    this.audio.setInEnding(false);
    this.audio.resetActTriggers();
    this.audio.setIndoor(ACTS[this.actIndex].indoor);
    if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
  }

  togglePlay() {
    this.playing = !this.playing;
    if (!this.playing) this.audio.stopVoices();
    if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
  }

  nudgeLook(dx, dy) {
    this.targetYaw = clamp(this.targetYaw - dx * 0.0045, -0.42, 0.42);
    this.targetPitch = clamp(this.targetPitch - dy * 0.0032, -0.26, 0.26);
  }

  triggerEnding(type) {
    this.phase = 'ending';
    this.endingType = type;
    this.endingTime = 0;
    this.playing = true; // Never freeze ending if user paused during climax!
    this.actIndex = 3;
    this.camMode = 'pov';
    this.audio.resetActTriggers();
    this.audio.setInEnding(true);
    this.audio.setPerspective('pov', true);

    if (type === 'blocked' || type === 'tableflip') {
      this.audio.playDoorSlam();
    }
    if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
  }

  submitFreeSpeech(text) {
    const res = evaluateFreeSpeech(text, this.clues);
    if (!res) return null;
    this.customReaction = res.reaction;
    this.customReactionTimer = 4.5;
    this.audio.playShutterClick(true);
    if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
    return res;
  }

  collectCurrentClue() {
    const act = ACTS[this.actIndex];
    if (!this.clues.has(act.clueId)) {
      this.clues.add(act.clueId);
      this.audio.playClueChime();
      if (this.ui.onClueUnlocked) this.ui.onClueUnlocked(act, this.clues.size);
      if (this.ui.onStateChange) this.ui.onStateChange(this.getSnapshot());
    }
  }

  getSnapshot() {
    const act = ACTS[this.actIndex];
    let subtitle = { speaker: '', text: '', isWhisper: false };

    if (this.phase === 'ending') {
      if (this.endingType === 'grit') {
        subtitle = {
          speaker: '宁渊 · 隐忍蛰伏结局',
          text: '“树倒猢狲散。没想到落魄一次，倒让我看清了所有人——今夜这笔账，我会连本带利讨回来！”',
          isWhisper: false,
        };
      } else if (this.endingType === 'blocked') {
        subtitle = {
          speaker: '苏承安 · 隔门嘲讽',
          text: '“凭空血口喷人？来人，轰出去！没抓到实证前，你连这道门槛都踏不进来！”',
          isWhisper: false,
        };
      } else if (this.endingType === 'tableflip') {
        subtitle = this.endingTime < 9.5
          ? {
              speaker: '宁渊 · 暗线掀桌真结局',
              text: '“关什么门！三万两亏空是谁挪的，屏风后烧的又是哪本真账？苏承安，今夜该跪在这青石板上的，是你！”',
              isWhisper: false,
            }
          : {
              speaker: '苏清婉 · 含泪回眸',
              text: '“宁渊……你竟然全都知道了！那封真账密信，我一直替你守着！”',
              isWhisper: false,
            };
      }
    } else if (this.phase === 'climax') {
      if (this.camMode === 'bystander') {
        const wc = ACTS[3].whisperCue;
        subtitle = { speaker: wc.speaker, text: wc.text, isWhisper: true };
      } else {
        subtitle = {
          speaker: '⚡ 命运抉择 · 门合前的最后三秒',
          text: this.clues.size > 0
            ? `你已从【路人视角】截获 ${this.clues.size}/4 条暗线铁证——现在，换你亲手改写这一夜！`
            : '朱门即将彻底合拢。你可以选择忍辱、强闯，或直接开口质问——也可以切到【路人视角】偷看门后真相！',
          isWhisper: false,
        };
      }
    } else if (this.camMode === 'bystander') {
      const wc = act.whisperCue;
      subtitle = {
        speaker: wc.speaker,
        text: wc.text,
        isWhisper: true,
      };
    } else {
      for (let i = act.mainCues.length - 1; i >= 0; i--) {
        const c = act.mainCues[i];
        if (this.actTime >= c.t && this.actTime <= c.end) {
          subtitle = { speaker: c.speaker, text: c.text, isWhisper: false };
          break;
        }
      }
    }

    return {
      actIndex: this.actIndex,
      actTitle: act.title,
      actShort: act.short,
      actTime: this.actTime,
      actDuration: act.duration,
      bystanderRole: act.bystanderRole,
      camMode: this.camMode,
      phase: this.phase,
      endingType: this.endingType,
      endingTime: this.endingTime,
      playing: this.playing,
      cluesCount: this.clues.size,
      cluesList: Array.from(this.clues),
      hasCurrentClue: this.clues.has(act.clueId),
      subtitle,
      painFlash: this.painFlash,
      shutterFlash: this.shutterFlash,
    };
  }

  /** Core deterministic frame evaluator (used by both 60fps interactive loop & 1080x1920 MP4 exporter!) */
  _applySceneState(actIdx, t, camMode, globalT) {
    const { sets, cameras, fpRig, actors } = this.world;
    sets.forEach((s, i) => { s.visible = i === actIdx; });

    const isPov = camMode === 'pov';
    fpRig.rig.visible = isPov;
    fpRig.deedMesh.visible = false;
    fpRig.evidenceGroup.visible = false;

    // Show protagonist full body ONLY in Third-Person Cinema & Bystander views
    actors.hero0.root.visible = !isPov;
    actors.hero1.root.visible = !isPov;
    actors.hero2.root.visible = !isPov;
    actors.hero3.root.visible = !isPov;

    const breathe = Math.sin(globalT * 2.35) * 0.014;
    const sway = Math.cos(globalT * 1.45) * 0.010;
    const slowMo = this.phase === 'climax' ? 0.25 : 1.0;
    this.world.updateAtmosphere(globalT, ACTS[actIdx].indoor, slowMo);

    // Subtle natural eye-level micro-jitter & user drag look offset
    this.lookYaw += (this.targetYaw - this.lookYaw) * 0.14;
    this.lookPitch += (this.targetPitch - this.lookPitch) * 0.14;
    if (!this.captureMode) {
      this.targetYaw *= 0.985;
      this.targetPitch *= 0.985;
    }

    // Reset dynamic flashes for deterministic evaluation
    let localPain = 0;

    // =========================================================================
    // ACT 0: 雨院踩手 (Instant 0s First-Person Rain Humiliation + Veranda Bribe)
    // =========================================================================
    if (actIdx === 0) {
      const stompT = 4.95;
      const reachP = smoothstep(2.4, 4.7, t);
      const stompP = smoothstep(4.55, stompT, t);
      const dtStomp = t - stompT;
      const shake = dtStomp >= 0 && dtStomp < 0.75 ? Math.exp(-dtStomp * 5.2) * Math.sin(dtStomp * 48) * 0.095 : 0;
      if (dtStomp >= 0 && dtStomp < 2.4) {
        localPain = Math.exp(-dtStomp * 1.15) * 0.82;
      }
      this.world.updateSplash(dtStomp);

      // Coin tossed from cousin to puddle at t=1.6..2.4s
      const coinFly = smoothstep(1.6, 2.35, t);
      actors.coin.position.set(
        lerp(0.24, 0.0, coinFly),
        0.016 + Math.sin(coinFly * Math.PI) * 0.44,
        lerp(-0.18, 0.78, coinFly)
      );
      actors.coin.rotation.y = globalT * 5.2;

      // Cousin stands cleanly back at z=-0.38 so he NEVER blocks the POV lens — while his close-up Stomping Boot slams onto your hand!
      actors.cousin0.root.position.set(0.28, 0, -0.38);
      actors.cousin0.bodyGroup.rotation.x = lerp(0.08, 0.18, stompP);
      actors.cousin0.headGroup.rotation.x = 0.18 + Math.sin(globalT * 4.5) * 0.04;
      actors.cousin0.headGroup.rotation.y = -0.14 + Math.sin(globalT * 2.1) * 0.06;
      actors.cousin0.rightArm.rotation.x = -0.58 - Math.sin(globalT * 4.0) * 0.12;
      actors.cousin0.rightLeg.rotation.x =
        t < 4.55 ? -smoothstep(3.3, 4.5, t) * 0.65 : lerp(-0.65, -0.12, stompP);

      // Dedicated First-Person Close-Up Stomping Boot slamming directly onto the brass coin & outstretched left hand!
      actors.stompBoot.visible = isPov && t > 3.6 && t < 10.6;
      const bootDrop = smoothstep(4.55, stompT, t);
      actors.stompBoot.position.set(
        0.04,
        lerp(0.62, 0.045, bootDrop),
        0.74
      );
      actors.stompBoot.rotation.set(lerp(-0.32, 0.04, bootDrop), -0.18, 0);

      // Kneeling hero body (visible in Third-Person & Bystander cameras)
      actors.hero0.root.position.set(-0.08, 0, 1.05);
      actors.hero0.bodyGroup.position.y = -0.42;
      actors.hero0.bodyGroup.rotation.x = 0.46;
      actors.hero0.leftArm.rotation.x = -1.05 * reachP;

      // Wife watching silently in background rain
      actors.wife0.headGroup.rotation.x = 0.06 + Math.sin(globalT * 1.3) * 0.03;

      // Secret veranda conspiracy animation (Steward handing silver purse to Thug!)
      const passWave = Math.sin(globalT * 2.6) * 0.14;
      actors.steward0.rightArm.rotation.x = -0.82 + passWave;
      actors.steward0.headGroup.rotation.y = 0.18 + Math.sin(globalT * 3.1) * 0.08;
      actors.thug0.leftArm.rotation.x = -0.68 - passWave;
      actors.thug0.headGroup.rotation.y = -0.16 + Math.sin(globalT * 2.7) * 0.06;

      // 1) FIRST-PERSON POV CAMERA:
      // 0..2.4s: Confront Cousin & Wife in rainy courtyard -> 2.4..5.6s: Look DOWN at wet flagstones + brass coin + hand + STOMPING BOOT! -> 8.8..14s: Lift gaze back up!
      const liftUp = smoothstep(8.8, 13.0, t);
      const lookCoin = smoothstep(2.1, 4.4, t) * (1 - liftUp);
      cameras.pov.position.set(
        sway + shake * 0.55,
        lerp(1.26, 0.86, lookCoin) + lerp(0, 0.36, liftUp) + breathe + Math.abs(shake) * 0.35,
        lerp(1.75, 1.48, lookCoin)
      );
      const povLook = new THREE.Vector3(
        0.04 + this.lookYaw * 1.4,
        lerp(1.38, 0.10, lookCoin) + lerp(0, 1.25, liftUp) + this.lookPitch * 1.1,
        lerp(-0.45, 0.66, lookCoin) - liftUp * 1.2
      );
      cameras.pov.lookAt(povLook);

      // First-Person Left Hand reaching diagonally onto wet stone toward brass coin (pinned right under stompBoot!)
      fpRig.leftHand.group.visible = true;
      fpRig.rightHand.group.visible = false;
      const tremble = dtStomp >= 0 && dtStomp < 5.5 ? Math.sin(globalT * 46) * 0.008 : 0;
      fpRig.leftHand.group.position.set(
        -0.07 + tremble,
        lerp(-0.42, -0.16, reachP) - liftUp * 0.28,
        lerp(-0.28, -0.58, reachP)
      );
      fpRig.leftHand.group.rotation.set(lerp(0.45, 0.12, reachP), 0.24, -0.14);
      fpRig.leftHand.fingers.forEach((f, i) => {
        f.rotation.x = dtStomp >= 0 ? 0.32 + Math.sin(globalT * 18 + i) * 0.08 : 0.08;
      });

      // 2) THIRD-PERSON CINEMA CAMERA (Dynamic wide-angle film crane framing hero kneeling, cousin mocking, wife & red gate)
      const orbitA = 0.72 + t * 0.028 + this.lookYaw * 0.9;
      cameras.cam.position.set(Math.sin(orbitA) * 3.65, 1.68 + this.lookPitch * 0.9, 0.55 + Math.cos(orbitA) * 3.35);
      cameras.cam.lookAt(0.02, 0.96, 0.15);

      // 3) BYSTANDER CAMERA (廊下小厮 peeking past crimson pillar -> catches Steward handing glowing silver purse to Thug!)
      cameras.bystander.position.set(-3.18 + this.lookYaw * 0.35, 1.46 + breathe, 1.55);
      cameras.bystander.lookAt(-1.95 + this.lookYaw * 1.2, 1.16 + this.lookPitch * 0.7, -0.12);
    }

    // =========================================================================
    // ACT 1: 中堂甩契 (Patriarch Throws Deed + Burning True Ledger Behind Screen)
    // =========================================================================
    else if (actIdx === 1) {
      const throwT = 5.6;
      const throwP = smoothstep(throwT, throwT + 0.95, t);
      const holdP = smoothstep(7.2, 8.8, t);
      const dtThrow = t - throwT;
      const slamShake = dtThrow >= 0 && dtThrow < 0.45 ? Math.exp(-dtThrow * 8) * Math.sin(dtThrow * 45) * 0.05 : 0;

      // Patriarch towering fury & sleeve flick
      actors.patriarch1.headGroup.rotation.x = 0.12 + Math.sin(globalT * 3.5) * 0.04;
      actors.patriarch1.rightArm.rotation.x = t < throwT
        ? -0.35 - Math.sin(globalT * 3.2) * 0.25
        : lerp(-1.45, -0.25, smoothstep(throwT, throwT + 0.55, t));

      // Flying deed scroll drops onto hall floor (visible before hero picks it up)
      actors.flyingDeed.visible = t > throwT && (!isPov || holdP < 0.45);
      actors.flyingDeed.position.set(
        0,
        lerp(1.45, 0.04, throwP),
        lerp(-0.9, 0.42, throwP)
      );
      actors.flyingDeed.rotation.x = lerp(0.3, -Math.PI / 2, throwP);

      // Secret burning true ledger behind carved wooden lattice screen!
      actors.confidant1.rightArm.rotation.x = -0.88 + Math.sin(globalT * 3.4) * 0.14;
      actors.confidant1.bodyGroup.rotation.x = 0.24;
      actors.burningPage.rotation.z = 0.22 + Math.sin(globalT * 9) * 0.06;

      // 1) FIRST-PERSON POV CAMERA
      cameras.pov.position.set(sway + slamShake, 1.48 + breathe, 1.26);
      cameras.pov.lookAt(this.lookYaw * 1.3, lerp(1.62, 1.38, holdP) + this.lookPitch * 0.9, -1.25);

      // Both first-person hands smoothly raise & unroll the calligraphy deed (`城南皮蛋摊地契`) in lower foreground!
      const deedRaise = smoothstep(5.4, 7.2, t);
      fpRig.leftHand.group.visible = deedRaise > 0.02;
      fpRig.rightHand.group.visible = deedRaise > 0.02;
      fpRig.deedMesh.visible = deedRaise > 0.05;
      fpRig.deedMesh.scale.setScalar(0.84);
      const deedY = lerp(-0.56, -0.22, deedRaise) + Math.sin(globalT * 2.2) * 0.005;
      fpRig.deedMesh.position.set(0, deedY, -0.52);
      fpRig.deedMesh.rotation.set(-0.18, 0, Math.sin(globalT * 1.7) * 0.014);
      fpRig.leftHand.group.position.set(-0.132, deedY - 0.02, -0.49);
      fpRig.leftHand.group.rotation.set(0.25, 0.42, -0.35);
      fpRig.rightHand.group.position.set(0.132, deedY - 0.02, -0.49);
      fpRig.rightHand.group.rotation.set(0.25, -0.42, 0.35);

      // 2) THIRD-PERSON CINEMA CAMERA (Wide hall composition contrasting towering Patriarch vs lone Hero)
      const panX = lerp(-2.25, 2.05, smoothstep(0, 17, t)) + this.lookYaw * 1.4;
      cameras.cam.position.set(panX, 1.72 + this.lookPitch * 0.7, 2.65);
      cameras.cam.lookAt(0, 1.28, -0.85);

      // 3) BYSTANDER CAMERA (屏风后端茶丫鬟 peeking through wooden lattice -> frames Confidant's face + Blazing Brazier & True Ledger!)
      cameras.bystander.position.set(1.22 + this.lookYaw * 0.25, 1.52 + breathe, 0.92);
      cameras.bystander.lookAt(2.75 + this.lookYaw * 0.7, 1.12 + this.lookPitch * 0.6, -0.95);
    }

    // =========================================================================
    // ACT 2: 故交闭门 (Knock -> Warm Fake Smile -> Violent Door SLAM + Side Carriage Bribe)
    // =========================================================================
    else if (actIdx === 2) {
      const openP = smoothstep(2.2, 3.8, t);
      const slamT = 11.4;
      const slamP = smoothstep(slamT, slamT + 0.55, t);
      const doorAngle = lerp(0, 1.15, openP) * (1 - slamP);
      actors.gate2.doorLeft.rotation.y = -doorAngle;
      actors.gate2.doorRight.rotation.y = doorAngle;

      // Interior banquet glow vanishes the instant doors SLAM!
      actors.interiorGlow2.intensity = lerp(0.2, 5.5, openP) * (1 - slamP);

      const dtSlam = t - slamT - 0.48;
      const slamRecoil = dtSlam >= 0 && dtSlam < 0.75 ? Math.exp(-dtSlam * 5.0) * Math.sin(dtSlam * 52) * 0.11 : 0;
      if (dtSlam >= 0 && dtSlam < 1.2) {
        localPain = Math.exp(-dtSlam * 2.2) * 0.45;
      }

      // Friend bowing hypocritically then stepping back into warmth
      actors.friend2.root.position.set(0, 0.26, lerp(-1.55, -2.05, slamP));
      actors.friend2.bodyGroup.rotation.x = 0.08 + Math.sin(globalT * 3.8) * 0.05;
      actors.friend2.leftArm.rotation.x = -0.65;
      actors.friend2.rightArm.rotation.x = -0.65;

      // Side-alley Su Steward passing crimson bribe gift box!
      actors.steward2.rightArm.rotation.x = -0.78 + Math.sin(globalT * 2.8) * 0.12;
      actors.steward2.headGroup.rotation.y = 0.22 + Math.sin(globalT * 2.2) * 0.1;

      // 1) FIRST-PERSON POV CAMERA
      cameras.pov.position.set(
        sway + slamRecoil * 0.5,
        1.52 + breathe,
        0.52 + (dtSlam > 0 ? smoothstep(0, 0.4, dtSlam) * 0.22 : 0)
      );
      cameras.pov.lookAt(this.lookYaw * 1.1, 1.54 + this.lookPitch * 0.8, -1.65);

      // Right hand knocks 3 times on door (0..2.1s), then lowers, then flinches back on slam!
      const knockActive = t < 2.25;
      fpRig.leftHand.group.visible = false;
      fpRig.rightHand.group.visible = knockActive;
      if (knockActive) {
        const knockPulse = Math.max(0, Math.sin(t * 9.8));
        fpRig.rightHand.group.position.set(0.14, -0.04, -0.44 - knockPulse * 0.09);
        fpRig.rightHand.group.rotation.set(0.35, -0.22, 0.18);
        fpRig.rightHand.fingers.forEach((f) => { f.rotation.x = 1.15; });
      }

      // 2) THIRD-PERSON CINEMA CAMERA (Rain alley side framing showing glowing doorway slamming black!)
      cameras.cam.position.set(2.35 + this.lookYaw * 1.2, 1.65 + this.lookPitch * 0.7, 2.25);
      cameras.cam.lookAt(-0.15, 1.45, -0.75);

      // 3) BYSTANDER CAMERA (街角卖伞老汉 clear vantage catching Gilded Su Carriage + Steward passing Crimson Bribe Box!)
      cameras.bystander.position.set(-0.95 + this.lookYaw * 0.3, 1.56 + breathe, 2.85);
      cameras.bystander.lookAt(-1.85 + this.lookYaw * 1.2, 1.22 + this.lookPitch * 0.7, 0.35);
    }

    // =========================================================================
    // ACT 3: 朱门诀别 & 互动高潮 & 三重结局 (Su Mansion Gate + Behind-Gate Secret Twist!)
    // =========================================================================
    else if (actIdx === 3) {
      const isTableFlip = this.phase === 'ending' && this.endingType === 'tableflip';
      const isGrit = this.phase === 'ending' && this.endingType === 'grit';
      const isBlocked = this.phase === 'ending' && this.endingType === 'blocked';

      const turnP = smoothstep(9.2, 10.6, t);
      const walkP = smoothstep(10.6, 15.8, t);
      let doorCloseP = smoothstep(13.8, 17.6, t);
      if (this.phase === 'climax') doorCloseP = 0.84; // Door nearly shut — dramatic golden crack!
      if (isGrit) doorCloseP = 0.98;
      if (isBlocked) doorCloseP = 0.78; // Narrow contemptuous door crack so Cousin mocks cleanly from behind gate!
      if (isTableFlip) doorCloseP = Math.max(0, 0.84 - smoothstep(0, 1.4, this.endingTime) * 1.15);

      const doorOpenAngle = (1 - doorCloseP) * 1.22;
      actors.gate3.doorLeft.rotation.y = -doorOpenAngle;
      actors.gate3.doorRight.rotation.y = doorOpenAngle;

      // Wife outside walking into mansion -> or turning back tearfully in Table-Flip Ending!
      const inBystander = camMode === 'bystander';
      if (isTableFlip) {
        actors.wife3.root.visible = true;
        actors.wifeSecret3.root.visible = false;
        actors.wife3.root.position.set(-0.14, 0.25, -2.05);
        actors.wife3.root.rotation.y = 0.08;
        actors.wife3.headGroup.rotation.x = -0.04;
        actors.cousinEnd.root.visible = true;
        actors.cousinEnd.root.position.set(0.75, 0.28, lerp(-3.3, -4.1, smoothstep(0, 2.2, this.endingTime)));
        actors.cousinEnd.bodyGroup.rotation.x = -0.15;
        actors.patriarchEnd.root.visible = true;
        actors.goldenEndingLight.intensity = lerp(0, 8.5, smoothstep(0, 1.8, this.endingTime));
      } else {
        actors.cousinEnd.root.visible = isBlocked;
        if (isBlocked) {
          // Cleanly behind the partially closed crimson gate threshold (zero door clipping!)
          actors.cousinEnd.root.position.set(0.08, 0.26, -2.42);
        }
        actors.patriarchEnd.root.visible = false;
        actors.goldenEndingLight.intensity = 0;

        const wifeReactVisible = this.phase === 'climax' && this.customReactionTimer > 0 && !inBystander;
        actors.wife3.root.visible = !inBystander && (walkP < 0.96 || wifeReactVisible);
        if (wifeReactVisible) {
          actors.wife3.root.position.set(0, 0.26, -2.35);
          actors.wife3.root.rotation.y = 0.12;
          actors.wife3.headGroup.rotation.y = 0.18;
        } else {
          actors.wife3.root.position.set(
            0,
            lerp(0.0, 0.28, smoothstep(0.55, 0.95, walkP)),
            lerp(-0.32, -2.55, walkP)
          );
          actors.wife3.root.rotation.y = lerp(0, Math.PI, turnP);
          actors.wife3.headGroup.rotation.y = Math.sin(walkP * Math.PI) * 0.55;
        }

        // SECRET BEHIND-THE-DOOR WIFE (ONLY in Bystander View!): drops mask, extends secret letter & emerald jade!
        actors.wifeSecret3.root.visible = inBystander;
        actors.wifeSecret3.bodyGroup.rotation.x = 0.10 + Math.sin(globalT * 4.2) * 0.025;
        actors.wifeSecret3.rightArm.rotation.x = -0.82 + Math.sin(globalT * 2.5) * 0.08;
        actors.wifeSecret3.leftArm.rotation.x = -0.78 + Math.cos(globalT * 2.5) * 0.08;
      }

      // 1) FIRST-PERSON POV CAMERA
      const forwardPush = isTableFlip ? smoothstep(0, 1.5, this.endingTime) * 1.05 : 0;
      cameras.pov.position.set(sway, 1.52 + breathe, 1.28 - forwardPush);
      cameras.pov.lookAt(this.lookYaw * 1.2, 1.54 + this.lookPitch * 0.8, -2.35);

      // Foreground Bruised Hands holding Deed (lowered cleanly so Wife's full expressive portrait shines above!)
      if (isTableFlip) {
        fpRig.leftHand.group.visible = false;
        fpRig.rightHand.group.visible = true;
        fpRig.deedMesh.visible = false;
        fpRig.evidenceGroup.visible = true;
        fpRig.evidenceGroup.scale.setScalar(0.66);
        const raise = smoothstep(0.3, 1.6, this.endingTime);
        fpRig.evidenceGroup.position.set(0.02, lerp(-0.42, -0.18, raise), -0.52);
        fpRig.evidenceGroup.rotation.set(-0.12, -0.14 + Math.sin(globalT * 2) * 0.05, 0.04);
        fpRig.rightHand.group.position.set(0.06, lerp(-0.52, -0.28, raise), -0.49);
        fpRig.rightHand.group.rotation.set(0.35, -0.25, 0.15);
      } else {
        fpRig.leftHand.group.visible = true;
        fpRig.rightHand.group.visible = true;
        fpRig.deedMesh.visible = true;
        const clench = isGrit ? smoothstep(0, 1.4, this.endingTime) : smoothstep(15.2, 18.0, t) * 0.55;
        const tremor = clench * Math.sin(globalT * 38) * 0.008;
        fpRig.deedMesh.position.set(tremor, -0.31 + clench * 0.07, -0.52);
        fpRig.deedMesh.scale.set((1 - clench * 0.34) * 0.80, (1 - clench * 0.22) * 0.80, 1);
        fpRig.deedMesh.rotation.set(-0.28, clench * 0.15, tremor * 4);
        fpRig.leftHand.group.position.set(-0.128 + clench * 0.048 + tremor, -0.32 + clench * 0.07, -0.49);
        fpRig.leftHand.group.rotation.set(0.28, 0.45, -0.30);
        fpRig.rightHand.group.position.set(0.128 - clench * 0.048 - tremor, -0.32 + clench * 0.07, -0.49);
        fpRig.rightHand.group.rotation.set(0.28, -0.45, 0.30);
        fpRig.leftHand.fingers.forEach((f) => { f.rotation.x = 0.25 + clench * 1.1; });
        fpRig.rightHand.fingers.forEach((f) => { f.rotation.x = 0.25 + clench * 1.1; });
      }

      // 2) THIRD-PERSON CINEMA CAMERA (Symmetrical monumental Su Gate rain farewell!)
      cameras.cam.position.set(
        lerp(-1.95, 1.75, smoothstep(0, 18, t)) + this.lookYaw * 1.4,
        1.78 + this.lookPitch * 0.7,
        3.25
      );
      cameras.cam.lookAt(0, 1.48, -1.65);

      // 3) BYSTANDER CAMERA (门内护院小卒 stepped cleanly back inside Su Gate -> full upper-body portrait of tearful Wife handing Letter & Jade!)
      cameras.bystander.position.set(0.82 + this.lookYaw * 0.3, 1.54 + breathe, -4.35);
      cameras.bystander.lookAt(0.14 + this.lookYaw * 0.8, 1.42 + this.lookPitch * 0.6, -2.65);
    }

    this.painFlash = localPain;
    this.renderer.render(this.scene, cameras[camMode]);
  }

  _tickAudioAndClues(dt) {
    const act = ACTS[this.actIndex];
    if (this.phase === 'story') {
      // Act-specific physical foley beats
      if (this.actIndex === 0) {
        if (this.actTime >= 1.95) this.audio.triggerOnce('a0_coin', () => this.audio.playCoinDrop());
        if (this.actTime >= 4.92) this.audio.triggerOnce('a0_stomp', () => this.audio.playBootStomp());
      } else if (this.actIndex === 1) {
        if (this.actTime >= 5.65) this.audio.triggerOnce('a1_throw', () => this.audio.playShutterClick(false));
      } else if (this.actIndex === 2) {
        if (this.actTime >= 0.25) this.audio.triggerOnce('a2_knock', () => this.audio.playDoorKnock());
        if (this.actTime >= 11.82) this.audio.triggerOnce('a2_slam', () => this.audio.playDoorSlam());
      }

      // Main confrontation voice channel
      for (let i = act.mainCues.length - 1; i >= 0; i--) {
        const c = act.mainCues[i];
        if (this.actTime >= c.t && this.actTime < c.end - 0.4) {
          this.audio.playVoice(c.id, 'main', this.actTime - c.t);
          break;
        }
      }
      // Simultaneous backstage bystander whisper channel (audible whenever camMode === 'bystander'!)
      const wc = act.whisperCue;
      if (this.actTime >= wc.t && this.actTime < wc.end) {
        this.audio.playVoice(wc.id, 'whisper', this.actTime - wc.t);
      }

      // Bystander dwell clue auto-discovery (1.8s watching bystander perspective locks in the secret clue!)
      if (this.camMode === 'bystander') {
        this.bystanderDwell[this.actIndex] += dt;
        if (this.bystanderDwell[this.actIndex] >= 1.65) {
          this.collectCurrentClue();
        }
      }
    } else if (this.phase === 'climax') {
      if (this.camMode === 'bystander') {
        // Play behind-the-door secret whisper & unlock Act 4 clue right inside climax!
        this.audio.playVoice(ACTS[3].whisperCue.id, 'whisper', 0);
        this.bystanderDwell[3] += dt;
        if (this.bystanderDwell[3] >= 1.2) {
          this.collectCurrentClue();
        }
      } else {
        this._heartbeatTimer += dt;
        if (this._heartbeatTimer >= 1.05) {
          this._heartbeatTimer = 0;
          this.audio.playHeartbeat();
        }
      }
    } else if (this.phase === 'ending') {
      // Drive ending VO inside tick loop so it never drops on audio-unlock race AND resumes cleanly after pause!
      if (this.endingType === 'grit' && this.endingTime < 9.1) {
        this.audio.playVoice('end_grit', 'main', this.endingTime);
      } else if (this.endingType === 'blocked' && this.endingTime < 8.0) {
        this.audio.playVoice('end_blocked', 'main', this.endingTime);
      } else if (this.endingType === 'tableflip') {
        if (this.endingTime < 9.5) {
          this.audio.playVoice('end_tableflip', 'main', this.endingTime);
        } else if (this.endingTime < 16.0) {
          this.audio.playVoice('end_wife_react', 'main', this.endingTime - 9.6);
        }
      }
    }
  }

  startLoop() {
    const loop = (ts) => {
      if (!this._lastTs) this._lastTs = ts;
      const dt = Math.min(0.05, (ts - this._lastTs) / 1000);
      this._lastTs = ts;

      if (!this.captureMode) {
        this.globalTime += dt;
        if (this.shutterFlash > 0) this.shutterFlash = Math.max(0, this.shutterFlash - dt * 6.5);
        if (this.customReactionTimer > 0) this.customReactionTimer = Math.max(0, this.customReactionTimer - dt);

        if (this.playing) {
          if (this.phase === 'story') {
            this.actTime += dt;
            this._tickAudioAndClues(dt);
            if (this.actTime >= ACTS[this.actIndex].duration) {
              if (this.actIndex < ACTS.length - 1) {
                this.actIndex++;
                this.actTime = 0;
                this.audio.resetActTriggers();
                this.audio.setIndoor(ACTS[this.actIndex].indoor);
              } else {
                this.phase = 'climax';
                this.actTime = ACTS[3].duration;
                this.audio.stopVoices();
                if (this.ui.onClimaxEntered) this.ui.onClimaxEntered(this.getSnapshot());
              }
            }
          } else if (this.phase === 'climax') {
            this._tickAudioAndClues(dt);
          } else if (this.phase === 'ending') {
            this.endingTime += dt;
            this._tickAudioAndClues(dt);
            const endDur = ENDING_DURATIONS[this.endingType] || 10.5;
            if (this.endingTime >= endDur && this.ui.onEndingFinished) {
              this.ui.onEndingFinished(this.getSnapshot());
            }
          }
        }

        this._applySceneState(this.actIndex, this.actTime, this.camMode, this.globalTime);
        if (this.ui.onFrame) this.ui.onFrame(this.getSnapshot());
      }
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  /**
   * Deterministic headless MP4 capture entry point:
   * Maps a continuous global capture timeline (0..62s) to live 3-perspective showcase beats!
   */
  seekCapture(t) {
    this.captureMode = true;
    this.globalTime = t;
    this.lookYaw = 0;
    this.lookPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;

    // 62-second showstopper vertical promo cut demonstrating ALL 3 PERSPECTIVES LIVE!
    // [0..16.5] Act 0: 0..7.8 POV (coin + stomp!) -> 7.8..11.2 Third-Person Cinema -> 11.2..16.5 Bystander Bribe!
    // [16.5..31.0] Act 1: 16.5..24.2 POV (patriarch + unroll deed) -> 24.2..26.5 Third-Person -> 26.5..31.0 Bystander Burning Ledger!
    // [31.0..44.0] Act 2: 31.0..38.8 POV (knock + open + SLAM!) -> 38.8..44.0 Bystander Su Carriage Bribe!
    // [44.0..55.0] Act 3: 44.0..49.2 POV (wife walks into gate) -> 49.2..55.0 Bystander Behind-Gate Tears & Secret Letter!
    // [55.0..62.0] Ending: POV Table-Flip Climax!
    let actIdx = 0;
    let actT = t;
    let cam = 'pov';
    let phase = 'story';
    let endType = null;
    let endT = 0;
    let banner = '';

    if (t < 16.5) {
      actIdx = 0;
      actT = t;
      if (t < 7.8) { cam = 'pov'; }
      else if (t < 11.2) { cam = 'cam'; banner = '实时切换 · 摄像机第三人称机位'; }
      else { cam = 'bystander'; banner = '实时切换 · 路人视角撞破廊下密谋'; this.clues.add('clue_bribe'); }
    } else if (t < 31.0) {
      actIdx = 1;
      actT = (t - 16.5) * (17.0 / 14.5);
      if (t < 24.2) { cam = 'pov'; }
      else if (t < 26.8) { cam = 'cam'; banner = '实时切换 · 摄像机第三人称机位'; }
      else { cam = 'bystander'; banner = '实时切换 · 路人视角偷窥屏风烧真账'; this.clues.add('clue_ledger'); }
    } else if (t < 44.0) {
      actIdx = 2;
      actT = (t - 31.0) * (14.8 / 13.0);
      if (t < 40.2) { cam = 'pov'; }
      else { cam = 'bystander'; banner = '实时切换 · 路人视角发现后巷封口马车'; this.clues.add('clue_carriage'); }
    } else if (t < 55.0) {
      actIdx = 3;
      actT = 6.0 + (t - 44.0) * (12.0 / 11.0);
      if (t < 49.4) { cam = 'pov'; }
      else { cam = 'bystander'; banner = '实时切换 · 门房路人视角撞破门后密信'; this.clues.add('clue_letter'); }
    } else {
      actIdx = 3;
      actT = 17.5;
      cam = 'pov';
      phase = 'ending';
      endType = 'tableflip';
      endT = t - 55.0;
      banner = '携路人暗线重回第一视角 · 雨夜当场掀桌！';
    }

    this.actIndex = actIdx;
    this.actTime = actT;
    this.camMode = cam;
    this.phase = phase;
    this.endingType = endType;
    this.endingTime = endT;

    // Brief shutter flash right on camera transitions
    const cuts = [7.8, 11.2, 24.2, 26.8, 40.2, 49.4, 55.0];
    this.shutterFlash = 0;
    for (const c of cuts) {
      if (t >= c && t < c + 0.16) this.shutterFlash = 1 - (t - c) / 0.16;
    }

    this._applySceneState(actIdx, actT, cam, t);
    const snap = this.getSnapshot();
    snap.captureBanner = banner;
    if (this.ui.onFrame) this.ui.onFrame(snap);
    return snap;
  }
}
