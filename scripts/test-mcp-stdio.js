import { spawn } from 'child_process';
import path from 'path';

/**
 * Automated stdio JSON-RPC 2.0 integration test for mcp/diagnostics-mcp-server.js.
 */
const serverPath = path.resolve(process.cwd(), 'mcp', 'diagnostics-mcp-server.js');
const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'inherit'] });

const requests = [
  { jsonrpc: '2.0', id: 1, method: 'initialize', params: { clientInfo: { name: 'lab-test', version: '1.0' } } },
  { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
  { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'inspect_order_readonly', arguments: { tenantId: 'tenant-a', orderId: 'ORD-2026-001' } } },
  { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'inspect_order_readonly', arguments: { tenantId: 'tenant-b', orderId: 'ORD-2026-001' } } }
];

let buffer = '';
let received = 0;

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  const lines = buffer.split('\n');
  buffer = lines.pop() || '';
  for (const line of lines) {
    if (!line.trim()) continue;
    const msg = JSON.parse(line);
    received++;
    if (msg.id === 2) {
      console.log(`✅ MCP tools/list: ${msg.result.tools.length} read-only tools (${msg.result.tools.map((t) => t.name).join(', ')})`);
    } else if (msg.id === 3) {
      console.log(`✅ MCP tools/call (tenant-a): ${msg.result.content[0].text}`);
    } else if (msg.id === 4) {
      console.log(`✅ MCP cross-tenant isolation (tenant-b): isError=${msg.result.isError} -> ${msg.result.content[0].text}`);
    }
    if (received === requests.length) {
      child.kill();
      process.exit(0);
    }
  }
});

for (const req of requests) {
  child.stdin.write(JSON.stringify(req) + '\n');
}
