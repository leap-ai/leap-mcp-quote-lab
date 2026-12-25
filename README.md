<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/leap-mcp-quote-lab/main/artwork/mobile-dark.webp">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/leap-ai/leap-mcp-quote-lab/main/artwork/mobile.webp">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/leap-mcp-quote-lab/main/artwork/desktop-dark.webp">
  <img src="https://raw.githubusercontent.com/leap-ai/leap-mcp-quote-lab/main/artwork/desktop.webp" width="100%" alt="Compare prices. Two models, one MCP client. FLUX.2 Pro and FLUX.2 Max.">
</picture>

# Compare FLUX prices with a Node.js MCP client

Send the same prompt to FLUX.2 Pro and Max through Leap Media MCP. Inspect both quotes without generating images or spending credit. [Use live quotes](#connect-to-leap).

[Use this template](https://github.com/leap-ai/leap-mcp-quote-lab/generate) · [MCP quote reference](https://www.tryleap.ai/docs/mcp/tools?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs#quote) · [Leap for developers](https://www.tryleap.ai/developers?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_product) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_readme)

**Try the sample without an API key.** The app compares two saved prices. The demo runs on Node.js 22.13 or later with no packages to install.

[Connect a server key](#connect-to-leap) for live quotes. This client only checks prices and model details. It spends no credit.

```sh
git clone https://github.com/leap-ai/leap-mcp-quote-lab.git
cd leap-mcp-quote-lab && npm start
```

Open [http://127.0.0.1:4313](http://127.0.0.1:4313). The demo uses fixed sample prices.

Choose **2** under Images. Select **Compare prices**, then expand Pro and Max to compare the arguments and result summaries. Change the image count to four and compare again.

<details>
<summary>See the local demo and run its tests</summary>

![Two sample FLUX prices with the Pro quote request expanded](preview.png)

Run `npm test` to check success and error cases offline.

</details>

## Compare the cost of a batch

The client sends the same input to Pro and Max. Compare the two totals before choosing a model. To test a larger batch, change `n` to 4 in both calls.

After the [MCP handshake](https://www.tryleap.ai/docs/mcp/connect?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs), send these `tools/call` parameters to `https://app.tryleap.ai/api/mcp`. Read `structuredContent.cost_usd` from the result. Repeat with `black-forest-labs/flux-2-pro`.

```json
{
  "name": "quote",
  "arguments": {
    "model": "black-forest-labs/flux-2-max",
    "input": {
      "prompt": "Layered paper islands in a cobalt sea",
      "aspect_ratio": "3:2",
      "n": 2
    }
  }
}
```

Check the current `aspect_ratio` options from your terminal with Node.js. This reads the public schema without a key. It sends no prompt or file and starts no run.

```sh
node --input-type=module <<'JS'
const response = await fetch("https://api.tryleap.ai/v1/public/models/black-forest-labs/flux-2-max")
if (!response.ok) throw Error("Model lookup failed " + response.status)
const model = await response.json()
console.log(model.id, model.status, model.input_schema.properties.aspect_ratio)
JS
```

## Connect to Leap

1. Stop the local server.
2. [Create a workspace key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_setup) for this example. New keys can read data and start paid runs. Keep the key on the server.
3. Copy [`.env.example`](.env.example) to `.env` in this directory.
4. Set `LEAP_API_KEY` in that file. Set `LEAP_LIVE=1` to enable live mode.
5. Run `npm start` again. Reload the page and check for **Live**.

Select **Compare prices** to send the prompt to Leap. The client requests quotes only. It cannot start a generation or spend credit.

## How it works

[client.js](client.js) runs in the browser. [leap.js](leap.js) runs on the server and talks to Leap.
[local.js](local.js) limits requests to the local address, checks the browser origin and serves only the demo files.

1. The server connects to [Leap Media MCP](https://www.tryleap.ai/docs/mcp/connect?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs) over Streamable HTTP. It uses a [workspace API key](https://www.tryleap.ai/docs/mcp/authentication?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs).
2. It sends `initialize` and `notifications/initialized` for protocol version `2025-06-18`. This small client targets Leap's stateless endpoint.
3. For each model it calls [get_model](https://www.tryleap.ai/docs/mcp/tools?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs) to check availability and aspect ratio.
4. It calls `quote` with the same prompt, shape and image count. The server reads `structuredContent` from JSON or server-sent events.
5. The chart compares the totals in US dollars. The browser displays the parameters and a result summary for each quote without any headers.

The server chooses both tool names. Do not add an endpoint that forwards arbitrary tool calls from the browser.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.

For a 401, check the key on the server. For a 403, check the workspace permissions.

For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_docs).

The MIT license covers the code. Replace the Leap branding and artwork when you publish your own app.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE)

[FLUX.2 Pro](https://www.tryleap.ai/models/black-forest-labs/flux-2-pro) and [FLUX.2 Max](https://www.tryleap.ai/models/black-forest-labs/flux-2-max) · [All eight GitHub examples](https://www.tryleap.ai/docs/examples/github?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_examples)
