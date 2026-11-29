// Patient-only assistant. It answers from the patient's own result and fixed, reviewed information.
// It does not call an outside AI service, so it gives no advice beyond what is written here: every answer
// points back to the doctor. Voice works in browsers that support speech recognition and speech output.
import { LANG, setLang, stageText } from "/static/patient_lang.js";

const LOCALE = { en: "en-IN", hi: "hi-IN", te: "te-IN", ur: "ur-PK" };

const TXT = {
  en: {
    title: "Ask CystStage", hint: "Type or speak your question", send: "Send", mic: "Speak", stop: "Stop",
    help: "I can tell you about: your stage, what it means, treatment options, your next scan, warning signs, your doctor, your reports, and how to send an update. For any medical decision, please ask your doctor.",
    stage: (s, n) => `Your cyst is at stage ${s}${n ? ` (${n})` : ""}.`,
    means: (m) => `What it means: ${m}`,
    treatment: (o) => o && o.length ? `Options your doctor may consider: ${o.join("; ")}. Your doctor decides which one is right for you.` : "Your doctor will explain the options for your cyst.",
    next: "Please ask your doctor when your next scan should be. Your doctor decides the timing.",
    warn: "Come to your doctor or the nearest hospital sooner if you have fever, severe pain in the upper right belly, yellow skin or eyes, vomiting, or chest pain or breathlessness.",
    doctor: (d) => d ? `Your doctor is ${d}.` : "You are not linked to a doctor yet.",
    reports: (n) => `You have ${n} report${n === 1 ? "" : "s"}. Open My Reports on the home screen to see them.`,
    update: "To send an update, go to 'Send an update to my doctor' on your home screen, choose a file and press Send.",
    hospital: "Hospitals near you are on the map on your home screen.",
    greet: "Hello. How can I help you today?",
    nostage: "There is no result to explain yet. Your doctor will save your assessment here.",
  },
  hi: {
    title: "CystStage से पूछें", hint: "लिखें या बोलें", send: "भेजें", mic: "बोलें", stop: "रोकें",
    help: "मैं इनके बारे में बता सकता हूँ: आपका चरण, उसका मतलब, इलाज के विकल्प, अगला स्कैन, चेतावनी के लक्षण, आपके डॉक्टर, आपकी रिपोर्ट और अपडेट कैसे भेजें। किसी भी चिकित्सा निर्णय के लिए कृपया अपने डॉक्टर से पूछें।",
    stage: (s, n) => `आपकी सिस्ट चरण ${s} पर है${n ? ` (${n})` : ""}।`,
    means: (m) => `इसका मतलब: ${m}`,
    treatment: (o) => o && o.length ? `आपके डॉक्टर इन विकल्पों पर विचार कर सकते हैं: ${o.join("; ")}। कौन सा सही है, यह आपके डॉक्टर तय करेंगे।` : "आपके डॉक्टर आपकी सिस्ट के विकल्प समझाएँगे।",
    next: "अगला स्कैन कब होना चाहिए, यह अपने डॉक्टर से पूछें। समय डॉक्टर तय करेंगे।",
    warn: "बुखार, दाईं ऊपरी पेट में तेज़ दर्द, पीली त्वचा या आँखें, उल्टी, या सीने में दर्द या साँस फूलने पर जल्दी डॉक्टर या नज़दीकी अस्पताल जाएँ।",
    doctor: (d) => d ? `आपके डॉक्टर ${d} हैं।` : "आप अभी किसी डॉक्टर से जुड़े नहीं हैं।",
    reports: (n) => `आपकी ${n} रिपोर्ट हैं। उन्हें देखने के लिए होम स्क्रीन पर मेरी रिपोर्ट खोलें।`,
    update: "अपडेट भेजने के लिए होम स्क्रीन पर 'डॉक्टर को अपडेट भेजें' पर जाएँ, फ़ाइल चुनें और भेजें दबाएँ।",
    hospital: "आपके पास के अस्पताल होम स्क्रीन के नक्शे पर हैं।",
    greet: "नमस्ते। आज मैं आपकी कैसे मदद कर सकता हूँ?",
    nostage: "अभी समझाने के लिए कोई परिणाम नहीं है। आपके डॉक्टर आपकी जाँच यहाँ सहेजेंगे।",
  },
  te: {
    title: "CystStage ను అడగండి", hint: "టైప్ చేయండి లేదా మాట్లాడండి", send: "పంపండి", mic: "మాట్లాడండి", stop: "ఆపు",
    help: "నేను వీటి గురించి చెప్పగలను: మీ దశ, దాని అర్థం, చికిత్స ఎంపికలు, తదుపరి స్కాన్, హెచ్చరిక సంకేతాలు, మీ డాక్టర్, మీ రిపోర్టులు, అప్‌డేట్ ఎలా పంపాలి. ఏ వైద్య నిర్ణయానికైనా దయచేసి మీ డాక్టర్‌ను అడగండి.",
    stage: (s, n) => `మీ సిస్ట్ దశ ${s}${n ? ` (${n})` : ""}.`,
    means: (m) => `దీని అర్థం: ${m}`,
    treatment: (o) => o && o.length ? `మీ డాక్టర్ పరిశీలించే ఎంపికలు: ${o.join("; ")}. మీకు ఏది సరైనదో మీ డాక్టర్ నిర్ణయిస్తారు.` : "మీ సిస్ట్ కోసం ఎంపికలను మీ డాక్టర్ వివరిస్తారు.",
    next: "తదుపరి స్కాన్ ఎప్పుడు చేయాలో మీ డాక్టర్‌ను అడగండి. సమయాన్ని డాక్టర్ నిర్ణయిస్తారు.",
    warn: "జ్వరం, కుడి పై పొట్టలో తీవ్రమైన నొప్పి, పసుపు చర్మం లేదా కళ్ళు, వాంతులు, ఛాతీ నొప్పి లేదా శ్వాస ఇబ్బంది ఉంటే వెంటనే డాక్టర్‌ను లేదా దగ్గరి ఆసుపత్రిని సంప్రదించండి.",
    doctor: (d) => d ? `మీ డాక్టర్ ${d}.` : "మీరు ఇంకా ఏ డాక్టర్‌తోనూ అనుసంధానించబడలేదు.",
    reports: (n) => `మీకు ${n} రిపోర్టులు ఉన్నాయి. చూడటానికి హోమ్ స్క్రీన్‌లో నా రిపోర్టులు తెరవండి.`,
    update: "అప్‌డేట్ పంపడానికి హోమ్ స్క్రీన్‌లో 'డాక్టర్‌కు అప్‌డేట్ పంపండి'కి వెళ్లి, ఫైల్ ఎంచుకుని పంపండి నొక్కండి.",
    hospital: "మీ దగ్గరి ఆసుపత్రులు హోమ్ స్క్రీన్‌లోని మ్యాప్‌లో ఉన్నాయి.",
    greet: "నమస్కారం. ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?",
    nostage: "వివరించడానికి ఇంకా ఫలితం లేదు. మీ డాక్టర్ మీ పరీక్షను ఇక్కడ భద్రపరుస్తారు.",
  },
  ur: {
    title: "CystStage سے پوچھیں", hint: "لکھیں یا بولیں", send: "بھیجیں", mic: "بولیں", stop: "روکیں",
    help: "میں ان کے بارے میں بتا سکتا ہوں: آپ کا مرحلہ، اس کا مطلب، علاج کے اختیارات، اگلا اسکین، خطرے کی علامات، آپ کا ڈاکٹر، آپ کی رپورٹس، اور اپ ڈیٹ کیسے بھیجیں۔ کسی بھی طبی فیصلے کے لیے براہ کرم اپنے ڈاکٹر سے پوچھیں۔",
    stage: (s, n) => `آپ کی سسٹ مرحلہ ${s} میں ہے${n ? ` (${n})` : ""}۔`,
    means: (m) => `اس کا مطلب: ${m}`,
    treatment: (o) => o && o.length ? `آپ کا ڈاکٹر ان اختیارات پر غور کر سکتا ہے: ${o.join("; ")}۔ کون سا درست ہے، یہ آپ کا ڈاکٹر طے کرے گا۔` : "آپ کا ڈاکٹر آپ کی سسٹ کے اختیارات سمجھائے گا۔",
    next: "اگلا اسکین کب ہونا چاہیے، یہ اپنے ڈاکٹر سے پوچھیں۔ وقت ڈاکٹر طے کرے گا۔",
    warn: "بخار، دائیں اوپری پیٹ میں شدید درد، پیلی جلد یا آنکھیں، قے، یا سینے میں درد یا سانس پھولنے پر فوراً ڈاکٹر یا قریبی اسپتال جائیں۔",
    doctor: (d) => d ? `آپ کے ڈاکٹر ${d} ہیں۔` : "آپ ابھی کسی ڈاکٹر سے منسلک نہیں ہیں۔",
    reports: (n) => `آپ کی ${n} رپورٹس ہیں۔ انہیں دیکھنے کے لیے ہوم اسکرین پر میری رپورٹس کھولیں۔`,
    update: "اپ ڈیٹ بھیجنے کے لیے ہوم اسکرین پر 'ڈاکٹر کو اپ ڈیٹ بھیجیں' پر جائیں، فائل چنیں اور بھیجیں دبائیں۔",
    hospital: "آپ کے قریب اسپتال ہوم اسکرین کے نقشے پر ہیں۔",
    greet: "خوش آمدید۔ آج میں آپ کی کیسے مدد کر سکتا ہوں؟",
    nostage: "ابھی سمجھانے کے لیے کوئی نتیجہ نہیں ہے۔ آپ کا ڈاکٹر آپ کا معائنہ یہاں محفوظ کرے گا۔",
  },
};

// words that point to each topic, in each language (matched in lowercase)
const KEYS = {
  stage: ["stage", "what is my cyst", "cyst type", "चरण", "सिस्ट", "దశ", "సిస్ట్", "مرحلہ", "سسٹ"],
  means: ["mean", "meaning", "explain", "मतलब", "अर्थ", "అర్థం", "مطلب"],
  treatment: ["treat", "medicine", "surgery", "option", "इलाज", "दवा", "చికిత్స", "ఎంపిక", "علاج", "دوا"],
  next: ["next scan", "scan", "when", "कब", "स्कैन", "ఎప్పుడు", "స్కాన్", "کب", "اسکین"],
  warn: ["warning", "sign", "emergency", "urgent", "चेतावनी", "लक्षण", "హెచ్చరిక", "خطرے", "علامات"],
  doctor: ["doctor", "डॉक्टर", "డాక్టర్", "ڈاکٹر"],
  reports: ["report", "रिपोर्ट", "రిపోర్ట్", "رپورٹ"],
  update: ["update", "upload", "send", "अपडेट", "అప్‌డేట్", "اپ ڈیٹ", "بھیج"],
  hospital: ["hospital", "map", "near", "अस्पताल", "ఆసుపత్రి", "اسپتال"],
  help: ["help", "what can", "मदद", "సహాయం", "مدد"],
};

let CTX = { stage: null, info: null, options: [], doctor: null, reports: 0 };
let voiceOn = true;

// the patient home passes in the patient's own result; nothing else leaves the page
export function setChatData(d) { CTX = { ...CTX, ...d }; }

function answer(question) {
  const L = TXT[LANG] || TXT.en;
  const q = question.toLowerCase();
  const hit = (topic) => KEYS[topic].some((k) => q.includes(k.toLowerCase()));
  const st = CTX.stage;
  if (hit("help") || !q.trim()) return L.help;
  // questions about the cyst itself need a result; the rest do not
  const name = st ? stageText(st, CTX.info || {}).name : "";
  if (hit("treatment")) return st ? L.treatment(CTX.options) : L.nostage;
  if (hit("means")) return st ? `${L.stage(st, name)} ${L.means(CTX.info && CTX.info.means || "")}` : L.nostage;
  if (hit("stage")) return st ? L.stage(st, name) : L.nostage;
  if (hit("next")) return L.next;
  if (hit("warn")) return L.warn;
  if (hit("doctor")) return L.doctor(CTX.doctor);
  if (hit("reports")) return L.reports(CTX.reports);
  if (hit("update")) return L.update;
  if (hit("hospital")) return L.hospital;
  return L.help;
}

// ---------- voice ----------
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
function speak(text) {
  if (!voiceOn || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LOCALE[LANG] || "en-IN";
  const voices = window.speechSynthesis.getVoices() || [];
  const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(u.lang.slice(0, 2).toLowerCase()));
  if (match) u.voice = match;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}
function listen(onText, onEnd) {
  if (!SR) return null;
  const rec = new SR();
  rec.lang = LOCALE[LANG] || "en-IN";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => onText(e.results[0][0].transcript);
  rec.onend = onEnd;
  rec.onerror = onEnd;
  rec.start();
  return rec;
}

// ---------- panel ----------
export function mountPatientChat(root) {
  if (document.getElementById("chat-fab")) return;
  const L = () => TXT[LANG] || TXT.en;
  const fab = document.createElement("button");
  fab.id = "chat-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Ask CystStage");
  fab.innerHTML = `<span class="chat-fab-ico">💬</span><span class="chat-fab-txt"></span>`;
  const panel = document.createElement("section");
  panel.id = "chat-panel"; panel.setAttribute("aria-label", "Ask CystStage"); panel.hidden = true;
  panel.innerHTML = `
    <header><b class="chat-title"></b>
      <div class="chat-tools"><button type="button" class="chat-speak" aria-label="Spoken replies">🔊</button>
      <button type="button" class="chat-close" aria-label="Close">×</button></div></header>
    <div class="chat-log" aria-live="polite"></div>
    <form class="chat-form">
      <input class="chat-in" autocomplete="off" />
      <button type="button" class="chat-mic"></button>
      <button type="submit" class="chat-send"></button>
    </form>
    <p class="chat-note">Information only. Your doctor makes every medical decision.</p>`;
  document.body.append(fab, panel);

  const log = panel.querySelector(".chat-log"), input = panel.querySelector(".chat-in");
  const say = (who, text) => {
    const m = document.createElement("div");
    m.className = `chat-msg ${who}`; m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  };
  const refresh = () => {
    const t = L();
    fab.querySelector(".chat-fab-txt").textContent = t.title;
    panel.querySelector(".chat-title").textContent = t.title;
    input.placeholder = t.hint;
    panel.querySelector(".chat-send").textContent = t.send;
    panel.querySelector(".chat-mic").textContent = `🎙 ${t.mic}`;
    panel.querySelector(".chat-mic").hidden = !SR;
    panel.querySelector(".chat-note").textContent = "Information only. Your doctor makes every medical decision.";
  };
  refresh();

  const ask = (text) => {
    if (!text.trim()) return;
    say("me", text);
    const reply = answer(text);
    setTimeout(() => { say("bot", reply); speak(reply); }, 350);
  };

  let open = false;
  const show = (on) => {
    open = on;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.toggle("open", on));
    if (!on) setTimeout(() => { if (!open) panel.hidden = true; }, 350);
    if (on && !log.children.length) { const g = L().greet; say("bot", g); speak(g + " " + L().help); }
    if (on) input.focus();
  };
  fab.onclick = () => show(!open);
  panel.querySelector(".chat-close").onclick = () => show(false);
  panel.querySelector(".chat-speak").onclick = (e) => {
    voiceOn = !voiceOn; e.currentTarget.textContent = voiceOn ? "🔊" : "🔈";
    if (!voiceOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };
  panel.querySelector(".chat-form").onsubmit = (e) => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); };

  let rec = null;
  const micBtn = panel.querySelector(".chat-mic");
  micBtn.onclick = () => {
    if (rec) { rec.stop(); return; }
    micBtn.classList.add("rec"); micBtn.textContent = `● ${L().stop}`;
    rec = listen((text) => { input.value = text; ask(text); },
      () => { rec = null; micBtn.classList.remove("rec"); micBtn.textContent = `🎙 ${L().mic}`; });
  };

  // when the patient changes language, the chat follows
  window.addEventListener("pt-lang-change", refresh);
  root.dataset.chat = "mounted";
}

export { setLang };
