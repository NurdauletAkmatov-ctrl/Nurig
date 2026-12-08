const express = require("express");

const BOT_TOKEN = process.env.BOT_TOKEN;
const MY_CHAT_ID = process.env.MY_CHAT_ID;
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

async function sendTelegramMessage(chatId, text) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text
    })
  });
  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.description || "Telegram API error");
  }
  return data;
}

app.post("/api/letter", async (req, res) => {
  try {
    const letter = (req.body && req.body.letter ? String(req.body.letter) : "").trim();
    if (!letter) {
      return res.status(400).json({ ok: false, error: "Пустое письмо" });
    }

    const message =
      `🎄 Новое письмо Деду Морозу от Камиллы!\n\n` +
      `✉️ Текст письма:\n${letter}\n\n` +
      `🕒 ${new Date().toLocaleString("ru-RU")}`;

    await sendTelegramMessage(MY_CHAT_ID, message);
    return res.json({ ok: true });
  } catch (err) {
    console.error("Ошибка отправки в Telegram:", err);
    return res.status(500).json({ ok: false, error: "Ошибка сервера" });
  }
});

app.get("/", (req, res) => {
  res.send("Santa bot server is running");
});

app.listen(PORT, () => {
  console.log(`Сервер бота запущен на порту ${PORT}`);
});
