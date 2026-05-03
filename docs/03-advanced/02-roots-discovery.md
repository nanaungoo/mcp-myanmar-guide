# Roots နှင့် Discovery

## 📖 Roots ဆိုတာ ဘာလဲ?

Roots သည် server အတွက် **context boundaries** များ သတ်မှတ်ပေးသော mechanism ဖြစ်ပါသည်။

## 🎯 Root Types

### Filesystem Roots

```json
{
  "roots": [
    {
      "uri": "file:///home/user/projects",
      "name": "Projects Directory"
    },
    {
      "uri": "file:///home/user/documents",
      "name": "Documents"
    }
  ]
}
```

### URL Roots

```json
{
  "roots": [
    {
      "uri": "https://api.example.com",
      "name": "Example API"
    }
  ]
}
```

## 🔧 Client-side Root Configuration

```typescript
const client = new Client(
  { name: "my-client", version: "1.0.0" },
  {
    capabilities: {
      roots: {
        listChanged: true,  // Root changes notification
      },
    },
  }
);

// Roots list provide လုပ်ခြင်း
await client.setRequestHandler(ListRootsRequestSchema, async () => ({
  roots: [
    {
      uri: "/home/user/projects",
      name: "Projects",
    },
  ],
}));
```

## 🔍 Capability Negotiation

### Initialize အခါ

```typescript
// Client capabilities
const clientCapabilities = {
  roots: { listChanged: true },
  sampling: {},
};

// Server capabilities
const serverCapabilities = {
  tools: { listChanged: true },
  resources: { subscribe: true, listChanged: true },
  prompts: { listChanged: true },
  logging: {},
};

// Initialize request
const initRequest = {
  method: "initialize",
  params: {
    protocolVersion: "2025-03-26",
    capabilities: clientCapabilities,
    clientInfo: {
      name: "my-client",
      version: "1.0.0",
    },
  },
};
```

### Capability Check

```typescript
// Server capabilities စစ်ဆေးခြင်း
if (serverCapabilities.tools) {
  // Tools available
  const tools = await client.listTools();
}

if (serverCapabilities.resources?.subscribe) {
  // Resource subscriptions available
  await client.subscribeResource("config://app");
}
```

## 🔄 Discovery Flow

```
1. Client connects to Server
2. Client sends initialize with capabilities
3. Server responds with its capabilities
4. Client sends initialized notification
5. Both sides know what the other supports
6. Communication begins
```

## 📝 အနှစ်ချုပ်

- **Roots** သည် context boundaries ဖြစ်သည်
- **Capability negotiation** ဖြင့် features စစ်ဆေးသည်
- **Initialize handshake** ဖြင့် communication စတင်သည်

## ⏭️ နောက်တစ်ဆင့်

[Notifications](03-notifications.md) တွင် real-time updates ကို လေ့လာပါ။
