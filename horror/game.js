const CLUES = {
  panel: {
    title: "停层记录",
    text: "值班屏上，今日楼层表从 12 楼直接跳到 14 楼。十三楼那一栏像是被人用指甲刮掉的。"
  },
  mirror: {
    title: "镜面里的门",
    text: "镜子里电梯门开着，门外下着雨。现实中的门却纹丝不动。你的倒影没有看门，它正看着你。"
  },
  voice: {
    title: "未接来电",
    text: "听筒里是你自己的声音，气息很急：“不管谁叫你的名字，都别答应。我还没走出去。”"
  },
  sign: {
    title: "安全出口牌",
    text: "绿色箭头指向楼梯。你沿着它看过去，箭头却转了个弯，指回电梯。牌子背面有新鲜的抓痕。"
  },
  camera: {
    title: "监控回放",
    text: "画面里走廊空无一人。切到门厅镜头时，一个湿漉漉的人影站在你身后。你回头，那里什么都没有。"
  },
  stair: {
    title: "楼梯间",
    text: "你数了七层，墙上的数字仍是 13。往下的脚步声比你的慢半拍；停下后，它又多走了一步。"
  },
  log: {
    title: "维修日志",
    text: "“十三楼没有出口。出口牌会把人带回原处。镜子里的东西只在你回头时靠近。听见有人叫你，不要回答。真正的门后有雨声。”"
  }
};

const SCENES = {
  lift: {
    chapter: "未归档的录音 · 01",
    title: "电梯停在 13",
    art: "lift",
    display: "13",
    caption: "电梯正在上行",
    label: "录音转写中",
    text: "凌晨 02:17。电梯突然停住，顶灯暗了一瞬。楼层表上没有 13 楼——可门外的显示屏，正亮着一个红色的“13”。",
    choices: [
      ["panel", "查看停层记录", "楼层表上的划痕还很新。", "▤", "clue"],
      ["mirror", "观察电梯里的镜子", "镜子上有一层薄薄的雾。", "◉", "clue"],
      ["voice", "拿起紧急电话", "听筒里有微弱的呼吸声。", "⌕", "clue"],
      ["openHall", "按下开门键", "门缝里透出一线潮湿的冷气。", "↗", "move"]
    ]
  },
  hall: {
    chapter: "未归档的录音 · 02",
    title: "走廊尽头",
    art: "hall",
    display: "1307",
    caption: "声控灯没有亮",
    label: "环境音 · 雨声",
    text: "走廊长得不太对。每扇门都没有猫眼，只有门牌上被刮去的名字。你身后的电梯门悄无声息地合上了。",
    choices: [
      ["sign", "检查绿色的安全出口牌", "箭头一闪一闪，像在催你。", "↗", "clue"],
      ["office", "推开半掩的保安室", "里面的监控还亮着。", "▣", "move"],
      ["stairs", "进入防火楼梯间", "门后传来一阵向下的脚步声。", "⌄", "move"]
    ]
  },
  office: {
    chapter: "未归档的录音 · 02-A",
    title: "保安室的回放",
    art: "office",
    display: "REC",
    caption: "摄像头 04 · 仍在录制",
    label: "磁带播放中",
    text: "桌上放着一杯还温热的茶，值班椅却在缓慢地转动。屏幕上的时间停在 02:17，所有画面都对着空走廊。",
    choices: [
      ["camera", "切换到门厅摄像头", "画面有一帧被重复播放了。", "▣", "clue"],
      ["returnHall", "离开保安室", "门外似乎多了一扇门。", "←", "move"]
    ]
  },
  stairs: {
    chapter: "未归档的录音 · 03",
    title: "数不完的楼梯",
    art: "stairs",
    display: "13",
    caption: "楼梯间 · 第 13 层",
    label: "录音出现杂音",
    text: "墙皮潮湿，扶手冰凉。你向下走，声控灯一盏接一盏亮起；身后的灯，却在你看不见时一盏接一盏熄灭。",
    choices: [
      ["stair", "数清墙上的楼层标记", "同一个数字被反复涂改。", "Ⅲ", "clue"],
      ["basement", "继续往下走", "楼梯尽头传来雨打铁皮的声音。", "⌄", "move"],
      ["returnHall", "退回走廊", "门把手上有一圈湿润的指印。", "←", "move"]
    ]
  },
  basement: {
    chapter: "未归档的录音 · 04",
    title: "负一层的维修间",
    art: "basement",
    display: "B1",
    caption: "门外不是地下车库",
    label: "录音转写中",
    text: "这里没有车。只有一排生锈的储物柜，和一扇贴着“紧急出口”的铁门。门后传来很远很远的雨声。",
    choices: [
      ["log", "翻看柜上的维修日志", "最后一页被反复折起。", "▤", "clue"],
      ["search", "检查铁门旁的地面", "水渍从门缝里一直延伸到你脚边。", "⌕", "clue"],
      ["gate", "走向紧急出口", "门把手正在从里面慢慢转动。", "↗", "move"]
    ]
  },
  gate: {
    chapter: "未归档的录音 · 05",
    title: "门后的雨声",
    art: "gate",
    display: "02:17",
    caption: "有人在你身后呼吸",
    label: "最后一段录音",
    text: "铁门只开了一条缝。雨声是真的。身后的走廊里，有人用你的声音叫了一遍你的名字。",
    choices: [
      ["rain", "不回头，朝雨声走", "记住日志里的话，别相信眼前的路。", "↗", "ending"],
      ["answer", "转身回应那个声音", "它只是在等你承认自己听见了。", "◉", "ending"],
      ["shadow", "跟着门上的人影走", "那个人影没有脚，却留下了水迹。", "⌄", "ending"]
    ]
  }
};

const SCENE_ORDER = ["lift", "hall", "office", "stairs", "basement", "gate"];
const CLUE_IDS = Object.keys(CLUES);

const ENDINGS = {
  rain: {
    id: "END 01",
    type: "逃离",
    title: "雨停在身后",
    text: "你没有回头。\n冰冷的雨落在脸上时，身后的脚步声第一次停了下来。天快亮了。你的手机显示：02:18。"
  },
  truth: {
    id: "END 02",
    type: "真相",
    title: "值夜的人",
    text: "雨幕里站着一个穿旧制服的人。他把一串钥匙交给你，说：“谢谢你替我把录音听完。”\n天亮后，物业找到了你。十三楼的值班记录上，第一次出现了两个名字。"
  },
  loop: {
    id: "END 03",
    type: "回返",
    title: "第十三次停靠",
    text: "门后的雨声忽然变成电梯运行的嗡鸣。门开了，里面的镜子映出你刚刚离开的走廊。\n楼层显示：13。"
  },
  answer: {
    id: "END 04",
    type: "回应",
    title: "它记住了你的声音",
    text: "“我在。”\n你听见自己回答。门后的声音笑了一下。第二天，保安室的监控里，只有一部正在通话的旧电话。"
  },
  shadow: {
    id: "END 05",
    type: "失踪",
    title: "镜子里多了一个人",
    text: "你跟着那道影子向前走。它在玻璃门前停下，玻璃里却没有你的倒影。\n保安说，那晚的监控只拍到一个人影，从镜子里走了进去。"
  }
};

const state = {
  scene: "lift",
  clues: new Set(),
  seenChoices: new Set(),
  sound: false,
  started: false,
  audio: null
};

const elements = {
  art: document.getElementById("sceneArt"),
  artCaption: document.getElementById("artCaption"),
  artDisplay: document.getElementById("artDisplay"),
  chapter: document.getElementById("chapterLabel"),
  title: document.getElementById("sceneTitle"),
  label: document.getElementById("narrativeLabel"),
  narrative: document.getElementById("narrativeText"),
  response: document.getElementById("responseLine"),
  choices: document.getElementById("choices"),
  clueCount: document.getElementById("clueCount"),
  progress: document.getElementById("progressText"),
  clueList: document.getElementById("clueList"),
  soundButton: document.getElementById("soundButton")
};

function render() {
  const scene = SCENES[state.scene];
  elements.chapter.textContent = scene.chapter;
  elements.title.textContent = scene.title;
  elements.art.className = `scene-art art-${scene.art}`;
  elements.artDisplay.textContent = scene.display;
  elements.artCaption.textContent = scene.caption;
  elements.label.textContent = scene.label;
  elements.narrative.textContent = scene.text;
  elements.response.textContent = "";
  elements.clueCount.textContent = state.clues.size;
  elements.progress.textContent = `${SCENE_ORDER.indexOf(state.scene) + 1} / ${SCENE_ORDER.length - 1}`;

  elements.choices.replaceChildren();
  for (const [id, title, detail, icon, type] of scene.choices) {
    const button = document.createElement("button");
    const seen = state.seenChoices.has(id) || state.clues.has(id);
    button.className = `choice-button${seen ? " seen" : ""}`;
    button.type = "button";
    button.dataset.choice = id;
    button.innerHTML = `<span class="choice-icon" aria-hidden="true">${icon}</span>
      <span class="choice-copy"><span class="choice-title">${title}</span>
      <span class="choice-detail">${detail}</span></span>
      <span class="choice-arrow" aria-hidden="true">${seen ? "✓" : "›"}</span>`;
    button.setAttribute("aria-label", `${title}。${detail}`);
    elements.choices.appendChild(button);
  }
}

function showResponse(message, newClue = false) {
  elements.response.textContent = message;
  elements.response.classList.remove("response-flash");
  void elements.response.offsetWidth;
  elements.response.classList.add("response-flash");
  if (newClue) {
    document.getElementById("journalButton").classList.remove("journal-pulse");
    void document.getElementById("journalButton").offsetWidth;
    document.getElementById("journalButton").classList.add("journal-pulse");
  }
  playTone(newClue ? 520 : 280, newClue ? .07 : .045);
}

function addClue(id) {
  if (!CLUES[id]) return false;
  if (state.clues.has(id)) {
    showResponse("这条线索已经记下了。");
    return false;
  }
  state.clues.add(id);
  state.seenChoices.add(id);
  const clue = CLUES[id];
  showResponse(`已记录「${clue.title}」。`, true);
  render();
  elements.response.textContent = `已记录「${clue.title}」。`;
  return true;
}

function moveTo(scene) {
  state.scene = scene;
  state.seenChoices.add(scene === "hall" ? "openHall" : scene);
  render();
  document.querySelector(".scene-card").classList.remove("scene-arrive");
  void document.querySelector(".scene-card").offsetWidth;
  document.querySelector(".scene-card").classList.add("scene-arrive");
  playTone(190, .08);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function choose(id) {
  if (id in CLUES) {
    addClue(id);
    return;
  }
  state.seenChoices.add(id);
  switch (id) {
    case "openHall":
      moveTo("hall");
      break;
    case "office":
      moveTo("office");
      break;
    case "stairs":
      moveTo("stairs");
      break;
    case "basement":
      moveTo("basement");
      break;
    case "gate":
      moveTo("gate");
      break;
    case "returnHall":
      moveTo("hall");
      break;
    case "search":
      if (!state.clues.has("log")) {
        state.clues.add("log");
        elements.clueCount.textContent = state.clues.size;
        showResponse("水渍下面压着一张维修日志。已记录。", true);
      } else {
        showResponse("只有一串朝门外延伸的湿脚印。");
      }
      state.seenChoices.add("log");
      render();
      elements.response.textContent = state.clues.has("log")
        ? "水渍下面压着一张维修日志。已记录。"
        : "只有一串朝门外延伸的湿脚印。";
      break;
    case "rain":
      finish("rain");
      break;
    case "answer":
      finish("answer");
      break;
    case "shadow":
      finish("shadow");
      break;
  }
}

function finish(endingId) {
  const hasRoute = ["mirror", "voice", "sign", "log"].every(id => state.clues.has(id));
  const allEvidence = CLUE_IDS.every(id => state.clues.has(id));
  const actualEnding = endingId === "rain"
    ? (hasRoute ? (allEvidence ? "truth" : "rain") : "loop")
    : endingId;
  const ending = ENDINGS[actualEnding];
  elements.art.classList.add("art-open");
  if (actualEnding === "rain" || actualEnding === "truth") elements.art.classList.add("art-rain");
  document.getElementById("endingStamp").textContent = ending.id;
  document.getElementById("endingType").textContent = ending.type;
  document.getElementById("endingTitle").textContent = ending.title;
  document.getElementById("endingText").textContent = ending.text;
  document.getElementById("endingClues").textContent = `${state.clues.size} / ${CLUE_IDS.length}`;

  const unlocked = new Set(JSON.parse(localStorage.getItem("thirteen-floor-endings") || "[]"));
  const firstTime = !unlocked.has(actualEnding);
  unlocked.add(actualEnding);
  localStorage.setItem("thirteen-floor-endings", JSON.stringify([...unlocked]));
  if (firstTime) {
    document.getElementById("endingText").textContent += "\n\n✦ 新结局已收录";
  }
  document.getElementById("endingOverlay").classList.remove("hidden");
  playTone(actualEnding === "answer" || actualEnding === "shadow" ? 72 : 340, .18);
}

function renderJournal() {
  elements.clueList.replaceChildren();
  const missing = [];
  for (const id of CLUE_IDS) {
    const clue = CLUES[id];
    if (state.clues.has(id)) {
      const item = document.createElement("article");
      item.className = "clue-item";
      const title = document.createElement("h3");
      title.textContent = clue.title;
      const text = document.createElement("p");
      text.textContent = clue.text;
      item.append(title, text);
      elements.clueList.appendChild(item);
    } else {
      missing.push(clue.title);
    }
  }
  if (missing.length) {
    const locked = document.createElement("div");
    locked.className = "clue-item clue-locked";
    locked.textContent = `尚未记录 ${missing.length} 条线索。`;
    elements.clueList.appendChild(locked);
  }
  if (!state.clues.size) {
    const empty = document.createElement("div");
    empty.className = "clue-item clue-locked";
    empty.textContent = "这里还是空的。试着观察周围，异常会被自动记下。";
    elements.clueList.appendChild(empty);
  }
}

function startAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    elements.soundButton.querySelector("span").textContent = "设备不支持";
    return;
  }
  const context = new AudioContext();
  const gain = context.createGain();
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 140;
  gain.gain.value = .022;
  filter.connect(gain);
  gain.connect(context.destination);
  const oscillators = [46, 47.15].map((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = index ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index ? -5 : 2;
    oscillator.connect(filter);
    oscillator.start();
    return oscillator;
  });
  state.audio = { context, gain, oscillators };
}

function stopAudio() {
  if (!state.audio) return;
  const audio = state.audio;
  audio.gain.gain.setTargetAtTime(0, audio.context.currentTime, .12);
  window.setTimeout(() => {
    audio.oscillators.forEach(oscillator => oscillator.stop());
    audio.context.close();
  }, 450);
  state.audio = null;
}

function playTone(frequency, volume) {
  if (!state.sound || !state.audio) return;
  const context = state.audio.context;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, frequency * .72), context.currentTime + .28);
  gain.gain.setValueAtTime(volume, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .32);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + .34);
}

document.getElementById("startButton").addEventListener("click", () => {
  state.started = true;
  document.getElementById("introOverlay").classList.add("hidden");
  render();
});

elements.choices.addEventListener("click", event => {
  const button = event.target.closest("[data-choice]");
  if (!button) return;
  choose(button.dataset.choice);
});

document.getElementById("journalButton").addEventListener("click", () => {
  renderJournal();
  document.getElementById("journalOverlay").classList.remove("hidden");
});
document.getElementById("closeJournal").addEventListener("click", () => {
  document.getElementById("journalOverlay").classList.add("hidden");
});
document.getElementById("journalOverlay").addEventListener("click", event => {
  if (event.target.id === "journalOverlay") event.currentTarget.classList.add("hidden");
});
document.getElementById("soundButton").addEventListener("click", () => {
  state.sound = !state.sound;
  if (state.sound) startAudio();
  else stopAudio();
  elements.soundButton.classList.toggle("on", state.sound);
  elements.soundButton.setAttribute("aria-label", state.sound ? "关闭环境音" : "开启环境音");
  elements.soundButton.querySelector("span").textContent = state.sound ? "声音开" : "声音关";
});
document.getElementById("restartButton").addEventListener("click", () => {
  state.scene = "lift";
  state.clues.clear();
  state.seenChoices.clear();
  document.getElementById("endingOverlay").classList.add("hidden");
  document.getElementById("sceneArt").classList.remove("art-open", "art-rain");
  render();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.getElementById("journalOverlay").classList.add("hidden");
  }
});

render();
document.getElementById("introOverlay").classList.remove("hidden");
