const WebSocket = require("ws");

const SECRET = "ZDM_SECRET_2026";

const wss = new WebSocket.Server({ port: process.env.PORT || 3000 });

let waiting = null;

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, "http://localhost");
  const key = url.searchParams.get("key");

  // 鍵チェック
  if (key !== SECRET) {
    ws.close();
    return;
  }

  console.log("接続OK");

  if (waiting) {
    ws.partner = waiting;
    waiting.partner = ws;

    ws.send(JSON.stringify({ type: "match", role: "guest" }));
    waiting.send(JSON.stringify({ type: "match", role: "host" }));

    waiting = null;
  } else {
    waiting = ws;
    ws.send(JSON.stringify({ type: "waiting" }));
  }

  ws.on("message", (msg) => {
    let data;
    try {
      data = JSON.parse(msg);
    } catch {
      return;
    }

    if (!data.type) return;

    if (ws.partner) {
      ws.partner.send(JSON.stringify(data));
    }
  });

  ws.on("close", () => {
    if (waiting === ws) waiting = null;
  });
});