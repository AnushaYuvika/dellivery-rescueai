const languageTemplates = {
  English: {
    welcome:
      "Hello! I can help you with your delivery. What would you like to do?",
    askDate:
      "Which date would you prefer? Please say today, tomorrow, or share a date in YYYY-MM-DD format.",
    askSlot:
      "Which delivery slot would you prefer: morning, afternoon, or evening?",
    askAddress:
      "Please share your complete house number and street address, including the city.",
    askPincode: "Please share your 6-digit pincode.",
    askLandmark: "Please share a nearby landmark.",
    addressUpdated: "Your delivery address has been successfully updated.",
    rescheduled: "Your delivery has been successfully rescheduled.",
    unserviceable:
      "Delivery is not available at this pincode. Please share another serviceable address.",
    serviceabilityFailed:
      "I could not verify delivery serviceability right now. Please try again shortly.",
    askRtoConfirmation:
      "Do you want us to cancel your delivery and return it to the sender? Reply YES or NO.",
    rtoConfirmed: "Your return request has been confirmed.",
    rtoCancelled: "No problem. We will continue with your delivery.",
    optedOut: "You have been opted out of delivery notifications.",
    clarification:
      "Sorry, I could not understand. Could you please explain your request?",
    handoff:
      "I am connecting you with our support team. A team member will take over this conversation.",
    reminder:
      "Just a quick reminder: we are waiting for your reply to help resolve your delivery issue. Reply here whenever you are ready.",
    datePast: "That date has already passed. Please choose a future date.",
    dateRange:
      "Delivery can only be scheduled within the next 3 days. Please choose another date.",
    dateSunday: "Sunday delivery is not available. Please choose another date.",
    dateInvalid: "That date is invalid. Please share a valid date.",
    paymentLink: "You can complete the payment using this secure link:",
    paymentUnavailable:
      "I could not generate a payment link right now. Please contact our support team.",
  },
  Hinglish: {
    welcome:
      "Hello! Main aapki delivery mein help kar sakta hoon. Aap kya karna chahenge?",
    askDate:
      "Aapko delivery kis date par chahiye? Aaj, kal ya YYYY-MM-DD format mein date batayein.",
    askSlot: "Aapko morning, afternoon ya evening mein delivery chahiye?",
    askAddress:
      "Please apna complete house number, street address aur city share karein.",
    askPincode: "Please apna 6-digit pincode share karein.",
    askLandmark: "Please nearby landmark share karein.",
    addressUpdated: "Aapka delivery address successfully update ho gaya hai.",
    rescheduled: "Aapki delivery successfully reschedule ho gayi hai.",
    unserviceable:
      "Is pincode par delivery available nahi hai. Please doosra serviceable address share karein.",
    serviceabilityFailed:
      "Abhi pincode serviceability check nahi ho paaya. Please thodi der baad try karein.",
    askRtoConfirmation:
      "Kya aap delivery cancel karke sender ko return karna chahte hain? YES ya NO reply karein.",
    rtoConfirmed: "Aapki return request confirm ho gayi hai.",
    rtoCancelled: "Theek hai! Hum aapki delivery continue rakhenge.",
    optedOut: "Aap delivery notifications se opt out ho gaye hain.",
    clarification:
      "Sorry, main samajh nahi paaya. Please apni request dobara batayein.",
    handoff:
      "Main aapko support team se connect kar raha hoon. Ab team member aapki conversation handle karega.",
    reminder:
      "Quick reminder: delivery issue resolve karne ke liye aapke reply ka wait hai. Ready hone par yahin reply karein.",
    datePast: "Ye date nikal chuki hai. Please future date choose karein.",
    dateRange:
      "Delivery sirf agle 3 din ke andar schedule ho sakti hai. Please doosri date batayein.",
    dateSunday:
      "Sunday ko delivery available nahi hai. Please doosri date choose karein.",
    dateInvalid: "Ye date valid nahi hai. Please sahi date share karein.",
    paymentLink: "Payment complete karne ke liye ye secure link use karein:",
    paymentUnavailable:
      "Abhi payment link generate nahi ho paaya. Please support team se contact karein.",
  },
  Hindi: {
    welcome:
      "नमस्ते! मैं आपकी डिलीवरी में मदद कर सकता हूँ। आप क्या करना चाहेंगे?",
    askDate:
      "आपको डिलीवरी किस तारीख को चाहिए? आज, कल या YYYY-MM-DD फॉर्मेट में तारीख बताएं।",
    askSlot: "आपको सुबह, दोपहर या शाम में डिलीवरी चाहिए?",
    askAddress: "कृपया अपना पूरा मकान नंबर, सड़क का पता और शहर बताएं।",
    askPincode: "कृपया अपना 6 अंकों का पिनकोड बताएं।",
    askLandmark: "कृपया पास का कोई लैंडमार्क बताएं।",
    addressUpdated: "आपका डिलीवरी पता सफलतापूर्वक अपडेट हो गया है।",
    rescheduled: "आपकी डिलीवरी सफलतापूर्वक रीशेड्यूल हो गई है।",
    unserviceable:
      "इस पिनकोड पर डिलीवरी उपलब्ध नहीं है। कृपया दूसरा पता बताएं।",
    serviceabilityFailed:
      "अभी पिनकोड की उपलब्धता जांच नहीं हो पाई। कृपया थोड़ी देर बाद कोशिश करें।",
    askRtoConfirmation:
      "क्या आप डिलीवरी रद्द करके वापस भेजना चाहते हैं? YES या NO बताएं।",
    rtoConfirmed: "आपकी वापसी की रिक्वेस्ट कन्फर्म हो गई है।",
    rtoCancelled: "ठीक है! आपकी डिलीवरी जारी रहेगी।",
    optedOut: "आपको डिलीवरी नोटिफिकेशन से हटा दिया गया है।",
    clarification: "माफ कीजिए, मैं आपकी बात समझ नहीं पाया। कृपया दोबारा बताएं।",
    handoff:
      "मैं आपको हमारी सपोर्ट टीम से जोड़ रहा हूँ। अब टीम का सदस्य आपकी बातचीत संभालेगा।",
    reminder:
      "यह एक रिमाइंडर है: आपकी डिलीवरी समस्या हल करने के लिए आपके जवाब का इंतज़ार है। तैयार होने पर यहीं जवाब दें।",
    datePast: "यह तारीख निकल चुकी है। कृपया भविष्य की तारीख चुनें।",
    dateRange:
      "डिलीवरी अगले 3 दिनों के भीतर ही शेड्यूल हो सकती है। कृपया दूसरी तारीख बताएं।",
    dateSunday: "रविवार को डिलीवरी उपलब्ध नहीं है। कृपया दूसरी तारीख चुनें।",
    dateInvalid: "यह तारीख सही नहीं है। कृपया मान्य तारीख बताएं।",
    paymentLink: "पेमेंट पूरा करने के लिए इस सुरक्षित लिंक का उपयोग करें:",
    paymentUnavailable:
      "अभी पेमेंट लिंक नहीं बन पाया। कृपया सपोर्ट टीम से संपर्क करें।",
  },
  Tamil: {
    welcome:
      "வணக்கம்! உங்கள் டெலிவரிக்கு உதவுகிறேன். உங்களுக்கு என்ன உதவி வேண்டும்?",
    askDate:
      "எந்த தேதியில் டெலிவரி வேண்டும்? இன்று, நாளை அல்லது YYYY-MM-DD வடிவில் தேதியைச் சொல்லுங்கள்.",
    askSlot: "காலை, மதியம் அல்லது மாலை எந்த நேரத்தில் டெலிவரி வேண்டும்?",
    askAddress: "முழு வீட்டு எண், தெரு முகவரி மற்றும் நகரத்தைப் பகிரவும்.",
    askPincode: "உங்கள் 6 இலக்க அஞ்சல் குறியீட்டைப் பகிரவும்.",
    askLandmark: "அருகிலுள்ள அடையாள இடத்தைப் பகிரவும்.",
    addressUpdated: "உங்கள் டெலிவரி முகவரி வெற்றிகரமாக புதுப்பிக்கப்பட்டது.",
    rescheduled: "உங்கள் டெலிவரி வெற்றிகரமாக மாற்றியமைக்கப்பட்டது.",
    unserviceable:
      "இந்த அஞ்சல் குறியீட்டில் டெலிவரி கிடைக்காது. வேறு முகவரியைப் பகிரவும்.",
    serviceabilityFailed:
      "அஞ்சல் குறியீட்டு சேவையை இப்போது சரிபார்க்க முடியவில்லை. சிறிது நேரம் கழித்து முயற்சிக்கவும்.",
    askRtoConfirmation:
      "டெலிவரியை ரத்து செய்து அனுப்புநருக்கு திருப்பி அனுப்ப வேண்டுமா? YES அல்லது NO என பதிலளிக்கவும்.",
    rtoConfirmed: "உங்கள் திருப்பி அனுப்பும் கோரிக்கை உறுதிப்படுத்தப்பட்டது.",
    rtoCancelled: "சரி! உங்கள் டெலிவரி தொடரும்.",
    optedOut: "டெலிவரி அறிவிப்புகளிலிருந்து நீங்கள் விலக்கப்பட்டுள்ளீர்கள்.",
    clarification:
      "மன்னிக்கவும், உங்கள் கோரிக்கையைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் கூறவும்.",
    handoff:
      "உங்களை எங்கள் ஆதரவு குழுவுடன் இணைக்கிறேன். இனி குழு உறுப்பினர் உரையாடலைத் தொடர்வார்.",
    reminder:
      "நினைவூட்டல்: உங்கள் டெலிவரி சிக்கலைத் தீர்க்க உங்கள் பதிலை எதிர்பார்க்கிறோம். தயாரானதும் இங்கே பதிலளிக்கவும்.",
    datePast: "அந்த தேதி கடந்துவிட்டது. எதிர்கால தேதியைத் தேர்ந்தெடுக்கவும்.",
    dateRange:
      "அடுத்த 3 நாட்களுக்குள் மட்டுமே டெலிவரியை திட்டமிட முடியும். வேறு தேதியைத் தேர்ந்தெடுக்கவும்.",
    dateSunday:
      "ஞாயிற்றுக்கிழமை டெலிவரி கிடைக்காது. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.",
    dateInvalid: "அந்த தேதி செல்லுபடியாகாது. சரியான தேதியைப் பகிரவும்.",
    paymentLink: "பணம் செலுத்த இந்த பாதுகாப்பான இணைப்பைப் பயன்படுத்தவும்:",
    paymentUnavailable:
      "இப்போது பணம் செலுத்தும் இணைப்பை உருவாக்க முடியவில்லை. ஆதரவு குழுவைத் தொடர்புகொள்ளவும்.",
  },
};
function getLocalizedReply(language, key) {
  const lang = languageTemplates[language] ? language : "English";
  return (
    languageTemplates[lang][key] || languageTemplates.English.clarification
  );
}

module.exports = { getLocalizedReply, languageTemplates };
