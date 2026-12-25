function extractDeliveryDetails(message) {
  const text = String(message || '').trim();
  const normalized = text.toLowerCase();
  const details = { date: null, slot: null, line1: null, landmark: null, city: null, pincode: null };

  if (/day after tomorrow|परसों|நாளை மறுநாள்/.test(normalized)) details.date = 'day after tomorrow';
  else if (/\btomorrow\b|\bkal\b|कल|நாளை/.test(normalized)) details.date = 'tomorrow';
  else if (/\btoday\b|\baaj\b|आज|இன்று/.test(normalized)) details.date = 'today';
  else {
    const dateMatch = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    if (dateMatch) details.date = dateMatch[1];
  }

  if (/\bmorning\b|\bsubah\b|सुबह|காலை/.test(normalized)) details.slot = 'morning';
  else if (/\bafternoon\b|\bdopahar\b|दोपहर|மதியம்/.test(normalized)) details.slot = 'afternoon';
  else if (/\bevening\b|\bshaam\b|शाम|மாலை/.test(normalized)) details.slot = 'evening';

  const pin = text.match(/\b[1-9]\d{5}\b/);
  if (pin) details.pincode = pin[0];

  const landmark = text.match(/(?:near|opposite|beside|behind|next to|ke paas|samne|peeche|पास में|के पास|सामने|पीछे|அருகில்|எதிரில்)\s+(.+?)(?=,?\s*(?:city|pincode|pin|शहर|நகரம்|[1-9]\d{5})\b|$)/i);
  if (landmark) details.landmark = landmark[1].replace(/[,.]+$/, '').trim();

  const address = text.match(/(?:new address is|address is|address:|house no\.?|house number|flat no\.?|flat number|मकान नंबर|घर नंबर|पता है|முகவரி|வீட்டு எண்)\s*[:,-]?\s*(.+?)(?=,?\s*(?:near|opposite|beside|behind|next to|landmark|city|pincode|pin|पास में|के पास|सामने|शहर|[1-9]\d{5})\b|$)/i);
  if (address) details.line1 = address[1].replace(/[,.]+$/, '').trim();

  const city = text.match(/(?:,\s*city\s*:?)\s*([a-zA-Z]+(?:\s+[a-zA-Z]+)*?)(?=,|\s+\d{6}\b|$)/i);
  if (city) details.city = city[1].trim();
  return details;
}


module.exports = { extractDeliveryDetails };
