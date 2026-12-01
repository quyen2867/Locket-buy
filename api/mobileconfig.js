module.exports = async (req, res) => {
  try {
    const idx = req.url.indexOf('?');
    const qs = idx !== -1 ? req.url.slice(idx) : '';
    const upstreamUrl = `https://lichtios-web-production.up.railway.app/locket_gold.mobileconfig${qs}`;

    const upstreamRes = await fetch(upstreamUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' }
    });
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).send(`Upstream error: ${upstreamRes.status}`);
    }

    const buf = Buffer.from(await upstreamRes.arrayBuffer());
    const rawText = buf.toString('utf8');

    const xmlStart = rawText.indexOf('<?xml');
    const plistEnd = rawText.lastIndexOf('</plist>');
    if (xmlStart === -1 || plistEnd === -1) {
      res.setHeader('Content-Type', 'application/x-apple-aspen-config');
      res.setHeader('Content-Disposition', 'attachment; filename="quyen07_locket_gold.mobileconfig"');
      return res.status(200).send(buf);
    }

    let xml = rawText.slice(xmlStart, plistEnd + '</plist>'.length);

    // 1. Gỡ bỏ WebClip "Nhóm Zalo Locket" của trang gốc
    xml = xml.replace(
      /<dict>\s*<key>PayloadType<\/key>\s*<string>com\.apple\.webClip\.managed<\/string>[\s\S]*?<\/dict>/gi,
      ''
    );

    // 2. Thay lời chào ConsentText thành của Quyen07
    xml = xml.replace(
      /(<key>ConsentText<\/key>\s*<dict>\s*<key>default<\/key>\s*<string>)([\s\S]*?)(<\/string>)/gi,
      '$1Chào mừng bạn cài đặt Quyen07 Gold VIP! Nhấn Cài đặt để kích hoạt cấu hình DNS.$3'
    );

    // 3. Chỉ đổi tên hiển thị/mô tả (không đụng ServerURL hay dữ liệu chứng chỉ)
    xml = xml.replace(
      /(<key>(?:PayloadDisplayName|PayloadOrganization|PayloadDescription)<\/key>\s*<string>)([\s\S]*?)(<\/string>)/gi,
      (_, open, val, close) => {
        const clean = val
          .replace(/LICHTIOS\s*Thanh\s*B[iìíịỉĩ]nh/gi, 'Quyen07')
          .replace(/LichtIos/gi, 'Quyen07')
          .replace(/Thanh\s*B[iìíịỉĩ]nh/gi, '')
          .replace(/Quyen07\s+Quyen07/gi, 'Quyen07')
          .replace(/\s+/g, ' ')
          .trim();
        return `${open}${clean}${close}`;
      }
    );

    res.setHeader('Content-Type', 'application/x-apple-aspen-config; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="quyen07_locket_gold.mobileconfig"');
    return res.status(200).send(xml);
  } catch (err) {
    return res.status(500).send(`Proxy error: ${err.message}`);
  }
};
