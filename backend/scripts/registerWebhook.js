
require('dotenv').config();

const { registerWebhook } = require('../src/services/tms.service');

async function main() {
  try {
    const webhookUrl = process.env.PUBLIC_WEBHOOK_URL;

    const result = await registerWebhook(webhookUrl);

    console.log('Webhook registered successfully:');
    console.log(result);

  } catch (error) {
    console.error(
      'Webhook registration failed:',
      error.response?.data || error.message
    );

    process.exitCode = 1;
  }
}

main();
