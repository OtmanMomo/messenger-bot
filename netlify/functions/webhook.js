// ============================================================
//  webhook.js - YouTube downloader bot dyal Otmane (Messenger)
//  Meta katsebt events l hna; had function katforwardi kolchi
//  l download-background (10s limit hna, 15min l background).
//  Secrets f Netlify env vars: VERIFY_TOKEN, PAGE_ACCESS_TOKEN,
//  INTERNAL_SECRET, (APP_SECRET optionnel). Walou f code!
// ============================================================
const crypto = require("crypto");

function verifySignature(event) {
  const secret = process.env.APP_SECRET;
  if (!secret) return true;
  const sig = event.headers["x-hub-signature-256"] || "";
  const expected =
    "sha256=" + crypto.createHmac("sha256", secret).update(event.body || "", "utf8").digest("hex");
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

async function forwardToBackground(payload) {
  const base = process.env.URL || "http://localhost";
  try {
    await fetch(base + "/.netlify/functions/download-background", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-internal-secret": process.env.INTERNAL_SECRET || "" },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    console.log("forward failed", e.message);
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === "GET") {
    const q = event.queryStringParameters || {};
    if (q["hub.mode"] === "subscribe" && q["hub.verify_token"] === process.env.VERIFY_TOKEN) {
      console.log("Webhook verified");
      return { statusCode: 200, body: q["hub.challenge"] || "" };
    }
    return { statusCode: 403, body: "Verification failed" };
  }

  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  if (!verifySignature(event)) return { statusCode: 403, body: "Bad signature" };

  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return { statusCode: 400, body: "Bad JSON" }; }
  if (body.object !== "page") return { statusCode: 404, body: "Not a page event" };

  for (const entry of body.entry || []) {
    for (const ev of entry.messaging || []) {
      const psid = ev.sender && ev.sender.id;
      if (!psid) continue;
      if (ev.postback && ev.postback.payload) {
        const p = ev.postback.payload;
        if (p.startsWith("DLV:")) await forwardToBackground({ type: "dl", psid, videoId: p.slice(4), kind: "video" });
        else if (p.startsWith("DLA:")) await forwardToBackground({ type: "dl", psid, videoId: p.slice(4), kind: "audio" });
      } else if (ev.message && ev.message.text && !ev.message.is_echo) {
        await forwardToBackground({ type: "search", psid, query: ev.message.text.slice(0, 200) });
      }
    }
  }
  return { statusCode: 200, body: "EVENT_RECEIVED" };
};
