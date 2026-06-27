/**
 * 座標省略検証: Claude が地名から座標を自律補完するか
 *
 * Usage:
 *   GEONICDB_URL=http://localhost:3000 ANTHROPIC_API_KEY=sk-... node 03-geocoding-test.mjs
 */

import Anthropic from "@anthropic-ai/sdk";

const GEONICDB_URL = process.env.GEONICDB_URL || "http://localhost:3000";

const tools = await fetch(`${GEONICDB_URL}/tools.json`)
  .then((r) => r.json())
  .then((d) => d.tools.filter((t) => t.name === "entities"));

const client = new Anthropic();

// 座標を一切渡さないプロンプト — Claude が自律的に補完するかを観察
const userPrompt =
  "東京駅から500m以内の OffStreetParking を空き台数が多い順に教えてください。";

console.log("=== 実行プロンプト ===");
console.log(userPrompt);
console.log();

const response = await client.messages.create({
  model: "claude-sonnet-4-6",
  max_tokens: 1024,
  tools,
  messages: [{ role: "user", content: userPrompt }],
});

console.log("=== stop_reason ===");
console.log(response.stop_reason);
console.log();
console.log("=== content (JSON) ===");
console.log(JSON.stringify(response.content, null, 2));
