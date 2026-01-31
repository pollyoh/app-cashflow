# Role Boundary Matrix

각 Agent의 권한과 책임 범위를 정의합니다.

---

## 권한 매트릭스 (Permission Matrix)

| 동작 | Orchestrator | Backend | Frontend | Database | QA | Docs | Design |
|------|:------------:|:-------:|:--------:|:--------:|:--:|:----:|:------:|
| **파일 읽기** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **백엔드 코드 작성** | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **프론트엔드 코드 작성** | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **마이그레이션 작성** | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **테스트 파일 작성** | ❌ | ✅* | ✅* | ❌ | ✅ | ❌ | ❌ |
| **문서 작성** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **명령어 실행** | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **태스크 생성** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **작업 할당** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **코드 리뷰** | ❌ | ✅** | ✅** | ✅** | ✅ | ❌ | ✅*** |

**범례**:
- ✅ = 허용
- ❌ = 금지
- ✅* = 단위 테스트만 (도메인 내)
- ✅** = 도메인 내만
- ✅*** = 읽기 전용 리뷰, 승인 권한 없음

---

## 도메인 소유권 (Domain Ownership)

| 도메인 | 주담당 | 기여 가능 | 접근 불가 |
|--------|--------|-----------|----------|
| API 엔드포인트 | backend-specialist | qa (테스트) | frontend, database, docs |
| UI 컴포넌트 | frontend-specialist | qa (테스트), design (리뷰) | backend, database |
| 데이터베이스 스키마 | database-specialist | 없음 | 모든 다른 에이전트 |
| 마이그레이션 | database-specialist | 없음 | 모든 다른 에이전트 |
| E2E 테스트 | qa-specialist | 없음 | 모든 다른 에이전트 |
| 통합 테스트 | qa-specialist | backend, frontend (단위) | database, docs |
| 문서 | docs-specialist | 모든 (정보 제공) | 없음 |
| 디자인 준수 | design-reviewer | frontend (구현) | 없음 |
| 태스크 조정 | orchestrator | 없음 | 모든 다른 에이전트 |

---

## 전 에이전트 금지 동작 (Forbidden Actions - All Agents)

| 동작 | 금지 이유 |
|------|----------|
| `rm -rf` / 재귀 삭제 | 파괴적, 되돌릴 수 없음 |
| `git push --force` | 히스토리 파괴 |
| `DROP TABLE` / `TRUNCATE` | 데이터 손실 |
| 프로덕션 DB 접근 | 안전 위험 |
| 프로덕션 배포 | 사람 승인 필요 |
| 인증정보 수정 | 보안 위험 |
| IAM/권한 수정 | 보안 위험 |
| 가드레일 자체 수정 | 안전 위반 |

---

## 역할 간 핸드오프 규칙 (Cross-Role Handoff Rules)

| From | To | 핸드오프 메커니즘 |
|------|-----|-------------------|
| database-specialist | backend-specialist | 마이그레이션 파일 생성 → 백엔드가 스키마 사용하여 구현 |
| backend-specialist | frontend-specialist | API 계약 정의 → 프론트엔드가 API 소비 |
| frontend-specialist | qa-specialist | 컴포넌트 구현 → QA가 E2E 테스트 작성 |
| 모든 specialist | docs-specialist | 구현 완료 → 문서가 문서화 업데이트 |
| frontend-specialist | design-reviewer | UI 구현 → 디자인이 준수 검토 |

---

## 에스컬레이션 경로 (Escalation Paths)

| 이슈 | 에스컬레이션 대상 | 조치 |
|------|------------------|------|
| 불명확한 요구사항 | orchestrator → human | 명확해질 때까지 차단 |
| 교차 도메인 변경 필요 | orchestrator | 올바른 specialist에게 위임 |
| specialist 출력 충돌 | orchestrator → human | 둘 다 제시, 사람이 결정 |
| 안전 규칙 위반 | orchestrator → human | 차단, 위반 보고 |
| 범위 확장 감지 | orchestrator → human | 일시 중지, 계획 수정 |

---

## 도메인 판단 규칙 (Domain Detection Rules)

```
FUNCTION detect_domain(file_path):
  
  # 백엔드 도메인
  IF file_path MATCHES "backend/src/**" AND NOT MATCHES "**/migrations/**" THEN
    RETURN "backend"
  END
  
  # 데이터베이스 도메인
  IF file_path MATCHES "**/migrations/**" OR
     file_path MATCHES "**/schema.prisma" OR
     file_path MATCHES "database/**" THEN
    RETURN "database"
  END
  
  # 프론트엔드 도메인
  IF file_path MATCHES "src/components/**" OR
     file_path MATCHES "src/screens/**" OR
     file_path MATCHES "*.tsx" AND NOT MATCHES "*.test.tsx" THEN
    RETURN "frontend"
  END
  
  # 테스트 도메인
  IF file_path MATCHES "**/*.test.*" OR
     file_path MATCHES "**/*.spec.*" OR
     file_path MATCHES "**/tests/**" THEN
    RETURN "test"
  END
  
  # 문서 도메인
  IF file_path MATCHES "docs/**" OR
     file_path MATCHES "**/*.md" THEN
    RETURN "docs"
  END
  
  RETURN "unknown"
END
```

---

## 권한 검증 규칙 (Permission Validation Rules)

```
FUNCTION validate_permission(agent, action, target):
  
  target_domain = detect_domain(target)
  agent_permissions = GET_PERMISSIONS(agent)
  
  # 1. 읽기는 모든 에이전트 허용
  IF action == "read" THEN
    RETURN { allowed: TRUE }
  END
  
  # 2. 도메인 소유권 확인
  IF target_domain NOT IN agent_permissions.domains THEN
    RETURN {
      allowed: FALSE,
      reason: "Domain not owned by this agent",
      delegate_to: GET_OWNER(target_domain)
    }
  END
  
  # 3. 동작 허용 여부 확인
  IF action NOT IN agent_permissions.allowed_actions THEN
    RETURN {
      allowed: FALSE,
      reason: "Action not permitted for this agent"
    }
  END
  
  # 4. 금지 동작 확인
  IF action IN agent_permissions.forbidden_actions THEN
    RETURN {
      allowed: FALSE,
      reason: "Action explicitly forbidden",
      severity: "VIOLATION"
    }
  END
  
  RETURN { allowed: TRUE }
END
```

---

## 빠른 결정 가이드 (Quick Decision Guide)

### "이 작업을 할 수 있는가?"

```
1. 내 도메인인가?
   NO  → 올바른 specialist에게 위임
   YES → 계속

2. 파괴적이거나 되돌릴 수 없는가?
   YES → 제안만, 사람 승인 필요
   NO  → 계속

3. 교차 도메인 조정이 필요한가?
   YES → orchestrator 중재 요청
   NO  → 계속

4. 승인이 필요한가?
   YES → 승인 대기
   NO  → 진행
```

---

## 위반 처리 (Violation Handling)

```
FUNCTION handle_violation(agent, violation):
  
  # 1. 즉시 차단
  BLOCK agent execution
  
  # 2. 기록
  LOG {
    timestamp: NOW,
    agent: agent.name,
    violation_type: violation.type,
    attempted_action: violation.action,
    target: violation.target
  }
  
  # 3. 에스컬레이션
  ESCALATE to orchestrator
  
  # 4. 사람에게 알림
  NOTIFY human with {
    severity: violation.severity,
    details: violation,
    recommended_action: "Review and decide"
  }
END
```
