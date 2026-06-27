/**
 * GeonicDB × Claude Tool Use dogfood script
 * Fetches tools.json from local GeonicDB, passes to Claude,
 * and executes the resulting tool call against the GeonicDB API.
 *
 * Usage:
 *   GEONICDB_URL=http://localhost:3000 ANTHROPIC_API_KEY=sk-... node 02-claude-tool-call.mjs
 */

import Anthropic from "@anthropic-ai/sdk";

const GEONICDB_URL = process.env.GEONICDB_URL || "http://localhost:3000";
const TENANT = process.env.GEONICDB_TENANT || "default";

async function fetchToolsJson() {
  const res = await fetch(`${GEONICDB_URL}/tools.json`);
  if (!res.ok) throw new Error(`Failed to fetch tools.json: ${res.status}`);
  const data = await res.json();
  return data.tools;
}

async function executeToolCall(toolName, toolInput) {
  if (toolName !== "entities") {
    throw new Error(`Unsupported tool: ${toolName}`);
  }

  const { action, latitude, longitude, maxDistance, type, limit } = toolInput;

  if (action !== "search_by_location") {
    throw new Error(`Unsupported action: ${action}`);
  }

  // NGSI-LD geo-query: georel=near;maxDistance==<m>&geometry=Point&coordinates=[lon,lat]
  const coords = JSON.stringify([longitude, latitude]);
  const params = new URLSearchParams({
    georel: `near;maxDistance==${maxDistance || 500}`,
    geometry: "Point",
    coordinates: coords,
    limit: String(limit || 20),
  });
  if (type) {
    params.set("type", type);
  }

  const url = `${GEONICDB_URL}/ngsi-ld/v1/entities?${params}`;
  console.log(`\n[Tool Execution] GET ${url}`);

  const res = await fetch(url, {
    headers: { "Fiware-Service": TENANT },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GeonicDB error ${res.status}: ${text}`);
  }

  return await res.json();
}

async function main() {
  console.log("=== GeonicDB × Claude Tool Use sample ===");
  console.log(`GeonicDB URL: ${GEONICDB_URL}`);
  console.log("");

  // Step 1: Fetch tools.json
  console.log("[Step 1] Fetching tools.json from GeonicDB...");
  const tools = await fetchToolsJson();
  const entitiesTools = tools.filter((t) => t.name === "entities");
  console.log(`Tools loaded: ${tools.map((t) => t.name).join(", ")}`);

  // Step 2: Call Claude with tools
  const client = new Anthropic();
  const userMessage = "東京駅から500m以内の駐車場を教えてください";

  console.log(`\n[Step 2] Sending prompt to Claude: "${userMessage}"`);
  console.log("Model: claude-sonnet-4-6");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    tools: entitiesTools,
    messages: [{ role: "user", content: userMessage }],
  });

  console.log(`\n[Step 2 Response]`);
  console.log(`Stop reason: ${response.stop_reason}`);

  const toolUseBlocks = response.content.filter((b) => b.type === "tool_use");
  const textBlocks = response.content.filter((b) => b.type === "text");

  if (textBlocks.length > 0) {
    console.log(`\nText from Claude:\n${textBlocks.map((b) => b.text).join("\n")}`);
  }

  if (toolUseBlocks.length === 0) {
    console.log("\n⚠️  Claude did not make a tool call. Showing raw response.");
    console.log(JSON.stringify(response.content, null, 2));
    return;
  }

  for (const toolCall of toolUseBlocks) {
    console.log(`\n[Tool Call]`);
    console.log(`  Tool: ${toolCall.name}`);
    console.log(`  Input: ${JSON.stringify(toolCall.input, null, 2)}`);

    // Step 3: Execute tool call against GeonicDB
    console.log("\n[Step 3] Executing tool call against GeonicDB...");
    const toolResult = await executeToolCall(toolCall.name, toolCall.input);

    console.log(`\n[Tool Result] ${toolResult.length} entities found:`);
    for (const entity of toolResult) {
      const name = entity.name?.value || entity.id;
      const coords = entity.location?.value?.coordinates || [];
      const available = entity.availableSpotNumber?.value ?? "N/A";
      console.log(`  - ${name} [${coords[1]}, ${coords[0]}] 空き: ${available}台`);
    }

    // Step 4: Return result to Claude for natural language response
    console.log("\n[Step 4] Sending tool result back to Claude...");
    const finalResponse = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      tools: entitiesTools,
      messages: [
        { role: "user", content: userMessage },
        { role: "assistant", content: response.content },
        {
          role: "user",
          content: [
            {
              type: "tool_result",
              tool_use_id: toolCall.id,
              content: JSON.stringify(toolResult),
            },
          ],
        },
      ],
    });

    console.log("\n[Final Claude Response]");
    for (const block of finalResponse.content) {
      if (block.type === "text") {
        console.log(block.text);
      }
    }
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
