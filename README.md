# 🤖 Model Context Protocol (MCP) - မြန်မာဘာသာ သင်ခန်းစာ

> **Model Context Protocol (MCP)** သည် AI application များကို external data sources နှင့် tools များသို့ ချိတ်ဆက်ရန် standard protocol တစ်ခုဖြစ်ပါသည်။

---

## 📚 သင်ခန်းစာ မာတိကာ

### 🟢 အခြေခံ (Beginner)

| # | ခေါင်းစဉ် | ဖော်ပြချက် |
|---|---------|----------|
| 01 | [MCP ဆိုတာဘာလဲ](docs/01-basics/01-what-is-mcp.md) | MCP ၏ အဓိပ္ပာယ်၊ ရည်ရွယ်ချက်နှင့် ဘာကြောင့်လိုအပ်သလဲ |
| 02 | [Architecture နှင့် ဒီဇိုင်း](docs/01-basics/02-architecture.md) | Host, Client, Server ဆက်နွယ်ပုံ |
| 03 | [ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း](docs/01-basics/03-setup.md) | Node.js, Python SDK install နှင့် environment setup |
| 04 | [ပထမဆုံး MCP Server](docs/01-basics/04-first-server.md) | Hello World MCP Server တစ်ခု ရေးခြင်း |
| 05 | [Core Primitives](docs/01-basics/05-primitives.md) | Tools, Resources, Prompts ဆိုတာဘာလဲ |

### 🟡 အလယ်အလတ် (Intermediate)

| # | ခေါင်းစဉ် | ဖော်ပြချက် |
|---|---------|----------|
| 01 | [Tools အသေးစိတ်](docs/02-intermediate/01-tools-deep-dive.md) | Tool definition, input validation, error handling |
| 02 | [Resources အသေးစိတ်](docs/02-intermediate/02-resources-deep-dive.md) | Static & dynamic resources, URI templates |
| 03 | [Prompts အသေးစိတ်](docs/02-intermediate/03-prompts-deep-dive.md) | Prompt templates, dynamic prompts, multi-step |
| 04 | [Sampling](docs/02-intermediate/04-sampling.md) | Server-initiated LLM requests |
| 05 | [Transport Mechanisms](docs/02-intermediate/05-transports.md) | stdio, SSE, Streamable HTTP |
| 06 | [Error Handling နှင့် Logging](docs/02-intermediate/06-error-handling.md) | Error codes, logging best practices |

### 🔴 အဆင့်မြင့် (Advanced)

| # | ခေါင်းစဉ် | ဖော်ပြချက် |
|---|---------|----------|
| 01 | [Authentication နှင့် Security](docs/03-advanced/01-auth-security.md) | OAuth 2.0, token management, security best practices |
| 02 | [Roots နှင့် Discovery](docs/03-advanced/02-roots-discovery.md) | Server roots, capability negotiation |
| 03 | [Notifications နှင့် Streaming](docs/03-advanced/03-notifications.md) | Real-time updates, progress tracking |
| 04 | [Multi-Server Architecture](docs/03-advanced/04-multi-server.md) | Multiple servers, orchestration patterns |
| 05 | [Performance Optimization](docs/03-advanced/05-performance.md) | Caching, batching, connection pooling |
| 06 | [Production Deployment](docs/03-advanced/06-production.md) | Docker, monitoring, scaling |

### 🛠️ လက်တွေ့ စီမံကိန်းများ (Projects)

| # | ခေါင်းစဉ် | ဖော်ပြချက် |
|---|---------|----------|
| 01 | [File System Server](docs/04-projects/01-filesystem-server.md) | ဖိုင်စနစ်ကို MCP ဖြင့် ချိတ်ဆက်ခြင်း |
| 02 | [Database Server](docs/04-projects/02-database-server.md) | SQLite/PostgreSQL MCP server |
| 03 | [API Integration Server](docs/04-projects/03-api-server.md) | REST API ကို MCP ဖြင့် wrap လုပ်ခြင်း |
| 04 | [Web Scraping Server](docs/04-projects/04-web-scraper.md) | Web content extraction MCP server |
| 05 | [MCP Client Application](docs/04-projects/05-client-app.md) | MCP client ရေးခြင်း |

### 📖 အထောက်အကူပြု (Resources)

| ခေါင်းစဉ် | ဖော်ပြချက် |
|---------|----------|
| [ဝေါဟာရ ရှင်းလင်းချက်](docs/05-resources/glossary.md) | MCP တွင် သုံးသော စကားလုံးများ မြန်မာလို ရှင်းလင်းချက် |
| [SDK နှိုင်းယှဉ်ချက်](docs/05-resources/sdk-comparison.md) | TypeScript vs Python SDK |
| [အမေးများသော မေးခွန်းများ](docs/05-resources/faq.md) | FAQ |
| [ကိုးကားချက်များ](docs/05-resources/references.md) | Official docs, tutorials, community |

---

## 🚀 အမြန်စတင်ခြင်း

```bash
# Repository ကို clone လုပ်ပါ
git clone https://github.com/YOUR_USERNAME/mcp-myanmar-guide.git
cd mcp-myanmar-guide

# Node.js example စမ်းကြည့်ပါ
cd examples/01-hello-world
npm install
npm start
```

## 📋 လိုအပ်ချက်များ

- **Node.js** v18+ (TypeScript examples များအတွက်)
- **Python** 3.10+ (Python examples များအတွက်)
- **Git** (version control အတွက်)
- **AI Application** (Claude Desktop, Cursor, သို့မဟုတ် MCP-compatible client)

## 🤝 ပါဝင်ကူညီခြင်း

Contributions များကို ကြိုဆိုပါသည်။ Issues သို့မဟုတ် Pull Requests များ ပေးပို့နိုင်ပါသည်။

## 📄 License

MIT License - အသေးစိတ် [LICENSE](LICENSE) တွင် ကြည့်ပါ။

---

<p align="center">
  MCP Myanmar Guide ❤️ ဖြင့် ဖန်တီးထားပါသည်
</p>
