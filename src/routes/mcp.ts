// Manually maintained: deny access until authenticated tenant-scoped MCP is implemented.
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      ANY: () => new Response("MCP unavailable", { status: 503, headers: { "Cache-Control": "no-store" } }),
    },
  },
});
