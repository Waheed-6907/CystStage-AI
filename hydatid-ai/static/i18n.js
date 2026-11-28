// Patient-facing language: English, Hindi, Telugu and Urdu. Doctors always see English.
// Translations are plain, short sentences; medical wording should be checked by a clinician who reads each language.
export const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
  { code: "ur", label: "اردو" },
];

const D = {
  en: {
    hello: "Hello", result_sub: "Your latest result", journey: "Your cyst's journey",
    journey_help: "Stages run from left (not yet known) to right (inactive). The highlighted stage is where your cyst is now.",
    what_changed: "What changed", exam_history: "Exam history", may_consider: "What your doctor may consider",
    questions: "Questions to ask your doctor", files: "Your reports and scans", no_files: "Your doctor will add reports and scans here.",
    no_result: "There is no result to show yet. Your doctor will save your assessment here.",
    doc_section: "My doctor and my reports", your_id: "Your ID", my_doctor: "My doctor",
    send_update: "Send an update to my doctor", send_help: "Keep your doctor informed: upload a new report or a follow-up scan.",
    file_label: "File (PDF or image)", type_label: "Type", changed_label: "What has changed? (optional)", send_btn: "Send update",
    from_doctor: "Reports from my doctor", no_from_doctor: "Your doctor has not uploaded a report yet.",
    my_updates: "My updates to my doctor", no_updates: "Nothing sent yet.",
    seen: "seen by doctor", not_seen: "not yet seen",
    popup_title_doctor: "New report from your doctor", popup_open: "Open",
    popup_title_patient: "Update sent", popup_body_ok: "Your doctor has been informed.",
    journey_now: "where your cyst is now", change_since: "Change since last scan",
    questions_list: ["What stage is my cyst, and what does that mean for me day to day?", "Does it need treatment now, or is watching it enough?", "When should my next scan be?", "Which warning signs mean I should come in sooner?"],
    stage_word: "Stage", language: "Language",
  },
  hi: {
    hello: "नमस्ते", result_sub: "आपका ताज़ा परिणाम", journey: "आपकी सिस्ट की स्थिति",
    journey_help: "चरण बाएँ (अभी तय नहीं) से दाएँ (निष्क्रिय) तक जाते हैं। चिह्नित चरण आपकी सिस्ट की वर्तमान स्थिति है।",
    what_changed: "क्या बदला", exam_history: "जाँच का इतिहास", may_consider: "आपके डॉक्टर क्या विचार कर सकते हैं",
    questions: "डॉक्टर से पूछने वाले प्रश्न", files: "आपकी रिपोर्ट और स्कैन", no_files: "आपके डॉक्टर रिपोर्ट और स्कैन यहाँ जोड़ेंगे।",
    no_result: "अभी दिखाने के लिए कोई परिणाम नहीं है। आपके डॉक्टर आपकी जाँच यहाँ सहेजेंगे।",
    doc_section: "मेरे डॉक्टर और मेरी रिपोर्ट", your_id: "आपकी आईडी", my_doctor: "मेरे डॉक्टर",
    send_update: "डॉक्टर को अपडेट भेजें", send_help: "अपने डॉक्टर को सूचित रखें: नई रिपोर्ट या फ़ॉलो-अप स्कैन अपलोड करें।",
    file_label: "फ़ाइल (PDF या इमेज)", type_label: "प्रकार", changed_label: "क्या बदला है? (वैकल्पिक)", send_btn: "अपडेट भेजें",
    from_doctor: "डॉक्टर की रिपोर्ट", no_from_doctor: "आपके डॉक्टर ने अभी तक कोई रिपोर्ट अपलोड नहीं की है।",
    my_updates: "डॉक्टर को मेरे अपडेट", no_updates: "अभी तक कुछ नहीं भेजा।",
    seen: "डॉक्टर ने देखा", not_seen: "अभी तक नहीं देखा",
    popup_title_doctor: "आपके डॉक्टर की नई रिपोर्ट", popup_open: "खोलें",
    popup_title_patient: "अपडेट भेजा गया", popup_body_ok: "आपके डॉक्टर को सूचित कर दिया गया है।",
    journey_now: "आपकी सिस्ट अभी कहाँ है", change_since: "पिछली जाँच से बदलाव",
    questions_list: ["मेरी सिस्ट किस चरण में है, और रोज़मर्रा की ज़िंदगी में इसका क्या मतलब है?", "क्या अभी इलाज ज़रूरी है, या केवल निगरानी काफ़ी है?", "मेरा अगला स्कैन कब होना चाहिए?", "कौन से लक्षण बताते हैं कि मुझे जल्दी आना चाहिए?"],
    stage_word: "चरण", language: "भाषा",
  },
  te: {
    hello: "నమస్కారం", result_sub: "మీ తాజా ఫలితం", journey: "మీ సిస్ట్ ప్రయాణం",
    journey_help: "దశలు ఎడమ (ఇంకా నిర్ధారణ కాలేదు) నుండి కుడి (నిష్క్రియ) వరకు ఉంటాయి. హైలైట్ చేసిన దశ మీ సిస్ట్ ప్రస్తుత స్థితి.",
    what_changed: "ఏమి మారింది", exam_history: "పరీక్షల చరిత్ర", may_consider: "మీ డాక్టర్ పరిశీలించే అంశాలు",
    questions: "డాక్టర్‌ను అడగాల్సిన ప్రశ్నలు", files: "మీ రిపోర్టులు మరియు స్కాన్లు", no_files: "మీ డాక్టర్ ఇక్కడ రిపోర్టులు మరియు స్కాన్లు జోడిస్తారు.",
    no_result: "ఇంకా చూపించడానికి ఫలితం లేదు. మీ డాక్టర్ మీ పరీక్షను ఇక్కడ భద్రపరుస్తారు.",
    doc_section: "నా డాక్టర్ మరియు నా రిపోర్టులు", your_id: "మీ ID", my_doctor: "నా డాక్టర్",
    send_update: "డాక్టర్‌కు అప్‌డేట్ పంపండి", send_help: "మీ డాక్టర్‌కు తెలియజేయండి: కొత్త రిపోర్ట్ లేదా ఫాలో-అప్ స్కాన్ అప్‌లోడ్ చేయండి.",
    file_label: "ఫైల్ (PDF లేదా ఇమేజ్)", type_label: "రకం", changed_label: "ఏమి మారింది? (ఐచ్ఛికం)", send_btn: "అప్‌డేట్ పంపండి",
    from_doctor: "డాక్టర్ రిపోర్టులు", no_from_doctor: "మీ డాక్టర్ ఇంకా ఏ రిపోర్టూ అప్‌లోడ్ చేయలేదు.",
    my_updates: "డాక్టర్‌కు నా అప్‌డేట్లు", no_updates: "ఇంకా ఏమీ పంపలేదు.",
    seen: "డాక్టర్ చూశారు", not_seen: "ఇంకా చూడలేదు",
    popup_title_doctor: "మీ డాక్టర్ నుండి కొత్త రిపోర్ట్", popup_open: "తెరవండి",
    popup_title_patient: "అప్‌డేట్ పంపబడింది", popup_body_ok: "మీ డాక్టర్‌కు తెలియజేయబడింది.",
    journey_now: "మీ సిస్ట్ ఇప్పుడు ఉన్న దశ", change_since: "గత పరీక్ష నుండి మార్పు",
    questions_list: ["నా సిస్ట్ ఏ దశలో ఉంది, రోజువారీ జీవితంలో దీని అర్థం ఏమిటి?", "ఇప్పుడు చికిత్స అవసరమా, లేక పరిశీలన సరిపోతుందా?", "నా తదుపరి స్కాన్ ఎప్పుడు చేయాలి?", "ఏ హెచ్చరిక సంకేతాలు ఉంటే నేను త్వరగా రావాలి?"],
    stage_word: "దశ", language: "భాష",
  },
  ur: {
    hello: "خوش آمدید", result_sub: "آپ کا تازہ ترین نتیجہ", journey: "آپ کی سسٹ کا سفر",
    journey_help: "مراحل بائیں (ابھی معلوم نہیں) سے دائیں (غیر فعال) تک ہیں۔ نمایاں مرحلہ وہ ہے جہاں آپ کی سسٹ اب ہے۔",
    what_changed: "کیا بدلا", exam_history: "معائنے کی تاریخ", may_consider: "آپ کا ڈاکٹر کیا غور کر سکتا ہے",
    questions: "ڈاکٹر سے پوچھنے کے سوالات", files: "آپ کی رپورٹس اور اسکینز", no_files: "آپ کا ڈاکٹر یہاں رپورٹس اور اسکینز شامل کرے گا۔",
    no_result: "ابھی دکھانے کے لیے کوئی نتیجہ نہیں ہے۔ آپ کا ڈاکٹر آپ کا معائنہ یہاں محفوظ کرے گا۔",
    doc_section: "میرا ڈاکٹر اور میری رپورٹس", your_id: "آپ کی آئی ڈی", my_doctor: "میرا ڈاکٹر",
    send_update: "ڈاکٹر کو اپ ڈیٹ بھیجیں", send_help: "اپنے ڈاکٹر کو باخبر رکھیں: نئی رپورٹ یا فالو اپ اسکین اپ لوڈ کریں۔",
    file_label: "فائل (PDF یا تصویر)", type_label: "قسم", changed_label: "کیا تبدیل ہوا ہے؟ (اختیاری)", send_btn: "اپ ڈیٹ بھیجیں",
    from_doctor: "ڈاکٹر کی رپورٹس", no_from_doctor: "آپ کے ڈاکٹر نے ابھی تک کوئی رپورٹ اپ لوڈ نہیں کی۔",
    my_updates: "ڈاکٹر کو میری اپ ڈیٹس", no_updates: "ابھی تک کچھ نہیں بھیجا۔",
    seen: "ڈاکٹر نے دیکھ لیا", not_seen: "ابھی تک نہیں دیکھا",
    popup_title_doctor: "آپ کے ڈاکٹر کی نئی رپورٹ", popup_open: "کھولیں",
    popup_title_patient: "اپ ڈیٹ بھیج دی گئی", popup_body_ok: "آپ کے ڈاکٹر کو اطلاع دے دی گئی ہے۔",
    journey_now: "آپ کی سسٹ اب کہاں ہے", change_since: "پچھلے اسکین کے بعد تبدیلی",
    questions_list: ["میری سسٹ کس مرحلے پر ہے، اور روزمرہ زندگی میں اس کا کیا مطلب ہے؟", "کیا ابھی علاج ضروری ہے، یا صرف نگرانی کافی ہے؟", "میرا اگلا اسکین کب ہونا چاہیے؟", "کون سی علامات ہوں تو مجھے جلد آنا چاہیے؟"],
    stage_word: "مرحلہ", language: "زبان",
  },
};

export let LANG = (typeof localStorage !== "undefined" && localStorage.getItem("pt-lang")) || "en";
if (!D[LANG]) LANG = "en";

export function t(key) {
  const v = (D[LANG] && D[LANG][key]) ?? D.en[key];
  return v === undefined ? key : v;
}

export function setLang(code) {
  if (!D[code]) return;
  LANG = code;
  localStorage.setItem("pt-lang", code);
  document.documentElement.lang = code;
  document.documentElement.dir = code === "ur" ? "rtl" : "ltr";
}

// apply the saved language to the page as soon as it loads
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === "ur" ? "rtl" : "ltr";
