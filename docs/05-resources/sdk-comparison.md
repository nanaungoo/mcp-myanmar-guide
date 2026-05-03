# SDK နှိုင်းယှဉ်ချက် (SDK Comparison)

## 📖 TypeScript SDK vs Python SDK

MCP အတွက် official SDK နှစ်ခု ရှိပါသည်။

## 📊 Feature Comparison

| Feature | TypeScript SDK | Python SDK |
|---------|---------------|------------|
| **Package** | `@modelcontextprotocol/sdk` | `mcp` |
| **Language** | TypeScript/JavaScript | Python |
| **Min Version** | Node.js v18+ | Python 3.10+ |
| **Async Model** | Promises/async-await | asyncio |
| **Type Safety** | Full (TypeScript) | Full (type hints) |
| **Performance** | High | Medium |
| **Ecosystem** | npm | PyPI |
| **Best For** | Web, CLI, Desktop | Data Science, ML, Scripts |

## 🔧 Installation

### TypeScript
```bash
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node tsx
```

### Python
```bash
pip install mcp
# or with CLI
pip install mcp[cli]
```

## 💻 Code Comparison

### Server Creation

**TypeScript:**
```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({
  name: "my-server",
  version: "1.0.0",
});
```

**Python:**
```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("my-server")
```

### Tool Definition

**TypeScript:**
```typescript
import { z } from "zod";

server.tool(
  "add",
  "နှစ်ခုပေါင်းခြင်း",
  {
    a: z.number(),
    b: z.number(),
  },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a + b}` }],
  })
);
```

**Python:**
```python
@mcp.tool()
def add(a: float, b: float) -> str:
    """နှစ်ခုပေါင်းခြင်း"""
    return str(a + b)
```

### Resource Definition

**TypeScript:**
```typescript
server.resource(
  "config",
  "config://app",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({ theme: "dark" }),
      mimeType: "application/json",
    }],
  })
);
```

**Python:**
```python
@mcp.resource("config://app")
def get_config() -> str:
    """App configuration"""
    return json.dumps({"theme": "dark"})
```

### Prompt Definition

**TypeScript:**
```typescript
server.prompt(
  "review",
  "Code review prompt",
  { code: z.string() },
  async ({ code }) => ({
    messages: [{
      role: "user",
      content: { type: "text", text: `Review: ${code}` },
    }],
  })
);
```

**Python:**
```python
@mcp.prompt()
def review(code: str) -> str:
    """Code review prompt"""
    return f"Review this code:\n{code}"
```

### Server Start

**TypeScript:**
```typescript
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
```

**Python:**
```python
if __name__ == "__main__":
    mcp.run()
```

## 🎯 ဘယ်အခါ ဘာကို ရွေးချယ်မလဲ?

### TypeScript ရွေးချယ်ရန်

- Web application ရေးနေသောအခါ
- Node.js ecosystem ကို အသုံးပြုသောအခါ
- High performance လိုအပ်သောအခါ
- Desktop app (Electron) ရေးသောအခါ

### Python ရွေးချယ်ရန်

- Data Science / ML project များအတွက်
- Script / automation အတွက်
- Python ecosystem နှင့် ချိတ်ဆက်သောအခါ
- လျင်မြန်စွာ prototype လုပ်သောအခါ

## 📝 အနှစ်ချုပ်

| SDK | Strengths | Weaknesses |
|-----|-----------|------------|
| **TypeScript** | Performance, type safety, web ecosystem | Boilerplate code |
| **Python** | Simplicity, ML ecosystem, rapid dev | Performance |

## 🔗 Links

- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
