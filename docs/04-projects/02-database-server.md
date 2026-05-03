# Database Server Project

## 🎯 ရည်ရွယ်ချက်

Database ကို MCP server ဖြင့် wrap လုပ်ပြီး AI က SQL queries များ run နိုင်အောင် လုပ်ပါမည်။

## 💻 Implementation (SQLite)

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import Database from "better-sqlite3";

const DB_PATH = process.env.DB_PATH || "./data.db";
const db = new Database(DB_PATH);

const server = new McpServer({
  name: "database-server",
  version: "1.0.0",
});

// SQL Query Tool
server.tool(
  "query",
  "SQL query ကို run ပြီး results ပြန်ပေးသည်",
  {
    sql: z.string().describe("SQL query"),
    params: z.array(z.any()).optional().describe("Query parameters"),
  },
  async ({ sql, params }) => {
    try {
      // Read-only check
      const normalizedSql = sql.trim().toUpperCase();
      const isReadOnly = normalizedSql.startsWith("SELECT") ||
        normalizedSql.startsWith("PRAGMA");

      if (!isReadOnly) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: "SELECT queries သာ ခွင့်ပြုသည်",
          }],
        };
      }

      const stmt = db.prepare(sql);
      const results = params ? stmt.all(...params) : stmt.all();

      return {
        content: [{
          type: "text",
          text: JSON.stringify(results, null, 2),
        }],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: `SQL Error: ${error.message}` }],
      };
    }
  }
);

// Schema Info Tool
server.tool(
  "list_tables",
  "Database ထဲက tables များကို စာရင်းပြသည်",
  {},
  async () => {
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table'"
    ).all();

    return {
      content: [{
        type: "text",
        text: JSON.stringify(tables, null, 2),
      }],
    };
  }
);

// Table Schema Tool
server.tool(
  "describe_table",
  "Table ၏ schema ကို ပြသည်",
  {
    table: z.string().describe("Table နာမည်"),
  },
  async ({ table }) => {
    const schema = db.prepare(`PRAGMA table_info(${table})`).all();

    return {
      content: [{
        type: "text",
        text: JSON.stringify(schema, null, 2),
      }],
    };
  }
);

// Resource: Database Info
server.resource(
  "db-info",
  "db://info",
  async (uri) => {
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table'"
    ).all();

    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify({
          path: DB_PATH,
          tables: tables.map((t: any) => t.name),
        }, null, 2),
        mimeType: "application/json",
      }],
    };
  }
);

// Start
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("🗄️ Database MCP Server စတင်ပြီ!");
}

main().catch(console.error);
```

## 📦 Dependencies

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "latest",
    "better-sqlite3": "^11.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.0",
    "typescript": "^5.3.0",
    "tsx": "^4.0.0"
  }
}
```

## 🧪 စမ်းသပ်ခြင်း

- "Database ထဲက tables တွေ ပြပါ"
- "users table ၏ schema ပြပါ"
- "SELECT * FROM users LIMIT 10 query run ပါ"

## 📝 အနှစ်ချုပ်

- **Read-only queries** သာ ခွင့်ပြုခြင်းဖြင့် security ထိန်းသည်
- **Schema inspection** tools များဖြင့် database structure ကို ကြည့်နိုင်သည်
- **Parameterized queries** support ပေးသည်
