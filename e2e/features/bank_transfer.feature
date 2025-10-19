@transfer
Feature: Bank transfer creation
  In order to execute bank transfers without regressions
  As an authorized user
  I want to validate form rules (fields, boundaries, and access control)

  Background:
    Given the bank transfer page is open

  @happy @instant
  Scenario Outline: Happy path – Instant transfer (authorized roles)
    Given I am logged in as "<role>"
    When I fill the transfer form with:
      | Beneficiary Name | Alice Martin                 |
      | IBAN             | FR1420041010050500013M02606 |
      | Label            | OfficePurchase               |
      | Amount           | 125.50                       |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a success confirmation

    Examples:
      | role             |
      | Administrator    |
      | Purchase Manager |

  @happy @scheduled @date
  Scenario Outline: Happy path – Scheduled transfer for tomorrow (authorized roles)
    Given I am logged in as "<role>"
    When I fill the transfer form with:
      | Beneficiary Name | Magali Dupont                   |
      | IBAN             | FR7630006000011234567890189  |
      | Label            | MonthlySubscription          |
      | Amount           | 0.01                         |
    And I choose transfer mode "Scheduled"
    And I pick the transfer date "tomorrow"
    And I submit the form
    Then I should see a success confirmation

    Examples:
      | role             |
      | Administrator    |
      | Purchase Manager |

  @invalid @iban
  Scenario: Invalid – IBAN too short
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Antoine Leroy   |
      | IBAN             | FR123456789012  |
      | Label            | Invoice2025     |
      | Amount           | 10              |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a validation error on "IBAN" containing "length 14–34"

  @rbac @access
  Scenario Outline: Access control – Non-authorized roles cannot initiate a transfer
    Given I am logged in as "<role>"
    Then I cannot initiate a transfer (CTA hidden or controlled refusal)

    Examples:
      | role        |
      | Employee    |
      | Accountant  |
      | Read-only   |

  @boundary @amount
  Scenario: Boundary – Amount above 100000 is rejected
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Diana Moreau                  |
      | IBAN             | FR7630006000011234567890189   |
      | Label            | ServerAcquisition             |
      | Amount           | 100000.01                     |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a validation error on "Amount" containing "max 100000"

  @boundary @amount
  Scenario Outline: Boundary – Min and Max edge amounts are accepted
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Bruno 	DUBOIS                 |
      | IBAN             | FR1420041010050500013M02606  |
      | Label            | EdgeAmount                    |
      | Amount           | <amount>                      |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a success confirmation

    Examples:
      | amount   |
      | 0.01     |
      | 100000   |

  @invalid @amount
  Scenario: Invalid – Amount equal to 0 is rejected
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Zoe LOPEZ                    |
      | IBAN             | FR1420041010050500013M02606  |
      | Label            | ZeroAmount                    |
      | Amount           | 0                             |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a validation error on "Amount" containing "min 0.01"

  @invalid @label
  Scenario: Invalid – Label with special characters is rejected
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Mark 	BERGER                  |
      | IBAN             | FR7630006000011234567890189   |
      | Label            | Invalid@Label!                |
      | Amount           | 25.00                         |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a validation error on "Label" containing "alphanumeric"

  @boundary @iban
  Scenario Outline: Boundary – IBAN exact lengths 14 and 34 are accepted
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Lina Exact                    |
      | IBAN             | <iban>                        |
      | Label            | IbanEdge                      |
      | Amount           | 55.50                         |
    And I choose transfer mode "Instant"
    And I submit the form
    Then I should see a success confirmation

    Examples:
      | iban                          |
      | FR14200410100505              |  # 14 chars (example)
      | FR1420041010050500013M0260600123456 |  # 34 chars (example)

  @boundary @date
  Scenario: Boundary – Scheduled date exactly +90 days is accepted
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Nelly HENRY                    |
      | IBAN             | FR7630006000011234567890189   |
      | Label            | Dplus90                       |
      | Amount           | 10.00                         |
    And I choose transfer mode "Scheduled"
    And I pick the transfer date "+90 days"
    And I submit the form
    Then I should see a success confirmation

  @invalid @date
  Scenario: Invalid – Scheduled date before tomorrow (yesterday) is rejected
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Rick BOUCHET                    |
      | IBAN             | FR7630006000011234567890189   |
      | Label            | PastDate                      |
      | Amount           | 10.00                         |
    And I choose transfer mode "Scheduled"
    And I pick the transfer date "yesterday"
    And I submit the form
    Then I should see a validation error on "Transfer Date" containing "tomorrow or later"

  @boundary @date
  Scenario: Boundary – Scheduled date beyond 90 days is rejected
    Given I am logged in as "Administrator"
    When I fill the transfer form with:
      | Beneficiary Name | Eric LOUIS                    |
      | IBAN             | FR1420041010050500013M02606  |
      | Label            | AnnualMaintenance             |
      | Amount           | 999.99                        |
    And I choose transfer mode "Scheduled"
    And I pick the transfer date "+91 days"
    And I submit the form
    Then I should see a validation error on "Transfer Date" containing "within 90 days"
