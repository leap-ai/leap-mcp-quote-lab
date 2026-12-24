# Leap MCP client for Node.js and JavaScript

Compare FLUX.2 Pro and Max prices with a read-only Model Context Protocol client. Inspect a tool call in the browser.

[Use this template](https://github.com/leap-ai/leap-mcp-quote-lab/generate) · [Leap docs](https://www.tryleap.ai/docs/quickstart) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_readme)

![Local demo of Leap MCP client for Node.js and JavaScript](preview.png)

## Try the local demo

Use Node.js 22.13 or newer. The app has no package dependencies. The demo makes no calls to Leap.

```sh
git clone https://github.com/leap-ai/leap-mcp-quote-lab.git
cd leap-mcp-quote-lab
npm test
npm start
```

Open [http://127.0.0.1:4313](http://127.0.0.1:4313). Change the image count and select **Compare prices**. The demo uses fixed sample prices. Expand the tool call to inspect the JSON.

## Connect to Leap

1. Stop the local server.
2. [Create a workspace key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=leap-mcp-quote-lab_setup) with `generations:read` only.
3. Copy [`.env.example`](.env.example) to `.env` in this directory.
4. Set `LEAP_API_KEY` in that file. Set `LEAP_LIVE=1` to enable live mode.
5. Run `npm start` again. Reload the page and check for **Live**.

Select **Compare prices** to send the prompt to Leap. The client requests quotes only. It cannot start a generation or spend credit.

## How it works

[client.js](client.js) runs in the browser. [leap.js](leap.js) runs on the server and talks to Leap.
[local.js](local.js) limits requests to the local address, checks the browser origin and serves only the demo files.

1. The server connects to [Leap Media MCP](https://www.tryleap.ai/docs/mcp/connect) over Streamable HTTP. It uses a [read-only API key](https://www.tryleap.ai/docs/mcp/authentication).
2. It sends `initialize` and `notifications/initialized` for protocol version `2025-06-18`. This small client targets Leap's stateless endpoint.
3. For each model it calls [get_model](https://www.tryleap.ai/docs/mcp/tools) to check availability and aspect ratio.
4. It calls `quote` with the same prompt, shape and image count. The server reads `structuredContent` from JSON or server-sent events.
5. The chart compares the totals in US dollars. The browser displays the first tool call without any headers.

The server chooses both tool names. Do not add an endpoint that forwards arbitrary tool calls from the browser.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.

For a 401, check the key on the server. For a 403, check its scopes.

For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors).

The Leap mark identifies the API provider. Replace it with your own branding for your project.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE)
