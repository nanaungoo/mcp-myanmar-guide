# MCP ဆိုတာဘာလဲ

## 📖 ရှင်းလင်းချက်

**Model Context Protocol (MCP)** သည် Anthropic မှ ဖန်တီးထားသော **open protocol** တစ်ခုဖြစ်ပါသည်။ AI application များကို external data sources နှင့် tools များသို့ ချိတ်ဆက်ပေးသော **standardized interface** တစ်ခု ဖြစ်ပါသည်။

## 🤔 ဘာကြောင့် MCP ကို လိုအပ်သလဲ?

### ပြဿနာ (The Problem)

ယခုအခါ AI application များစွာ ရှိလာပါပြီ။ သို့သော် တစ်ခုချင်းစီသည် external tools များနှင့် ချိတ်ဆက်ပုံ ကွဲပြားပါသည်။

```
❌ ယခုအခြေအနေ (Without MCP)

AI App A ──→ Custom Integration ──→ Google Drive
AI App A ──→ Custom Integration ──→ Slack
AI App A ──→ Custom Integration ──→ Database

AI App B ──→ Different Integration ──→ Google Drive
AI App B ──→ Different Integration ──→ Slack
AI App B ──→ Different Integration ──→ Database

# တစ်ခုချင်းစီအတွက် integration အသစ် ရေးရသည်
# N apps × M services = N×M integrations
```

### ဖြေရှင်းချက် (The Solution)

MCP သည် **universal adapter** တစ်ခုလို အလုပ်လုပ်ပါသည်။

```
✅ MCP ဖြင့် (With MCP)

AI App A ──→ MCP Client ──→ MCP Server ──→ Google Drive
AI App B ──→ MCP Client ──→ MCP Server ──→ Google Drive
AI App C ──→ MCP Client ──→ MCP Server ──→ Google Drive

# Server တစ်ခုတည်း ရေးရုံဖြင့် AI app အားလုံး သုံးနိုင်သည်
# N apps + M services = N+M integrations
```

## 🔌 USB-C Analogy

MCP ကို **USB-C port** နှင့် နှိုင်းယှဉ်နိုင်ပါသည်။

| USB-C | MCP |
|-------|-----|
| Device အမျိုးမျိုးကို ချိတ်ဆက်နိုင်သည် | AI app အမျိုးမျိုးကို service အမျိုးမျိုးသို့ ချိတ်ဆက်နိုင်သည် |
| Standard connector | Standard protocol |
| Plug and play | Drop-in integration |

## 🏗️ MCP ၏ အဓိက အစိတ်အပိုင်းများ

### 1. **Host** (ဧည့်ခံသူ)
AI application ကိုယ်တိုင်ဖြစ်သည်။ ဥပမာ - Claude Desktop, Cursor, VS Code

### 2. **Client** (ဖောက်သည်)
Host ထဲမှ MCP protocol ကို handle လုပ်ပေးသော component ဖြစ်သည်။

### 3. **Server** (ဆာဗာ)
External tools/resources ကို MCP protocol ဖြင့် expose လုပ်ပေးသော service ဖြစ်သည်။

```
┌─────────────────────────────────────────┐
│                HOST                      │
│  ┌──────────┐  ┌──────────┐             │
│  │ Client A │  │ Client B │  ...        │
│  └────┬─────┘  └────┬─────┘             │
└───────┼──────────────┼──────────────────┘
        │              │
   ┌────▼─────┐   ┌────▼─────┐
   │ Server A │   │ Server B │   ...
   │ (Files)  │   │   (DB)   │
   └──────────┘   └──────────┘
```

## 💡 MCP ဖြင့် ဘာတွေ လုပ်နိုင်လဲ?

### ဥပမာများ

| အသုံးပြုပုံ | Server | ရနိုင်သော စွမ်းရည် |
|-------------|--------|-------------------|
| ဖိုင်များ ဖတ်ခြင်း | Filesystem Server | ဖိုင်ဖတ်, ရေး, directory listing |
| Database သုံးခြင်း | Database Server | SQL query, schema access |
| Web search | Search Server | Google, Bing search results |
| Code execution | Code Runner | Python, JavaScript run |
| API access | API Server | REST/GraphQL API calls |

## 🆚 Protocol နှိုင်းယှဉ်ချက်

| Feature | MCP | Function Calling | LangChain Tools |
|---------|-----|-----------------|-----------------|
| Standard Protocol | ✅ | ❌ | ❌ |
| Bidirectional | ✅ | ❌ | ❌ |
| Server-initiated | ✅ | ❌ | ❌ |
| Stateful Sessions | ✅ | ❌ | Varies |
| Multi-client | ✅ | ❌ | ❌ |
| Open Standard | ✅ | Vendor-specific | Framework-specific |

## 📝 အနှစ်ချုပ်

- MCP သည် AI app များအတွက် **universal connector** ဖြစ်သည်
- **N×M problem** ကို **N+M** သို့ လျှော့ချပေးသည်
- **Host → Client → Server** architecture ဖြင့် အလုပ်လုပ်သည်
- Tools, Resources, Prompts ဟူသော **3 primitives** ပေးသည်

## ⏭️ နောက်တစ်ဆင့်

[Architecture နှင့် ဒီဇိုင်း](02-architecture.md) တွင် MCP architecture ကို အသေးစိတ် လေ့လာပါ။
