# MCP na Prática vs. Agent Skills vs. CLI — Java 21 + Spring Boot 3.5 + Docker Lab

Laboratório prático e reproduzível do canal **Na Prática, Dev (`@NaPraticaDev`) / In Practice, Dev (`@InPracticeDev`)** comparando **MCP Servers**, **Agent Skills (`agentskills.io`)** e **CLIs determinísticos** em engenharia real:

1. **Tool Bloat / Schema Flooding (`Branch 01`):** Medindo o custo fixo real de conectar 5 MCP Servers / 48 tools antes mesmo do primeiro prompt.
2. **Skill + CLI Determinístico (`Branch 02`):** Substituindo tarefas locais por `order-diagnostics-cli` (`SKILL.md` + `order-cli.js`) em `< 15ms`.
3. **MCP Server Cirúrgico Read-Only (`Branch 03`):** Servidor MCP real em JSON-RPC 2.0 sobre `stdio` expondo apenas 2 tools tipadas com isolamento por `X-Tenant-Id`.
4. **Benchmark Reproduzível (`Branch 04`):** Bloated MCP vs. Surgical MCP vs. Skill+CLI vs. Híbrido.
5. **Segurança & Tool Poisoning (`Branch 05`):** Auditor determinístico (`0` tokens, `< 5ms`) bloqueando *Tool Description Poisoning*, SQL/shell arbitrário e tools destrutivas + workflow GitHub Actions CI.

---

## Rodar em 1 Comando (100% Docker — Zero JDK, Gradle ou Node local)

```bash
# 1. Rodar toda a suíte (CLI + MCP stdio test + Benchmark + Auditor de Segurança)
docker compose run --rm lab npm run demo

# 2. Rodar os testes JUnit 5 do microserviço Java 21 + Spring Boot 3.5
docker compose run --rm lab gradle test --no-daemon

# 3. Limpeza total ao finalizar
docker compose down --rmi local -v
```

---

## Branches Passo a Passo

| Branch | Foco Didático |
| :--- | :--- |
| `01-problema-mcp-tool-bloat` | Base Java 21 + Spring Boot 3.5 + catálogo de 48 tools medindo Schema Flooding |
| `02-skill-mais-cli-deterministico` | Skill `order-diagnostics-cli` (`agentskills.io`) + `scripts/order-cli.js` |
| `03-mcp-server-minimo-seguro` | MCP Server real JSON-RPC 2.0 (`mcp/diagnostics-mcp-server.js`) + teste `stdio` |
| `04-benchmark-mcp-vs-skill-cli` | Benchmark real comparando tokens fixos, latência e acurácia de seleção |
| `05-seguranca-mcp-e-ci-gate` | Fixture de Tool Poisoning + `mcp-security-auditor.js` + `mcp-skills-ci.yml` + `demo.js` |

---

## Fontes Oficiais
- **Model Context Protocol (MCP) Official Specification:** https://modelcontextprotocol.io
- **Anthropic Engineering — Building Effective Agents:** https://www.anthropic.com/engineering/building-effective-agents
- **Agent Skills Open Specification:** https://agentskills.io
- **Invariant Labs — MCP Tool Poisoning Research:** https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks
