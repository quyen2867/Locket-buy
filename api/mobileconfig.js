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
    xml = xml.replace(
      /(<key>(?:PayloadDisplayName|PayloadOrganization)<\/key>\s*<string>)([\s\S]*?)(<\/string>)/gi,
      (_, open, val, close) => {
        const clean = val
          .replace(/LichtIos\s*Thanh\s*B[iìíịỉĩ]nh/gi, 'Quyen07')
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
