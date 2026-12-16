import { execFileSync } from 'child_process';

function runStep(title, cmd, args) {
  console.log(`\n===================================================================`);
  console.log(`▶️  ${title}`);
  console.log(`===================================================================`);
  execFileSync(cmd, args, { stdio: 'inherit' });
}

runStep('1/4 — Skill + CLI Deterministico Local (< 15ms)', 'node', ['scripts/order-cli.js', 'inspect', 'ORD-2026-001']);
runStep('2/4 — Surgical Read-Only MCP Server (JSON-RPC 2.0 stdio test)', 'node', ['scripts/test-mcp-stdio.js']);
runStep('3/4 — Benchmark: Bloated MCP (48 tools) vs. Surgical MCP vs. Skill+CLI', 'node', ['scripts/benchmark-mcp-vs-cli.js']);
runStep('4/4 — Deterministic MCP Security & Tool-Poisoning Auditor (0 tokens)', 'node', ['scripts/mcp-security-auditor.js']);

console.log('\n🏁 Demo completa finalizada com sucesso!');
