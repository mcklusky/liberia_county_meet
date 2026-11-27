# Live Scoring and Match-Day Operations

## Liberia County Meets Platform

## 1. Purpose

Provide reliable procedures for scheduling, assigning officials,
recording live events, approving results and correcting mistakes.

## 2. Pre-match checklist

-   Fixture and venue confirmed.
-   Teams/participants approved.
-   Match officials assigned.
-   Sport ruleset and period/duration settings configured.
-   Team sheets/lineups submitted if required.
-   Official devices tested and authenticated.
-   Connectivity checked; fallback paper procedure available.
-   Public fixture information published.

## 3. Match lifecycle

Suggested generic lifecycle:
`scheduled → ready → live → paused/intermission → completed → result_submitted → approved`

Other outcomes: postponed, cancelled, abandoned, disputed or voided.
Exact states vary by sport.

## 4. Live event recording

Every event should include: - Fixture ID. - Event type. -
Participant/team reference where relevant. - Match clock or period where
relevant. - Server timestamp and client-submitted timestamp. -
User/official ID. - Unique client event ID for retry protection. - Event
sequence/version. - Correction reference and reason, if applicable.

Examples for football may include goal, own goal, yellow card, red card,
substitution, penalty and period start/end. Basketball, athletics and
other sports require different event models and rule validation.

## 5. Corrections

-   Do not silently overwrite match history.
-   Authorized official requests a correction with reason.
-   Depending on competition policy, a supervisor approves the
    correction.
-   Preserve original event, corrected event, actor and timestamps.
-   Recalculate score and statistics from the event history.
-   Notify connected clients that the match version changed.

## 6. Result approval

1.  Official submits final result.
2.  System marks it pending approval.
3.  Results reviewer checks match sheet and event history.
4.  Reviewer approves, rejects or disputes with reason.
5.  Approved result updates standings and progression.
6.  Any later change follows a formal correction process.

## 7. Connectivity fallback

-   Official interface displays connection and synchronization status.
-   Queue retry-safe event submissions locally only if this is
    implemented and security-reviewed.
-   Use unique event IDs to prevent duplicate events on retry.
-   If the device is offline and cannot safely submit, use the approved
    paper match sheet.
-   After reconnection, an authorized official enters the paper record
    and flags it as manually transcribed.
-   Do not display unsynchronized events publicly as confirmed.

## 8. Match-day command centre

Operations dashboard should show: - Matches scheduled, live, delayed and
completed. - Officials assigned and check-in status. - Matches missing
score updates. - Results awaiting approval. - Venue incidents and
schedule changes. - Ticket sales and admissions by venue/event. -
Service health and connectivity warnings.

## 9. Sport-specific rules

Before each sport is enabled, document: - Match/event format and
duration. - Scoring model. - Periods/rounds/attempts. - Tie-break
rules. - Substitution/participant rules. - Penalties and
disqualification. - Result approval requirements. - Standings and
progression rules.

Do not reuse football logic for other sports.
