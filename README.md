# @vic08/mcp-gohighlevel

GoHighLevel CRM Connector MCP server — contacts, pipelines, conversations, calendars, and workflow automation for AI agencies.

**25 tools** covering the full CRM lifecycle. Built for AI automation agencies and marketing agencies using GoHighLevel as their CRM.

## Quick Start

```bash
# Install globally
npm install -g @vic08/mcp-gohighlevel

# Run with API credentials
GHL_API_KEY=your-token GHL_LOCATION_ID=your-location-id mcp-gohighlevel
```

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "npx",
      "args": ["-y", "@vic08/mcp-gohighlevel"],
      "env": {
        "GHL_API_KEY": "your-private-integration-token",
        "GHL_LOCATION_ID": "your-location-id"
      }
    }
  }
}
```

### Cline

Add to your Cline MCP settings:

```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "npx",
      "args": ["-y", "@vic08/mcp-gohighlevel"],
      "env": {
        "GHL_API_KEY": "your-private-integration-token",
        "GHL_LOCATION_ID": "your-location-id"
      }
    }
  }
}
```

## Authentication

This server uses **GoHighLevel Private Integration Tokens** (static Bearer tokens that don't expire).

1. Go to your GoHighLevel sub-account → **Settings** → **Integrations** → **Private Integrations**
2. Create a new integration with the scopes you need (contacts, opportunities, calendars, conversations, workflows)
3. Copy the **Private Integration Token** and your **Location ID**
4. Set them as environment variables: `GHL_API_KEY` and `GHL_LOCATION_ID`

## Tools (25)

### Contact Management (8 tools)

| Tool | Description | Read-Only |
|------|-------------|-----------|
| `ghl_search_contacts` | Search/filter contacts by name, email, phone, company | Yes |
| `ghl_get_contact` | Get full contact details by ID | Yes |
| `ghl_create_contact` | Create a new contact with tags, source, assignment | No |
| `ghl_update_contact` | Update contact fields (partial update) | No |
| `ghl_upsert_contact` | Create or update by email/phone (dedup-safe) | No |
| `ghl_add_contact_tags` | Add tags to a contact | No |
| `ghl_remove_contact_tags` | Remove tags from a contact | No |
| `ghl_create_contact_note` | Add a note to the contact timeline | No |

### Pipeline & Opportunity Management (6 tools)

| Tool | Description | Read-Only |
|------|-------------|-----------|
| `ghl_get_pipelines` | List all pipelines with stages | Yes |
| `ghl_search_opportunities` | Search deals by pipeline, stage, status, assignee | Yes |
| `ghl_create_opportunity` | Create a new deal in a pipeline | No |
| `ghl_update_opportunity` | Update deal stage, value, or assignment | No |
| `ghl_update_opportunity_status` | Quick win/loss/abandoned marking | No |
| `ghl_upsert_opportunity` | Create or update deal (idempotent) | No |

### Calendar & Appointments (4 tools)

| Tool | Description | Read-Only |
|------|-------------|-----------|
| `ghl_get_calendars` | List all calendars | Yes |
| `ghl_get_free_slots` | Check availability for a calendar | Yes |
| `ghl_create_appointment` | Book an appointment for a contact | No |
| `ghl_update_appointment` | Reschedule or change appointment status | No |

### Conversations & Messaging (4 tools)

| Tool | Description | Read-Only |
|------|-------------|-----------|
| `ghl_search_conversations` | Search conversation threads | Yes |
| `ghl_get_conversation` | Get conversation details | Yes |
| `ghl_get_conversation_messages` | Read messages in a thread | Yes |
| `ghl_send_message` | Send SMS, Email, or WhatsApp message | No |

### Workflows & Discovery (3 tools)

| Tool | Description | Read-Only |
|------|-------------|-----------|
| `ghl_get_workflows` | List all workflows | Yes |
| `ghl_add_contact_to_workflow` | Enroll a contact in a workflow | No |
| `ghl_get_custom_fields` | List custom field definitions | Yes |

## Prompts (3)

| Prompt | Description |
|--------|-------------|
| `agency_health_check` | Full CRM health check — pipeline status, active deals, conversations, upcoming appointments |
| `pipeline_review` | Deep dive into pipeline performance — deal distribution, conversion rates, stuck deals |
| `contact_outreach_plan` | Generate a targeted outreach plan for contacts matching a query or tag |

## Use Cases

- **Agency CRM automation** — AI agents that manage contacts, deals, and follow-ups
- **Pipeline monitoring** — Automated reports on deal progress and bottlenecks
- **Multi-channel outreach** — AI-driven SMS/email campaigns via GoHighLevel
- **Appointment scheduling** — AI booking assistants that check availability and book calls
- **Workflow orchestration** — Trigger automations based on AI analysis of contact data

## Deployment

### MCPize

```bash
# Deploy to MCPize
mcpize deploy
```

Configuration is in `mcpize.yaml`. Credentials (`GHL_API_KEY`, `GHL_LOCATION_ID`) are configured during deployment.

### Smithery

Configuration schema is in `smithery-config-schema.json`.

### HTTP Mode

Set the `PORT` environment variable to start in HTTP mode (for hosted deployments):

```bash
PORT=8080 GHL_API_KEY=your-token GHL_LOCATION_ID=your-location-id node dist/index.js
```

Endpoints:
- `POST /mcp` — MCP Streamable HTTP transport
- `GET /.well-known/mcp/server-card.json` — Server discovery card
- `GET /health` — Health check

## Development

```bash
# Install dependencies
pnpm install

# Run in dev mode
GHL_API_KEY=your-token GHL_LOCATION_ID=your-location-id pnpm dev

# Run tests
pnpm test

# Type check
pnpm typecheck

# Lint & format
pnpm lint
pnpm format:check
```

## License

MIT
