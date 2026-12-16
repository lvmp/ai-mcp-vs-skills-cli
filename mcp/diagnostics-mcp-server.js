import readline from 'readline';
import { pathToFileURL } from 'url';

/**
 * Branch 03 — Real, Surgical Read-Only MCP Server (JSON-RPC 2.0 over stdio).
 * Exposes ONLY 2 strictly-typed, read-only tools with tenant scoping (~360 schema tokens total).
 * Zero destructive write/delete tools exposed!
 */
export const SURGICAL_TOOLS = [
  {
    name: 'inspect_order_readonly',
    description: 'Read-only lookup of a single order diagnostic snapshot scoped by tenantId and orderId.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        tenantId: { type: 'string', pattern: '^[a-z0-9-]+$' },
        orderId: { type: 'string', pattern: '^ORD-[0-9]{4}-[0-9]{3}$' }
      },
      required: ['tenantId', 'orderId'],
      additionalProperties: false
    }
  },
  {
    name: 'get_db_pool_health',
    description: 'Read-only check of the Spring Boot PostgreSQL connection pool health and latency.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false
    }
  }
];

const ORDERS = {
  'tenant-a:ORD-2026-001': {
    orderId: 'ORD-2026-001',
    tenantId: 'tenant-a',
    status: 'PAYMENT_TIMEOUT',
    amount: 349.9,
    gatewayError: 'GATEWAY_504_RETRY_PENDING'
  }
};

function handleRequest(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        serverInfo: { name: 'spring-diagnostics-readonly-mcp', version: '1.0.0' },
        capabilities: { tools: {} }
      }
    };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: SURGICAL_TOOLS } };
  }
  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};
    if (toolName === 'inspect_order_readonly') {
      if (!/^[a-z0-9-]+$/.test(args.tenantId || '') || !/^ORD-[0-9]{4}-[0-9]{3}$/.test(args.orderId || '')) {
        return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Invalid tenantId or orderId format' } };
      }
      const found = ORDERS[`${args.tenantId}:${args.orderId}`];
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(found || { error: 'NOT_FOUND' }) }],
          isError: !found
        }
      };
    }
    if (toolName === 'get_db_pool_health') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ status: 'UP', poolActive: 4, poolMax: 20, latencyMs: 6 }) }]
        }
      };
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unsupported method: ${method}` } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    if (!line.trim()) return;
    try {
      const req = JSON.parse(line);
      const res = handleRequest(req);
      process.stdout.write(JSON.stringify(res) + '\n');
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }) + '\n');
    }
  });
}
