import { Problem, check } from "./local.js";

const endpoint = "https://app.tryleap.ai/api/mcp";
const protocol = "2025-06-18";

// Leap Media MCP is stateless. Only this server selects tools and models.
async function connect(key, request) {
  let sequence = 0;
  async function rpc(method, params, notification = false) {
    const id = notification ? undefined : ++sequence;
    const response = await request(endpoint, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: "Bearer " + key,
        Accept: "application/json, text/event-stream",
        "Content-Type": "application/json",
        "MCP-Protocol-Version": protocol,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    });
    check(response);
    if (notification) return;
    let reply;
    if (response.headers.get("content-type")?.includes("text/event-stream")) {
      // A short tool call can return progress events before the JSON-RPC result.
      let buffer = "";
      events: for await (const chunk of response.body.pipeThrough(
        new TextDecoderStream(),
      )) {
        buffer += chunk;
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop();
        for (const block of blocks) {
          const data = block
            .split(/\r?\n/)
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5))
            .join("\n");
          if (!data) continue;
          const event = JSON.parse(data);
          if (event.id === id) {
            reply = event;
            break events;
          }
        }
      }
    } else reply = await response.json();
    if (reply?.id !== id || !reply.result || reply.result.isError)
      throw new Problem(
        "Leap could not complete " +
          (params?.name || method) +
          ". Check the model and key permissions.",
      );
    return reply.result;
  }
  const info = await rpc("initialize", {
    protocolVersion: protocol,
    capabilities: {},
    clientInfo: { name: "leap-mcp-quote-lab", version: "1.0.0" },
  });
  if (info.protocolVersion !== protocol)
    throw new Problem("Check the MCP protocol version.");
  await rpc("notifications/initialized", {}, true);
  return async (name, args) => {
    const result = await rpc("tools/call", { name, arguments: args });
    if (!result.structuredContent) throw new Problem("Missing tool result.");
    return result.structuredContent;
  };
}

export function createApp(key, request = fetch) {
  return async (path, { prompt, ratio, count }) => {
    if (path === "/mode") return { live: !!key };
    if (
      path !== "/compare" ||
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > 4000 ||
      ![1, 2, 3, 4].includes(count) ||
      !["1:1", "3:2", "2:3"].includes(ratio)
    )
      throw new Problem("Check the prompt, shape and image count.");
    const call = key ? await connect(key, request) : null;
    const input = { prompt: prompt.trim(), aspect_ratio: ratio, n: count };
    const rows = [];
    for (const [variant, cents] of [
      ["pro", 6],
      ["max", 14],
    ]) {
      const model = "black-forest-labs/flux-2-" + variant;
      if (!call) {
        rows.push({ model, cost: ((cents * count) / 100).toFixed(2) });
        continue;
      }
      const schema = await call("get_model", { model });
      if (
        schema.unavailable ||
        !schema.input_schema?.properties?.aspect_ratio?.enum?.includes(ratio)
      )
        throw new Problem("This model or shape is unavailable.");
      const quote = await call("quote", { model, input });
      if (
        quote.model !== model ||
        typeof quote.cost_usd !== "string" ||
        !/^\d+(\.\d+)?$/.test(quote.cost_usd)
      )
        throw new Problem("Price unavailable.");
      rows.push({ model, cost: quote.cost_usd });
    }
    return { rows, input };
  };
}
