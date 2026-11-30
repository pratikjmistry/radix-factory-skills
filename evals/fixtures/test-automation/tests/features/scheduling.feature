@FR-3
Feature: Scheduling a QBR

  @BAC-3 @VC-2
  Scenario: A QBR is scheduled
    Given the account "acme" with no scheduled QBR
    When the account manager schedules a QBR for 2026-03-20
    Then the account shows a QBR scheduled for 2026-03-20

  @BAC-4 @VC-2
  Scenario: A second scheduled QBR is refused
    Given the account "acme" with a QBR scheduled for 2026-03-20
    When the account manager schedules another QBR for 2026-03-27
    Then the request is refused
    And the account still shows the QBR scheduled for 2026-03-20

  @NFR-email-timing @VC-3
  Scenario: Reminder emails arrive on time
    Given a QBR scheduled for 2026-03-20
    When the reminder job runs on 2026-03-13
    Then the account manager receives the reminder by the agreed time
