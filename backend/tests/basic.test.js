const test = require('node:test');
const assert = require('node:assert');
const { maskPII, cleanDetails } = require('../src/services/llm.service');
const { detectIntent } = require('../src/services/intentDetection.service');
const { extractDeliveryDetails } = require('../src/services/messageExtraction.service');

test('maskPII hides phone numbers and emails', () => {
  const out = maskPII('call me on 9876543210 or a@b.com');
  assert.ok(!out.includes('9876543210'));
  assert.ok(!out.includes('a@b.com'));
});

test('maskPII keeps pincode', () => {
  assert.ok(maskPII('my pincode is 560001').includes('560001'));
});

test('STOP is detected as OPT_OUT', () => {
  assert.strictEqual(detectIntent('STOP').intent, 'OPT_OUT');
});

test('Hinglish reschedule request is detected', () => {
  assert.strictEqual(detectIntent('kal delivery kar do').intent, 'RESCHEDULE');
});

test('pincode is extracted', () => {
  assert.strictEqual(extractDeliveryDetails('pincode 560001').pincode, '560001');
});

test('cleanDetails rejects bad LLM output', () => {
  const d = cleanDetails({ pincode: '12', date: 'someday', slot: 'night' });
  assert.deepStrictEqual([d.pincode, d.date, d.slot], [null, null, null]);
});