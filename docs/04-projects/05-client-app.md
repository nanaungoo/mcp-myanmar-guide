# MCP Client Application Project

## 🎯 ရည်ရွယ်ချက်

MCP server များနှင့် ချိတ်ဆက်ပြီး tools, resources, prompts များကို သုံးနိုင်သော client application တစ်ခု တည်ဆောက်ပါမည်။

## 💻 Implementation

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import * as readline from "readline";

// Server configurations
const serverConfigs = [
  {
    name: "filesystem",
    command: "node",
    args: ["./servers/filesystem/build/index.js"],
    env: { ROOT_DIR: "./workspace" },
  },
  {
    name: "database",
    command: "node",
    args: ["./servers/database/build/index.js"],
    env: { DB_PATH: "./data.db" },
  },
];

// MCP Client class
class MCPClientApp {
  private clients: Map<string, Client> = new Map();
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  // Servers များနှင့် ချိတ်ဆက်ခြင်း
  async connectAll() {
    for (const config of serverConfigs) {
      try {
        const transport = new StdioClientTransport({
          command: config.command,
          args: config.args,
          env: config.env,
        });

        const client = new Client(
          { name: `client-${config.name}`, version: "1.0.0" },
          { capabilities: {} }
        );

        await client.connect(transport);
        this.clients.set(config.name, client);
        console.log(`✅ ${config.name} server ချိတ်ဆက်ပြီး`);
      } catch (error) {
        console.error(`❌ ${config.name} server ချိတ်ဆက်၍ မရ: ${error.message}`);
      }
    }
  }

  // Tools list ယူခြင်း
  async listAllTools() {
    const allTools: { server: string; name: string; description: string }[] = [];

    for (const [serverName, client] of this.clients) {
      const { tools } = await client.listTools();
      for (const tool of tools) {
        allTools.push({
          server: serverName,
          name: tool.name,
          description: tool.description || "",
        });
      }
    }

    return allTools;
  }

  // Tool call ခြင်း
  async callTool(serverName: string, toolName: string, args: Record<string, any>) {
    const client = this.clients.get(serverName);
    if (!client) {
      throw new Error(`Server "${serverName}" not found`);
    }

    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });

    return result;
  }

  // Resources list ယူခြင်း
  async listAllResources() {
    const allResources: { server: string; uri: string; name: string }[] = [];

    for (const [serverName, client] of this.clients) {
      const { resources } = await client.listResources();
      for (const resource of resources) {
        allResources.push({
          server: serverName,
          uri: resource.uri,
          name: resource.name,
        });
      }
    }

    return allResources;
  }

  // Resource read ခြင်း
  async readResource(serverName: string, uri: string) {
    const client = this.clients.get(serverName);
    if (!client) {
      throw new Error(`Server "${serverName}" not found`);
    }

    const result = await client.readResource(uri);
    return result;
  }

  // Interactive mode
  async interactive() {
    console.log("\n🤖 MCP Client - Interactive Mode");
    console.log("Commands: tools, call, resources, read, quit\n");

    const prompt = () => {
      this.rl.question("mcp> ", async (input) => {
        const parts = input.trim().split(" ");
        const command = parts[0];

        try {
          switch (command) {
            case "tools": {
              const tools = await this.listAllTools();
              console.log("\nAvailable Tools:");
              for (const tool of tools) {
                console.log(`  [${tool.server}] ${tool.name}: ${tool.description}`);
              }
              break;
            }

            case "call": {
              // call <server> <tool> <args_json>
              const server = parts[1];
              const tool = parts[2];
              const args = parts[3] ? JSON.parse(parts[3]) : {};
              const result = await this.callTool(server, tool, args);
              console.log("\nResult:", JSON.stringify(result, null, 2));
              break;
            }

            case "resources": {
              const resources = await this.listAllResources();
              console.log("\nAvailable Resources:");
              for (const res of resources) {
                console.log(`  [${res.server}] ${res.name}: ${res.uri}`);
              }
              break;
            }

            case "read": {
              // read <server> <uri>
              const server = parts[1];
              const uri = parts[2];
              const result = await this.readResource(server, uri);
              console.log("\nContent:", JSON.stringify(result, null, 2));
              break;
            }

            case "quit":
              console.log("👋 Bye!");
              this.rl.close();
              process.exit(0);

            default:
              console.log("Unknown command. Use: tools, call, resources, read, quit");
          }
        } catch (error) {
          console.error("Error:", error.message);
        }

        prompt();
      });
    };

    prompt();
  }

  // Cleanup
  async disconnect() {
    for (const [name, client] of this.clients) {
      await client.close();
      console.log(`Disconnected from ${name}`);
    }
  }
}

// Main
async function main() {
  const app = new MCPClientApp();

  try {
    await app.connectAll();
    await app.interactive();
  } catch (error) {
    console.error("Fatal error:", error);
    await app.disconnect();
    process.exit(1);
  }
}

main();
```

## 🧪 အသုံးပြုပုံ

```bash
# Start client
npx tsx src/client.ts

# Commands:
mcp> tools                          # All tools list
mcp> call filesystem read_file {"path":"./README.md"}  # Tool call
mcp> resources                      # All resources list
mcp> read filesystem file:///README.md                 # Resource read
mcp> quit                           # Exit
```

## 📝 အနှစ်ချုပ်

- **Multi-server client** ဖြင့် servers အများအပြား ချိတ်ဆက်နိုင်သည်
- **Interactive CLI** ဖြင့် tools/resources များကို စမ်းသပ်နိုင်သည်
- **Tool routing** ဖြင့် server name prefix ဖြင့် call လုပ်နိုင်သည်
