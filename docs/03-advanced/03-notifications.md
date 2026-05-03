# Notifications နှင့် Streaming

## 📖 Notifications ဆိုတာ ဘာလဲ?

Notifications သည် **one-way messages** များ ဖြစ်ပါသည်။ Response မလိုအပ်ပါ။

## 📢 Notification Types

### 1. Resource Updates

```typescript
// Resource change notification ပို့ခြင်း
server.server.notification({
  method: "notifications/resources/updated",
  params: {
    uri: "file:///path/to/changed/file",
  },
});

// Resource list change notification
server.server.notification({
  method: "notifications/resources/list_changed",
});
```

### 2. Tool Updates

```typescript
// Tool list change notification
server.server.notification({
  method: "notifications/tools/list_changed",
});
```

### 3. Prompt Updates

```typescript
// Prompt list change notification
server.server.notification({
  method: "notifications/prompts/list_changed",
});
```

### 4. Logging

```typescript
// Log message notification
server.server.notification({
  method: "notifications/message",
  params: {
    level: "info",
    logger: "my-server",
    message: "Operation completed successfully",
    data: { processed: 42 },
  },
});
```

## 🔄 Progress Tracking

```typescript
server.tool(
  "long-task",
  "ကြာမြင့်သော task",
  { steps: z.number() },
  async ({ steps }) => {
    for (let i = 0; i < steps; i++) {
      // Progress notification ပို့ခြင်း
      server.server.notification({
        method: "notifications/progress",
        params: {
          progress: i + 1,
          total: steps,
          message: `Step ${i + 1} of ${steps}`,
        },
      });

      await processStep(i);
    }

    return {
      content: [{
        type: "text",
        text: `${steps} steps ပြီးဆုံးပါပြီ`,
      }],
    };
  }
);
```

## 📡 Client-side Notification Handling

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";

const client = new Client(
  { name: "my-client", version: "1.0.0" },
  { capabilities: {} }
);

// Notification handlers
client.setNotificationHandler(
  "notifications/resources/updated",
  async (notification) => {
    console.log("Resource updated:", notification.params.uri);
    // Cache refresh logic
  }
);

client.setNotificationHandler(
  "notifications/message",
  async (notification) => {
    const { level, message, data } = notification.params;
    console.log(`[${level}] ${message}`, data);
  }
);

client.setNotificationHandler(
  "notifications/progress",
  async (notification) => {
    const { progress, total, message } = notification.params;
    console.log(`Progress: ${progress}/${total} - ${message}`);
  }
);
```

## 🔔 Subscription Pattern

```typescript
// Resource subscription
await client.subscribeResource("file:///important/file");

// Subscription handler
client.setNotificationHandler(
  "notifications/resources/updated",
  async (notification) => {
    if (notification.params.uri === "file:///important/file") {
      // File changed - refresh
      const updated = await client.readResource(notification.params.uri);
      console.log("New content:", updated);
    }
  }
);

// Unsubscribe when done
await client.unsubscribeResource("file:///important/file");
```

## 📝 အနှစ်ချုပ်

- Notifications သည် **one-way messages** ဖြစ်သည်
- **Resource, tool, prompt** updates အတွက် notification ပို့သည်
- **Progress tracking** ဖြင့် long-running tasks monitor လုပ်သည်
- **Subscriptions** ဖြင့် specific changes track လုပ်သည်

## ⏭️ နောက်တစ်ဆင့်

[Multi-Server Architecture](04-multi-server.md) တွင် multiple servers ချိတ်ဆက်ပုံကို လေ့လာပါ။
