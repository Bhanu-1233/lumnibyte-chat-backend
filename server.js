const express = require("express");
const cors = require("cors");
const { seededSessions, generateMockStructuredAnswer } = require("./mockData");

const sessions = Object.fromEntries(seededSessions.map(s => [s.id, s]));

function newId(prefix = "sess") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get("/api/sessions", (_req, res) => {
  const list = Object.values(sessions)
    .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
    .map(s => ({
      id: s.id,
      title: s.title,
      createdAt: s.createdAt,
      lastUpdated: s.lastUpdated
    }));
  res.json(list);
});

app.get("/api/new-chat", (_req, res) => {
  const id = newId();
  const createdAt = new Date().toISOString();
  sessions[id] = { id, title: "New Chat", createdAt, lastUpdated: createdAt, messages: [] };
  res.json({ sessionId: id });
});

app.get("/api/session/:id", (req, res) => {
  const { id } = req.params;
  let session = sessions[id];

  // Auto-create an empty session if it doesn't exist (survives POST-first or refresh)
  if (!session) {
    const createdAt = new Date().toISOString();
    session = sessions[id] = {
      id,
      title: "New Chat",
      createdAt,
      lastUpdated: createdAt,
      messages: [],
    };
  }

  res.json(session);
});


app.post("/api/chat/:id", (req, res) => {
  const { id } = req.params;
  const { question } = req.body || {};
  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "Missing 'question' in request body" });
  }

  let session = sessions[id];
  if (!session) {
    const createdAt = new Date().toISOString();
    session = sessions[id] = { id, title: "New Chat", createdAt, lastUpdated: createdAt, messages: [] };
  }

  const timestamp = new Date().toISOString();
  session.messages.push({ role: "user", content: question, timestamp });

  const mock = generateMockStructuredAnswer(question);

  session.messages.push({
    role: "assistant",
    content: mock.text,
    timestamp: new Date().toISOString(),
    structured: { columns: mock.table.columns, rows: mock.table.rows }
  });

  if (session.title === "New Chat" && session.messages.length > 0) {
    const firstUser = session.messages.find(m => m.role === "user");
    if (firstUser) session.title = firstUser.content.slice(0, 40) || "New Chat";
  }

  session.lastUpdated = new Date().toISOString();

  res.json({ answerText: mock.text, table: mock.table, sessionId: session.id });
});

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Mock API running on http://localhost:${PORT}`);
});
