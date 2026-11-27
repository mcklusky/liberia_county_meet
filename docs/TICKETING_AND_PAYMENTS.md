# Ticketing and Payments Operations

## Liberia County Meets Platform

## 1. Scope

Define how ticket inventory, checkout, payment confirmation, issuance,
delivery, scanning, refunds and reconciliation should work. Provider
selection is an open decision.

## 2. Ticket configuration

Each ticketed event should define: - Competition and event/match. -
Venue and admission window. - Ticket categories (e.g. general, VIP,
student, complimentary). - Currency and price. - Capacity and any
category allocation. - Sales start/end times. - Sales channels and agent
permissions. - Refund, cancellation and re-entry policy. - Applicable
fees and tax treatment, as determined by the organizer and local
advisers.

## 3. Purchase lifecycle

1.  Customer selects event and quantity.
2.  Backend checks available inventory.
3.  Backend creates a time-limited reservation using a
    transaction/locking strategy.
4.  Customer begins payment with provider.
5.  System records provider reference and pending state.
6.  Verified webhook or server-to-server verification confirms the
    result.
7.  Backend atomically marks order paid, decrements/commits inventory
    and issues tickets.
8.  Customer receives secure ticket access and receipt.
9.  Expired unpaid reservations release inventory.

A browser success redirect is not proof of payment.

## 4. QR ticket design

-   QR should contain an opaque random token or signed reference, not
    personal data or price.
-   Store a hash of the token where feasible.
-   Ticket must be scoped to an event and ticket state.
-   Do not use predictable sequential ticket numbers as the sole
    credential.
-   Support revocation and reissue.
-   Show a human-readable reference as a support fallback.

## 5. Gate scanning

Online scan: 1. Scanner authenticates and selects assigned
event/entrance. 2. Camera reads QR token. 3. Server checks token, event,
validity, admission window and prior scans. 4. Server atomically records
admission. 5. Scanner displays result and scan reference.

Offline scan: - Preload a signed, event-scoped ticket list only to
authorized devices. - Encrypt local storage and protect device access. -
Record scans with device ID, local timestamp and monotonic sequence. -
Synchronize when online. - Flag conflicts and duplicate use across
disconnected gates for supervisor review. - Clearly communicate that
offline validation has weaker global duplicate prevention.

## 6. Agent sales

-   Each agent has a named account and assigned event/venue.
-   Record ticket type, quantity, payment method, agent and time.
-   Cash collection must have shift reconciliation and supervisor
    sign-off.
-   Do not let agents silently edit completed transactions.
-   Voids, refunds and manual issue require permissions and reasons.

## 7. Payment integration

Select providers only after confirming: - Merchant onboarding
eligibility for the legal organizer. - Support for Liberia-based
merchants and customers. - Supported payment rails and currencies. -
Settlement bank/account availability. - Fees, settlement timing and
refund capability. - API/webhook documentation and sandbox. - Dispute
and chargeback processes. - Regulatory and tax obligations.

Use a provider adapter so another provider can be added without
rewriting checkout.

## 8. Reconciliation

Daily or event-based report should compare: - Orders and order lines. -
Payment provider transactions and settlement records. - Tickets issued,
cancelled and refunded. - Agent cash sales and deposits. - Gate scans
and attendance. - Fees, refunds and net proceeds.

Every discrepancy should have an owner, status and resolution note.

## 9. Fraud and operational controls

-   Rate-limit checkout and ticket lookup.
-   Prevent duplicate webhook processing.
-   Restrict manual ticket issuance and admission overrides.
-   Log all overrides with reason and supervisor identity.
-   Monitor repeated failed scans and unusual purchase patterns.
-   Never share scanner accounts between staff.
