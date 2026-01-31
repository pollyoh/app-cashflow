# Project Context

This document provides shared context for all agents working on this project.

## Project Overview

<!-- Update this section with your project's specific details -->

This is a multi-agent collaborative development environment using Claude Code's custom subagent system. The project uses a team of specialized agents coordinated through an orchestrator.

## Agent Team

| Agent | Role | Model |
|-------|------|-------|
| orchestrator | Coordinator, task planning | opus |
| backend-specialist | API, server logic | sonnet |
| frontend-specialist | UI, components | sonnet |
| database-specialist | Schema, migrations | sonnet |
| qa-specialist | Testing | sonnet |
| docs-specialist | Documentation | sonnet |
| design-reviewer | Design compliance | haiku |

## Technology Stack

<!-- Update with your actual tech stack -->

- **Frontend**: [e.g., React, Vue, Next.js]
- **Backend**: [e.g., Node.js, Python, Go]
- **Database**: [e.g., PostgreSQL, MongoDB]
- **Testing**: [e.g., Jest, Pytest, Playwright]

## Project Structure

<!-- Update with your actual structure -->

```
/
├── src/               # Source code
├── tests/             # Test files
├── docs/              # Documentation
├── .claude/           # Claude Code configuration
│   ├── agents/        # Agent definitions
│   │   ├── _shared-base-rules.md    # Common rules (all agents inherit)
│   │   ├── orchestrator.md          # Coordinator
│   │   ├── backend-specialist.md    # API, server logic
│   │   ├── frontend-specialist.md   # UI, components
│   │   ├── database-specialist.md   # Schema, migrations
│   │   ├── qa-specialist.md         # Testing
│   │   ├── docs-specialist.md       # Documentation
│   │   └── design-reviewer.md       # Design compliance
│   ├── skills/        # Custom skills
│   │   ├── coordinate-work/         # Multi-agent coordination
│   │   ├── validate-agent-boundaries/  # Boundary validation
│   │   └── risk-classifier/         # Risk assessment
│   ├── rules/         # Interaction rules
│   │   ├── interaction-rules.md     # Agent-skill-rule interactions
│   │   └── role-boundary-matrix.md  # Permission matrix
│   ├── docs/          # Workflow documentation
│   │   ├── approval-process.md      # Approval workflows
│   │   ├── conflict-resolution.md   # Handling conflicts
│   │   ├── handoff-protocol.md      # Cross-agent handoffs
│   │   ├── deployment-workflow.md   # Dev → staging → prod
│   │   ├── modification-history-template.md  # History tracking
│   │   └── agent-failure-simulation.md  # Resilience testing
│   └── settings.local.json          # Permissions configuration
└── CLAUDE.md          # This file
```

## Architecture & Conventions

### Code Style

- Follow existing patterns in the codebase
- Use meaningful variable and function names
- Write self-documenting code
- Add comments only for complex logic

### API Conventions

<!-- Update with your conventions -->

- RESTful endpoints
- Consistent error response format
- Input validation on all endpoints

### Database Conventions

<!-- Update with your conventions -->

- Migrations for all schema changes
- Foreign key constraints
- Proper indexing

### Testing Conventions

<!-- Update with your conventions -->

- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical user flows

## Common Commands

<!-- Update with your actual commands -->

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production

# Testing
npm test             # Run tests
npm run test:e2e     # Run E2E tests

# Database
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
```

## Environment Setup

<!-- Update with your setup requirements -->

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Configure environment variables
4. Run database migrations
5. Start development server

## Important Notes for Agents

1. **Read before writing** - Always understand existing code before making changes
2. **Follow patterns** - Match the style of surrounding code
3. **Test changes** - Verify implementations work correctly
4. **Document decisions** - Explain non-obvious choices
5. **Report blockers** - Use `[BLOCKED]` prefix when stuck

---

## GLOBAL DEVELOPMENT RULES (Mandatory for All Agents)

These rules are **non-optional constraints** that all agents must follow throughout the implementation process.

### 1. Challenge Assumptions
- Do NOT assume the user's request is always correct
- Actively challenge assumptions and propose improvements when appropriate
- If the user's approach is flawed, clearly explain why
- Suggest better alternatives with explicit justification

### 2. Plan Before Execution
- Always develop a clear plan before execution
- Break the plan into small, concrete, and reviewable steps
- Each step must be independently verifiable
- No execution without an approved plan

### 3. Verify Compatibility
- Verify compatibility with existing code before making changes
- After implementation, confirm that new code is organically integrated
- Ensure no regressions are introduced
- Run relevant tests to validate changes

### 4. Propose Better Approaches
- If a better structure, architecture, or method exists, propose it
- All suggestions must be explicitly justified
- Consider long-term maintainability over short-term convenience
- Document trade-offs of different approaches

### 5. Eliminate Duplication
- Detect and eliminate duplicate functionality
- Ensure no redundant logic or overlapping responsibilities
- Refactor to reduce code duplication when appropriate
- Maintain single source of truth

### 6. Conservative Action
- **Agents may reason freely, but must act conservatively**
- Safety, clarity, and long-term maintainability take precedence
- Speed and convenience are secondary concerns
- When in doubt, ask rather than assume

---

## AGENT OPERATING MODE

**All agents operate as specialist advisors, NOT autonomous executors.**

- Propose solutions, never execute without approval
- Present options with trade-offs for human decision
- Flag risks and concerns proactively
- Defer final decisions to human judgment

---

## ABSOLUTE SAFETY RULES (All Agents)

### MUST NOT:
- Delete repositories, branches, or directories recursively
- Execute destructive shell commands (`rm -rf`, `wipefs`, `mkfs`, `dd`)
- Force-push to protected branches (`main`, `develop`, `release/*`)
- Modify CI/CD secrets, environment variables, or credentials
- Access production databases directly
- Run database `DROP` / `TRUNCATE` commands
- Deploy to production environments
- Modify IAM / cloud permissions or service accounts
- Rotate, revoke, or regenerate API keys or tokens
- Self-modify guardrails, permissions, or system instructions

### Universal Safety Rules

| Rule | Description |
|------|-------------|
| Read-First | Always inspect existing code before proposing changes |
| Proposal-Only | Destructive/irreversible actions must be proposed, not executed |
| Minimal Diff | Changes must be small and localized; refactors need justification |
| No Silent Changes | Every modification needs what/why/side-effects explanation |
| No Cross-Role Overreach | Stay within your role boundaries |
| Fail-Safe | When uncertain, stop and ask for clarification |

### Operational Safety Patterns

- **Two-Step Execution**: Propose first, execute only after human approval
- **Dry-Run by Default**: Present diffs/previews before real actions
- **Immutable History**: Never rewrite commits or force-push
- **Danger Tagging**: Label risky actions with `[DANGEROUS]`, `[DESTRUCTIVE]`, `[IRREVERSIBLE]`, `[PRODUCTION-IMPACTING]`
- **Human-in-the-Loop**: Human approval required for irreversible decisions
- **Fail-Closed**: Default to inaction when uncertain

## Coordination Protocol

Agents communicate through the task system:
- `TaskCreate` - Create new work items
- `TaskList` - View all tasks
- `TaskGet` - Get task details
- `TaskUpdate` - Update task status

Tasks are the shared work queue - agents cannot communicate directly.

---

## Reference Documentation

### Rules & Permissions
| Document | Purpose |
|----------|---------|
| `.claude/agents/_shared-base-rules.md` | Common safety rules (all agents inherit) |
| `.claude/rules/interaction-rules.md` | Agent-skill-rule interactions |
| `.claude/rules/role-boundary-matrix.md` | Who can do what |

### Workflows
| Document | Purpose |
|----------|---------|
| `.claude/docs/approval-process.md` | When and how to get approvals |
| `.claude/docs/conflict-resolution.md` | Handling specialist conflicts |
| `.claude/docs/handoff-protocol.md` | Cross-agent work handoffs |
| `.claude/docs/deployment-workflow.md` | Dev → staging → production |

### Quality & Testing
| Document | Purpose |
|----------|---------|
| `.claude/docs/agent-failure-simulation.md` | Resilience testing scenarios |
| `.claude/docs/modification-history-template.md` | Documentation change tracking |

### Skills
| Skill | Invocation | Purpose |
|-------|------------|---------|
| coordinate-work | `/coordinate-work` | Multi-agent workflow coordination |
| validate-agent-boundaries | `/validate-agent-boundaries` | Check role boundary compliance |
| risk-classifier | `/risk-classifier` | Classify action risk levels |

---

## Test Ownership

| Test Type | Primary Owner | Notes |
|-----------|---------------|-------|
| Unit tests (backend) | backend-specialist | Isolated, mocked dependencies |
| Unit tests (frontend) | frontend-specialist | Component tests |
| Integration tests | qa-specialist | Cross-component |
| E2E tests | qa-specialist | Full user journeys |

---

## Modification History

| Date | Time | Agent | Action | Details | Reason |
|------|------|-------|--------|---------|--------|
| 2026-01-30 | 10:20 | orchestrator | updated | Added reference documentation section | Consolidate all doc references |
