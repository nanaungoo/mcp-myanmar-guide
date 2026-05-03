# Resources အသေးစိတ် (Deep Dive)

## 📖 Resources ဆိုတာ ဘာလဲ?

Resources သည် server မှ **read-only data** ကို expose လုပ်ပေးသော mechanism ဖြစ်ပါသည်။ Application က control လုပ်ပြီး read လုပ်ပါသည်။

## 🔗 URI Types

### Static URIs

```typescript
server.resource(
  "app-config",
  "config://app/settings",
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify({ theme: "dark" }),
      mimeType: "application/json",
    }],
  })
);
```

### URI Templates

```typescript
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";

server.resource(
  "user-profile",
  new ResourceTemplate("users://{userId}/profile", {
    list: async () => [
      { userId: "1" },
      { userId: "2" },
    ],
  }),
  async (uri, { userId }) => ({
    contents: [{
      uri: uri.href,
      text: JSON.stringify(await getUser(userId)),
      mimeType: "application/json",
    }],
  })
);
```

## 📁 File System Resource ဥပမာ

```typescript
import fs from "fs/promises";
import path from "path";

server.resource(
  "file",
  new ResourceTemplate("file:///{path}", {
    list: async () => {
      // Available files list
      const files = await fs.readdir(".");
      return files.map(f => ({ path: f }));
    },
  }),
  async (uri, { path: filePath }) => {
    try {
      const content = await fs.readFile(filePath, "utf-8");
      const ext = path.extname(filePath);
      const mimeTypes: Record<string, string> = {
        ".json": "application/json",
        ".txt": "text/plain",
        ".md": "text/markdown",
        ".ts": "text/typescript",
      };

      return {
        contents: [{
          uri: uri.href,
          text: content,
          mimeType: mimeTypes[ext] || "text/plain",
        }],
      };
    } catch (error) {
      throw new Error(`ဖိုင်ဖတ်၍ မရပါ: ${error.message}`);
    }
  }
);
```

## 🗄️ Database Resource ဥပမာ

```typescript
server.resource(
  "db-record",
  new ResourceTemplate("db:///{table}/{id}", {
    list: async () => [
      { table: "users", id: "1" },
      { table: "posts", id: "1" },
    ],
  }),
  async (uri, { table, id }) => {
    const record = await db.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);

    if (!record) {
      throw new Error(`${table} တွင် ID ${id} မတွေ့ပါ`);
    }

    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify(record, null, 2),
        mimeType: "application/json",
      }],
    };
  }
);
```

## 📊 Resource Templates

### Template Syntax

| Pattern | ဖော်ပြချက် | ဥပမာ |
|---------|----------|------|
| `{param}` | Required parameter | `users/{id}` |
| `{param*}` | Optional parameter | `files/{path*}` |
| `{+param}` | Reserved expansion | `files/{+path}` |

### Complex Templates

```typescript
server.resource(
  "api-endpoint",
  new ResourceTemplate("api://{version}/{resource}/{id?}", {
    list: async () => [
      { version: "v1", resource: "users" },
      { version: "v1", resource: "posts" },
    ],
  }),
  async (uri, { version, resource, id }) => {
    const url = id
      ? `https://api.example.com/${version}/${resource}/${id}`
      : `https://api.example.com/${version}/${resource}`;

    const response = await fetch(url);
    const data = await response.json();

    return {
      contents: [{
        uri: uri.href,
        text: JSON.stringify(data, null, 2),
        mimeType: "application/json",
      }],
    };
  }
);
```

## 📋 Resource Listing

```
Request:
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "resources/list"
}

Response:
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resources": [
      {
        "uri": "config://app/settings",
        "name": "app-config",
        "description": "Application settings",
        "mimeType": "application/json"
      }
    ]
  }
}
```

### Template Listing

```
Request:
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/templates/list"
}

Response:
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resourceTemplates": [
      {
        "uriTemplate": "users://{userId}/profile",
        "name": "user-profile",
        "description": "User profile data",
        "mimeType": "application/json"
      }
    ]
  }
}
```

## 🔄 Resource Reading

```
Request:
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "resources/read",
  "params": {
    "uri": "users://123/profile"
  }
}

Response:
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "contents": [
      {
        "uri": "users://123/profile",
        "text": "{\"name\": \"Aung\", \"email\": \"aung@example.com\"}",
        "mimeType": "application/json"
      }
    ]
  }
}
```

## 🔔 Resource Subscriptions

Client က resource changes ကို subscribe လုပ်နိုင်သည်:

```typescript
// Server side - subscription handle လုပ်ခြင်း
server.server.setRequestHandler(
  SubscribeRequestSchema,
  async (request) => {
    const { uri } = request.params;
    // Subscription logic
    return {};
  }
);

// Resource update notification ပို့ခြင်း
server.server.notification({
  method: "notifications/resources/updated",
  params: { uri: "config://app/settings" },
});
```

## 📝 အနှစ်ချုပ်

- Resources သည် **read-only data** expose လုပ်သည်
- **Static URIs** နှင့် **URI Templates** သုံးနိုင်သည်
- **resources/list**, **resources/templates/list**, **resources/read** methods ရှိသည်
- **Subscriptions** ဖြင့် real-time updates ရနိုင်သည်

## ⏭️ နောက်တစ်ဆင့်

[Prompts အသေးစိတ်](03-prompts-deep-dive.md) တွင် prompts ကို လေ့လာပါ။
