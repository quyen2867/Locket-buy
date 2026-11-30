module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(200).json({ ok: false, skipped: 'Missing Telegram env vars' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const username = String(body.username || '').slice(0, 64);
    const pkgTitle = String(body.pkgTitle || '').slice(0, 64);
    const amount = Number(body.amount || 0).toLocaleString('vi-VN');
    const memo = String(body.memo || '').slice(0, 80);
    const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

    const text = [
      '💛 ĐƠN HÀNG MỚI - QUYEN07 GOLD',
      `👤 Username Locket: @${username}`,
      `📦 Gói: ${pkgTitle}`,
      `💰 Số tiền: ${amount}đ`,
      `📝 Nội dung CK: ${memo}`,
      `🕒 Thời gian: ${time}`
    ].join('\n');

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text })
    });

    return res.status(200).json({ ok: tgRes.ok });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
