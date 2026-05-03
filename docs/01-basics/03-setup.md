# ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း (Environment Setup)

## 📋 လိုအပ်ချက်များ

### Required Software

| Software | Version | ရည်ရွယ်ချက် |
|----------|---------|-------------|
| Node.js | v18+ | TypeScript/JavaScript SDK |
| Python | 3.10+ | Python SDK |
| Git | Latest | Version control |
| npm/pip | Latest | Package management |

## 🟢 Node.js Setup (TypeScript SDK)

### Node.js Install ခြင်း

```bash
# macOS (Homebrew)
brew install node

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Windows
# https://nodejs.org မှ installer download လုပ်ပါ

# Version စစ်ဆေးခြင်း
node --version  # v18+ or v20+
npm --version
```

### TypeScript SDK Install ခြင်း

```bash
# MCP TypeScript SDK install
npm install @modelcontextprotocol/sdk

# Development dependencies
npm install -D typescript @types/node tsx
```

### TypeScript Config Setup

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./build",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true
  },
  "include": ["src/**/*"]
}
```

## 🐍 Python Setup

### Python Install ခြင်း

```bash
# macOS
brew install python@3.12

# Ubuntu/Debian
sudo apt-get install python3.12 python3.12-venv

# Version စစ်ဆေးခြင်း
python3 --version  # 3.10+
```

### Python SDK Install ခြင်း

```bash
# Virtual environment ဖန်တီးခြင်း
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate   # Windows

# MCP Python SDK install
pip install mcp

# Development dependencies
pip install mcp[cli]
```

## 🔧 IDE Setup

### VS Code (အကြံပြုထားသည်)

Extensions များ install လုပ်ပါ:
- **TypeScript** - TypeScript support
- **Python** - Python support
- **MCP** - MCP development tools (if available)

### Cursor IDE

Cursor သည် built-in MCP support ပါရှိသည်။ Settings တွင် MCP servers configure လုပ်နိုင်သည်။

## 🖥️ Claude Desktop Setup

Claude Desktop ကို MCP server များနှင့် ချိတ်ဆက်ရန်:

### Config File တည်နေရာ

| OS | Path |
|----|------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |

### Config နမူနာ

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["/path/to/your/server/build/index.js"],
      "env": {
        "API_KEY": "your-api-key"
      }
    }
  }
}
```

## ✅ Setup စစ်ဆေးခြင်း

### Test Script ရေးခြင်း

```typescript
// test-setup.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const server = new McpServer({
  name: "test-server",
  version: "1.0.0",
});

console.log("✅ MCP Server created successfully!");
console.log(`   Name: test-server`);
console.log(`   SDK Version: check package.json`);
```

### Run ခြင်း

```bash
# TypeScript
npx tsx test-setup.ts

# Expected output:
# ✅ MCP Server created successfully!
#    Name: test-server
```

## 🐛 ပြဿနာ ဖြေရှင်းခြင်း (Troubleshooting)

### ပြဿနာ ၁: Node.js version အဟောင်း
```bash
# ဖြေရှင်းချက်
nvm install 20
nvm use 20
```

### ပြဿနာ ၇: Permission errors (macOS/Linux)
```bash
# ဖြေရှင်းချက်
sudo chown -R $(whoami) ~/.npm
```

### ပြဿနာ ၃: Python pip install မအောင်မြင်ခြင်း
```bash
# ဖြေရှင်းချက်
pip install --upgrade pip
pip install mcp --no-cache-dir
```

## 📝 အနှစ်ချုပ်

- **Node.js v18+** နှင့် **Python 3.10+** လိုအပ်သည်
- **@modelcontextprotocol/sdk** (TypeScript) သို့မဟုတ် **mcp** (Python) install လုပ်ပါ
- **Claude Desktop config** ဖြင့် server များ ချိတ်ဆက်နိုင်သည်

## ⏭️ နောက်တစ်ဆင့်

[ပထမဆုံး MCP Server](04-first-server.md) တွင် Hello World server ရေးပါ။
