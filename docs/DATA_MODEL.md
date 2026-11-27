# Data Model

## Liberia County Meets Platform

This is a conceptual model. Final schema names, constraints and
sport-specific entities should be agreed during implementation.

## 1. Core entities

  ---------------------------------------------------------------------------------
  Entity                  Purpose                 Key relationships
  ----------------------- ----------------------- ---------------------------------
  User                    Login identity          Has role assignments and audit
                                                  events

  Organization            Competition             Owns competitions and staff
                          owner/operator          

  RoleAssignment          User permission within  User + role + optional
                          a scope                 organization/county/competition
                                                  scope

  County                  Participating county    Has teams and competition entries

  Competition             Tournament or season    Has sports, stages, venues and
                                                  events

  Sport                   Sport definition        Used by divisions and rulesets

  Division                Age/category/class      Belongs to competition and sport
                          within a sport          

  Team                    Team representing a     Has roster entries
                          county or organization  

  Participant             Athlete/player identity Can have competition-specific
                                                  registrations

  RosterEntry             Participant registered  Links participant, team and
                          to a team/competition   status

  Venue                   Physical location       Has areas and fixtures/events

  Stage                   Group, round or         Contains groups and fixtures
                          knockout stage          

  Group                   Pool within a stage     Contains teams and fixtures

  Fixture                 Scheduled match/event   Links participants/teams, venue
                                                  and officials

  MatchEvent              Goal, point, card,      Belongs to fixture
                          substitution or other   
                          event                   

  Result                  Submitted/approved      Belongs to fixture
                          final outcome           

  Standing                Calculated table row    Competition stage/group/team

  TicketedEvent           Sellable event or match Has ticket types and inventory

  TicketType              Admission category      Belongs to ticketed event

  Order                   Customer purchase       Has order lines and payment
                                                  attempts

  OrderLine               Quantity and price      Links order and ticket type
                          snapshot                

  PaymentAttempt          Provider transaction    Belongs to order
                          attempt                 

  Ticket                  Individual admission    Belongs to order line
                          credential              

  TicketScan              Admission               Belongs to ticket and scanner
                          attempt/result          

  ScannerDevice           Registered gate device  Assigned to venue/event

  AuditEvent              Immutable record of     Actor, action, object and
                          sensitive activity      timestamp
  ---------------------------------------------------------------------------------

## 2. Important constraints

-   Public identifiers should be UUIDs or random opaque identifiers.
-   County name/code should be unique according to organizer policy.
-   Team uniqueness should be scoped to competition, sport and division.
-   Participant identity matching must support review rather than
    automatically merging uncertain matches.
-   Fixture must not have an impossible participant assignment.
-   A ticket credential must be unique and stored hashed where
    practical.
-   One successful admission per ticket unless re-entry policy
    explicitly permits more.
-   Payment provider transaction IDs must be unique within provider
    scope.
-   Store order-line price, currency and ticket description as
    purchase-time snapshots.
-   Use integer minor units or fixed-precision decimal for money.
-   Never calculate financial totals using floating-point numbers.

## 3. Suggested lifecycle fields

-   Competition: draft, published, active, completed, archived.
-   Roster: draft, submitted, under_review, approved, rejected,
    withdrawn.
-   Fixture: scheduled, delayed, live, halftime, completed, postponed,
    cancelled, abandoned.
-   Result: draft, submitted, approved, disputed, voided.
-   Order: pending, awaiting_payment, paid, partially_refunded,
    refunded, cancelled, expired.
-   Payment: initiated, pending, succeeded, failed, reversed, refunded,
    unknown.
-   Ticket: issued, used, cancelled, refunded, voided, expired.

## 4. Data retention

Retention periods must be agreed with the competition owner and
applicable law. Define separate periods for financial records,
participant records, identity documents, audit logs and marketing
preferences. Support deletion or anonymization where legally appropriate
without breaking required financial audit records.
