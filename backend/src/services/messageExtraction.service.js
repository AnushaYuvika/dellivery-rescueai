
function extractDeliveryDetails(message) {
  const text = String(message || '').trim();
  const normalized = text.toLowerCase();

  const details = {
    date: null,
    slot: null,
    line1: null,
    landmark: null,
    city: null,
    pincode: null
  };

  // DATE EXTRACTION
  if (/day after tomorrow|परसों|நாளை மறுநாள்/i.test(normalized)) {
    details.date = 'day after tomorrow';
  } else if (/\btomorrow\b|\bkal\b|कल|நாளை/i.test(normalized)) {
    details.date = 'tomorrow';
  } else if (/\btoday\b|\baaj\b|आज|இன்று/i.test(normalized)) {
    details.date = 'today';
  } else {
    const isoDate = text.match(/\b20\d{2}-\d{2}-\d{2}\b/);

    const numericDate = text.match(
      /\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2})\b/
    );

    const namedDate = text.match(
      /\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(20\d{2})\b/i
    );

    const reverseNamedDate = text.match(
      /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d{2}))?\b/i
    );

    if (isoDate) {
      details.date = isoDate[0];
    } else if (numericDate) {
      const [, day, month, year] = numericDate;
      details.date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    } else if (namedDate) {
      details.date = convertNamedDate(namedDate[1], namedDate[2], namedDate[3]);
    } else if (reverseNamedDate) {
      const year = reverseNamedDate[3] || new Date().getFullYear();
      details.date = convertNamedDate(
        reverseNamedDate[2],
        reverseNamedDate[1],
        year
      );
    }
  }

  // RELATIVE WEEKDAYS
  const weekdays = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6
  };

  const weekdayMatch = normalized.match(
    /\b(?:next|coming|this)?\s*(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/
  );

  if (weekdayMatch && !details.date) {
    const today = new Date(
      new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
    );

    const target = weekdays[weekdayMatch[1]];
    let days = (target - today.getDay() + 7) % 7;

    if (days === 0 || /\bnext\b|\bcoming\b/.test(normalized)) {
      days += 7;
    }

    today.setDate(today.getDate() + days);

    details.date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  // SLOT EXTRACTION
  if (/morning|early morning|subah|सुबह|காலை/i.test(normalized)) {
    details.slot = 'morning';
  } else if (/afternoon|after lunch|dopahar|दोपहर|மதியம்/i.test(normalized)) {
    details.slot = 'afternoon';
  } else if (/evening|shaam|शाम|மாலை/i.test(normalized)) {
    details.slot = 'evening';
  }

  // PINCODE
  const pin = text.match(/\b[1-9]\d{5}\b/);
  if (pin) details.pincode = pin[0];

  // LANDMARK
  const landmark = text.match(
    /(?:near|opposite|beside|behind|next to|ke paas|samne|peeche|पास में|के पास|सामने|पीछे|அருகில்|எதிரில்)\s+(.+?)(?=,?\s*(?:city|pincode|pin|शहर|நகரம்|[1-9]\d{5})\b|$)/i
  );

  if (landmark) {
    details.landmark = landmark[1].replace(/[,.]+$/, '').trim();
  }

  // ADDRESS
  const address = text.match(
    /(?:new address is|address is|address:|house no\.?|house number|flat no\.?|flat number|मकान नंबर|घर नंबर|पता है|முகவரி|வீட்டு எண்)\s*[:,-]?\s*(.+?)(?=,?\s*(?:near|opposite|beside|behind|next to|landmark|city|pincode|pin|पास में|के पास|सामने|शहर|[1-9]\d{5})\b|$)/i
  );

  if (address) {
    details.line1 = address[1].replace(/[,.]+$/, '').trim();
  }

  // CITY
  const city = text.match(
    /(?:,\s*city\s*:?)\s*([a-zA-Z]+(?:\s+[a-zA-Z]+)*?)(?=,|\s+\d{6}\b|$)/i
  );

  if (city) details.city = city[1].trim();

  return details;
}

function convertNamedDate(day, month, year) {
  const months = {
    january: '01', february: '02', march: '03',
    april: '04', may: '05', june: '06',
    july: '07', august: '08', september: '09',
    october: '10', november: '11', december: '12'
  };

  return `${year}-${months[month.toLowerCase()]}-${String(day).padStart(2, '0')}`;
}

module.exports = { extractDeliveryDetails };
