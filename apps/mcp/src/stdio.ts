import { createPool } from "@chess/coach";
import { createProcessEngine } from "@chess/coach/process";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createMcpServer } from "./server.ts";

const engine = createPool(2, createProcessEngine);
serveStdio(() => createMcpServer({ engine }));

process.once("exit", () => {
  engine.close();
});
