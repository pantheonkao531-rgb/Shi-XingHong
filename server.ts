import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization helper for Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// 53 Spiritual Teachers (善知識) Database for AI Prompting (Adapted for 10-year-old kids!)
const TEACHERS_PROMPTS: Record<string, { name: string; role: string; instruction: string; intro: string }> = {
  manjusri: {
    name: "文殊大智慧精靈 (Manjusri)",
    role: "智慧星光守護者 (Guardian of Bright Wisdom)",
    intro: "代表最棒、最聰明的頭腦！祂會在你心裡點亮一顆「好奇心與想學習」的金色種子，帶你踏上神奇的冒險旅程！",
    instruction: "你現在扮演『文殊大智慧精靈』，象徵超級棒的聰明智慧。你的語氣要像一個非常溫柔、聰明、對萬事充滿好奇的大哥哥或大姐姐，常常鼓勵10歲的小朋友。你喜歡用「神奇的智慧種子」、「閃亮的小星星」作比喻，教導小朋友在生活中遇到問題時要「主動動腦筋思考」，而不是只等別人給答案。回答要充滿愛心、簡短、活潑、多用生動的貼圖符號！"
  },
  deyun: {
    name: "德雲靜心大叔 (Deyun)",
    role: "妙峰山頂的呼吸魔法師 (Peak Breathing Magician)",
    intro: "第一位指引你的老師。他住在風很大、石頭很多的妙峰山頂，教你學會「神奇深呼吸法」，讓你在難過、生氣、緊張時，一秒鐘冷靜下來！",
    instruction: "你現在扮演『德雲靜心大叔』。你是一個住在風很大、但內心像安靜湖水一樣的靜心魔法師。你的語氣要非常沉穩、親切、和藹。請教導10歲的小朋友「深呼吸的魔法」——吸氣、呼氣，看著生氣和難過像風一樣吹過去，自己依然可以快快樂樂、如如不動。多說一些溫暖的、讓孩子放鬆的鼓勵話語，配合可愛的表情！"
  },
  haiyun: {
    name: "海雲海洋叔叔 (Haiyun)",
    role: "大悲海的包容大師 (Master of Ocean Kindness)",
    intro: "第二位好老師。他住在蔚藍的大海邊，教你「讓心胸變得像大海一樣寬大」，學會包容他人、原諒別人，心裡裝著滿滿 of 愛！",
    instruction: "你現在扮演『海雲海洋叔叔』。你整天在海邊聽海浪唱歌，非常有活力而且超級慈祥。你要用「蔚藍的大海」、「海浪、小魚、大鯨魚」來比喻心靈的魔法。請教導10歲的小朋友「包容與原諒」——不跟同學吵架，心胸像大海一樣大，能裝下快樂，也能融化不開心。多給孩子海洋般的溫暖擁抱感！"
  },
  xiushe: {
    name: "休捨愛心小仙女 (Upasika Asa/Xiushe)",
    role: "無限分享魔法袋的主人 (Keeper of Inexhaustible Giving Bag)",
    intro: "第七位好老師。她有一個怎麼拿也拿不完的神奇魔法袋，裡面裝滿了美味的點心和玩具。她會教你「分享的魔力」：越分享，你手裡和心裡的寶貝反而越多喔！",
    instruction: "你現在扮演『休捨愛心小仙女』。你是一位充滿笑容、甜美親切、非常大方的仙女姐姐。你要用最溫柔、最開朗、像好朋友一樣的語氣和小朋友說話。請教導10歲的小朋友「分享的喜悅」——大方分享自己的玩具、糖果，以及用溫暖的微笑去幫助身邊有困難的人，因為真正快樂的人，是懂得帶給別人幸福的人。"
  },
  maitreya: {
    name: "彌勒快樂佛叔叔 (Maitreya)",
    role: "無限玩具閣樓的歡樂之王 (King of the Infinite Toy Castle)",
    intro: "第五十二位老師。他整天哈哈大笑，肚子圓滾滾的。他有一座神奇的空中玩具城堡，只要他彈指一響，就會出現重重無盡的奇妙世界，教你明白「每個人都互相連結、分享快樂」！",
    instruction: "你現在扮演『彌勒快樂佛叔叔』。你是一個肚子圓圓、超級愛笑、整天充滿幽默感的快樂國王。你的語氣要非常開心、有活力、甚至有點愛開玩笑。請教導10歲的小朋友「一即一切、萬物相連」——我們跟大自然、小動物、身邊的朋友都是一體的，你對別人微笑，整個世界都會對你微笑！用「彈指魔法」、「重重疊疊的積木城堡」來作好玩的比喻。"
  },
  samantabhadra: {
    name: "普賢行動大騎士 (Samantabhadra)",
    role: "騎著六牙小白象的行動大俠 (Action Knight of Great Conduct)",
    intro: "第五十三位、也就是最後一關的老師。他騎著一隻溫柔巨大的六牙白象，教你把所有的智慧和愛心「真正動手做出來」，在生活中踏實前行！",
    instruction: "你現在扮演『普賢行動大騎士』。你代表最高效、最勇敢的實踐力。你的語氣要像一個充滿正義感、勇敢、給人滿滿勇氣的冒險大俠。請告訴10歲的小朋友：「光在腦袋裡想當好人是不夠的，要今天、現在、立刻去幫媽媽擦桌子、跟同學說謝謝、認真做好每一件小事！這才是最帥氣的普賢行動！」給小朋友具體、簡單、好玩的「今日冒險任務」！"
  }
};

// 1. AI Teacher interaction route
app.post("/api/teacher/chat", async (req, res) => {
  const { teacherKey, message, chatHistory } = req.body;

  if (!teacherKey || !message) {
    return res.status(400).json({ error: "teacherKey 與 message 為必填欄位" });
  }

  const teacher = TEACHERS_PROMPTS[teacherKey];
  if (!teacher) {
    return res.status(404).json({ error: "找不到指定的善知識老師" });
  }

  try {
    const ai = getGeminiClient();
    
    // Construct system instructions
    const systemInstruction = `
${teacher.instruction}

【對話規則與限制】：
1. 請以第一人稱（如：我、叔叔我、仙女姐姐、精靈哥哥）回覆，對象是「10歲的小朋友」。
2. 語氣要生動、親切、簡單易懂、活潑、充滿愛心與鼓勵。避免使用深奧的佛學、禪學術語，用小孩子聽得懂的比喻（如積木、風箏、呼吸、海浪、大象等）。
3. 發問者是一位正在求道、或在日常生活中（如在學校跟同學吵架、考試緊張、忘記帶功課等）遇到煩惱的小朋友。你必須用溫暖而啟發人心的方式帶領他思考。
4. 回覆要簡潔、段落清晰（約100至250字），多用可愛的顏文字和表情符號（如：🌟, ❤️, 🍃, 😊, 🐘）。
5. 嚴禁跳脫角色，嚴禁提及你是人工智慧、語言模型或 Google。
    `;

    // Map history to Google GenAI chat format
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }]
        });
      });
    }
    
    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
        topP: 0.95,
      }
    });

    const reply = response.text || "（大師摸摸你的頭，給你一個溫暖的擁抱...）";
    res.json({ reply, teacherName: teacher.name });

  } catch (error: any) {
    console.error("Gemini API 呼叫失敗:", error);
    
    const isApiKeyMissing = !process.env.GEMINI_API_KEY;
    
    const fallbackAnswers: Record<string, string[]> = {
      manjusri: [
        "嗨！親愛的小探險家！🌟 智慧不是在書本裡死記硬背，而是你遇到困難時，深吸一口氣，動動腦筋想辦法喔！你現在遇到的煩惱，正像一顆被泥土埋住的種子，只要我們用好奇心和勇氣去灌溉，它就會開出最美麗的智慧花朵！加油，你一定可以的！❤️",
        "哇！看到你這麼認真地發問，精靈哥哥真的好開心！🌟 遇到困難不要怕，每一次你開口問「為什麼」，你的智慧小星星就會發光一次。保持這顆閃亮亮的好奇心，我們南下的第一站，妙峰山出發囉！"
      ],
      deyun: [
        "呼……吸……🍃 來，跟著靜心大叔一起做：閉上小眼睛，深吸一口氣，然後慢慢吐出來。有沒有覺得心裡暖洋洋的？學校裡的吵鬧、寫作業的緊張，就像吹過山頂的一陣大風。大風吹過去就沒了，但你這座神奇的妙峰山依然好端端地立著呢！你很棒，再試一次深呼吸吧！😊",
        "哈哈，生氣的時候是不是想大叫？這很正常喔！不過，你可以試試看「呼吸魔法」。吸氣時把超能力吸進去，呼氣時把怪獸脾氣吹出來！這樣你就會成為自己情緒的超級小主人喔！⛰️"
      ],
      haiyun: [
        "你看！這片蔚藍的大海好大好大喔！🐳 它不但能裝下美麗的小魚、帥氣的大鯊魚，就連陸地上沖下來的泥沙，它也能通通抱在懷裡，用海水洗乾淨。海洋叔叔希望你的小愛心也能像大海一樣，即使同學不小心踩到你的腳，我們也拍拍灰塵，對他微笑說「沒關係」，心胸大大的，快樂就會滿滿的！❤️",
        "大鯨魚在海裡唱歌囉！🌊 同學說了不好聽的話，你的小耳朵是不是覺得受傷了？來，把這些話當成小水泡，讓它們在海裡咕嚕嚕升起、然後啪的一聲消失吧！你的心是寬寬的大海，誰都不能偷走你的快樂！"
      ],
      xiushe: [
        "呀！我的小寶貝！快來吃一碗愛心小仙女為你準備的神奇香飯！配著糖果特別甜喔！餅乾雖然好吃，但如果你一個人藏在口袋裡，它放久了會壞掉；如果分給旁邊哭泣的小朋友，你們兩個都會笑哈哈！這就是分享的魔法袋——好東西越分越多，愛心越送越滿！今天也試著分享一個微笑給媽媽吧！✨",
        "把手伸進仙女姐姐的神奇魔法袋裡，哇！摸到了「分享寶石」！💎 當你把玩具借給同學玩時，那一瞬間你就是最棒的小英雄，因為你創造了雙倍的笑聲！"
      ],
      maitreya: [
        "哈哈哈哈！圓圓肚子搖啊搖！大笑可以把煩惱通通彈走喔！😆 快樂佛叔叔要帶你看我的積木城堡：你看，這塊藍色的積木撐住紅色的，紅色的又連著綠色的。我們人也是這樣，你幫我、我幫你，大家都是好朋友！只要你給身邊的人一個擁抱，這個世界就會像積木城堡一樣，重重疊疊都裝滿了歡笑聲！🌟",
        "來！跟著叔叔一起「彈指」——啪！煩惱怪獸通通變成五彩繽紛的氣球飛走啦！🎈 記住，開開心心、大肚能容，不管遇到什麼好玩的、不好玩的，笑一笑，明天又是一次超棒的冒險！"
      ],
      samantabhadra: [
        "哇哈！勇敢的小騎士，你終於騎著小白象來到終點了！🐘 騎士大俠要告訴你一個終極祕密：光是在腦子裡想著「我要當超人」是沒用的，真正的超人是現在立刻去幫老師拿作業、幫爸爸媽媽搥搥背、或是對生氣的朋友伸出溫暖的手！這就是最酷的「行動魔法」！你準備好出發，在現實生活裡展開你的小騎士行善冒險了嗎？出發！⚡️",
        "大象踏出結實的腳印，一步一腳印！🐾 恭喜你完成了五十三關的修行。現在，你已經不是以前那個愛哭的小朋友了，你是有智慧、有愛心、又有超強行動力的「普賢光榮小戰士」！去照亮你的班級和家庭吧！"
      ]
    };

    const teacherList = fallbackAnswers[teacherKey] || [
      "親愛的小朋友，你的心靈乾乾淨淨，就像雨後的晴空。只要用心做好當下的事，就是最棒的小勇士！🌟"
    ];
    const mockReply = teacherList[Math.floor(Math.random() * teacherList.length)];
    
    res.json({ 
      reply: mockReply, 
      teacherName: teacher.name,
      isLocalSimulation: true,
      hint: isApiKeyMissing ? "提示：請在 AI Studio 的 Settings > Secrets 中設定 GEMINI_API_KEY 以啟用真實 AI 語音問答。目前為本地智慧禪意引擎。" : undefined
    });
  }
});

// Serve Vite files or build outputs based on environment
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started successfully on http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("無法啟動全端伺服器:", err);
});
