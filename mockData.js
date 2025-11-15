const nowISO = () => new Date().toISOString();

const seededSessions = [
  {
    id: "sess-1001",
    title: "Getting started",
    createdAt: nowISO(),
    lastUpdated: nowISO(),
    messages: [
      { role: "user", content: "What can you do?", timestamp: nowISO() },
      {
        role: "assistant",
        content: "I can answer questions and return structured table data. Try asking for a small sales report!",
        timestamp: nowISO(),
        structured: null
      }
    ]
  },
  {
    id: "sess-1002",
    title: "Sample sales report",
    createdAt: nowISO(),
    lastUpdated: nowISO(),
    messages: [
      { role: "user", content: "Show me a tiny sales report table", timestamp: nowISO() },
      {
        role: "assistant",
        content: "Here’s a mock sales table for Q1:",
        timestamp: nowISO(),
        structured: {
          columns: ["Product", "Units", "Revenue ($)"],
          rows: [
            ["Widget A", 120, 2400],
            ["Widget B", 75, 1875],
            ["Widget C", 40, 1000]
          ]
        }
      }
    ]
  }
];

function generateMockStructuredAnswer(question = "") {
  const q = question.toLowerCase();

  if (q.includes("crypto")) {
    return {
      text: "Here’s a small mock crypto snapshot:",
      table: {
        columns: ["Asset", "Price ($)", "24h %"],
        rows: [
          ["BTC", 68750, 1.2],
          ["ETH", 3180, -0.4],
          ["SOL", 178, 2.1]
        ]
      }
    };
  }

  if (q.includes("movie") || q.includes("film")) {
    return {
      text: "Here’s a sample movie ratings table:",
      table: {
        columns: ["Title", "Year", "Rating"],
        rows: [
          ["The Example", 2021, 7.8],
          ["Mock Busters", 2023, 6.9],
          ["Data Story", 2019, 8.2]
        ]
      }
    };
  }

  return {
    text: "Here’s a small mock sales report:",
    table: {
      columns: ["Region", "Orders", "AOV ($)", "Revenue ($)"],
      rows: [
        ["North", 120, 45, 5400],
        ["South", 90, 42, 3780],
        ["West", 60, 50, 3000]
      ]
    }
  };
}

module.exports = { seededSessions, generateMockStructuredAnswer };
