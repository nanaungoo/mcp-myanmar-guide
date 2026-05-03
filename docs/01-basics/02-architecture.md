# Architecture နှင့် ဒီဇိုင်း

## 🏗️ MCP Architecture Overview

MCP သည် **client-server architecture** တစ်ခု ဖြစ်ပါသည်။ သို့သော် traditional client-server ထက် ပို၍ ရှုပ်ထွေးပါသည်။

## 📊 အဓိက Components

### 1. Host (အိမ်ရှင်)

Host သည် AI application ကိုယ်တိုင် ဖြစ်သည်။

**တာဝန်များ:**
- User interaction ကို handle လုပ်ခြင်း
- Client instances များ ဖန်တီးခြင်း
- Security boundaries ကို ထိန်းချုပ်ခြင်း
- User consent ကို manage လုပ်ခြင်း

**ဥပမာများ:**
- Claude Desktop App
- Cursor IDE
- VS Code (with Copilot)
- Custom AI applications

### 2. Client (ဖောက်သည်)

Client သည် Host ထဲမှ MCP protocol handler ဖြစ်သည်။

**တာဝန်များ:**
- Server နှင့် 1:1 connection ထားရှိခြင်း
- Protocol message များ ပို့ခြင်း/လက်ခံခြင်း
- Capability negotiation လုပ်ခြင်း
- Session state ကို ထိန်းချုပ်ခြင်း

### 3. Server (ဆာဗာ)

Server သည် external capabilities ကို expose လုပ်ပေးသည်။

**တာဝန်များ:**
- Tools, Resources, Prompts များ ပေးခြင်း
- Client requests များကို handle လုပ်ခြင်း
- External services များနှင့် ချိတ်ဆက်ခြင်း

## 🔄 Communication Flow

```
User ──→ Host ──→ Client ──→ Server ──→ External Service
                      │                    │
                      │    Response         │
                      │◄───────────────────│
                      │                    │
         Result ◄────│                    │
              ◄──────│                    │
```

### အဆင့်ဆင့် ဖြစ်စဉ်

1. **User** က AI app တွင် မေးခွန်းတစ်ခု မေးသည်
2. **Host** က request ကို analyze လုပ်ပြီး လိုအပ်သော tools များ ဆုံးဖြတ်သည်
3. **Client** က server သို့ tool call request ပို့သည်
4. **Server** က external service ကို call လုပ်ပြီး result ပြန်သည်
5. **Client** က result ကို host သို့ ပြန်ပို့သည်
6. **Host** က result ကို user သို့ ပြသသည်

## 🔗 Connection Lifecycle

### Phase 1: Initialization

```
Client                           Server
  │                                │
  │──── initialize ───────────────→│
  │     (protocol version,         │
  │      capabilities)             │
  │                                │
  │◄─── initialize response ──────│
  │     (server capabilities)      │
  │                                │
  │──── initialized ──────────────→│
  │     (notification)             │
  │                                │
  │     ══ Ready for requests ══   │
```

### Phase 2: Message Exchange

```
Client                           Server
  │                                │
  │──── request (tools/list) ─────→│
  │◄─── response (tool list) ─────│
  │                                │
  │──── request (tools/call) ─────→│
  │◄─── response (result) ────────│
  │                                │
  │◄─── notification (update) ────│
  │                                │
```

### Phase 3: Termination

```
Client                           Server
  │                                │
  │──── close ────────────────────→│
  │                                │
  │     Connection closed          │
```

## 📡 JSON-RPC 2.0 Protocol

MCP သည် **JSON-RPC 2.0** ကို အသုံးပြုပါသည်။

### Message Types

#### 1. Request (တောင်းဆိုချက်)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "read_file",
    "arguments": {
      "path": "/path/to/file.txt"
    }
  }
}
```

#### 2. Response (အဖြေ)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "File content here..."
      }
    ]
  }
}
```

#### 3. Notification (အကြောင်းကြားချက်)
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/updated",
  "params": {
    "uri": "file:///path/to/file.txt"
  }
}
```

## 🔐 Security Model

### Trust Boundaries

```
┌─────────────────────────────────────────────┐
│  User Space                                  │
│  ┌─────────────────────────────────────┐    │
│  │  Host (Trusted)                      │    │
│  │  ┌───────────┐  ┌───────────┐       │    │
│  │  │ Client A  │  │ Client B  │       │    │
│  │  └─────┬─────┘  └─────┬─────┘       │    │
│  └────────┼───────────────┼─────────────┘    │
│           │               │                  │
│  ─────────┼───────────────┼───────────────   │
│  Security Boundary (User Consent Required)   │
│  ─────────┼───────────────┼───────────────   │
│           │               │                  │
│  ┌────────▼───────┐ ┌────▼──────────┐       │
│  │  Server A      │ │  Server B     │       │
│  │  (Filesystem)  │ │  (Database)   │       │
│  └────────────────┘ └───────────────┘       │
│  External Services                           │
└─────────────────────────────────────────────┘
```

### Security Principles

1. **User Consent** - အသုံးပြုသူ၏ သဘောတူညီချက် လိုအပ်သည်
2. **Data Privacy** - ဒေတာများကို ကာကွယ်ရမည်
3. **Tool Isolation** - Server များ တစ်ခုနှင့်တစ်ခု သီးခြားဖြစ်ရမည်
4. **Least Privilege** - လိုအပ်သော permission သာ ပေးရမည်

## 📐 Design Principles

### 1. Simplicity (ရိုးရှင်းမှု)
- Protocol ကို ရိုးရှင်းစွာ ဒီဇိုင်းထုတ်ထားသည်
- JSON-RPC 2.0 ကို အသုံးပြုခြင်းဖြင့် familiarity ရရှိသည်

### 2. Extensibility (ချဲ့ထွင်နိုင်မှု)
- Capabilities အသစ်များကို လွယ်ကူစွာ ထည့်သွင်းနိုင်သည်
- Version negotiation ဖြင့် backward compatibility ရှိသည်

### 3. Interoperability (အပြန်အလှန် ချိတ်ဆက်နိုင်မှု)
- Language-agnostic protocol
- Transport-agnostic design

## 📝 အနှစ်ချုပ်

- MCP သည် **Host → Client → Server** architecture ကို အသုံးပြုသည်
- **JSON-RPC 2.0** protocol ဖြင့် communication လုပ်သည်
- **Initialize → Exchange → Terminate** lifecycle ရှိသည်
- Security အတွက် **trust boundaries** ရှိသည်

## ⏭️ နောက်တစ်ဆင့်

[ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း](03-setup.md) တွင် development environment ကို setup လုပ်ပါ။
