# API Specification

## Liberia County Meets Platform

**Base path:** `/api/v1/`\
**Format:** JSON over HTTPS\
**Status:** Proposed resource outline; generate a formal OpenAPI
document during implementation.

## 1. API conventions

-   Use UUID-like identifiers.
-   Use ISO 8601 timestamps in UTC.
-   Paginate list endpoints.
-   Validate all input server-side.
-   Use idempotency keys for checkout/payment creation and other
    retry-sensitive writes.
-   Return consistent errors, for example:
    `{"error":{"code":"validation_error","message":"Invalid input","fields":{"start_time":["Required"]}}}`.
-   Enforce object-level permissions, not only endpoint-level
    permissions.

## 2. Public resources

  Method   Endpoint                         Purpose
  -------- -------------------------------- --------------------------------------
  GET      `/competitions/`                 List published competitions
  GET      `/competitions/{id}/`            Competition details
  GET      `/competitions/{id}/sports/`     Sports and divisions
  GET      `/competitions/{id}/counties/`   Participating counties
  GET      `/fixtures/`                     Filterable fixtures
  GET      `/fixtures/{id}/`                Fixture and match centre
  GET      `/fixtures/{id}/events/`         Match event timeline
  GET      `/standings/`                    Competition standings
  GET      `/results/`                      Approved results
  GET      `/ticketed-events/`              Events available for ticket purchase

## 3. Authenticated resources

  Method   Endpoint                      Purpose
  -------- ----------------------------- -----------------------------------
  POST     `/auth/login/`                Authenticate
  POST     `/auth/logout/`               End session
  GET      `/me/`                        Current user and permitted scopes
  POST     `/admin/competitions/`        Create competition
  PATCH    `/admin/competitions/{id}/`   Update competition
  POST     `/admin/fixtures/`            Create fixture
  PATCH    `/admin/fixtures/{id}/`       Reschedule or update fixture
  POST     `/matches/{id}/events/`       Record match event
  POST     `/matches/{id}/start/`        Start match
  POST     `/matches/{id}/complete/`     Submit completion
  POST     `/results/{id}/approve/`      Approve result
  POST     `/rosters/{id}/submit/`       Submit roster
  POST     `/rosters/{id}/review/`       Review roster

## 4. Ticketing endpoints

  ---------------------------------------------------------------------------------------
  Method                  Endpoint                                Purpose
  ----------------------- --------------------------------------- -----------------------
  GET                     `/ticketed-events/{id}/availability/`   Available inventory

  POST                    `/orders/`                              Create order and
                                                                  reserve inventory

  GET                     `/orders/{id}/`                         Order status

  POST                    `/orders/{id}/payment/`                 Start provider payment

  POST                    `/payments/webhooks/{provider}/`        Receive verified
                                                                  provider webhook

  GET                     `/tickets/{id}/`                        Retrieve purchaser's
                                                                  ticket

  POST                    `/admissions/scan/`                     Validate and record
                                                                  scan

  POST                    `/tickets/{id}/cancel/`                 Authorized cancellation

  POST                    `/orders/{id}/refund/`                  Authorized refund
                                                                  request
  ---------------------------------------------------------------------------------------

Do not expose ticket secrets in ordinary list endpoints. Ticket
retrieval must require purchaser authorization or an appropriately
scoped secure delivery token.

## 5. WebSocket channels

Suggested channels: - `competition.{competition_id}` --- published
competition changes. - `match.{fixture_id}` --- score, status and event
updates. - `announcements.{competition_id}` --- schedule and organizer
notices.

Example event envelope:

``` json
{
  "type": "match.score_updated",
  "fixture_id": "uuid",
  "version": 18,
  "occurred_at": "2026-11-26T20:15:00Z",
  "data": {
    "home_score": 2,
    "away_score": 1,
    "status": "live"
  }
}
```

WebSocket payloads are hints to refresh client state. The REST API
remains authoritative.

## 6. Payment webhook requirements

-   Verify provider signature using the provider's documented method.
-   Verify transaction reference, amount, currency and merchant account.
-   Reject replayed events or process them idempotently.
-   Persist the raw event safely with secrets and personal data redacted
    where possible.
-   Acknowledge only after durable processing or safe queuing.
-   Reconcile uncertain transactions with provider status APIs.

## Notification service (Brevo)
Send email and SMS only from server-side Node.js code using `@getbrevo/brevo` or the documented HTTPS API. Keep the API key private, queue retryable delivery, and store provider message IDs and delivery outcomes. Never log credentials.
