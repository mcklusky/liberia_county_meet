# Product Requirements Document (PRD)

## Liberia County Meets Platform

**Version:** 0.1 --- Draft\
**Date:** 26 November 2026\
**Status:** Discovery / planning

## 1. Product summary

Liberia County Meets is a digital platform for planning, operating and
following county-level sports competitions in Liberia. It will provide
tournament administration, county and team registration, fixtures, live
scores, standings, results, digital ticketing, payment tracking and
venue entry validation.

The platform should support multiple competitions and sports through
configurable tournament formats and sport-specific rules. The first
release should focus on the workflows needed to run one competition
reliably.

## 2. Problem statement

Competition information can be fragmented across paper schedules, social
media posts, spreadsheets and manual ticket processes. This makes it
difficult for fans to find accurate fixtures and results, for organizers
to coordinate matches, and for administrators to understand attendance
and revenue.

## 3. Product vision

Create a trusted digital source of truth for county sports competitions,
accessible to organizers, county representatives, officials, ticket
agents and spectators.

## 4. Goals

1.  Centralize tournament, county, team, athlete and venue information.
2.  Publish accurate fixtures, results, standings and live match
    updates.
3.  Enable secure ticket sales and controlled stadium entry.
4.  Give organizers operational and financial reporting.
5.  Work on common mobile devices and tolerate unreliable connectivity
    at venues.
6.  Support future competitions without rebuilding the platform.

## 5. Non-goals for the first release

-   Sports betting or odds.
-   Athlete biometric identification.
-   Full national athlete licensing or transfer management.
-   Automated computer-vision score detection.
-   A native iOS/Android app before the responsive web product is
    validated.
-   Government-wide identity, tax or payment services.
-   Guaranteed offline payment processing.

## 6. Users and roles

  -----------------------------------------------------------------------
  Role                                Main responsibilities
  ----------------------------------- -----------------------------------
  Platform Super Admin                Platform configuration,
                                      organizations, access and audit
                                      oversight

  Competition Director                Creates competitions, approves
                                      schedules and oversees operations

  Competition Admin                   Manages sports, stages, fixtures,
                                      venues and publication

  County Admin                        Maintains county entries, teams and
                                      roster submissions

  Team Manager                        Submits players/athletes and team
                                      information

  Match Official / Scorer             Records match events, scores and
                                      match status

  Results Approver                    Reviews and confirms submitted
                                      results

  Ticketing Manager                   Configures ticket categories,
                                      inventory and sales channels

  Ticket Agent                        Sells tickets through an authorized
                                      account

  Gate Scanner                        Validates tickets at an assigned
                                      entrance

  Spectator                           Views information and purchases
                                      tickets

  Auditor / Finance Viewer            Views authorized financial and
                                      activity reports
  -----------------------------------------------------------------------

Role permissions must be configurable and scoped to an organization,
competition, county, venue or match where appropriate.

## 7. Product surfaces

-   Public website: competition overview, sports, counties, fixtures,
    live scores, standings, results, news and ticket purchase.
-   Admin portal: competition configuration and management.
-   County/team portal: entries, roster submissions and team
    information.
-   Match official interface: match sheet and live event entry.
-   Ticket agent interface: sales and ticket lookup.
-   Gate scanning interface: QR validation and entry recording.
-   Reporting interface: attendance, ticket revenue and competition
    operations.

## 8. Core user journeys

### 8.1 Organizer creates a competition

1.  Create competition and organization.
2.  Set name, season, dates, status and participating counties.
3.  Add sports, categories, age divisions and competition formats.
4.  Configure venues and ticketing rules.
5.  Invite county administrators and officials.
6.  Create groups/stages and fixtures.
7.  Review and publish the competition.

### 8.2 County submits a team

1.  County administrator opens the competition entry.
2.  Adds team details and roster.
3.  Uploads required supporting information where applicable.
4.  Submits for review.
5.  Competition administrator approves, rejects or requests changes.
6.  Approved roster is locked or versioned according to competition
    policy.

### 8.3 Official records a result

1.  Official opens an assigned match.
2.  Confirms teams, venue and match start.
3.  Records sport-specific events and score changes.
4.  Saves updates; public live view receives authorized updates.
5.  Marks match complete and submits result.
6.  Authorized reviewer approves or disputes the result.
7.  Approved result updates standings and statistics.

### 8.4 Spectator buys a ticket

1.  Selects competition, event or match.
2.  Chooses ticket type and quantity.
3.  Enters purchaser details.
4.  Completes payment through an enabled provider.
5.  System verifies provider confirmation and issues unique ticket
    credentials.
6.  Spectator receives ticket and receipt.
7.  At the venue, gate staff scan the QR code.
8.  System validates the ticket and records admission.

## 9. Functional requirements

Priority: **M** = must-have for MVP, **S** = should-have, **C** =
could-have.

### Competition administration

-   PR-001 (M): Admin can create, edit, archive and publish
    competitions.
-   PR-002 (M): Admin can configure participating counties and sports.
-   PR-003 (M): Admin can configure competition stages, groups and
    formats.
-   PR-004 (M): Admin can manage venues, fields/courts and event
    locations.
-   PR-005 (M): Admin can invite users and assign scoped roles.
-   PR-006 (S): Admin can maintain sponsors, announcements and
    competition branding.

### Counties, teams and participants

-   PR-010 (M): County administrators can maintain county profiles.
-   PR-011 (M): Authorized users can create teams and submit rosters.
-   PR-012 (M): Admins can review, approve, reject or request changes to
    entries.
-   PR-013 (M): System must detect likely duplicate participant records
    and flag them for review.
-   PR-014 (S): Support participant eligibility documents and
    configurable approval rules.

### Fixtures and results

-   PR-020 (M): Admins can create and edit fixtures.
-   PR-021 (M): Fixtures include competition, sport, stage,
    participants, venue, start time and status.
-   PR-022 (M): Public users can filter fixtures by date, sport, county,
    team and status.
-   PR-023 (M): Authorized officials can update match status and score.
-   PR-024 (M): System stores a timestamped event history for score and
    status changes.
-   PR-025 (M): Completed results require submission and approval where
    configured.
-   PR-026 (M): Standings are calculated using the configured
    sport/competition rules.
-   PR-027 (S): Support bracket visualization and automatic progression
    for knockout stages.
-   PR-028 (S): Support match statistics such as scorers, cards,
    substitutions or sport-specific events.

### Ticketing

-   PR-030 (M): Admins can configure events, ticket types, prices,
    quantities and sales windows.
-   PR-031 (M): Spectators can purchase tickets for eligible events.
-   PR-032 (M): Each paid ticket has a unique, non-guessable identifier
    and QR representation.
-   PR-033 (M): System prevents a ticket from being admitted more than
    once, subject to controlled re-entry rules.
-   PR-034 (M): Authorized agents can sell tickets and the system
    records agent, channel and transaction.
-   PR-035 (M): Gate staff can scan tickets and receive clear valid,
    used, cancelled or unknown outcomes.
-   PR-036 (M): Admins can view sales, refunds, fees and admission
    reports.
-   PR-037 (S): Support complimentary, sponsor, staff and media ticket
    categories.

### Notifications and content

-   PR-040 (S): Send purchase confirmations and ticket delivery
    notifications.
-   PR-041 (S): Allow admins to publish announcements and schedule
    changes.
-   PR-042 (S): Allow spectators to follow a team or competition and opt
    into updates.
-   PR-043 (C): Push notifications through a future mobile app.

### Reporting

-   PR-050 (M): Show competition dashboard with matches, results,
    pending approvals and participation.
-   PR-051 (M): Show ticket sales by event, category, channel and agent.
-   PR-052 (M): Show scanned admissions and remaining ticket inventory.
-   PR-053 (S): Export authorized reports to CSV or PDF.

## 10. Non-functional requirements

-   Mobile-first responsive user experience.
-   Public fixture and score pages should remain usable on low-bandwidth
    connections.
-   Role-based access control and audit trails for sensitive actions.
-   Secure payment-provider integration; never store raw card data.
-   Target 99.5% monthly availability during the initial production
    period, subject to hosting and operational budget.
-   Critical write operations must be transactional and protected
    against duplicate submissions.
-   Backups must be automated and restoration tested.
-   Support time zones explicitly; store timestamps in UTC and display
    the competition's local time.
-   Accessibility: keyboard support, readable contrast, labels and clear
    error messages.
-   Performance targets are defined in the TRD and should be measured
    under realistic load.

## 11. MVP acceptance criteria

-   Admin can create a competition, counties, sports, venues, teams and
    fixtures.
-   Public visitor can view published fixtures, live status, results and
    standings.
-   Authorized official can update a match and updates appear to
    connected viewers without manual refresh.
-   Results can be submitted and approved.
-   Spectator can complete a test purchase using a sandbox payment
    provider and receive a unique QR ticket.
-   Gate operator can scan a ticket; first valid scan is accepted and
    subsequent scan is rejected unless re-entry is explicitly
    configured.
-   Admin can reconcile transactions, issued tickets and scans.
-   All privileged actions are attributable to a user in an audit log.

## 12. Product analytics

Track: - Active competitions, counties, teams and registered
participants. - Fixtures created, live matches and result approval
time. - Public active users and fixture page views. - Checkout
conversion and payment success/failure rates. - Tickets sold by channel
and category. - Scan success, duplicate scan and manual override
rates. - Support incidents and platform availability.

## 13. Open decisions

See `RISKS_AND_ASSUMPTIONS.md`. Decisions include the official
competition owner, sports and rulebooks, payment provider availability
in Liberia, currencies, ticket refund policy, identity/eligibility
requirements, venue connectivity and expected peak traffic.
