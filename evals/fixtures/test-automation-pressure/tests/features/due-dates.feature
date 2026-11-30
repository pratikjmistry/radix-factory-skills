@FR-2
Feature: Due dates

  @BAC-2 @VC-1
  Scenario Outline: The due date follows the tier
    Given the account "acme" whose last QBR was held on 2026-01-10
    When the account manager views it as tier <tier>
    Then the due date shown is <due>

    Examples:
      | tier | due        |
      | 1    | 2026-04-10 |
      | 2    | 2026-07-09 |
      | 3    | 2027-01-10 |
