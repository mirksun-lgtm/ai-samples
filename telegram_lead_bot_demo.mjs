// Demo: Telegram lead-capture bot (Node.js 18+, no dependencies).
// Sends every new lead (name + phone) to the admin chat and appends it to leads.csv.
// Run: BOT_TOKEN=123456:ABC node telegram_lead_bot_demo.mjs

import { appendFileSync } from 'node:fs';

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error('Set BOT_TOKEN first: BOT_TOKEN=123456:ABC node telegram_lead_bot_demo.mjs');
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;
const sessions = new Map(); // chatId -> { name }

async function api(method, params) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params || {}),
  });
  return res.json();
}

async function send(chatId, text, extra = {}) {
  await api('sendMessage', { chat_id: chatId, text, ...extra });
}

let offset = 0;

async function handle(update) {
  const msg = update.message;
  if (!msg || !msg.text) return;
  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text === '/start') {
    sessions.set(chatId, {});
    await send(chatId, 'Здравствуйте! Как вас зовут?');
    return;
  }

  const session = sessions.get(chatId);
  if (!session) {
    await send(chatId, 'Чтобы оставить заявку, напишите /start');
    return;
  }

  if (!session.name) {
    session.name = text;
    await send(chatId, `Приятно познакомиться, ${text}! Оставьте номер телефона или Telegram для связи.`);
    return;
  }

  if (!session.phone) {
    session.phone = text;
    sessions.delete(chatId);
    appendFileSync(new URL('./leads.csv', import.meta.url), `${new Date().toISOString()},${chatId},"${session.name}","${session.phone}"\n`);
    await send(chatId, 'Спасибо! Заявка принята, свяжусь с вами в ближайшее время.');
    if (process.env.ADMIN_CHAT_ID) {
      await send(Number(process.env.ADMIN_CHAT_ID), `Новая заявка:\nИмя: ${session.name}\nКонтакт: ${session.phone}`);
    }
  }
}

for (;;) {
  const res = await api('getUpdates', { offset, timeout: 30 });
  for (const update of res.result || []) {
    offset = update.update_id + 1;
    await handle(update);
  }
}
