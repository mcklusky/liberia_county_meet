# Risks, Assumptions and Open Decisions

## Liberia County Meets Platform

## 1. Assumptions currently used

-   The platform is intended for county-level sports competitions in
    Liberia.
-   It may eventually support multiple sports and multiple competitions.
-   A responsive web application is the first delivery target.
-   Next.js / Node.js and React are the proposed primary technologies.
-   The organizer needs administration, public fixtures/results, live
    scoring and ticketing.
-   Internet access may be inconsistent at some venues.
-   Payment provider and legal merchant arrangements are not yet
    confirmed.

These are planning assumptions, not confirmed facts.

## 2. High-priority decisions

  -----------------------------------------------------------------------
  Decision                Why it matters          Owner / status
  ----------------------- ----------------------- -----------------------
  Official organizer and  Determines branding,    Pending
  authorization           data ownership and      
                          operational authority   

  Exact competition name  Determines product      Pending
  and season              identity and public     
                          content                 

  Sports and divisions    Determines data model   Pending
                          and scoring rules       

  Competition format per  Determines fixtures,    Pending
  sport                   standings and           
                          progression             

  County participation    Determines onboarding   Pending
  and entry process       and approval            

  Payment providers and   Determines checkout,    Pending
  merchant entity         settlement and refunds  

  Currency and pricing    Determines financial    Pending
  policy                  calculations and        
                          display                 

  Ticket refund and       Determines ticket       Pending
  re-entry policy         states and admission    

  Venue capacity and gate Determines ticket       Pending
  structure               inventory and scan      
                          operations              

  Connectivity at venues  Determines offline      Pending
                          design and risk         

  Peak concurrent         Determines hosting and  Pending
  audience                load-test targets       

  Participant data and    Determines privacy and  Pending
  eligibility rules       access controls         

  Revenue ownership and   Determines reporting    Pending
  reconciliation          and financial controls  
  -----------------------------------------------------------------------

## 3. Risks and mitigations

### Incorrect or unauthorized scores

Mitigation: assigned officials, role checks, event history, result
approval and correction workflow.

### Ticket duplication or fraud

Mitigation: high-entropy QR credentials, atomic scans, revocation,
device assignments and audit logs.

### Poor connectivity

Mitigation: lightweight pages, tested venue networks, clear offline
procedures and carefully bounded offline scanning.

### Payment provider limitations

Mitigation: provider discovery before implementation and a replaceable
adapter design.

### Overselling

Mitigation: database-level transactional inventory reservation and
concurrency tests.

### Scope growth

Mitigation: MVP phases, explicit non-goals and change control.

### Unauthorized use of official branding

Mitigation: obtain written permission before using official names,
logos, flags or implying endorsement.

### Sensitive participant information exposure

Mitigation: data minimization, scoped access, retention policy and
security review.

## 4. Discovery questions

1.  Is this for the official Liberia National County Sports Meet or a
    separate tournament?
2.  Which sports are included in the first edition?
3.  Who will own and operate the platform?
4.  Will spectators pay online, at physical agents, at the venue, or
    through all channels?
5.  Which payment methods are already accepted by the organizer?
6.  Will every match be scored by an appointed official using a phone?
7.  Which venues require offline ticket scanning?
8.  What is the expected number of spectators, tickets and simultaneous
    live matches?
9.  What data must counties submit for each athlete?
10. What are the official rules for standings, tie-breaks, protests and
    result corrections?
