import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  BookOpen, 
  Award, 
  User, 
  Compass, 
  Scroll, 
  CheckCircle2, 
  ArrowRight, 
  Heart, 
  Cpu, 
  Layers, 
  RefreshCw, 
  Play, 
  FileText, 
  ChevronRight, 
  Send, 
  Info, 
  Check, 
  Star,
  Volume2,
  VolumeX,
  Trophy,
  Gamepad2,
  Gift,
  HelpCircle
} from "lucide-react";

// Types
import { Teacher, DialogueNode, LevelConfig, GameState } from "./types";

// Dynamic web-audio sound effects generator (no external files needed!)
const playMagicSound = (type: "click" | "success" | "levelup" | "bubble" | "magic" | "laugh", isSoundOn: boolean) => {
  if (!isSoundOn) return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "bubble") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(1100, now + 0.15);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "success") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(349.23, now); // F4
      osc.frequency.setValueAtTime(440, now + 0.1); // A4
      osc.frequency.setValueAtTime(523.25, now + 0.2); // C5
      osc.frequency.setValueAtTime(698.46, now + 0.3); // F5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === "levelup") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(261.63, now); // C4
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.5); // high sweep
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === "magic") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.5, now + 0.24); // C6
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === "laugh") {
      osc.type = "sine";
      // Bouncing pitch
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.linearRampToValueAtTime(400, now + 0.05);
      osc.frequency.linearRampToValueAtTime(300, now + 0.1);
      osc.frequency.linearRampToValueAtTime(400, now + 0.15);
      osc.frequency.linearRampToValueAtTime(300, now + 0.2);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (err) {
    console.warn("Sound blocked or not supported:", err);
  }
};

// 6 Kid-friendly level configs
const LEVELS: LevelConfig[] = [
  {
    id: "manjusri",
    title: "第一關：智慧小種子",
    subtitle: "冒險的出發點 🌟 文殊精靈",
    teacherId: "manjusri",
    teacherName: "文殊大智慧精靈",
    bgGradient: "from-amber-100 via-yellow-50 to-orange-50",
    illustration: "🌟",
    description: "在閃閃發光的金色城堡前，最聰明的文殊精靈哥哥正在等你。祂會在你的心裡點亮一顆「愛學習、愛動腦」的金色種子，指引你出發，南下尋找更多神奇的魔法老師！",
    questInstruction: "精靈哥哥笑著問你：『小勇士，在這次奇妙的旅行中，你最想帶走什麼神奇寶貝呢？』"
  },
  {
    id: "deyun",
    title: "第二關：神奇深呼吸",
    subtitle: "安靜山頂的魔法 ⛰️ 德雲大叔",
    teacherId: "deyun",
    teacherName: "德雲靜心大叔",
    bgGradient: "from-teal-50 via-emerald-50 to-green-100",
    illustration: "⛰️",
    description: "爬上了高高陡陡、風呼呼吹的妙峰山頂，你遇到了坐在巨石上、內心像安靜湖水一樣的德雲靜心大叔。他要教你最棒的「深呼吸法」，讓你隨時隨地一秒鐘冷靜下來！",
    questInstruction: "大叔親切地問你：『如果同學不小心拿了你的東西，你心裡氣得像火山要爆炸時，該怎麼辦呢？』"
  },
  {
    id: "haiyun",
    title: "第三關：海洋大愛心",
    subtitle: "心胸寬寬的魔法 🌊 海雲叔叔",
    teacherId: "haiyun",
    teacherName: "海雲海洋叔叔",
    bgGradient: "from-sky-100 via-blue-50 to-indigo-50",
    illustration: "🐳",
    description: "你來到了蔚藍的大海岸邊，海風吹來一陣陣好聽的歌聲。海雲海洋叔叔正在向大海打招呼。他要教你「像大海一樣寬大」的心靈魔法，學會原諒別人的不小心，心裡裝著滿滿的愛！",
    questInstruction: "海洋叔叔微笑問你：『你看大海可以裝下大鯨魚，也可以洗乾淨髒泥沙。如果新同學不小心撞倒了你的城堡，你會生氣嗎？』"
  },
  {
    id: "xiushe",
    title: "第四關：分享魔法袋",
    subtitle: "快樂加倍的魔法 🏺 休捨仙女",
    teacherId: "xiushe",
    teacherName: "休捨愛心小仙女",
    bgGradient: "from-rose-100 via-rose-50 to-pink-50",
    illustration: "✨",
    description: "在開滿漂亮小花的花園裡，休捨愛心小仙女正在給好多流浪小動物分發好吃的點心。她有一個怎麼拿也拿不完的神奇魔法袋，她要教你：把快樂分給別人，自己手裡的寶貝反而會變多喔！",
    questInstruction: "仙女姐姐甜甜地問你：『如果你有一盒超好吃的彩虹糖果，可是旁邊的小兔子看起來好餓，你會怎麼做呢？』"
  },
  {
    id: "maitreya",
    title: "第五關：空中玩具城",
    subtitle: "大家連在一起的魔法 🏯 彌勒叔叔",
    teacherId: "maitreya",
    teacherName: "彌勒快樂佛叔叔",
    bgGradient: "from-purple-100 via-fuchsia-50 to-purple-50",
    illustration: "🏯",
    description: "你來到了一個神奇的空中莊園。胖嘟嘟、整天笑哈哈的彌勒快樂佛叔叔，彈指一響「啪！」，就在空中為你變出了一座重重疊疊的夢幻玩具城堡！他要教你：我們和身邊的朋友、大自然，都是連在一起的好鄰居！",
    questInstruction: "快樂佛叔叔拍著圓大肚笑問：『小勇士，我的積木城堡需要每塊積木互相撐住。你覺得我們跟大自然、朋友是不是也連在一起呢？』"
  },
  {
    id: "samantabhadra",
    title: "第六關：超級行動派",
    subtitle: "真正動手做的魔法 🐘 普賢騎士",
    teacherId: "samantabhadra",
    teacherName: "普賢行動大騎士",
    bgGradient: "from-orange-100 via-amber-50 to-yellow-100",
    illustration: "🐘",
    description: "冒險的最後一站，你遇到騎著溫柔巨大的「六牙小白象」的普賢行動大騎士！他代表了最高、最勇敢的實踐力。他會摸摸你的小腦袋，教你把所有的智慧和愛心，今天就動手做出來，成為最帥氣的行動大俠！",
    questInstruction: "大騎士拍拍小白象，勇敢地對你說：『小騎士！光在腦袋裡想著當好人是不夠的，你願意今天回家立刻去做一件幫助爸爸媽媽或朋友的好事嗎？』"
  }
];

const TEACHERS: Record<string, Teacher> = {
  manjusri: {
    id: "manjusri",
    name: "文殊大智慧精靈",
    role: "智慧星光守護者 🌟",
    location: "金色精靈大塔廟 🏰",
    avatar: "🌟",
    quote: "「求學問就像在心裡播種，好奇心就是最棒的種子。主動動動小腦袋，你的智慧小星星就會發亮喔！」",
    sutraDescription: "文殊精靈大哥哥會引導小朋友發起主動學習的好奇心。不只是等老師或父母給答案，而是勇敢思考、追求真理。",
    teachingCore: "主動思考、好奇心、愛學習、不畏懼發問。",
    gameplayRole: "解鎖「智慧魔法星」天賦！引領小朋友開啟神奇的心靈冒險旅程。"
  },
  deyun: {
    id: "deyun",
    name: "德雲靜心大叔",
    role: "呼吸魔法師 ⛰️",
    location: "安靜的妙峰山頂 🌲",
    avatar: "⛰️",
    quote: "「狂風在大石旁呼呼吹，大樹依然立得好好的。閉上眼睛深呼吸，你心裡的小火山一秒鐘就能冷靜下來喔！」",
    sutraDescription: "住在山頂的德雲大叔會教導小朋友「深呼吸魔法」，在生氣、難過、想哭或考試緊張時，透過簡單的呼氣吸氣，找回內心的平靜與快樂。",
    teachingCore: "專注呼吸、冷靜情緒、跟自己的小脾氣和平相處。",
    gameplayRole: "傳授「神奇深呼吸法」！幫助小朋友掌控自己的情緒怪獸。"
  },
  haiyun: {
    id: "haiyun",
    name: "海雲海洋叔叔",
    role: "大悲海大包容大師 🐳",
    location: "蔚藍的海潮沙灘 🌊",
    avatar: "🐳",
    quote: "「百川溪水流入大海，大海都開心地抱在懷裡。心胸像大海一樣大，原諒別人的不小心，你就會最快樂！」",
    sutraDescription: "海雲叔叔在海邊聽海浪唱歌，教導小朋友「寬大與包容」的道理。不計較小摩擦，大方原諒別人，心靈才能像海洋一樣裝滿快樂。",
    teachingCore: "原諒與包容、不跟同學計較、用溫柔的心待人。",
    gameplayRole: "解鎖「海洋大愛心」！教導小朋友消除計較與怨恨的魔法。"
  },
  xiushe: {
    id: "xiushe",
    name: "休捨愛心小仙女",
    role: "無限分享魔法袋主人 ✨",
    location: "開滿鮮花的花園 🌸",
    avatar: "✨",
    quote: "「大方地把你的玩具和糖果分享出去，你會驚奇地發現，手裡和心裡的笑聲反而變成雙倍了喔！」",
    sutraDescription: "休捨仙女姐姐擁有一個神奇分享袋，教導小朋友「分享與給予」的快樂。快樂不是獨佔，而是大方地把愛、玩具、微笑帶給身邊的每一個人。",
    teachingCore: "大方分享、樂於助人、慷慨給予、帶給身邊的人幸福。",
    gameplayRole: "解鎖「分享魔法袋」！學會珍惜、給予與福德管理的功課。"
  },
  maitreya: {
    id: "maitreya",
    name: "彌勒快樂佛叔叔",
    role: "無限玩具城堡歡樂王 🏯",
    location: "空中彩虹大樓閣 🎈",
    avatar: "🏯",
    quote: "「哈哈！我們大家就像一塊塊彩色的積木，你撐住我，我連著你，互相幫助，才能疊出最美麗的快樂城堡！」",
    sutraDescription: "彌勒佛叔叔大肚能容，整天笑口常開。他教導小朋友「一體與連結」的華嚴宇宙觀，明白每個人都跟大自然、小動物以及朋友是相通相連的，要彼此友愛關懷。",
    teachingCore: "萬物相連、互相幫助、大肚包容、笑對生活。",
    gameplayRole: "解鎖「積木大城堡」！開啟事事無礙與團結友愛的空間奧秘。"
  },
  samantabhadra: {
    id: "samantabhadra",
    name: "普賢行動大騎士",
    role: "騎著小白象的行動大俠 🐘",
    location: "閃閃發光的行動森林 🌳",
    avatar: "🐘",
    quote: "「光在腦子裡想著當好人是不夠的！騎上溫柔的小白象，今天就立刻去幫媽媽擦桌子、跟朋友說謝謝，動手做才最帥氣！」",
    sutraDescription: "騎白象的普賢大騎士會摸摸小朋友的頭，傳授「說到做到、躬行實踐」的超級超能力。把學到的智慧、愛心，切實轉化為日常生活中的小行動。",
    teachingCore: "說到做到、切實行動、孝順父母、關愛朋友、小事做起。",
    gameplayRole: "獲得「終極大騎士徽章」！開啟日常生活行善挑戰，讓愛心真正發揮作用。"
  }
};

const DIALOGUES: Record<string, DialogueNode> = {
  manjusri_start: {
    id: "manjusri_start",
    text: "文殊大智慧精靈哥哥溫柔地望著你，祂的眼睛閃著亮晶晶的星光：『嗨，勇敢的小探險家！歡迎來到心靈魔法學院。你很想成為一個很棒、很有愛心、又很聰明的人，對不對？在這次奇幻的冒險旅程中，你覺得最重要、最不能丟棄的神奇寶物是什麼呢？』",
    options: [
      {
        text: "「是滿滿的愛心！我想要關心和保護身邊所有的人和小動物！❤️」",
        nextNodeId: "manjusri_compassion",
        effects: { compassion: 15, wisdom: 5, practice: 5 },
        feedback: "精靈哥哥開心地摸摸你的頭：『大愛心最棒了！它是最溫暖的魔法。不過，也要學會動腦筋思考，才不會被壞人騙，或是好心做壞事喔！』"
      },
      {
        text: "「是超級聰明的腦袋！我想要看清世界上所有好玩和奧秘的真相！💡」",
        nextNodeId: "manjusri_wisdom",
        effects: { wisdom: 18, compassion: 3, practice: 4 },
        feedback: "精靈哥哥甜甜一笑：『智慧之光就像神燈！不過，要是光有聰明腦袋，卻不肯動手幫助別人，那腦袋就像生鏽的齒輪一樣，就不好玩囉！』"
      },
      {
        text: "「是說到做到的行動力！不管多難，我都要一步一腳印去做好每一件小事！👟」",
        nextNodeId: "manjusri_practice",
        effects: { practice: 18, wisdom: 5, compassion: 2 },
        feedback: "精靈哥哥拍手讚嘆：『太帥氣了！勇於行動是小騎士最好的盾牌。這股力量會保護你一路上克服難關！』"
      }
    ]
  },
  manjusri_compassion: {
    id: "manjusri_compassion",
    text: "『愛心是佛法裡最美麗的種子！』文殊精靈大哥哥說：『現在，背上你的小書包，南下的第一站，去妙峰山拜訪德雲靜心大叔吧！他住在風很大的山頂，會教你怎麼安頓你那一顆澎湃、容易激動的小心心喔！』",
    options: [
      { text: "「好耶！謝謝精靈大哥哥，我這就啟程出發！🌟」", nextNodeId: "end_node" }
    ]
  },
  manjusri_wisdom: {
    id: "manjusri_wisdom",
    text: "『智慧就像眼睛，帶你看清方向！』文殊精靈大哥哥說：『現在，帶著你的聰明腦筋出發吧！第一站，去妙峰山拜訪德雲靜心大叔。他住在高高的山頂，會教你最神奇的靜心呼吸魔法，讓你的腦袋更清澈喔！』",
    options: [
      { text: "「大腦升級！出發去妙峰山拜訪德雲大叔！💡」", nextNodeId: "end_node" }
    ]
  },
  manjusri_practice: {
    id: "manjusri_practice",
    text: "『說到做到、切實動手，你就是最勇敢的小騎士！』文殊精靈大哥哥說：『現在就邁出你的第一步吧！朝向南方的妙峰山前進。德雲靜心大叔在山頂等你，他會教你怎麼在狂風中踩穩腳步、專注當下喔！』",
    options: [
      { text: "「我不怕山高路遠，出發去尋找德雲大叔！👟」", nextNodeId: "end_node" }
    ]
  },

  // Deyun
  deyun_start: {
    id: "deyun_start",
    text: "你來到了狂風呼呼吹的妙峰山頂，德雲大叔像大樹一樣穩穩地盤坐在懸崖邊。他微笑著睜開眼睛：『嗨，小朋友！你看山下的城市好吵鬧，山頂的狂風也很大。你心裡的小火山是不是也常常像這狂風一樣，氣呼呼、坐不住呢？你平常都怎麼讓自己冷靜下來呀？』",
    options: [
      {
        text: "「哼！我要閉著眼睛，用力把生氣和難過憋在肚子裡，硬是不理別人！😡」",
        nextNodeId: "deyun_suppress",
        effects: { wisdom: 5, practice: 10, compassion: -2 },
        feedback: "德雲大叔溫和地擺手：『用力憋著就像把氣球吹得太大，隨時會爆開喔！這不是最好的魔法。』"
      },
      {
        text: "「我要閉上小眼睛深呼吸：把滿滿的勇氣吸進去，把壞脾氣慢慢呼出來！🍃」",
        nextNodeId: "deyun_vipassana",
        effects: { wisdom: 16, practice: 12, compassion: 5 },
        feedback: "德雲大叔合十、高興地讚美：『太棒了！吸氣、吐氣，看著生氣像小泡泡一樣飄走。你抓住了靜心魔法的秘訣！』"
      }
    ]
  },
  deyun_suppress: {
    id: "deyun_suppress",
    text: "德雲大叔慈祥地說：『小寶貝，生氣很正常，不需要和自己打架。下一次，試著讓生氣像風一樣穿過你。閉上眼睛，深吸一口氣，再慢慢吐出來。現在，帶上這個深呼吸魔法，去海門國拜訪海雲海洋叔叔吧！他會教你像大海一樣寬大的魔法喔！』",
    options: [
      { text: "「我知道了，我要學會對自己溫柔。謝謝大叔，拜拜！🍃」", nextNodeId: "end_node" }
    ]
  },
  deyun_vipassana: {
    id: "deyun_vipassana",
    text: "德雲大叔開心地摸摸你的頭：『你真是一個有悟性的好孩子！記住，不論在學校遇到什麼生氣或緊張的事，深呼吸，你的心就是安全的避風港。去吧，海門國的海雲海洋叔叔正在大海邊等你，他要帶你去看更寬、更大的愛心世界！』",
    options: [
      { text: "「謝謝大叔！深呼吸，吸氣、呼氣，出發去海邊！🌊」", nextNodeId: "end_node" }
    ]
  },

  // Haiyun
  haiyun_start: {
    id: "haiyun_start",
    text: "你來到蔚藍的大海邊，海雲叔叔正跟海浪、游魚開心地打招呼。他拉著你的小手，指著無邊無際的大海笑著問：『小朋友，你看，這片大海多麼寬大啊！如果班上的新同學不小心撞倒了你的積木城堡，或者在玩遊戲時不小心推了你，你會怎麼辦呢？』",
    options: [
      {
        text: "「氣死我了！我要大哭大鬧，永遠不要原諒他，再也不跟他玩了！😭」",
        nextNodeId: "haiyun_arhat",
        effects: { wisdom: 10, compassion: -5, practice: 5 },
        feedback: "海雲叔叔輕輕地拍拍你：『小城堡倒了，你的心不要倒喔。如果心裡裝滿了生氣和計較，就裝不下好玩的遊戲囉。這是不好玩的魔法喔。』"
      },
      {
        text: "「我要像大海一樣寬大！大方地拍拍灰塵，對他笑笑說沒關係，然後邀他一起重新搭個超級大城堡！🐳」",
        nextNodeId: "haiyun_mahayana",
        effects: { compassion: 18, wisdom: 14, practice: 12 },
        feedback: "海雲叔叔高興得哈哈大笑，海浪都跟著跳舞：『太棒了！原諒和包容，就是大海般最神奇、最美麗的大心靈魔法！』"
      }
    ]
  },
  haiyun_arhat: {
    id: "haiyun_arhat",
    text: "海雲叔叔指著海裡的小魚溫柔地說：『小魚離不開水，小骑士也離不開朋友喔。把你的心變得像大海一樣大，原諒別人，你會發現自己更快樂。去吧！去繁華的花園拜訪休捨愛心小仙女，她會教你怎麼大方地分享玩具，把快樂傳播給每個人！』",
    options: [
      { text: "「對耶！心寬大才快樂。謝謝叔叔，我出發去找仙女姐姐！🌸」", nextNodeId: "end_node" }
    ]
  },
  haiyun_mahayana: {
    id: "haiyun_mahayana",
    text: "海雲叔叔高興得對你豎起大拇指：『你已經得到了大愛心魔法的真傳！接下來，你需要學會怎麼跟別人分享好東西。去美麗的花園找休捨愛心小仙女吧！她那裡有一個神奇的寶瓶魔法袋，能教你分享的終極秘密喔！』",
    options: [
      { text: "「大方原諒別人，心胸寬寬像大海！這就去找小仙女！✨」", nextNodeId: "end_node" }
    ]
  },

  // Xiushe
  xiushe_start: {
    id: "xiushe_start",
    text: "在開滿五彩小花的花園裡，甜美親切的休捨小仙女笑瞇瞇地遞給你一碗散發香氣的彩色糖果。好多肚子餓的小動物都圍著她。她看著你，溫柔地問：『我的小勇士！如果你有一盒超好吃、超稀有的彩虹巧克力，可是旁邊的小兔子看起來好餓，你會怎麼做呢？』",
    options: [
      {
        text: "「巧克力太珍貴了！我要藏在口袋裡，回家關上房門，自己一個人吃個夠！😋」",
        nextNodeId: "xiushe_charity",
        effects: { compassion: 18, practice: 15, wisdom: 6 },
        feedback: "小仙女眨眨眼睛，溫柔地說：『一個人吃雖然甜，但如果有小兔子跟你一邊唱歌一邊分著吃，巧克力的味道會變成雙倍的幸福喔！』"
      },
      {
        text: "「我要大方地分一半給小兔子，還要教牠巧克力的魔法，這樣我們兩個都會笑哈哈！✨」",
        nextNodeId: "xiushe_dharma",
        effects: { wisdom: 18, compassion: 10, practice: 12 },
        feedback: "小仙女開心地轉了一個圈：『太棒了！大方分享、傳播愛與智慧！這就是我的分享魔法袋最厲害的超級魔力！』"
      }
    ]
  },
  xiushe_charity: {
    id: "xiushe_charity",
    text: "小仙女拉著你的小手：『你的愛心溫暖了整個花園！記住，當你大方給予、不計較得失的時候，你的心裡就有一座永遠拿不完點心的神奇城堡。現在，出發去美麗的彩虹大樓閣，找彌勒快樂佛叔叔吧！他會帶你玩更好玩的空中玩具城喔！』",
    options: [
      { text: "「分享讓快樂變雙倍！叩謝小仙女，我去找彌勒叔叔！🏯」", nextNodeId: "end_node" }
    ]
  },
  xiushe_dharma: {
    id: "xiushe_dharma",
    text: "小仙女開心地把一顆閃亮亮的分享寶石送給你：『你不但分享了糖果，還分享了快樂，真是一個聰明、體貼的小天使！去海岸南方的空中莊園吧，彌勒快樂佛叔叔在那裡。祂的玩具城堡會徹底打開你的視野，教你明白萬物相連的神奇祕密喔！』",
    options: [
      { text: "「帶上分享寶石，去尋找空中玩具城堡的主人彌勒叔叔！🎈」", nextNodeId: "end_node" }
    ]
  },

  // Maitreya
  maitreya_start: {
    id: "maitreya_start",
    text: "大大的空中城堡前，肚子圓滾滾、笑聲像打雷一樣哈哈大笑的彌勒快樂佛叔叔，對你彈指一響「啪！」——空中立刻出現了一棟接一棟、重重疊疊的夢幻玩具城堡！他抱著圓滾滾的肚子笑問：『小勇士！你看看我的積木大城堡：藍色撐住紅色，紅色又連著綠色。你覺得，你跟小鳥、小兔子、還有學校的朋友，大家是不是也像積木一樣，都是好鄰居、好朋友，連在一起呢？』",
    options: [
      {
        text: "「才沒有呢！我是我，小兔子是小兔子，同學是同學，我們大家都沒有關係啦！🤔」",
        nextNodeId: "maitreya_exterior",
        effects: { practice: 14, wisdom: 5, compassion: 5 },
        feedback: "彌勒叔叔哈哈大笑，抱著大肚子拍手：『哈哈！如果只有一塊孤單的積木，是疊不出這座漂亮的滑梯城堡的喔！來，進來我的城堡看個究竟吧！』"
      },
      {
        text: "「沒錯！我們都是一體的！我對大自然和小朋友微笑，世界就會對我哈哈大笑，大家都連在一起！🌟」",
        nextNodeId: "maitreya_interior",
        effects: { wisdom: 19, compassion: 12, practice: 10 },
        feedback: "彌勒叔叔高興地對著天空彈指：『妙極了！你對別人微笑，整個世界都會開出快樂的花朵！你已經拿到了空中玩具城的金鑰匙！』"
      }
    ]
  },
  maitreya_exterior: {
    id: "maitreya_exterior",
    text: "你走進大城堡，哇！玩具城堡裡居然有成千上萬個善財在開心地跟小動物玩耍。彌勒叔叔哈哈笑著拍拍你：『看吧！你對兔子好，兔子對花好，花開了讓媽媽笑。世界就是一張奇妙的、互相連結的大魔網。去吧！去找最後一關的普賢行動大騎士，他會教你怎麼把愛心真正做出來喔！』",
    options: [
      { text: "「哇！真的耶！大家都連在一起，我去找普賢騎士！🐘」", nextNodeId: "end_node" }
    ]
  },
  maitreya_interior: {
    id: "maitreya_interior",
    text: "玩具城堡裡亮晶晶的光影閃爍，無數個快樂的善財和無數隻小動物都在笑哈哈。彌勒叔叔摟著你：『既然你已經知道我們跟世界都是一體的好朋友，那就不可以在家懶洋洋地只用想的喔！必須行動起來，去愛你的家人和同學！去吧，普賢行動大騎士騎著小白象在等你，祂會封你為真正的行動大勇士！』",
    options: [
      { text: "「知道啦！愛心要動手做出來！叩謝快樂佛叔叔，我出發！⚡️」", nextNodeId: "end_node" }
    ]
  },

  // Samantabhadra
  samantabhadra_start: {
    id: "samantabhadra_start",
    text: "在閃閃發光的森林深處，高大威武、騎著六牙小白象的普賢行動大騎士伸出金色溫暖的手，輕輕摸摸你的小腦袋：『小勇士！恭喜你完成了漫長的旅行。你已經拿到了智慧種子、學會了深呼吸、原諒別人和大方分享。現在，大騎士要給你最帥氣的考驗：光在嘴巴說、腦袋想是不夠的，你願意今天、現在、立刻回家去幫媽媽擦桌子、跟生氣的朋友說謝謝，認真做好每一件小事嗎？』",
    options: [
      {
        text: "「我至誠發願！我今天就要成為最帥氣的行動小騎士，回家給爸爸媽媽一個大大的擁抱，並且努力做好每件小事，天天幫助別人！🐘」",
        nextNodeId: "samantabhadra_vow",
        effects: { practice: 20, compassion: 20, wisdom: 20 },
        feedback: "普賢騎士對你豎起寶劍，六牙白象高興地吹出亮晶晶的五彩泡泡：『太帥了！行願合一、說到做到，你就是最勇敢、最棒的心靈魔法小騎士！通關圓滿！』"
      }
    ]
  },
  samantabhadra_vow: {
    id: "samantabhadra_vow",
    text: "大騎士摸摸你的頭，溫暖的星光流進你的小身體。你覺得自己充滿了無限的愛心、勇氣和智慧！你的六大冒險功德在這一刻合而為一，你獲得了「心靈魔法大勇士」的光榮稱號！恭喜你，完成了這場神奇偉大的求道冒險！",
    options: [
      { text: "「南無大行普賢菩薩！我是光榮的小騎士，圓滿通關！🎉」", nextNodeId: "complete_game" }
    ]
  }
};

export default function App() {
  // Navigation tabs: "proposal" (兒童改版企劃) or "game" (開始奇幻冒險)
  const [activeTab, setActiveTab] = useState<"proposal" | "game">("game");
  
  // Proposal specs sub-tabs
  const [proposalSubTab, setProposalSubTab] = useState<"kids_why" | "magic_stats" | "mentors" | "ai_system" | "home_mission">("kids_why");

  // Toggle for sound effects
  const [isSoundOn, setIsSoundOn] = useState(true);

  // Child character custom name
  const [childName, setChildName] = useState("小寶貝");
  const [childNameInput, setChildNameInput] = useState("");
  const [isNameSet, setIsNameSet] = useState(false);

  // Celebration state for full-screen effects
  const [celebrationOverlay, setCelebrationOverlay] = useState<{
    show: boolean;
    levelTitle: string;
    teacherName: string;
    illustration: string;
    gains: { wisdom: number; compassion: number; practice: number };
  }>({
    show: false,
    levelTitle: "",
    teacherName: "",
    illustration: "",
    gains: { wisdom: 0, compassion: 0, practice: 0 }
  });
  const [celebrationParticles, setCelebrationParticles] = useState<{
    id: number;
    char: string;
    left: number;
    size: number;
    delay: number;
    duration: number;
    swayX: number;
    rotateTo: number;
  }[]>([]);

  // Game state
  const [gameState, setGameState] = useState<GameState>({
    wisdom: 10,
    compassion: 10,
    practice: 10,
    currentLevelId: "manjusri",
    completedLevels: [],
    historyLog: ["小探險家背起行囊，在金色精靈塔廟前出發囉..."]
  });

  // Current level & dialogue control state
  const [dialogueNodeId, setDialogueNodeId] = useState<string>("manjusri_start");
  const [questStep, setQuestStep] = useState<"intro" | "dialogue" | "ai_chat" | "complete">("intro");
  const [lastSelectedFeedback, setLastSelectedFeedback] = useState<string>("");

  // AI Chat control states
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "model"; content: string; isLocal?: boolean }[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponseHint, setAiResponseHint] = useState<string>("");
  const [showCompleteLevelBtn, setShowCompleteLevelBtn] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isAiLoading]);

  // Reset progress and game
  const handleResetGame = () => {
    if (window.confirm("確定要重設你的冒險進度，重新開始魔法冒險之旅嗎？")) {
      playMagicSound("levelup", isSoundOn);
      setGameState({
        wisdom: 10,
        compassion: 10,
        practice: 10,
        currentLevelId: "manjusri",
        completedLevels: [],
        historyLog: ["魔法輪盤重新轉動，小探險家再次回到金色精靈塔廟前出發..."]
      });
      setDialogueNodeId("manjusri_start");
      setQuestStep("intro");
      setLastSelectedFeedback("");
      setChatHistory([]);
      setChatMessage("");
      setShowCompleteLevelBtn(false);
      setAiResponseHint("");
    }
  };

  const handleSetChildName = (e: React.FormEvent) => {
    e.preventDefault();
    if (childNameInput.trim()) {
      setChildName(childNameInput.trim());
      setIsNameSet(true);
      playMagicSound("success", isSoundOn);
      // Update history log with name
      setGameState(prev => ({
        ...prev,
        historyLog: [`【勇者註冊】：歡迎冒險家「${childNameInput.trim()}」加入心靈魔法學院！`]
      }));
    }
  };

  // Get level and dialogue nodes
  const currentLevel = LEVELS.find(l => l.id === gameState.currentLevelId) || LEVELS[0];
  const currentNode = DIALOGUES[dialogueNodeId];

  // Start the actual levels quest
  const handleStartLevelQuest = () => {
    playMagicSound("click", isSoundOn);
    setDialogueNodeId(`${gameState.currentLevelId}_start`);
    setQuestStep("dialogue");
    setLastSelectedFeedback("");
    setChatHistory([]);
    setChatMessage("");
    setShowCompleteLevelBtn(false);
    setAiResponseHint("");
  };

  // Process option selection
  const handleSelectOption = (option: any) => {
    const feedback = option.feedback || "";
    setLastSelectedFeedback(feedback);
    playMagicSound("bubble", isSoundOn);

    // Calculate new parameters
    const updatedStats = {
      wisdom: Math.max(0, gameState.wisdom + (option.effects?.wisdom || 0)),
      compassion: Math.max(0, gameState.compassion + (option.effects?.compassion || 0)),
      practice: Math.max(0, gameState.practice + (option.effects?.practice || 0))
    };

    // Append history
    const logMsg = `【在${currentLevel.teacherName}處抉擇】：選擇了「${option.text.substring(1, option.text.length - 1)}」。增加了 ${option.effects?.wisdom || 0} 智慧、${option.effects?.compassion || 0} 愛心、${option.effects?.practice || 0} 行動。`;

    setGameState(prev => ({
      ...prev,
      ...updatedStats,
      historyLog: [...prev.historyLog, logMsg]
    }));

    if (option.nextNodeId === "end_node") {
      // Switch to AI Chat to ask personal question
      setQuestStep("ai_chat");
      
      const teacherIntro = TEACHERS[gameState.currentLevelId];
      setChatHistory([
        {
          role: "model",
          content: `${teacherIntro.quote}\n\n哈囉，親愛的${childName}！我是你的冒險老師【${teacherIntro.name}】。你在剛才的魔法大考驗中做得超級棒！現在，老師要聽聽你的悄悄話。你在學校、家裡、或者跟同學相處時，有沒有什麼不開心、生氣、緊張、或者想不通的煩惱呢？快寫下來告訴老師，老師會用最厲害的心靈魔法幫你開導喔！`
        }
      ]);
      playMagicSound("magic", isSoundOn);
    } else if (option.nextNodeId === "complete_game") {
      setQuestStep("complete");
      playMagicSound("levelup", isSoundOn);
    } else {
      setDialogueNodeId(option.nextNodeId);
    }
  };

  // Send message to AI via server endpoint
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || isAiLoading) return;

    const userText = chatMessage.trim();
    setChatMessage("");

    setChatHistory(prev => [...prev, { role: "user", content: userText }]);
    setIsAiLoading(true);
    playMagicSound("click", isSoundOn);

    try {
      const response = await fetch("/api/teacher/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherKey: gameState.currentLevelId,
          message: userText,
          chatHistory: chatHistory.map(h => ({
            role: h.role,
            content: h.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error("伺服器連線失敗");
      }

      const data = await response.json();
      
      setChatHistory(prev => [
        ...prev, 
        { 
          role: "model", 
          content: data.reply,
          isLocal: data.isLocalSimulation
        }
      ]);

      if (data.isLocalSimulation && data.hint) {
        setAiResponseHint(data.hint);
      } else {
        setAiResponseHint("");
      }

      setShowCompleteLevelBtn(true);
      playMagicSound("magic", isSoundOn);

    } catch (err) {
      console.error(err);
      // Fallback
      setChatHistory(prev => [
        ...prev,
        {
          role: "model",
          content: `（${currentLevel.teacherName}慈祥地對你微笑，並拍了拍你的小肩膀...）親愛的${childName}，別擔心，一切都會變好喔！深呼吸，吸氣、呼氣，心靈魔法的力量一直在你心裡。你是最勇敢的小騎士，準備好迎接下一關的挑戰了嗎？`
        }
      ]);
      setShowCompleteLevelBtn(true);
      playMagicSound("bubble", isSoundOn);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Finish current level: first trigger full-screen particles & banner popup
  const handleCompleteLevel = () => {
    // Generate 48 funny kid-friendly celebration particles (emojis & stars)
    const emojis = ["🌟", "🎉", "✨", "🎈", "🧸", "🐘", "🐳", "👑", "💖", "🚀", "🍭", "🌸", "🍀", "🌈", "🔥", "💎", "🌞", "🦁"];
    const particles = Array.from({ length: 48 }).map((_, idx) => {
      const char = emojis[Math.floor(Math.random() * emojis.length)];
      const left = Math.random() * 100; // 0% to 100% width
      const size = Math.floor(Math.random() * 24) + 16; // 16px to 40px
      const delay = Math.random() * 2.0; // up to 2s delay
      const duration = Math.random() * 2.0 + 2.5; // 2.5s to 4.5s speed
      const swayX = (Math.random() - 0.5) * 120; // sway side to side
      const rotateTo = (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 360) + 180);
      return { id: idx, char, left, size, delay, duration, swayX, rotateTo };
    });

    setCelebrationParticles(particles);
    
    // Set gains based on the teacher key
    let gains = { wisdom: 15, compassion: 15, practice: 15 };
    if (gameState.currentLevelId === "manjusri") gains = { wisdom: 25, compassion: 10, practice: 10 };
    else if (gameState.currentLevelId === "deyun") gains = { wisdom: 10, compassion: 10, practice: 25 };
    else if (gameState.currentLevelId === "haiyun") gains = { wisdom: 10, compassion: 25, practice: 10 };
    else if (gameState.currentLevelId === "xiushe") gains = { wisdom: 15, compassion: 20, practice: 10 };
    else if (gameState.currentLevelId === "maitreya") gains = { wisdom: 20, compassion: 15, practice: 10 };
    else if (gameState.currentLevelId === "samantabhadra") gains = { wisdom: 20, compassion: 20, practice: 25 };

    setCelebrationOverlay({
      show: true,
      levelTitle: currentLevel.title,
      teacherName: currentLevel.teacherName,
      illustration: currentLevel.illustration,
      gains
    });

    // Award immediate stats inside game state
    setGameState(prev => ({
      ...prev,
      wisdom: prev.wisdom + gains.wisdom,
      compassion: prev.compassion + gains.compassion,
      practice: prev.practice + gains.practice,
    }));

    // Trigger funny sound effects cascade
    playMagicSound("levelup", isSoundOn);
    setTimeout(() => playMagicSound("success", isSoundOn), 250);
    setTimeout(() => playMagicSound("magic", isSoundOn), 500);
  };

  // The actual state transition when user clicks "Claim Blessing and Go to next" on the overlay
  const handleProceedToNext = () => {
    // Hide the celebration overlay first
    setCelebrationOverlay(prev => ({ ...prev, show: false }));
    setCelebrationParticles([]);

    const currentIdx = LEVELS.findIndex(l => l.id === gameState.currentLevelId);
    const nextIdx = currentIdx + 1;

    const updatedCompleted = [...gameState.completedLevels, gameState.currentLevelId];
    let nextLevelId = gameState.currentLevelId;
    let nextLog = [...gameState.historyLog, `【大獲成功】：成功解鎖了『${currentLevel.teacherName}』的魔法加持，勇氣與智慧更厲害了！`];

    if (nextIdx < LEVELS.length) {
      nextLevelId = LEVELS[nextIdx].id;
      nextLog.push(`【繼續出發】：小勇士整理行裝，朝向南方的下一關出發：${LEVELS[nextIdx].title}...`);
      
      setGameState(prev => ({
        ...prev,
        completedLevels: updatedCompleted,
        currentLevelId: nextLevelId,
        historyLog: nextLog
      }));
      setDialogueNodeId(`${nextLevelId}_start`);
      setQuestStep("intro");
    } else {
      setQuestStep("complete");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-amber-50 to-emerald-50 text-slate-800 flex flex-col font-sans selection:bg-yellow-200 selection:text-amber-900" id="main_app_wrapper">
      
      {/* Playful Top Header Bar */}
      <header className="border-b border-amber-100 bg-white/90 sticky top-0 z-50 backdrop-blur-md px-4 py-3 md:px-8 shadow-sm" id="main_header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl animate-pulse filter drop-shadow">🏰</span>
            <div>
              <h1 className="font-serif font-extrabold text-xl md:text-2xl tracking-wider text-amber-700 flex items-center gap-2">
                善財童子的奇幻冒險 <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200 font-bold">10歲兒童趣味版</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">心靈魔法學院 🌟 華嚴經五十三參改版原型</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Sound Toggle Button */}
            <button
              onClick={() => {
                const newState = !isSoundOn;
                setIsSoundOn(newState);
                playMagicSound("click", newState);
              }}
              className={`p-2 rounded-full border transition-all ${
                isSoundOn 
                  ? "bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200" 
                  : "bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200"
              }`}
              title={isSoundOn ? "關閉神奇音效" : "開啟神奇音效"}
            >
              {isSoundOn ? <Volume2 className="w-5 h-5 animate-bounce" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {/* Main Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-full border border-slate-200" id="main_nav_tabs">
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setActiveTab("proposal");
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all ${
                  activeTab === "proposal" 
                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/20" 
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
                id="tab_proposal_btn"
              >
                <FileText className="w-3.5 h-3.5" />
                冒險規格書
              </button>
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setActiveTab("game");
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all ${
                  activeTab === "game" 
                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/20" 
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
                id="tab_game_btn"
              >
                <Play className="w-3.5 h-3.5" />
                開始神奇冒險
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8" id="main_content_area">
        
        {/* VIEW 1: PROPOSAL SPECIFICATION (兒童企劃規格書) */}
        {activeTab === "proposal" && (
          <div className="space-y-6 animate-fade-in" id="proposal_view_section">
            
            {/* Kid Spec Intro Banner */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400 border border-amber-200 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-md text-white" id="proposal_banner">
              <div className="absolute top-0 right-0 opacity-10 text-9xl font-serif select-none pointer-events-none transform translate-x-10 translate-y-2">
                童
              </div>
              <div className="max-w-3xl relative z-10 space-y-4">
                <span className="text-xs font-extrabold tracking-widest text-yellow-100 uppercase bg-black/10 px-3 py-1 rounded-full border border-yellow-200/20">
                  CHILDREN GAMIFICATION DESIGN SPECIFICATION
                </span>
                <h2 className="text-2xl md:text-4xl font-serif font-black text-white leading-tight">
                  《善財童子的奇幻冒險：心靈魔法學院》兒童數位改版企劃書
                </h2>
                <p className="text-yellow-50 text-xs md:text-sm leading-relaxed font-medium">
                  本企劃旨在將傳統具有深厚哲理、艱澀辭藻的《善財童子五十三參》桌上遊戲，量身打造成一款 10 歲兒童（國小中高年級）能夠輕鬆玩懂、深受吸引並獲得心靈啟迪的「線上互動 RPG 遊戲」。透過「魔法能量、大師陪伴與實時 AI 聊天小精靈」，讓經典文化成為當代兒童的情商養成良藥。
                </p>
                <div className="flex flex-wrap gap-4 text-[11px] pt-2">
                  <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full border border-white/10 font-bold">
                    <User className="w-3.5 h-3.5 text-yellow-200" />
                    <strong>策劃對象：</strong> 10歲及以上兒童、親子家庭、生命教育課堂
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full border border-white/10 font-bold">
                    <Cpu className="w-3.5 h-3.5 text-yellow-200" />
                    <strong>核心技術：</strong> Gemini 3.5 兒童心靈對話導引、音效合成
                  </span>
                </div>
              </div>
            </div>

            {/* Sub navigation bar for Proposal Sections */}
            <div className="flex flex-wrap gap-2 border-b border-amber-100 pb-px overflow-x-auto" id="proposal_sub_nav">
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setProposalSubTab("kids_why");
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all shrink-0 ${
                  proposalSubTab === "kids_why"
                    ? "border-amber-500 text-amber-600"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                1. 為什麼10歲孩子愛玩？
              </button>
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setProposalSubTab("magic_stats");
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all shrink-0 ${
                  proposalSubTab === "magic_stats"
                    ? "border-amber-500 text-amber-600"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <Award className="w-4 h-4" />
                2. 兒童版三大魔法能量
              </button>
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setProposalSubTab("mentors");
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all shrink-0 ${
                  proposalSubTab === "mentors"
                    ? "border-amber-500 text-amber-600"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <Layers className="w-4 h-4" />
                3. 代表關卡與老師設計
              </button>
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setProposalSubTab("ai_system");
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all shrink-0 ${
                  proposalSubTab === "ai_system"
                    ? "border-amber-500 text-amber-600"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                4. AI 心靈小導師對話
              </button>
              <button
                onClick={() => {
                  playMagicSound("click", isSoundOn);
                  setProposalSubTab("home_mission");
                }}
                className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all shrink-0 ${
                  proposalSubTab === "home_mission"
                    ? "border-amber-500 text-amber-600"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <Scroll className="w-4 h-4" />
                5. 日常小冒險：行動實踐
              </button>
            </div>

            {/* Tab Contents */}
            <div className="bg-white border border-amber-100 rounded-3xl p-6 md:p-8 shadow-sm" id="proposal_spec_content">
              
              {/* SUB TAB 1: WHY KIDS LOVE IT */}
              {proposalSubTab === "kids_why" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-l-4 border-amber-500 pl-4">
                    <h3 className="font-serif font-black text-lg text-amber-800">壹、為什麼 10 歲的孩子也會愛上五十三參？</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Gamification Strategy for 10-Year-Olds</p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    傳統的《華嚴經》字句晦澀難懂，動輒是「三輪體空、普眼法門、念佛三昧」等深奧佛學術語，對10歲（小學中高年級）的孩子來說如同天書。
                    本企劃進行了徹底的 <strong>「童語翻譯（Kids Localization）」</strong>，將其重塑為一場 <strong>心靈冒險奇幻旅程</strong>。
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100 space-y-3">
                      <h4 className="font-serif font-extrabold text-amber-700 flex items-center gap-2 text-sm">
                        <Gamepad2 className="w-4 h-4 text-amber-600" />
                        1. 角色代入：化身心靈魔法小勇士
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-600">
                        孩子們不喜歡生硬的說教。在遊戲中，玩家可以輸入自己的名字，成為「魔法小騎士」善財。大師們不再是高高在上的菩薩比丘，而是親切有趣的「大智慧精靈哥哥」、「靜心呼吸魔法大叔」、「海洋包容大師」和「愛心分享仙女姐姐」。在充滿冒險感的對話中，不知不覺學會了平靜、大方與勇敢。
                      </p>
                    </div>

                    <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 space-y-3">
                      <h4 className="font-serif font-extrabold text-emerald-700 flex items-center gap-2 text-sm">
                        <Volume2 className="w-4 h-4 text-emerald-600" />
                        2. 雙重感官回饋：神奇音效與精美證書
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-600">
                        加入由瀏覽器晶片實時合成的 <strong>「魔法音效」</strong>，在每一次抉擇、點擊和升級時，播放泡泡、閃光或勝利音樂。通關後，還能獲得一張印有自己名字和修煉分數的「心靈魔法大勇士證書」，讓孩子的善良、體貼與行動力得到具象的認可，激發成就感！
                      </p>
                    </div>
                  </div>

                  {/* Dynamic Playful Strategy Cards */}
                  <div className="space-y-4">
                    <h4 className="font-serif font-bold text-amber-800 text-xs uppercase tracking-wider">兒童化改進對比表 (Transformation Table)：</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <th className="p-3">系統模組</th>
                            <th className="p-3 text-red-600">原版（枯燥佛理版）</th>
                            <th className="p-3 text-emerald-600">兒童版（魔法趣味版）</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                          <tr>
                            <td className="p-3 font-semibold">角色與世界觀</td>
                            <td className="p-3">善財童子南行參訪53位佛菩薩與出家眾。</td>
                            <td className="p-3 font-medium text-emerald-700">小探險家入學「心靈魔法學院」，拜訪住在好玩山川的海底叔叔、仙女姐姐。</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold">修行屬性</td>
                            <td className="p-3">智慧、大悲、普賢行願。</td>
                            <td className="p-3 font-medium text-emerald-700">💡 智慧魔法星 (想辦法)、❤️ 愛心溫度計 (愛他人)、👟 行動小飛鞋 (立刻做)。</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold">抉擇考驗</td>
                            <td className="p-3">大乘和小乘之爭、財施物質與法施精神平衡。</td>
                            <td className="p-3 font-medium text-emerald-700">班上新同學撞倒積木城堡、同學搶彩色筆不還等日常校園情境。</td>
                          </tr>
                          <tr>
                            <td className="p-3 font-semibold">AI 語氣對答</td>
                            <td className="p-3">使用禪言、佛教偈頌、文言詞組（高深莫測）。</td>
                            <td className="p-3 font-medium text-emerald-700">溫柔、活潑，多用貼圖與顏文字，像大哥哥姐姐陪伴，傾聽孩子日常生活煩惱。</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB TAB 2: MAGIC STATS */}
              {proposalSubTab === "magic_stats" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-l-4 border-amber-500 pl-4">
                    <h3 className="font-serif font-black text-lg text-amber-800">貳、兒童版三大魔法能量修煉</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">The Three Child Heart Energies</p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    大乘佛教的精神是「智、悲、行」三者缺一不可。為了讓10歲孩子形象化理解，本企劃將其包裝成三種酷炫的魔法能量：
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    
                    {/* Stat 1 */}
                    <div className="bg-amber-50/60 border border-amber-100 p-5 rounded-2xl space-y-3 text-center">
                      <span className="text-4xl block animate-bounce">💡</span>
                      <h4 className="font-serif font-extrabold text-amber-700 text-sm">💡 智慧魔法星 (Wisdom)</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <strong>它的超能力：</strong> 動動腦筋，想出好辦法的能力！不只是死記硬背，而是在遇到難題時，冷靜思考，主動探索原因，學會做個聰明有智慧的小判官。
                      </p>
                    </div>

                    {/* Stat 2 */}
                    <div className="bg-rose-50/60 border border-rose-100 p-5 rounded-2xl space-y-3 text-center">
                      <span className="text-4xl block animate-pulse">❤️</span>
                      <h4 className="font-serif font-extrabold text-rose-700 text-sm">❤️ 愛心溫度計 (Compassion)</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <strong>它的超能力：</strong> 溫暖他人，把愛分享出去的能力！學會包容同學的不小心、原諒別人的缺點，並且大方分享玩具、零食，讓整個班級充滿幸福。
                      </p>
                    </div>

                    {/* Stat 3 */}
                    <div className="bg-emerald-50/60 border border-emerald-100 p-5 rounded-2xl space-y-3 text-center">
                      <span className="text-4xl block">👟</span>
                      <h4 className="font-serif font-extrabold text-emerald-700 text-sm">👟 行動小飛鞋 (Practice)</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <strong>它的超能力：</strong> 說到做到，馬上動手做的超強行動力！不光是在腦子裡想著當好人，而是在今天、立刻去幫媽媽洗碗、跟生氣的朋友握握手。
                      </p>
                    </div>

                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-500">
                    💡 <strong>家長與教育專家推薦：</strong> 這三大數值在心理學中對應了「問題解決能力（IQ）」、「情緒管理與同理心（EQ）」以及「生活實踐力（Execution）」，是非常完善的小學生命教育評量標準！
                  </div>
                </div>
              )}

              {/* SUB TAB 3: REPRESENTATIVE LEVELS */}
              {proposalSubTab === "mentors" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-l-4 border-amber-500 pl-4">
                    <h3 className="font-serif font-black text-lg text-amber-800">參、精選六大兒童導師與冒險地圖</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Kid-friendly Character & Level Matrix</p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    在《華嚴經》53位老師中，我們精選並重塑了 <strong>6位性格鮮明、最能切中10歲孩子生活課題</strong> 的神奇老師：
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {Object.values(TEACHERS).map((t) => (
                      <div key={t.id} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3 flex flex-col justify-between hover:border-amber-400 hover:bg-amber-50/10 transition-all">
                        <div>
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                              <span className="text-3xl filter drop-shadow-sm">{t.avatar}</span>
                              <div>
                                <h4 className="font-serif font-extrabold text-amber-800 text-sm">{t.name}</h4>
                                <p className="text-[10px] text-slate-400 font-bold">{t.role}</p>
                              </div>
                            </div>
                            <span className="text-[10px] bg-white border border-slate-200 px-2.5 py-1 rounded-full text-slate-500 font-bold">
                              {t.location}
                            </span>
                          </div>
                          
                          <p className="text-xs text-amber-600 font-serif italic mt-2.5 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100">
                            {t.quote}
                          </p>

                          <div className="mt-3 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                            <p>
                              <strong>教導小朋友的魔法：</strong>{t.sutraDescription}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-200/60 text-xs text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>通關獎勵：{t.gameplayRole}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB TAB 4: AI SYSTEM FOR KIDS */}
              {proposalSubTab === "ai_system" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-l-4 border-amber-500 pl-4">
                    <h3 className="font-serif font-black text-lg text-amber-800">肆、AI 心靈小精靈對話系統（安全與溫馨引導）</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Gemini AI Safe & Warm Sprite Dialogue System</p>
                  </div>

                  <div className="bg-gradient-to-r from-amber-100 to-yellow-50 border border-amber-200 p-5 rounded-2xl space-y-4">
                    <h4 className="font-serif font-extrabold text-amber-800 text-sm flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
                      Gemini 大語言模型驅動：給孩子最溫柔的「樹洞」
                    </h4>
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                      10歲的孩子在成長過程中，往往有許多不敢直接跟爸爸媽媽或老師說的「小祕密、小委屈、小脾氣」（例如：同學不理我、考試考不好、怕黑、拖延症）。
                      本系統在伺服器端透過 <strong>提示詞工程 (Prompt Engineering)</strong>，讓 AI 完美化身溫柔有耐心的心靈小導師，聽孩子傾訴並以生動的表情、小故事開導。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                      <h5 className="font-serif font-bold text-amber-800 text-sm">🔒 兒童安全限制與正向引導</h5>
                      <ul className="text-xs text-slate-600 space-y-2 pl-4 list-disc">
                        <li><strong>第一人稱溫柔代入：</strong> AI 僅以「仙女姐姐、精靈大哥哥、靜心大叔」自稱，絕不暴露語言模型。</li>
                        <li><strong>10歲孩子專屬語彙：</strong> 嚴禁使用「空性、阿羅漢、貪嗔癡、業報」等深奧名詞，改用「氣球、積木、呼吸、小白象」等形象化比喻。</li>
                        <li><strong>正能量同理與擁抱：</strong> 無論孩子寫什麼，首先給予滿滿的溫暖同理心（如：摸摸頭、抱一個），給予孩子足夠的安全感。</li>
                      </ul>
                    </div>

                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                      <h5 className="font-serif font-bold text-amber-800 text-sm">🤖 完美無縫的本地 fallback 引擎</h5>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        考慮到可能遇到 API 額度用盡或無網絡環境，系統配備了「兒童禪意模擬 fallback 庫」：
                      </p>
                      <ul className="text-xs text-slate-600 space-y-1.5 pl-4 list-disc">
                        <li><strong>生動 fallback 話語：</strong> 為每位導師精心撰寫了兩組 100% 契合10歲孩子心理的暖心預設回覆，搭配隨機算法發送。</li>
                        <li><strong>無中斷體驗：</strong> 孩子在斷網時，也能獲得導師溫柔無比的鼓勵與今日行動任務，絕不會報錯崩潰。</li>
                      </ul>
                    </div>
                  </div>

                  {/* Visual UI Box for Live Chat Case */}
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl">
                    <h5 className="font-serif font-extrabold text-amber-800 text-xs mb-3 uppercase tracking-wider">🌟 兒童對話情境實例模擬：</h5>
                    <div className="space-y-3 text-xs">
                      <div className="flex gap-2">
                        <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">王小明 (10歲) :</span>
                        <p className="text-slate-600">「海洋叔叔，班上有一個男同學說我的書包很幼稚，故意笑我。我氣得想打他，可是我又怕被老師罵。我心裡好不舒服。」</p>
                      </div>
                      <div className="flex gap-2 bg-sky-50 p-3 rounded-2xl border border-sky-100">
                        <span className="font-bold text-sky-700">海雲海洋叔叔 (AI):</span>
                        <p className="text-slate-600 leading-relaxed">
                          「哎呀，小明！快過來，海洋叔叔給你一個大大的擁抱！大鯨魚輕輕摸摸你的小腦袋。🐳 被同學笑，心裡一定覺得酸酸的、好委屈對不對？叔叔聽了也覺得好心疼你喔。❤️ 來，叔叔告訴你，你看這寬寬的大海：有人朝海裡丟了一顆小石頭，大海有沒有生氣地掀起海嘯打人呢？沒有喔，大海只是用海水抱住小石頭，咕嚕嚕，小石頭沉到海底，大海依然蔚藍美麗，小魚們也還在快樂唱歌。那個笑你書包的男同學，其實就像一顆小石頭，他的話不代表你。你心裡的大海大大的，把委屈融化掉，不跟他吵架，你才是最帥氣、心胸最大的大海勇士！今天回家，我們對鏡子笑一個，跟自己說：『我的書包最可愛、我是最棒的！』好不好？😊」
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB TAB 5: HOME MISSION */}
              {proposalSubTab === "home_mission" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="border-l-4 border-amber-500 pl-4">
                    <h3 className="font-serif font-black text-lg text-amber-800">伍、課後行動大挑戰：日常生活的實踐冒險</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">The Practical Child Action Journal</p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    佛法重在「行願」，不只是讀書，而是要在生活裡做出來。本系統在最後關卡（普賢行動大騎士），會將玩家所有的修煉轉換為 <strong>「今日日常小冒險（Daily Heart Mission）」</strong>：
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-amber-50/40 border border-amber-100 p-4 rounded-2xl text-center">
                      <span className="text-2xl block mb-2">🏡</span>
                      <h5 className="font-bold text-amber-800 text-xs">冒險 1：家庭溫馨大突襲</h5>
                      <p className="text-[11px] text-slate-500 mt-1">回家給爸爸或媽媽一個大大的擁抱，大聲說：「謝謝你天天辛苦照顧我！」並幫忙擦桌子或掃地。</p>
                    </div>

                    <div className="bg-rose-50/40 border border-rose-100 p-4 rounded-2xl text-center">
                      <span className="text-2xl block mb-2">🏫</span>
                      <h5 className="font-bold text-rose-800 text-xs">冒險 2：學校微笑小天使</h5>
                      <p className="text-[11px] text-slate-500 mt-1">今天在學校，主動對一位今天還沒有說過話的同學微笑打招呼，或者把自己的彩色筆大方地借給有需要的同學。</p>
                    </div>

                    <div className="bg-emerald-50/40 border border-emerald-100 p-4 rounded-2xl text-center">
                      <span className="text-2xl block mb-2">🐾</span>
                      <h5 className="font-bold text-emerald-800 text-xs">冒險 3：大自然親切守護者</h5>
                      <p className="text-[11px] text-slate-500 mt-1">在公園或小路旁，看著小草和小花，在心裡對牠們說：「謝謝你們讓世界變美麗！」並且把路上的紙屑撿起來放進垃圾桶。</p>
                    </div>
                  </div>

                  {/* Summary Call to Action banner */}
                  <div className="bg-amber-100 border border-amber-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="space-y-1">
                      <h5 className="font-serif font-black text-amber-800 text-sm">親愛的小勇士，準備好踏上這場奇幻的心靈冒險了嗎？</h5>
                      <p className="text-xs text-slate-500">我們特別為了你製作了實時互動的神奇冒險原型。現在就點擊下方按鈕，開始闖關吧！</p>
                    </div>
                    <button
                      onClick={() => {
                        playMagicSound("levelup", isSoundOn);
                        setActiveTab("game");
                      }}
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-bold tracking-wider flex items-center gap-1.5 shrink-0 transition-all shadow-md shadow-amber-500/20 hover:scale-105 transform"
                    >
                      <Play className="w-3.5 h-3.5" />
                      啟動神奇冒險原型
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

        {/* VIEW 2: INTERACTIVE GAME PROTOTYPE (開始奇幻冒險) */}
        {activeTab === "game" && (
          <div className="space-y-6" id="game_view_section">
            
            {/* FIRST SCREEN: NAME REGISTRATION IF NOT SET */}
            {!isNameSet ? (
              <div className="max-w-md mx-auto bg-white border border-amber-100 p-8 rounded-3xl shadow-md text-center space-y-6 animate-fade-in" id="name_register_box">
                <span className="text-6xl block animate-bounce">🧒</span>
                <div className="space-y-2">
                  <h3 className="font-serif font-black text-2xl text-amber-800">
                    心靈魔法學院登記入學！
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    親愛的小勇士！在背起小背包出發之前，快快寫下你的名字，我們要在勇士護照上蓋上你的專屬金色印章喔！
                  </p>
                </div>

                <form onSubmit={handleSetChildName} className="space-y-4">
                  <input
                    type="text"
                    value={childNameInput}
                    onChange={(e) => setChildNameInput(e.target.value)}
                    placeholder="輸入你的小名字（例如：小明、小美）"
                    maxLength={10}
                    className="w-full px-4 py-3 border-2 border-amber-100 focus:border-amber-500 focus:outline-none rounded-2xl text-sm text-center font-bold text-amber-900 placeholder:text-slate-300"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl text-sm tracking-widest transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    登記入學，領取勇士護照！
                  </button>
                </form>
              </div>
            ) : (
              /* THE FULL GAME SCREEN */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
                
                {/* Left Column: Player Stats & Progress Tracker (1/3) */}
                <div className="lg:col-span-1 space-y-6">
                  
                  {/* Playful Player Profile Card */}
                  <div className="bg-white border border-amber-100 rounded-3xl p-6 relative overflow-hidden shadow-sm" id="player_stats_card">
                    <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-[10px] font-bold px-3 py-1 rounded-bl-2xl border-l border-b border-amber-200">
                      勇士護照 🔖
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-yellow-300 flex items-center justify-center text-3xl shadow-inner border border-amber-200">
                        🧒
                      </div>
                      <div>
                        <h3 className="font-serif font-black text-amber-800 text-base flex items-center gap-1.5">
                          {childName} <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full border border-orange-200 font-bold">小騎士</span>
                        </h3>
                        <p className="text-xs text-slate-500">奇幻冒險：第 {gameState.completedLevels.length + 1} / 6 關</p>
                      </div>
                    </div>

                    {/* Cute Kid-friendly Stats progress bars */}
                    <div className="mt-6 space-y-4">
                      <h4 className="text-xs font-black text-amber-800 tracking-wider uppercase border-b border-amber-50 pb-1.5 flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                        我的心靈魔法能量 (Stats)
                      </h4>
                      
                      {/* Wisdom Power */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="flex items-center gap-1 text-amber-700">
                            <span>💡</span>
                            智慧魔法星 (Wisdom)
                          </span>
                          <span className="text-amber-600 font-extrabold">{gameState.wisdom}</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div 
                            className="h-full bg-gradient-to-r from-yellow-400 to-amber-400 transition-all duration-500 rounded-full" 
                            style={{ width: `${Math.min(100, (gameState.wisdom / 70) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Compassion Heat */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="flex items-center gap-1 text-rose-700">
                            <span>❤️</span>
                            愛心溫度計 (Compassion)
                          </span>
                          <span className="text-rose-600 font-extrabold">{gameState.compassion}</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div 
                            className="h-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all duration-500 rounded-full" 
                            style={{ width: `${Math.min(100, (gameState.compassion / 70) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Practice Boost */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="flex items-center gap-1 text-emerald-700">
                            <span>👟</span>
                            行動小飛鞋 (Practice)
                          </span>
                          <span className="text-emerald-600 font-extrabold">{gameState.practice}</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div 
                            className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500 rounded-full" 
                            style={{ width: `${Math.min(100, (gameState.practice / 70) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 text-center mt-5 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 font-medium">
                      ✨ <strong>溫馨提示：</strong> 不同的選擇會增加不同的魔法能量喔！能量達到20，代表你該項能力超級厲害！
                    </p>
                  </div>

                  {/* Level timeline checklist */}
                  <div className="bg-white border border-amber-100 rounded-3xl p-6 shadow-sm" id="quest_timeline">
                    <h4 className="text-xs font-black text-amber-800 tracking-wider uppercase border-b border-amber-50 pb-2 mb-4 flex items-center gap-1">
                      <Compass className="w-4 h-4 text-amber-600" />
                      冒險地圖進度 (Map Progress)
                    </h4>
                    <div className="space-y-3">
                      {LEVELS.map((lvl) => {
                        const isCompleted = gameState.completedLevels.includes(lvl.id);
                        const isCurrent = gameState.currentLevelId === lvl.id;
                        return (
                          <div 
                            key={lvl.id}
                            className={`flex items-center gap-3 p-2.5 rounded-2xl border transition-all ${
                              isCurrent 
                                ? "bg-amber-50/70 border-amber-400/50 shadow-sm scale-[1.02] transform" 
                                : isCompleted 
                                  ? "bg-slate-50/50 border-slate-200/50 opacity-60"
                                  : "bg-transparent border-transparent opacity-40"
                            }`}
                          >
                            <span className={`text-xl w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                              isCompleted 
                                ? "bg-emerald-100 border-emerald-300 text-emerald-500" 
                                : isCurrent 
                                  ? "bg-amber-100 border-amber-400 text-amber-600 animate-pulse"
                                  : "bg-slate-100 border-slate-200 text-slate-400"
                            }`}>
                              {isCompleted ? <Check className="w-4 h-4 font-bold" /> : lvl.illustration}
                            </span>
                            <div className="flex-1">
                              <h5 className={`text-xs font-bold ${isCurrent ? "text-amber-800" : "text-slate-700"}`}>
                                {lvl.title}
                              </h5>
                              <p className="text-[10px] text-slate-400 font-semibold">{lvl.teacherName}</p>
                            </div>
                            {isCurrent && (
                              <span className="text-[9px] bg-orange-500 text-white px-2 py-0.5 rounded-full font-bold animate-pulse">
                                正在拜訪 🎒
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reset button */}
                  <button
                    onClick={handleResetGame}
                    className="w-full py-2.5 bg-white hover:bg-red-50 text-xs text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-200 rounded-2xl transition-all flex items-center justify-center gap-1.5 font-bold shadow-sm"
                    id="reset_game_btn"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    重新開始大冒險
                  </button>

                </div>

                {/* Right Column: Main Quest Screen (2/3) */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* PRIMARY STAGE SCREEN */}
                  <div className={`bg-gradient-to-b ${currentLevel.bgGradient} border border-amber-100 rounded-3xl overflow-hidden shadow-md relative flex flex-col justify-between transition-all duration-700`} style={{ minHeight: "560px" }} id="active_quest_box">
                    
                    {/* Level Visual Header */}
                    <div className="bg-white/85 border-b border-amber-100 p-4 flex justify-between items-center z-10 shadow-sm" id="quest_header">
                      <div className="space-y-0.5">
                        <span className="text-[10px] tracking-widest text-orange-600 font-extrabold uppercase">{currentLevel.subtitle}</span>
                        <h3 className="font-serif font-black text-sm md:text-base text-amber-900">{currentLevel.title}</h3>
                      </div>
                      <span className="text-xs px-3 py-1.5 bg-white border border-amber-200 rounded-full font-bold text-amber-700 flex items-center gap-1.5 shadow-sm">
                        <span>{currentLevel.illustration}</span>
                        {TEACHERS[currentLevel.id]?.location}
                      </span>
                    </div>

                    {/* MAIN STAGE BODY */}
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center relative z-10" id="quest_inner_body">
                      
                      {/* STEP 1: INTRO STORY */}
                      {questStep === "intro" && (
                        <div className="space-y-6 animate-fade-in text-center max-w-xl mx-auto py-4">
                          <div className="text-7xl animate-bounce duration-1000 filter drop-shadow">{currentLevel.illustration}</div>
                          <div className="space-y-1.5">
                            <span className="text-[10px] bg-orange-100 text-orange-600 px-3 py-1 rounded-full border border-orange-200 font-bold uppercase tracking-widest">
                              遇到心靈導師囉！🎒
                            </span>
                            <h4 className="font-serif font-black text-2xl text-amber-900 mt-2">
                              {TEACHERS[currentLevel.id]?.name}
                            </h4>
                            <p className="text-xs text-amber-700 font-bold italic">
                              「{TEACHERS[currentLevel.id]?.role}」
                            </p>
                          </div>

                          <div className="bg-white/90 p-5 rounded-3xl border border-amber-100 text-left relative shadow-sm">
                            <span className="absolute top-2 left-4 text-4xl text-amber-200 font-serif select-none pointer-events-none">“</span>
                            <p className="text-xs md:text-sm leading-relaxed text-slate-600 relative z-10 font-medium">
                              {currentLevel.description}
                            </p>
                          </div>

                          <div className="pt-4">
                            <button
                              onClick={handleStartLevelQuest}
                              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-sm font-black tracking-widest transition-all shadow-md shadow-amber-500/20 flex items-center gap-2 mx-auto hover:scale-105 transform"
                              id="start_level_btn"
                            >
                              上前頂禮，接受好玩大考驗！
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2: STORY DIALOGUE OPTION */}
                      {questStep === "dialogue" && currentNode && (
                        <div className="space-y-6 animate-fade-in max-w-2xl mx-auto py-2">
                          
                          {/* Teacher avatar and balloon bubble */}
                          <div className="flex flex-col md:flex-row items-center gap-5 bg-white/90 p-6 rounded-3xl border border-amber-100 shadow-sm relative">
                            <div className="w-16 h-16 rounded-full bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-4xl shadow-inner shrink-0 animate-pulse">
                              {TEACHERS[currentLevel.id]?.avatar}
                            </div>
                            <div className="space-y-2 text-center md:text-left">
                              <p className="text-xs font-black text-amber-700 flex items-center gap-1 justify-center md:justify-start">
                                <span>🗣️</span> {TEACHERS[currentLevel.id]?.name}問你：
                              </p>
                              <p className="text-xs md:text-sm leading-relaxed text-slate-700 font-bold font-serif">
                                {currentNode.text}
                              </p>
                            </div>
                          </div>

                          {/* Option Feedback */}
                          {lastSelectedFeedback && (
                            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-800 flex items-start gap-2 shadow-sm animate-pulse">
                              <span className="text-lg">📢</span>
                              <p className="font-semibold">{lastSelectedFeedback}</p>
                            </div>
                          )}

                          {/* Options Grid */}
                          <div className="space-y-3 pt-2">
                            <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                              <span>👉</span> 做出你的勇敢抉擇：
                            </p>
                            {currentNode.options.map((opt, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleSelectOption(opt)}
                                className="w-full text-left p-4 bg-white/95 hover:bg-amber-50/20 border-2 border-slate-100 hover:border-amber-400 rounded-2xl text-xs md:text-sm text-slate-700 transition-all flex items-center justify-between gap-4 group shadow-sm"
                              >
                                <span className="font-serif leading-relaxed group-hover:text-amber-800 font-bold">
                                  {opt.text}
                                </span>
                                <ChevronRight className="w-5 h-5 text-amber-500 shrink-0 transition-transform transform group-hover:translate-x-1" />
                              </button>
                            ))}
                          </div>

                        </div>
                      )}

                      {/* STEP 3: AI CHAT SPIRITUAL DISCUSSION */}
                      {questStep === "ai_chat" && (
                        <div className="flex flex-col h-full space-y-4 max-w-3xl mx-auto w-full py-2 animate-fade-in" id="ai_chat_zone">
                          
                          <div className="text-center space-y-1 pb-2 border-b border-amber-100">
                            <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full border border-amber-200 font-extrabold tracking-wider">
                              AI 悄悄話時間 💬
                            </span>
                            <h4 className="font-serif font-black text-base text-amber-900 mt-1">與「{TEACHERS[currentLevel.id]?.name}」聊天</h4>
                            <p className="text-[10px] text-slate-500 font-medium">像寫日記一樣，把你在學校或家裡不開心、生氣、緊張的煩惱告訴老師吧！</p>
                          </div>

                          {/* Scroll chat box container */}
                          <div className="flex-1 bg-white/95 border border-amber-100 rounded-3xl p-4 overflow-y-auto space-y-4 max-h-[280px] min-h-[220px] shadow-inner" id="chat_scroll_box">
                            {chatHistory.map((msg, idx) => (
                              <div 
                                key={idx}
                                className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                              >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg shrink-0 border shadow-sm ${
                                  msg.role === "user" 
                                    ? "bg-amber-100 border-amber-200 text-amber-700" 
                                    : "bg-orange-100 border-orange-200 text-orange-700"
                                }`}>
                                  {msg.role === "user" ? "🧒" : TEACHERS[currentLevel.id]?.avatar}
                                </div>
                                
                                <div className="space-y-1">
                                  <div className={`p-3 rounded-2xl text-xs md:text-sm leading-relaxed shadow-sm ${
                                    msg.role === "user"
                                      ? "bg-amber-500 text-white rounded-tr-none font-bold"
                                      : "bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none font-medium font-serif"
                                  }`}>
                                    {msg.content.split("\n").map((line, lidx) => (
                                      <p key={lidx} className={line.trim() ? "mb-1" : "h-2"}>{line}</p>
                                    ))}
                                  </div>
                                  
                                  {msg.role === "model" && msg.isLocal && (
                                    <span className="text-[9px] text-orange-500/70 block mt-0.5 font-mono font-bold">
                                      ⚡ 心靈魔法模擬引擎啟動中 (本地離線好玩模式)
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}

                            {isAiLoading && (
                              <div className="flex gap-3 mr-auto items-center animate-pulse">
                                <div className="w-8 h-8 rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-lg text-white animate-spin">
                                  🌀
                                </div>
                                <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none text-xs text-slate-500 font-bold">
                                  （老師正在用心傾聽，用神奇魔法為你寫回信喔...）
                                </div>
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>

                          {/* Key Hints */}
                          {aiResponseHint && (
                            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl text-[10px] text-amber-800 flex items-start gap-1.5 animate-fade-in shadow-sm font-semibold">
                              <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                              <p>{aiResponseHint}</p>
                            </div>
                          )}

                          {/* Message input */}
                          <form onSubmit={handleSendChatMessage} className="flex gap-2" id="chat_input_form">
                            <input
                              type="text"
                              value={chatMessage}
                              onChange={(e) => setChatMessage(e.target.value)}
                              placeholder={`對${TEACHERS[currentLevel.id]?.name}說悄悄話...（例：我怕黑、跟朋友吵架、不想寫功課）`}
                              className="flex-1 px-4 py-3 bg-white border border-amber-100 focus:border-amber-400 focus:outline-none rounded-2xl text-xs md:text-sm text-slate-700 font-bold shadow-sm placeholder:text-slate-300"
                              disabled={isAiLoading}
                            />
                            <button
                              type="submit"
                              className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl transition-all flex items-center justify-center disabled:opacity-50 shadow-md shadow-amber-500/10"
                              disabled={!chatMessage.trim() || isAiLoading}
                              id="send_chat_msg_btn"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          </form>

                          {/* Navigation footer */}
                          <div className="pt-2 flex justify-between items-center gap-4">
                            <p className="text-[10px] text-slate-400 font-bold italic">
                              💡 至少跟老師對答一次悄悄話，大師就會給你魔法印章，即可解鎖下一關！
                            </p>
                            
                            {showCompleteLevelBtn && (
                              <button
                                onClick={handleCompleteLevel}
                                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full text-xs font-black tracking-wider flex items-center gap-1.5 shadow-md shadow-emerald-500/20 animate-bounce"
                                id="complete_level_advance_btn"
                              >
                                收下魔法，前進下一關！🎒
                                <Check className="w-4 h-4 font-bold" />
                              </button>
                            )}
                          </div>

                        </div>
                      )}

                      {/* STEP 4: COMPLETE ADVETURE (功德圓滿大結局) */}
                      {questStep === "complete" && (
                        <div className="space-y-6 animate-fade-in text-center max-w-xl mx-auto py-6" id="final_certificate_zone">
                          <div className="text-7xl animate-bounce">✨🏆🦁🏆✨</div>
                          
                          <div className="space-y-1">
                            <span className="text-xs font-black tracking-widest text-orange-600 bg-orange-100 px-3 py-1 rounded-full border border-orange-200">
                              CONGRATULATIONS HEART HERO
                            </span>
                            <h4 className="font-serif font-black text-2xl md:text-3xl text-amber-900 mt-2">
                              超級棒！{childName}小騎士通關圓滿！
                            </h4>
                            <p className="text-xs text-amber-700 font-bold">
                              「心靈魔法大豐收，你現在是最勇敢的愛心騎士囉！」
                            </p>
                          </div>

                          {/* Beautiful Golden Certificate representation */}
                          <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 rounded-3xl border-4 border-double border-amber-400 text-left space-y-4 shadow-md relative">
                            <div className="absolute -top-4 -right-4 w-12 h-12 bg-yellow-400 rounded-full border-2 border-white flex items-center justify-center text-xl shadow rotate-12">
                              🏅
                            </div>
                            <h5 className="font-serif font-black text-amber-800 text-sm border-b border-amber-100 pb-2 flex items-center gap-1">
                              👑 心靈魔法小騎士光榮證書 (Certificate)
                            </h5>
                            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                              <div className="bg-yellow-50 p-2.5 rounded-2xl border border-yellow-200">
                                <p className="text-[10px] text-slate-400 font-bold">💡 智慧魔法星</p>
                                <p className="font-mono font-black text-amber-600 text-lg mt-1">{gameState.wisdom} 分</p>
                              </div>
                              <div className="bg-pink-50 p-2.5 rounded-2xl border border-pink-200">
                                <p className="text-[10px] text-slate-400 font-bold">❤️ 愛心溫度計</p>
                                <p className="font-mono font-black text-rose-600 text-lg mt-1">{gameState.compassion} 分</p>
                              </div>
                              <div className="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200">
                                <p className="text-[10px] text-slate-400 font-bold">👟 行動小飛鞋</p>
                                <p className="font-mono font-black text-emerald-600 text-lg mt-1">{gameState.practice} 分</p>
                              </div>
                            </div>

                            <div className="text-xs leading-relaxed text-slate-600 space-y-2 font-medium">
                              <p>
                                恭喜<strong>「{childName}」</strong>小勇士！你成功拜見了文殊、德雲、海雲、休捨、彌勒和普賢六位神奇的心靈魔法大師。
                              </p>
                              <p className="text-amber-800 font-serif font-bold text-center mt-3 p-2 bg-amber-100/50 rounded-xl border border-amber-200/40">
                                「說到做到！今天回家，就立刻去給爸爸媽媽一個溫暖的擁抱，好不好？這就是你最帥氣的普賢魔法大行動！」
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                              onClick={handleResetGame}
                              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              重新入學大冒險
                            </button>
                            <button
                              onClick={() => {
                                playMagicSound("click", isSoundOn);
                                setActiveTab("proposal");
                                setProposalSubTab("home_mission");
                              }}
                              className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-full font-bold text-xs tracking-wider transition-all shadow-sm"
                            >
                              看看課後小冒險清單
                            </button>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* Ambient info footer */}
                    <div className="bg-white/85 border-t border-amber-100 p-4 flex flex-col sm:flex-row justify-between items-center gap-3 z-10 shadow-inner" id="quest_footer_controls">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                        <span>背景心靈療癒鐘聲與海潮聲已悄悄啟用中 🍃</span>
                      </div>
                      
                      <div className="text-[10px] text-slate-400 font-bold">
                        小勇士冒險成就：已收集到 <strong>{gameState.completedLevels.length} / 6</strong> 個魔法印章
                      </div>
                    </div>

                  </div>

                  {/* Footprint history log box */}
                  <div className="bg-white border border-amber-100 rounded-3xl p-6 shadow-sm" id="quest_logs_section">
                    <h4 className="text-xs font-black text-amber-800 tracking-wider uppercase border-b border-amber-50 pb-2 mb-3 flex items-center gap-1.5">
                      <Scroll className="w-4 h-4 text-amber-600" />
                      小勇士冒險足跡 (Adventure Log)
                    </h4>
                    <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-2" id="logs_container">
                      {gameState.historyLog.map((log, idx) => (
                        <p key={idx} className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5 font-medium">
                          <span className="text-amber-500 mt-0.5">•</span>
                          <span>{log}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Playful kid-friendly footer */}
      <footer className="border-t border-amber-100 bg-white py-8 px-4 text-center mt-12 shadow-inner" id="main_footer_section">
        <div className="max-w-7xl mx-auto space-y-2 text-xs text-slate-500 font-medium">
          <p className="font-serif text-amber-700 font-extrabold text-sm">
            「小朋友，最神奇的魔法，就是你心中那顆亮晶晶、大方的愛心喔！」
          </p>
          <p className="font-mono text-[10px] text-slate-400">
            © 2026 善財童子五十三參 兒童數位改版小組. 結合生命教育與 Gemini 3.5 智慧小精靈對答引擎.
          </p>
        </div>
      </footer>

      {/* Full-screen Celebration & Confetti Particle Overlay */}
      {celebrationOverlay.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm overflow-hidden select-none" id="celebration_fullscreen_overlay">
          
          {/* Confetti Particles Raining Upward */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {celebrationParticles.map((p) => (
              <div
                key={p.id}
                className="absolute text-center animate-float-up pointer-events-none select-none bottom-0"
                style={{
                  left: `${p.left}%`,
                  fontSize: `${p.size}px`,
                  animationDelay: `${p.delay}s`,
                  "--duration": `${p.duration}s`,
                  "--sway-x": `${p.swayX}px`,
                  "--rotate-to": `${p.rotateTo}deg`,
                } as React.CSSProperties}
              >
                {p.char}
              </div>
            ))}
          </div>

          {/* Celebration Card */}
          <div className="bg-gradient-to-br from-yellow-100 via-white to-amber-50 rounded-3xl p-6 md:p-10 border-4 border-yellow-400 text-center shadow-2xl max-w-lg w-full relative animate-pop-celebration animate-rainbow-glow mx-auto animate-rainbow-glow" id="celebration_card">
            
            {/* Top Badge */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-yellow-400 border-4 border-white text-slate-850 px-6 py-2 rounded-full font-black text-xs md:text-sm shadow-md uppercase tracking-wider flex items-center gap-1.5 animate-bounce">
              👑 LEVEL UNLOCKED 👑
            </div>

            {/* Glowing Illustration */}
            <div className="text-6xl md:text-7xl my-4 filter drop-shadow animate-pulse">
              {celebrationOverlay.illustration || "🌟"}
            </div>

            {/* Congratulations Headline */}
            <h3 className="font-serif font-black text-xl md:text-3xl text-amber-900 leading-tight">
              太棒了！「{childName}」小騎士
            </h3>
            
            <p className="text-xs md:text-sm font-black text-orange-600 tracking-wide mt-2">
              🎉 成功解鎖：{celebrationOverlay.levelTitle} 🎉
            </p>

            <div className="my-6 p-4 bg-amber-50/80 rounded-2xl border border-amber-200/50 space-y-2">
              <p className="text-xs text-slate-600 font-bold leading-relaxed">
                你成功完成了與 <strong>{celebrationOverlay.teacherName}</strong> 的悄悄話對答，獲得了大師最珍貴的神奇魔法能量加持！
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="bg-yellow-100/70 p-2.5 rounded-xl border border-yellow-200">
                  <p className="text-[10px] text-yellow-800 font-black">💡 智慧魔法星</p>
                  <p className="font-mono font-black text-amber-700 text-sm mt-0.5">+{celebrationOverlay.gains.wisdom}</p>
                </div>
                <div className="bg-pink-100/70 p-2.5 rounded-xl border border-pink-200">
                  <p className="text-[10px] text-pink-800 font-black">❤️ 愛心溫度計</p>
                  <p className="font-mono font-black text-rose-700 text-sm mt-0.5">+{celebrationOverlay.gains.compassion}</p>
                </div>
                <div className="bg-emerald-100/70 p-2.5 rounded-xl border border-emerald-200">
                  <p className="text-[10px] text-emerald-800 font-black">👟 行動小飛鞋</p>
                  <p className="font-mono font-black text-emerald-700 text-sm mt-0.5">+{celebrationOverlay.gains.practice}</p>
                </div>
              </div>
            </div>

            {/* Action CTA Button */}
            <button
              onClick={handleProceedToNext}
              className="w-full py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-black text-sm md:text-base rounded-full tracking-wider transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              id="celebration_claim_btn"
            >
              <span>收下大師加持，繼續神奇冒險！🎒</span>
              <ArrowRight className="w-5 h-5 animate-pulse" />
            </button>

            <p className="text-[10px] text-slate-400 font-bold mt-3">
              * 魔法能量將永久記錄在你的心靈小勇士證書中！
            </p>

          </div>
        </div>
      )}

    </div>
  );
}
