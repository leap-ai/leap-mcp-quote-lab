import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "./leap.js";

const input = { prompt: "lake", count: 2, ratio: "1:1" };
test("local samples require no key or connection", async () => {
  const app = createApp(null, () => assert.fail("unexpected request"));
  assert.deepEqual(
    (await app("/compare", input)).rows.map((r) => r.cost),
    ["0.12", "0.28"],
  );
  await assert.rejects(app("/generate", input));
  await assert.rejects(app("/compare", { ...input, count: 9 }));
});
for (const stream of [false, true])
  test(
    "read-only MCP connection over " + (stream ? "SSE" : "JSON"),
    async () => {
      const calls = [];
      const app = createApp("example", async (url, options) => {
        assert.equal(url, "https://app.tryleap.ai/api/mcp");
        assert.equal(options.headers.Authorization, "Bearer example");
        const { id, method, params } = JSON.parse(options.body);
        calls.push(params.name || method);
        if (method === "notifications/initialized")
          return new Response(null, { status: 202 });
        const result =
          method === "initialize"
            ? { protocolVersion: "2025-06-18" }
            : {
                structuredContent:
                  params.name === "get_model"
                    ? {
                        input_schema: {
                          properties: { aspect_ratio: { enum: ["1:1"] } },
                        },
                      }
                    : { model: params.arguments.model, cost_usd: "0.08" },
              };
        const rpc = { id, result, jsonrpc: "2.0" };
        return stream
          ? new Response(
              ": keep-alive\n\nevent: message\ndata: " +
                JSON.stringify(rpc) +
                "\r\n\r\n",
              { headers: { "Content-Type": "text/event-stream" } },
            )
          : Response.json(rpc);
      });
      const { rows } = await app("/compare", { ...input, name: "generate" });
      assert.deepEqual(calls, [
        "initialize",
        "notifications/initialized",
        "get_model",
        "quote",
        "get_model",
        "quote",
      ]);
      assert.equal(rows[1].cost, "0.08");
    },
  );
test("an invalid key produces a safe error", async () => {
  const app = createApp(
    "example",
    async () => new Response("private upstream details", { status: 401 }),
  );
  await assert.rejects(app("/compare", input), {
    message: "Check the API key on the server.",
  });
});
