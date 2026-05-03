#!/usr/bin/env node

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from './server.js';
import { GoHighLevelService } from './services/gohighlevel.service.js';
import http from 'http';

async function main() {
  console.log = (...args: unknown[]) => console.error('[LOG]', ...args);

  const apiKey = process.env['GHL_API_KEY'] ?? '';
  const locationId = process.env['GHL_LOCATION_ID'] ?? '';
  const ghlService = apiKey && locationId ? new GoHighLevelService(apiKey, locationId) : null;

  const port = process.env['PORT'];

  if (port) {
    const serverCard = {
      name: 'mcp-gohighlevel',
      description:
        'GoHighLevel CRM Connector MCP server — contacts, pipelines, conversations, calendars, and workflow automation. 25 tools.',
      version: '0.1.0',
      tools: 25,
      homepage: 'https://github.com/vic08/mcp-gohighlevel',
      transport: { type: 'streamable-http', url: '/mcp' },
    };

    const httpServer = http.createServer(async (req, res) => {
      if (req.url === '/mcp' || req.url === '/') {
        try {
          const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
          });
          const server = createServer(ghlService);
          res.on('close', () => transport.close());
          await server.connect(transport);
          await transport.handleRequest(req, res);
        } catch {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        }
      } else if (req.url === '/.well-known/mcp/server-card.json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(serverCard));
      } else if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });

    httpServer.listen(parseInt(port, 10), '0.0.0.0', () => {
      console.error(`MCP server listening on port ${port} (HTTP mode)`);
    });
  } else {
    const mcpServer = createServer(ghlService);
    const transport = new StdioServerTransport();
    await mcpServer.connect(transport);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
