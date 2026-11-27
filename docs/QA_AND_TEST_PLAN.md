# Quality Assurance and Test Plan

## Liberia County Meets Platform

## 1. Test objectives

Verify functional correctness, competition integrity, payment accuracy,
ticket admission, security, usability and resilience under match-day
load.

## 2. Test levels

-   Unit: domain rules, standings, pricing and state transitions.
-   Integration: database, cache, task queue, payment sandbox and
    messaging.
-   API: validation, permissions, pagination and error handling.
-   End-to-end: organizer, county, official, purchaser, agent and gate
    journeys.
-   Performance: public traffic, WebSockets, checkout concurrency and
    scan throughput.
-   Security: authentication, authorization, injection, CSRF, webhook
    replay and sensitive-data exposure.
-   Usability/accessibility: mobile devices, keyboard navigation,
    contrast and low-bandwidth behavior.
-   Recovery: database restore, worker restart and deployment rollback.

## 3. Critical test scenarios

### Competition and scheduling

-   Create and publish a competition.
-   Prevent unauthorized users from editing fixtures.
-   Detect conflicting venue assignments.
-   Reschedule a published match and verify public update.
-   Verify local time display across supported time zones.

### Scoring

-   Authorized official starts a match and records an event.
-   Unauthorized user cannot submit score changes.
-   Retry the same event request and verify no duplicate event.
-   Reconnect WebSocket client and recover authoritative current state.
-   Correct an event and verify history is preserved.
-   Submit, reject and approve a result.
-   Verify standings and tie-break calculations against approved rules.

### Ticketing and payment

-   Successful sandbox payment issues exactly the purchased number of
    tickets.
-   Failed or pending payment does not issue a paid ticket.
-   Duplicate webhook does not duplicate tickets.
-   Forged webhook is rejected.
-   Concurrent checkout cannot oversell inventory.
-   Expired reservation releases inventory.
-   Refund/cancellation invalidates ticket according to policy.
-   Provider timeout is reconciled without assuming success or failure.

### Admission

-   First valid scan is accepted.
-   Second scan is rejected as already used.
-   Cancelled/refunded ticket is rejected.
-   Ticket for another event is rejected.
-   Unauthorized scanner cannot scan an unassigned event.
-   Offline scans synchronize and conflicts are flagged.
-   Supervisor override is audited.

## 4. Non-functional test targets

Agree launch capacity before performance testing. Test at expected peak
plus a safety margin. Measure: - API p50/p95/p99 latency. - Error
rate. - WebSocket update delay and reconnect success. - Database
connection and query performance. - Checkout throughput and inventory
correctness. - Scan response time and scans per gate per minute. - Queue
backlog and task completion time.

## 5. Release exit criteria

-   No open critical or high-severity defects without documented risk
    acceptance.
-   All must-have requirements pass acceptance tests.
-   Payment and admission critical paths pass end-to-end tests.
-   Backup restoration demonstrated.
-   Monitoring and alerting active.
-   Admins, officials, agents and gate staff trained.
-   Support and incident escalation contacts confirmed.
