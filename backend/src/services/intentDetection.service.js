function detectIntent(message) {
  const text = String(message || "")
    .toLowerCase()
    .trim();
  if (!text) return { intent: "UNKNOWN", confidence: 0 };

  if (
    /^(stop|unsubscribe|opt\s*out)$/i.test(text) ||
    /don't message|dont message|मैसेज मत भेजो|बंद करो|நிறுத்து/.test(text)
  ) {
    return { intent: "OPT_OUT", confidence: 1 };
  }
  if (
    /human|agent|representative|customer care|support person|talk to someone|manager|abuse|fraud|complaint|angry|very upset|गाली|शिकायत|इंसान से बात|உதவி பணியாளர்/.test(
      text,
    )
  ) {
    return { intent: "HUMAN_HANDOFF", confidence: 0.95 };
  }
  if (
    /tomorrow|today|later|another day|reschedule|next day|come again|कल|आज|बाद में|अगले दिन|நாளை|இன்று|பிறகு|\bkal\b|baad mein|agle din|phir aana/.test(
      text,
    )
  ) {
    return { intent: "RESCHEDULE", confidence: 0.9 };
  }
  if (
    /wrong address|change address|correct address|new address|address is|पता बदल|गलत पता|नया पता|முகவரி மாற்ற|தவறான முகவரி|address change|pata badal|galat address|naya address/.test(
      text,
    )
  ) {
    return { intent: "ADDRESS_UPDATE", confidence: 0.9 };
  }
  if (
    /landmark|near|opposite|beside|behind|next to|पास में|सामने|पीछे|அருகில்|எதிரில்|ke paas|samne|peeche/.test(
      text,
    )
  ) {
    return { intent: "PROVIDE_LANDMARK", confidence: 0.85 };
  }
  if (
    /prepaid|online payment|pay online|payment link|upi|ऑनलाइन पेमेंट|ऑनलाइन भुगतान|ஆன்லைன் பணம்/.test(
      text,
    )
  ) {
    return { intent: "PREPAID", confidence: 0.9 };
  }
  if (
    /refuse|reject|cancel|don't want|dont want|not interested|नहीं चाहिए|रद्द करो|मना करता|ரத்து செய்|nahi chahiye|cancel karo|nahi lena/.test(
      text,
    )
  ) {
    return { intent: "REFUSE", confidence: 0.85 };
  }
  return { intent: "UNKNOWN", confidence: 0 };
}

module.exports = { detectIntent };
