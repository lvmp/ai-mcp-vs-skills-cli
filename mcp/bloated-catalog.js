import fs from 'fs';

/**
 * Branch 01 helper — Generates a realistic 5-server / 48-tool MCP schema catalog
 * to measure exact token overhead ("Tool Bloat / Schema Flooding") BEFORE the user sends a prompt.
 */
const SERVERS = [
  { prefix: 'github', count: 12, domain: 'repositories, issues, pull requests, branches, workflows, releases' },
  { prefix: 'jira', count: 10, domain: 'tickets, sprints, boards, transitions, comments, epics' },
  { prefix: 'postgres', count: 8, domain: 'schemas, tables, queries, indexes, explains, locks' },
  { prefix: 'aws', count: 10, domain: 's3 buckets, lambda functions, cloudwatch logs, ecs tasks, iam policies' },
  { prefix: 'slack', count: 8, domain: 'channels, messages, threads, reactions, users, reminders' }
];

export function buildBloatedCatalog() {
  const tools = [];
  for (const srv of SERVERS) {
    for (let i = 1; i <= srv.count; i++) {
      tools.push({
        name: `${srv.prefix}_action_${String(i).padStart(2, '0')}`,
        description: `Performs operation #${i} across ${srv.prefix} (${srv.domain}). Supports pagination, filtering, sorting, metadata expansion, and optional dry-run validation flags.`,
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: { type: 'string', description: `Target ${srv.prefix} workspace or account identifier.` },
            resourceId: { type: 'string', description: 'Unique resource identifier or slug.' },
            filter: { type: 'string', description: 'Optional filter expression in DSL format.' },
            limit: { type: 'integer', default: 50, description: 'Maximum records per page (1-200).' },
            includeMetadata: { type: 'boolean', default: false, description: 'Expand audit fields and nested relations.' }
          },
          required: ['workspaceId', 'resourceId']
        }
      });
    }
  }
  return tools;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  const tools = buildBloatedCatalog();
  const raw = JSON.stringify(tools);
  console.log(`Bloated MCP Catalog: ${tools.length} tools | ${raw.length} chars | ~${Math.round(raw.length / 4)} schema tokens`);
}
