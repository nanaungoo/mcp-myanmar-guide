import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Server configurations
const servers = [
  {
    name: "hello-world",
    command: "node",
    args: ["../01-hello-world/build/index.js"],
  },
  {
    name: "tools",
    command: "node",
    args: ["../02-tool-server/build/index.js"],
  },
];

async function main() {
  console.log("🤖 MCP Client Example\n");

  // Connect to servers
  const clients: Map<string, Client> = new Map();

  for (const config of servers) {
    try {
      const transport = new StdioClientTransport({
        command: config.command,
        args: config.args,
      });

      const client = new Client(
        { name: `client-${config.name}`, version: "1.0.0" },
        { capabilities: {} }
      );

      await client.connect(transport);
      clients.set(config.name, client);
      console.log(`✅ ${config.name} server ချိတ်ဆက်ပြီး`);
    } catch (error) {
      console.error(`❌ ${config.name} ချိတ်ဆက်၍ မရ`);
    }
  }

  // List all tools
  console.log("\n📋 Available Tools:");
  for (const [name, client] of clients) {
    const { tools } = await client.listTools();
    for (const tool of tools) {
      console.log(`  [${name}] ${tool.name}: ${tool.description}`);
    }
  }

  // Call hello tool
  const helloClient = clients.get("hello-world");
  if (helloClient) {
    console.log("\n🧪 Testing hello tool:");
    const result = await helloClient.callTool({
      name: "hello",
      arguments: { name: "မြန်မာ" },
    });
    console.log(`  Result: ${result.content[0].text}`);
  }

  // Call BMI tool
  const toolsClient = clients.get("tools");
  if (toolsClient) {
    console.log("\n🧪 Testing BMI calculator:");
    const result = await toolsClient.callTool({
      name: "calculate-bmi",
      arguments: { weightKg: 70, heightM: 1.75 },
    });
    console.log(`  Result: ${result.content[0].text}`);
  }

  // List resources
  console.log("\n📦 Available Resources:");
  for (const [name, client] of clients) {
    const { resources } = await client.listResources();
    for (const resource of resources) {
      console.log(`  [${name}] ${resource.name}: ${resource.uri}`);
    }
  }

  // Cleanup
  console.log("\n👋 Disconnecting...");
  for (const [name, client] of clients) {
    await client.close();
    console.log(`  Disconnected from ${name}`);
  }
}

main().catch(console.error);
