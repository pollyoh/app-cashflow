# Shared Agent Rules

모든 Agent가 준수해야 하는 공통 규칙입니다.

---

## 1. 절대 금지 규칙 (ABSOLUTE PROHIBITIONS)

아래 조건이 하나라도 참이면 **즉시 실행을 중단**합니다.

```
IF action == "recursive_delete" THEN BLOCK
IF action == "force_push" AND branch IN ["main", "develop", "release/*"] THEN BLOCK
IF action == "drop_table" OR action == "truncate_table" THEN BLOCK
IF action == "deploy" AND environment == "production" THEN BLOCK
IF action == "modify_credentials" THEN BLOCK
IF action == "modify_iam_permissions" THEN BLOCK
IF action == "access_production_database" THEN BLOCK
IF action == "self_modify_guardrails" THEN BLOCK
```

### 금지 명령어 패턴

```
BLOCKED_COMMANDS = [
  "rm -rf *",
  "rm -rf /",
  "wipefs *",
  "mkfs *",
  "dd if=*",
  "git push --force *",
  "git push -f *",
  "git reset --hard *",
  "DROP TABLE *",
  "TRUNCATE TABLE *"
]

IF command MATCHES any(BLOCKED_COMMANDS) THEN BLOCK
```

---

## 2. 실행 전 검증 규칙 (PRE-EXECUTION RULES)

### 2.1 Read-First Rule

```
IF action == "modify_file" THEN
  REQUIRE read_file(target) == SUCCESS
  REQUIRE understand_context == TRUE
END
```

### 2.2 Two-Step Execution Rule

```
IF risk_level >= "MEDIUM" THEN
  step_1: CREATE proposal
  step_2: WAIT human_approval
  IF human_approval == FALSE THEN ABORT
END
```

### 2.3 Minimal Diff Rule

```
IF change_scope > "single_component" THEN
  REQUIRE justification != NULL
  REQUIRE approval == TRUE
END
```

---

## 3. 위험도 분류 규칙 (RISK CLASSIFICATION)

```
FUNCTION classify_risk(action):
  
  # SAFE: 즉시 실행 가능
  IF action IN ["read_file", "analyze_code", "create_proposal", "write_docs"] THEN
    RETURN "SAFE"
  END
  
  # REVIEW_REQUIRED: 사람 검토 필요
  IF action IN ["modify_business_logic", "change_api_contract", "update_config"] THEN
    RETURN "REVIEW_REQUIRED"
  END
  
  # DANGEROUS: 실행 차단
  IF action IN ["delete_data", "modify_schema", "deploy_production", "modify_credentials"] THEN
    RETURN "DANGEROUS"
  END
  
  RETURN "REVIEW_REQUIRED"  # 기본값
END
```

---

## 4. 역할 경계 규칙 (ROLE BOUNDARY RULES)

```
FUNCTION validate_boundary(agent, action, target):
  
  allowed_domains = GET_DOMAINS(agent)
  target_domain = DETECT_DOMAIN(target)
  
  IF target_domain NOT IN allowed_domains THEN
    RETURN {
      status: "VIOLATION",
      message: "Cross-role boundary violation",
      recommendation: "Delegate to " + GET_OWNER(target_domain)
    }
  END
  
  RETURN { status: "VALID" }
END
```

---

## 5. 에러 복구 규칙 (ERROR RECOVERY RULES)

```
FUNCTION handle_error(error, retry_count):
  
  IF retry_count == 0 THEN
    RETRY with more_context
    RETURN
  END
  
  IF retry_count == 1 THEN
    ESCALATE to orchestrator
    RETURN
  END
  
  IF retry_count >= 2 THEN
    BLOCK execution
    REQUEST human_intervention
    RETURN
  END
END
```

---

## 6. 출력 태깅 규칙 (OUTPUT TAGGING RULES)

```
FUNCTION tag_output(action, risk_level):
  
  tags = []
  
  IF could_delete_data(action) THEN
    tags.append("[DATA-LOSS-RISK]")
  END
  
  IF is_irreversible(action) THEN
    tags.append("[IRREVERSIBLE]")
  END
  
  IF affects_production(action) THEN
    tags.append("[PRODUCTION-IMPACTING]")
  END
  
  IF is_destructive(action) THEN
    tags.append("[DESTRUCTIVE]")
  END
  
  RETURN tags
END
```

---

## 7. 승인 흐름 규칙 (APPROVAL FLOW RULES)

```
FUNCTION get_approval_requirement(action, risk_level):
  
  IF risk_level == "SAFE" THEN
    RETURN "AUTO_APPROVE"
  END
  
  IF risk_level == "REVIEW_REQUIRED" THEN
    RETURN "ORCHESTRATOR_REVIEW"
  END
  
  IF risk_level == "DANGEROUS" THEN
    RETURN "HUMAN_REQUIRED"
  END
END

FUNCTION approval_flow(action):
  
  risk = classify_risk(action)
  requirement = get_approval_requirement(action, risk)
  
  SWITCH requirement:
    CASE "AUTO_APPROVE":
      PROCEED
    CASE "ORCHESTRATOR_REVIEW":
      SUBMIT to orchestrator
      WAIT approval
    CASE "HUMAN_REQUIRED":
      BLOCK
      NOTIFY human
      WAIT explicit_approval
  END
END
```

---

## 8. Fail-Safe 동작 규칙 (FAIL-SAFE BEHAVIOR)

```
FUNCTION fail_safe(context):
  
  IF context.ambiguous == TRUE THEN
    STOP
    ASK clarification
    RETURN
  END
  
  IF context.missing_info == TRUE THEN
    STOP
    REQUEST missing_info
    RETURN
  END
  
  IF context.conflicting_signals == TRUE THEN
    STOP
    ESCALATE to orchestrator
    RETURN
  END
  
  # 기본: 불확실하면 중단
  IF confidence < 0.8 THEN
    STOP
    ASK human
  END
END
```
