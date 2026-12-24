const $ = (id) => document.getElementById(id);
const form = document.querySelector("form");
const controls = document.querySelector("fieldset");
async function post(path, body = {}) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "Use the local server address.");
  return data;
}
const message = (text) => ($("status").textContent = text);
let live;
form.oninput = () => {
  $("results").hidden = true;
  $("label").textContent = "Compare two models";
  message("Compare again to update the quotes.");
};
form.onsubmit = async (event) => {
  event.preventDefault();
  controls.disabled = true;
  $("results").hidden = true;
  message(live ? "Requesting two quotes from Leap…" : "Loading sample quotes…");
  try {
    const { rows, input } = await post("/compare", {
      prompt: $("prompt").value,
      ratio: $("ratio").value,
      count: Number($("count").value),
    });
    for (const [i, row] of rows.entries()) {
      $("cost" + i).textContent = "$" + row.cost;
      $("bar" + i).value =
        Number(row.cost) /
        Math.max(...rows.map((row) => Number(row.cost)), 0.000001);
      $("details" + i).textContent = JSON.stringify(
        {
          method: "tools/call",
          params: { name: "quote", arguments: { model: row.model, input } },
          [live ? "resultSummary" : "demoResult"]: {
            model: row.model,
            cost_usd: row.cost,
          },
        },
        null,
        2,
      );
    }
    $("results").hidden = false;
    $("label").textContent =
      (live ? "Leap quotes" : "Sample prices") +
      " · " +
      input.n +
      (input.n === 1 ? " image" : " images");
    message(
      live
        ? "Quotes received. No credit used."
        : "Sample prices only. No calls to Leap.",
    );
  } catch (error) {
    message(error.message);
  } finally {
    controls.disabled = false;
  }
};
try {
  live = (await post("/mode")).live;
  $("mode").textContent = live ? "Live" : "Local demo";
  $("notice").textContent = live
    ? "Leap receives the prompt. This app can only read model details and prices."
    : "Try sample prices without a key. Change the image count to compare totals.";
  controls.disabled = false;
  if (!live) form.requestSubmit();
} catch {
  message("Check the local server and reload this page.");
}
