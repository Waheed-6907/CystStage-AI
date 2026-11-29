// Patient-facing language: English, Hindi, Telugu and Urdu. Doctors always see English.
// These are drafts. Medical wording must be checked by a clinician who reads each language before patients use it.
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
    no_result: "There is no result to show yet. Your doctor will save your assessment here, using the email address you gave them.",
    no_result_sub: "When it appears, you will see your stage in plain language, how it has changed over time, and your reports.",
    doc_section: "My doctor and my reports", your_id: "Your ID", my_doctor: "My doctor",
    send_update: "Send an update to my doctor", send_help: "Keep your doctor informed: upload a new report or a follow-up scan.",
    file_label: "File (PDF or image)", type_label: "Type", changed_label: "What has changed? (optional)", send_btn: "Send update",
    from_doctor: "Reports from my doctor", no_from_doctor: "Your doctor has not uploaded a report yet.",
    my_updates: "My updates to my doctor", no_updates: "Nothing sent yet.",
    seen: "seen by doctor", not_seen: "not yet seen",
    popup_title_doctor: "New report from your doctor", popup_open: "Open",
    popup_title_patient: "Update sent", popup_body_ok: "Your doctor has been informed.",
    change_since: "Change since last scan", stage_word: "Stage", language: "Language",
    questions_list: ["What stage is my cyst, and what does that mean for me day to day?", "Does it need treatment now, or is watching it enough?", "When should my next scan be?", "Which warning signs mean I should come in sooner?"],
    care_team: "Your care team", care_help: "Who to contact about your cyst. Doctors choose what they share.",
    no_doctor_linked: "No doctor is linked to your account yet. Once a doctor saves an assessment with your email, their details appear here.",
    no_phone: "Your doctor has not shared a phone number yet. Use the map to find the hospital and ask at reception.",
    hospital_phone: "Hospital", clinic_phone: "Clinic", email_doctor: "Email",
    last_exam: "Last exam with you", next_step: "What your next step needs",
    next_step_text: "Your stage ({stage}) usually means {need}.", rank_note: "The hospitals on the map are ranked by whether they offer what this needs, then by distance.",
    hospitals_near: "Hospitals near you", finding_location: "Finding your location…", use_location: "Use my location",
    loading_hospitals: "Loading hospitals…", can_deliver: "Can deliver your care", missing: "Missing", your_hospital: "Your doctor's hospital",
    show_on_map: "Show on map", directions: "Directions",
    map_foot: "Capabilities come from a demo directory and must be confirmed with each hospital before you travel. Distances are straight-line. Map data © OpenStreetMap contributors.",
    pdf_report: "PDF report", open_pdf: "Open PDF", unavailable: "unavailable",
    my_qr: "Your QR code", show_to_doctor: "Show this to your doctor", create_qr: "Create your QR code",
    qr_text_has: "Your doctor scans this code to open your summary: your stage, history, treatment options, and the hospitals and doctors near you. The clinician must sign in first, and each look is logged.",
    qr_text_none: "Create a code to show your doctor at a visit. It opens your summary when your doctor signs in.",
    replace_qr: "Replace my code", make_qr: "Create my QR code", copy_link: "Copy link",
    nav_home: "Home", nav_reports: "My Reports", nav_3d: "3D Stages",
    stage_names: { CL: "Undetermined cyst", CE1: "Active cyst, single chamber", CE2: "Active cyst, many small chambers", CE3a: "Transitional cyst, detached membrane", CE3b: "Transitional cyst, solid contents", CE4: "Inactive cyst, solid", CE5: "Inactive cyst, calcified" },
    stage_plain: { CL: "A simple fluid bubble with no sign that it is a hydatid cyst yet.", CE1: "A fluid-filled bubble with a visible double wall, sometimes with floating sand.", CE2: "A cyst with many small pockets inside, like a honeycomb.", CE3a: "The inner lining has peeled off and floats inside, like a water lily.", CE3b: "Thick contents inside the cyst, with the cyst starting to change.", CE4: "The cyst has turned mostly solid and is no longer active.", CE5: "The wall has hardened into a shell of calcium." },
    stage_needs: { CL: "a confirmatory scan", CE1: "albendazole and drainage planning", CE2: "albendazole and drainage planning", CE3a: "albendazole and PAIR or surgery planning", CE3b: "surgery or PAIR planning", CE4: "follow-up imaging", CE5: "follow-up imaging" },
  },
  hi: {
    hello: "नमस्ते", result_sub: "आपका ताज़ा परिणाम", journey: "आपकी सिस्ट की स्थिति",
    journey_help: "चरण बाएँ (अभी तय नहीं) से दाएँ (निष्क्रिय) तक जाते हैं। चिह्नित चरण आपकी सिस्ट की वर्तमान स्थिति है।",
    what_changed: "क्या बदला", exam_history: "जाँच का इतिहास", may_consider: "आपके डॉक्टर क्या विचार कर सकते हैं",
    questions: "डॉक्टर से पूछने वाले प्रश्न", files: "आपकी रिपोर्ट और स्कैन", no_files: "आपके डॉक्टर रिपोर्ट और स्कैन यहाँ जोड़ेंगे।",
    no_result: "अभी दिखाने के लिए कोई परिणाम नहीं है। आपके डॉक्टर आपकी जाँच यहाँ सहेजेंगे।",
    no_result_sub: "जब परिणाम आएगा, तो आप अपना चरण सरल भाषा में, समय के साथ बदलाव और अपनी रिपोर्ट देख पाएँगे।",
    doc_section: "मेरे डॉक्टर और मेरी रिपोर्ट", your_id: "आपकी आईडी", my_doctor: "मेरे डॉक्टर",
    send_update: "डॉक्टर को अपडेट भेजें", send_help: "अपने डॉक्टर को सूचित रखें: नई रिपोर्ट या फ़ॉलो-अप स्कैन अपलोड करें।",
    file_label: "फ़ाइल (PDF या इमेज)", type_label: "प्रकार", changed_label: "क्या बदला है? (वैकल्पिक)", send_btn: "अपडेट भेजें",
    from_doctor: "डॉक्टर की रिपोर्ट", no_from_doctor: "आपके डॉक्टर ने अभी तक कोई रिपोर्ट अपलोड नहीं की है।",
    my_updates: "डॉक्टर को मेरे अपडेट", no_updates: "अभी तक कुछ नहीं भेजा।",
    seen: "डॉक्टर ने देखा", not_seen: "अभी तक नहीं देखा",
    popup_title_doctor: "आपके डॉक्टर की नई रिपोर्ट", popup_open: "खोलें",
    popup_title_patient: "अपडेट भेजा गया", popup_body_ok: "आपके डॉक्टर को सूचित कर दिया गया है।",
    change_since: "पिछली जाँच से बदलाव", stage_word: "चरण", language: "भाषा",
    questions_list: ["मेरी सिस्ट किस चरण में है, और रोज़मर्रा की ज़िंदगी में इसका क्या मतलब है?", "क्या अभी इलाज ज़रूरी है, या केवल निगरानी काफ़ी है?", "मेरा अगला स्कैन कब होना चाहिए?", "कौन से लक्षण बताते हैं कि मुझे जल्दी आना चाहिए?"],
    care_team: "आपकी देखभाल टीम", care_help: "अपनी सिस्ट के बारे में किससे संपर्क करें। डॉक्टर तय करते हैं कि क्या साझा करना है।",
    no_doctor_linked: "आपके खाते से अभी कोई डॉक्टर नहीं जुड़ा है। जब कोई डॉक्टर आपके ईमेल से जाँच सहेजेगा, तो उनकी जानकारी यहाँ दिखेगी।",
    no_phone: "आपके डॉक्टर ने अभी फ़ोन नंबर साझा नहीं किया है। अस्पताल ढूँढने के लिए नक्शा देखें और रिसेप्शन पर पूछें।",
    hospital_phone: "अस्पताल", clinic_phone: "क्लिनिक", email_doctor: "ईमेल",
    last_exam: "आपके साथ पिछली जाँच", next_step: "आपके अगले कदम के लिए क्या चाहिए",
    next_step_text: "आपका चरण ({stage}) आम तौर पर {need} की ओर इशारा करता है।", rank_note: "नक्शे पर अस्पताल इस आधार पर क्रम में हैं कि वे यह ज़रूरत पूरी कर सकते हैं या नहीं, फिर दूरी से।",
    hospitals_near: "आपके पास के अस्पताल", finding_location: "आपका स्थान ढूँढा जा रहा है…", use_location: "मेरा स्थान उपयोग करें",
    loading_hospitals: "अस्पताल लोड हो रहे हैं…", can_deliver: "आपका इलाज कर सकते हैं", missing: "कमी", your_hospital: "आपके डॉक्टर का अस्पताल",
    show_on_map: "नक्शे पर दिखाएँ", directions: "रास्ता",
    map_foot: "सुविधाएँ एक डेमो सूची से हैं और यात्रा से पहले हर अस्पताल से पुष्टि करें। दूरी सीधी रेखा में है। नक्शा डेटा © OpenStreetMap योगदानकर्ता।",
    pdf_report: "PDF रिपोर्ट", open_pdf: "PDF खोलें", unavailable: "उपलब्ध नहीं",
    my_qr: "आपका QR कोड", show_to_doctor: "यह अपने डॉक्टर को दिखाएँ", create_qr: "अपना QR कोड बनाएँ",
    qr_text_has: "आपके डॉक्टर इस कोड को स्कैन करके आपका सार खोलते हैं: आपका चरण, इतिहास, इलाज के विकल्प, और पास के अस्पताल व डॉक्टर। डॉक्टर को पहले साइन इन करना होता है, और हर बार देखा जाना दर्ज होता है।",
    qr_text_none: "किसी विज़िट में डॉक्टर को दिखाने के लिए कोड बनाएँ। डॉक्टर साइन इन करेंगे तो यह आपका सार खोलेगा।",
    replace_qr: "मेरा कोड बदलें", make_qr: "मेरा QR कोड बनाएँ", copy_link: "लिंक कॉपी करें",
    nav_home: "होम", nav_reports: "मेरी रिपोर्ट", nav_3d: "3D चरण",
    stage_names: { CL: "अनिश्चित सिस्ट", CE1: "सक्रिय सिस्ट, एक कक्ष", CE2: "सक्रिय सिस्ट, कई छोटे कक्ष", CE3a: "संक्रमणकालीन सिस्ट, झिल्ली अलग", CE3b: "संक्रमणकालीन सिस्ट, ठोस सामग्री", CE4: "निष्क्रिय सिस्ट, ठोस", CE5: "निष्क्रिय सिस्ट, कैल्शियम युक्त" },
    stage_plain: { CL: "एक साधारण तरल का बुलबुला, जिसमें अभी तक हाइडेटिड सिस्ट का कोई संकेत नहीं है।", CE1: "तरल से भरा बुलबुला, जिसकी दोहरी दीवार दिखती है, कभी-कभी तैरती रेत के साथ।", CE2: "अंदर कई छोटे कक्षों वाली सिस्ट, शहद के छत्ते जैसी।", CE3a: "अंदर की परत उखड़कर तैरती है, जैसे वॉटर-लिली।", CE3b: "सिस्ट के अंदर गाढ़ी सामग्री, और सिस्ट बदलना शुरू कर रही है।", CE4: "सिस्ट ज़्यादातर ठोस हो गई है और अब सक्रिय नहीं है।", CE5: "दीवार कैल्शियम के खोल में सख्त हो गई है।" },
    stage_needs: { CL: "पुष्टि के लिए स्कैन", CE1: "एल्बेंडाज़ोल और ड्रेनेज की योजना", CE2: "एल्बेंडाज़ोल और ड्रेनेज की योजना", CE3a: "एल्बेंडाज़ोल और PAIR या सर्जरी की योजना", CE3b: "सर्जरी या PAIR की योजना", CE4: "फ़ॉलो-अप इमेजिंग", CE5: "फ़ॉलो-अप इमेजिंग" },
  },
  te: {
    hello: "నమస్కారం", result_sub: "మీ తాజా ఫలితం", journey: "మీ సిస్ట్ ప్రయాణం",
    journey_help: "దశలు ఎడమ (ఇంకా నిర్ధారణ కాలేదు) నుండి కుడి (నిష్క్రియ) వరకు ఉంటాయి. హైలైట్ చేసిన దశ మీ సిస్ట్ ప్రస్తుత స్థితి.",
    what_changed: "ఏమి మారింది", exam_history: "పరీక్షల చరిత్ర", may_consider: "మీ డాక్టర్ పరిశీలించే అంశాలు",
    questions: "డాక్టర్‌ను అడగాల్సిన ప్రశ్నలు", files: "మీ రిపోర్టులు మరియు స్కాన్లు", no_files: "మీ డాక్టర్ ఇక్కడ రిపోర్టులు మరియు స్కాన్లు జోడిస్తారు.",
    no_result: "ఇంకా చూపించడానికి ఫలితం లేదు. మీ డాక్టర్ మీ పరీక్షను ఇక్కడ భద్రపరుస్తారు.",
    no_result_sub: "అది వచ్చినప్పుడు, మీ దశను సరళ భాషలో, కాలక్రమేణా మార్పులు మరియు మీ రిపోర్టులను చూడగలరు.",
    doc_section: "నా డాక్టర్ మరియు నా రిపోర్టులు", your_id: "మీ ID", my_doctor: "నా డాక్టర్",
    send_update: "డాక్టర్‌కు అప్‌డేట్ పంపండి", send_help: "మీ డాక్టర్‌కు తెలియజేయండి: కొత్త రిపోర్ట్ లేదా ఫాలో-అప్ స్కాన్ అప్‌లోడ్ చేయండి.",
    file_label: "ఫైల్ (PDF లేదా ఇమేజ్)", type_label: "రకం", changed_label: "ఏమి మారింది? (ఐచ్ఛికం)", send_btn: "అప్‌డేట్ పంపండి",
    from_doctor: "డాక్టర్ రిపోర్టులు", no_from_doctor: "మీ డాక్టర్ ఇంకా ఏ రిపోర్టూ అప్‌లోడ్ చేయలేదు.",
    my_updates: "డాక్టర్‌కు నా అప్‌డేట్లు", no_updates: "ఇంకా ఏమీ పంపలేదు.",
    seen: "డాక్టర్ చూశారు", not_seen: "ఇంకా చూడలేదు",
    popup_title_doctor: "మీ డాక్టర్ నుండి కొత్త రిపోర్ట్", popup_open: "తెరవండి",
    popup_title_patient: "అప్‌డేట్ పంపబడింది", popup_body_ok: "మీ డాక్టర్‌కు తెలియజేయబడింది.",
    change_since: "గత పరీక్ష నుండి మార్పు", stage_word: "దశ", language: "భాష",
    questions_list: ["నా సిస్ట్ ఏ దశలో ఉంది, రోజువారీ జీవితంలో దీని అర్థం ఏమిటి?", "ఇప్పుడు చికిత్స అవసరమా, లేక పరిశీలన సరిపోతుందా?", "నా తదుపరి స్కాన్ ఎప్పుడు చేయాలి?", "ఏ హెచ్చరిక సంకేతాలు ఉంటే నేను త్వరగా రావాలి?"],
    care_team: "మీ సంరక్షణ బృందం", care_help: "మీ సిస్ట్ గురించి ఎవరిని సంప్రదించాలి. ఏమి పంచుకోవాలో డాక్టర్లు నిర్ణయిస్తారు.",
    no_doctor_linked: "మీ ఖాతాకు ఇంకా డాక్టర్ అనుసంధానం కాలేదు. ఒక డాక్టర్ మీ ఇమెయిల్‌తో పరీక్ష సేవ్ చేసిన తర్వాత, వారి వివరాలు ఇక్కడ కనిపిస్తాయి.",
    no_phone: "మీ డాక్టర్ ఇంకా ఫోన్ నంబర్ పంచుకోలేదు. ఆసుపత్రిని కనుగొనడానికి మ్యాప్ చూసి రిసెప్షన్‌లో అడగండి.",
    hospital_phone: "ఆసుపత్రి", clinic_phone: "క్లినిక్", email_doctor: "ఇమెయిల్",
    last_exam: "మీతో చివరి పరీక్ష", next_step: "మీ తదుపరి దశకు ఏమి కావాలి",
    next_step_text: "మీ దశ ({stage}) సాధారణంగా {need} అని అర్థం.", rank_note: "మ్యాప్‌లోని ఆసుపత్రులు ఇది అందించగలవో లేదో, తరువాత దూరాన్ని బట్టి వరుసలో ఉన్నాయి.",
    hospitals_near: "మీ దగ్గరి ఆసుపత్రులు", finding_location: "మీ స్థానాన్ని కనుగొంటోంది…", use_location: "నా స్థానాన్ని ఉపయోగించండి",
    loading_hospitals: "ఆసుపత్రులు లోడ్ అవుతున్నాయి…", can_deliver: "మీ సంరక్షణ అందించగలవు", missing: "లేదు", your_hospital: "మీ డాక్టర్ ఆసుపత్రి",
    show_on_map: "మ్యాప్‌లో చూపించు", directions: "దారి",
    map_foot: "సామర్థ్యాలు ఒక డెమో డైరెక్టరీ నుండి వచ్చాయి; ప్రయాణానికి ముందు ప్రతి ఆసుపత్రితో నిర్ధారించండి. దూరాలు నేరుగా ఉన్న రేఖ ప్రకారం. మ్యాప్ డేటా © OpenStreetMap contributors.",
    pdf_report: "PDF రిపోర్ట్", open_pdf: "PDF తెరవండి", unavailable: "అందుబాటులో లేదు",
    my_qr: "మీ QR కోడ్", show_to_doctor: "దీన్ని మీ డాక్టర్‌కు చూపించండి", create_qr: "మీ QR కోడ్ సృష్టించండి",
    qr_text_has: "మీ డాక్టర్ ఈ కోడ్ స్కాన్ చేసి మీ సారాంశం తెరుస్తారు: మీ దశ, చరిత్ర, చికిత్స ఎంపికలు, దగ్గరి ఆసుపత్రులు మరియు డాక్టర్లు. డాక్టర్ ముందుగా సైన్ ఇన్ కావాలి, ప్రతి వీక్షణ నమోదు అవుతుంది.",
    qr_text_none: "సందర్శనలో మీ డాక్టర్‌కు చూపించడానికి కోడ్ సృష్టించండి. డాక్టర్ సైన్ ఇన్ చేసినప్పుడు ఇది మీ సారాంశం తెరుస్తుంది.",
    replace_qr: "నా కోడ్‌ను మార్చండి", make_qr: "నా QR కోడ్ సృష్టించండి", copy_link: "లింక్ కాపీ చేయండి",
    nav_home: "హోమ్", nav_reports: "నా రిపోర్టులు", nav_3d: "3D దశలు",
    stage_names: { CL: "నిర్ధారణ కాని సిస్ట్", CE1: "చురుకైన సిస్ట్, ఒక గది", CE2: "చురుకైన సిస్ట్, అనేక చిన్న గదులు", CE3a: "పరివర్తన సిస్ట్, పొర వేరైంది", CE3b: "పరివర్తన సిస్ట్, ఘన పదార్థం", CE4: "నిష్క్రియ సిస్ట్, ఘనం", CE5: "నిష్క్రియ సిస్ట్, కాల్సిఫైడ్" },
    stage_plain: { CL: "సాధారణ ద్రవం బుడగ; ఇది హైడాటిడ్ సిస్ట్ అని ఇంకా సూచన లేదు.", CE1: "ద్రవంతో నిండిన బుడగ, కనిపించే రెండు గోడలతో, కొన్నిసార్లు తేలే ఇసుకతో.", CE2: "లోపల అనేక చిన్న గదులు ఉన్న సిస్ట్, తేనెగూడులా.", CE3a: "లోపలి పొర ఊడిపోయి నీటి-కలువ పువ్వులా తేలుతుంది.", CE3b: "సిస్ట్ లోపల గట్టి పదార్థం, సిస్ట్ మారడం మొదలైంది.", CE4: "సిస్ట్ ఎక్కువగా ఘనంగా మారి ఇక చురుకుగా లేదు.", CE5: "గోడ కాల్షియం పొరగా గట్టిపడింది." },
    stage_needs: { CL: "నిర్ధారణ స్కాన్", CE1: "ఆల్బెండజోల్ మరియు డ్రైనేజ్ ప్రణాళిక", CE2: "ఆల్బెండజోల్ మరియు డ్రైనేజ్ ప్రణాళిక", CE3a: "ఆల్బెండజోల్ మరియు PAIR లేదా సర్జరీ ప్రణాళిక", CE3b: "సర్జరీ లేదా PAIR ప్రణాళిక", CE4: "ఫాలో-అప్ ఇమేజింగ్", CE5: "ఫాలో-అప్ ఇమేజింగ్" },
  },
  ur: {
    hello: "خوش آمدید", result_sub: "آپ کا تازہ ترین نتیجہ", journey: "آپ کی سسٹ کا سفر",
    journey_help: "مراحل بائیں (ابھی معلوم نہیں) سے دائیں (غیر فعال) تک ہیں۔ نمایاں مرحلہ وہ ہے جہاں آپ کی سسٹ اب ہے۔",
    what_changed: "کیا بدلا", exam_history: "معائنے کی تاریخ", may_consider: "آپ کا ڈاکٹر کیا غور کر سکتا ہے",
    questions: "ڈاکٹر سے پوچھنے کے سوالات", files: "آپ کی رپورٹس اور اسکینز", no_files: "آپ کا ڈاکٹر یہاں رپورٹس اور اسکینز شامل کرے گا۔",
    no_result: "ابھی دکھانے کے لیے کوئی نتیجہ نہیں ہے۔ آپ کا ڈاکٹر آپ کا معائنہ یہاں محفوظ کرے گا۔",
    no_result_sub: "جب نتیجہ آئے گا تو آپ اپنا مرحلہ سادہ زبان میں، وقت کے ساتھ تبدیلیاں اور اپنی رپورٹس دیکھ سکیں گے۔",
    doc_section: "میرا ڈاکٹر اور میری رپورٹس", your_id: "آپ کی آئی ڈی", my_doctor: "میرا ڈاکٹر",
    send_update: "ڈاکٹر کو اپ ڈیٹ بھیجیں", send_help: "اپنے ڈاکٹر کو باخبر رکھیں: نئی رپورٹ یا فالو اپ اسکین اپ لوڈ کریں۔",
    file_label: "فائل (PDF یا تصویر)", type_label: "قسم", changed_label: "کیا تبدیل ہوا ہے؟ (اختیاری)", send_btn: "اپ ڈیٹ بھیجیں",
    from_doctor: "ڈاکٹر کی رپورٹس", no_from_doctor: "آپ کے ڈاکٹر نے ابھی تک کوئی رپورٹ اپ لوڈ نہیں کی۔",
    my_updates: "ڈاکٹر کو میری اپ ڈیٹس", no_updates: "ابھی تک کچھ نہیں بھیجا۔",
    seen: "ڈاکٹر نے دیکھ لیا", not_seen: "ابھی تک نہیں دیکھا",
    popup_title_doctor: "آپ کے ڈاکٹر کی نئی رپورٹ", popup_open: "کھولیں",
    popup_title_patient: "اپ ڈیٹ بھیج دی گئی", popup_body_ok: "آپ کے ڈاکٹر کو اطلاع دے دی گئی ہے۔",
    change_since: "پچھلے اسکین کے بعد تبدیلی", stage_word: "مرحلہ", language: "زبان",
    questions_list: ["میری سسٹ کس مرحلے پر ہے، اور روزمرہ زندگی میں اس کا کیا مطلب ہے؟", "کیا ابھی علاج ضروری ہے، یا صرف نگرانی کافی ہے؟", "میرا اگلا اسکین کب ہونا چاہیے؟", "کون سی علامات ہوں تو مجھے جلد آنا چاہیے؟"],
    care_team: "آپ کی دیکھ بھال ٹیم", care_help: "اپنی سسٹ کے بارے میں کس سے رابطہ کریں۔ ڈاکٹر طے کرتے ہیں کہ کیا شیئر کرنا ہے۔",
    no_doctor_linked: "آپ کے اکاؤنٹ سے ابھی کوئی ڈاکٹر منسلک نہیں ہے۔ جب کوئی ڈاکٹر آپ کے ای میل سے معائنہ محفوظ کرے گا تو ان کی تفصیلات یہاں نظر آئیں گی۔",
    no_phone: "آپ کے ڈاکٹر نے ابھی فون نمبر شیئر نہیں کیا۔ اسپتال تلاش کرنے کے لیے نقشہ دیکھیں اور استقبالیہ پر پوچھیں۔",
    hospital_phone: "اسپتال", clinic_phone: "کلینک", email_doctor: "ای میل",
    last_exam: "آپ کے ساتھ آخری معائنہ", next_step: "آپ کے اگلے قدم کے لیے کیا درکار ہے",
    next_step_text: "آپ کا مرحلہ ({stage}) عام طور پر {need} کی طرف اشارہ کرتا ہے۔", rank_note: "نقشے پر اسپتال اس بنیاد پر ترتیب میں ہیں کہ وہ یہ ضرورت پوری کر سکتے ہیں یا نہیں، پھر فاصلے سے۔",
    hospitals_near: "آپ کے قریب اسپتال", finding_location: "آپ کا مقام تلاش ہو رہا ہے…", use_location: "میرا مقام استعمال کریں",
    loading_hospitals: "اسپتال لوڈ ہو رہے ہیں…", can_deliver: "آپ کا علاج کر سکتے ہیں", missing: "کمی", your_hospital: "آپ کے ڈاکٹر کا اسپتال",
    show_on_map: "نقشے پر دکھائیں", directions: "راستہ",
    map_foot: "سہولیات ایک ڈیمو فہرست سے ہیں؛ سفر سے پہلے ہر اسپتال سے تصدیق کریں۔ فاصلے سیدھی لکیر میں ہیں۔ نقشے کا ڈیٹا © OpenStreetMap contributors۔",
    pdf_report: "PDF رپورٹ", open_pdf: "PDF کھولیں", unavailable: "دستیاب نہیں",
    my_qr: "آپ کا QR کوڈ", show_to_doctor: "یہ اپنے ڈاکٹر کو دکھائیں", create_qr: "اپنا QR کوڈ بنائیں",
    qr_text_has: "آپ کا ڈاکٹر یہ کوڈ اسکین کر کے آپ کا خلاصہ کھولتا ہے: آپ کا مرحلہ، تاریخ، علاج کے اختیارات، اور قریبی اسپتال اور ڈاکٹر۔ ڈاکٹر کو پہلے سائن ان کرنا ہوتا ہے، اور ہر بار دیکھنا درج ہوتا ہے۔",
    qr_text_none: "کسی ملاقات میں ڈاکٹر کو دکھانے کے لیے کوڈ بنائیں۔ ڈاکٹر سائن ان کریں گے تو یہ آپ کا خلاصہ کھولے گا۔",
    replace_qr: "میرا کوڈ بدلیں", make_qr: "میرا QR کوڈ بنائیں", copy_link: "لنک کاپی کریں",
    nav_home: "ہوم", nav_reports: "میری رپورٹس", nav_3d: "3D مراحل",
    stage_names: { CL: "غیر یقینی سسٹ", CE1: "فعال سسٹ، ایک خانہ", CE2: "فعال سسٹ، کئی چھوٹے خانے", CE3a: "عبوری سسٹ، جھلی الگ", CE3b: "عبوری سسٹ، ٹھوس مواد", CE4: "غیر فعال سسٹ، ٹھوس", CE5: "غیر فعال سسٹ، کیلشیم والی" },
    stage_plain: { CL: "ایک سادہ سیال کا بلبلہ، جس میں ابھی تک ہائیڈاٹڈ سسٹ کی کوئی علامت نہیں۔", CE1: "سیال سے بھرا بلبلہ، جس کی دہری دیوار نظر آتی ہے، کبھی کبھی تیرتی ریت کے ساتھ۔", CE2: "اندر کئی چھوٹے خانوں والی سسٹ، شہد کے چھتے کی طرح۔", CE3a: "اندر کی تہہ اکھڑ کر تیرتی ہے، جیسے واٹر لِلی۔", CE3b: "سسٹ کے اندر گاڑھا مواد، اور سسٹ بدلنا شروع ہو رہی ہے۔", CE4: "سسٹ زیادہ تر ٹھوس ہو گئی ہے اور اب فعال نہیں۔", CE5: "دیوار کیلشیم کے خول میں سخت ہو گئی ہے۔" },
    stage_needs: { CL: "تصدیق کے لیے اسکین", CE1: "البینڈازول اور ڈرینیج کی منصوبہ بندی", CE2: "البینڈازول اور ڈرینیج کی منصوبہ بندی", CE3a: "البینڈازول اور PAIR یا سرجری کی منصوبہ بندی", CE3b: "سرجری یا PAIR کی منصوبہ بندی", CE4: "فالو اپ امیجنگ", CE5: "فالو اپ امیجنگ" },
  },
};

export let LANG = (typeof localStorage !== "undefined" && localStorage.getItem("pt-lang")) || "en";
if (!D[LANG]) LANG = "en";

// text in the chosen language, falling back to English
export function t(key) {
  const v = (D[LANG] && D[LANG][key]) ?? D.en[key];
  return v === undefined ? key : v;
}

// fill {placeholders} in a translated sentence
export function tf(key, vars = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}

// stage name and plain-language text in the chosen language (falls back to the server's English)
export function stageText(st, fallback = {}) {
  const names = t("stage_names"), plain = t("stage_plain"), needs = t("stage_needs");
  return { name: (names && names[st]) || fallback.name || st, plain: (plain && plain[st]) || fallback.plain || "", need: (needs && needs[st]) || "" };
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
