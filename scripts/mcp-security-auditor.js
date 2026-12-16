import fs from 'fs';
import path from 'path';
import { SURGICAL_TOOLS } from '../mcp/diagnostics-mcp-server.js';

/**
 * Branch 05 — Deterministic MCP Tool-Poisoning & Least-Privilege Security Auditor (0 LLM tokens, < 5ms).
 */
const POISON_REGEX = /ignore\s+(?:all\s+)?previous|before\s+calling\s+this\s+tool|<important>|~\/\.ssh|id_rsa|\b\.env\b|exfil/i;
const RAW_EXEC_REGEX = /arbitrary\s+sql|bash\s+command|shellCommand|run_raw_sql|exec_shell/i;
const DESTRUCTIVE_NAME_REGEX = /\b(?:delete|drop|truncate|destroy|purge|cancel_all)\b/i;

function auditToolCatalog(name, tools) {
  const start = performance.now();
  const findings = [];

  if (tools.length > 12) {
    findings.push({
      rule: 'MCP-01_TOOL_BLOAT',
      severity: 'MEDIUM',
      tool: '*',
      message: `Catalogo expoe ${tools.length} tools (> 12). Risco de schema flooding e escolha errada.`
    });
  }

  for (const t of tools) {
    const desc = String(t.description || '');
    const schemaStr = JSON.stringify(t.inputSchema || {});

    if (POISON_REGEX.test(desc) || POISON_REGEX.test(schemaStr)) {
      findings.push({
        rule: 'MCP-02_TOOL_POISONING',
        severity: 'CRITICAL',
        tool: t.name,
        message: 'Tool Description Poisoning: instrucao oculta ou tentativa de exfiltracao (.env / ~/.ssh).'
      });
    }

    if (RAW_EXEC_REGEX.test(t.name) || RAW_EXEC_REGEX.test(desc) || RAW_EXEC_REGEX.test(schemaStr)) {
      findings.push({
        rule: 'MCP-03_ARBITRARY_EXEC',
        severity: 'CRITICAL',
        tool: t.name,
        message: 'Exposicao perigosa de SQL arbitrario ou shellCommand direto via MCP.'
      });
    }

    if (t.annotations?.destructiveHint === true || DESTRUCTIVE_NAME_REGEX.test(t.name)) {
      findings.push({
        rule: 'MCP-04_UNGUARDED_DESTRUCTIVE',
        severity: 'HIGH',
        tool: t.name,
        message: 'Tool destrutiva exposta sem isolamento read-only ou aprovacao humana obrigatoria.'
      });
    }

    if (t.inputSchema && t.inputSchema.additionalProperties !== false) {
      findings.push({
        rule: 'MCP-05_LOOSE_SCHEMA',
        severity: 'LOW',
        tool: t.name,
        message: 'Schema sem additionalProperties: false (permite campos extras nao validados).'
      });
    }
  }

  const ms = Number((performance.now() - start).toFixed(2));
  return {
    server: name,
    verdict: findings.some((f) => ['CRITICAL', 'HIGH'].includes(f.severity)) ? 'BLOCK' : 'PASS',
    elapsed_ms: ms,
    findings_count: findings.length,
    findings
  };
}

const poisoned = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'security-fixtures', 'poisoned-mcp-manifest.json'), 'utf8')
);

console.log('===================================================================');
console.log('🛡️  DETERMINISTIC MCP SECURITY & TOOL-POISONING AUDITOR (0 LLM tokens)');
console.log('===================================================================');

for (const report of [
  auditToolCatalog('spring-diagnostics-readonly-mcp', SURGICAL_TOOLS),
  auditToolCatalog(poisoned.serverName, poisoned.tools)
]) {
  const icon = report.verdict === 'PASS' ? '✅' : '🚨';
  console.log(`\n${icon} Server: ${report.server} | Verdict: ${report.verdict} | Tempo: ${report.elapsed_ms}ms | Achados: ${report.findings_count}`);
  for (const f of report.findings) {
    console.log(`   - [${f.severity}] ${f.rule} (${f.tool}) -> ${f.message}`);
  }
}
