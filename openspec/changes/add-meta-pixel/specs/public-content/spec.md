# Spec Delta

## MODIFIED Requirements

### Requirement: Cross-business attribution and consent

The public ecosystem SHALL carry approved campaign dimensions on marked cross-business links and only activate configured analytics after the visitor opts in. The Meta Pixel is an owner-approved exception to the opt-in rule and runs on the production site without consent.

#### Scenario: Attributed cross-site link

- **WHEN** a visitor follows a marked ecosystem link whose incoming URL had campaign parameters
- **THEN** the destination retains its own parameters and can receive source business and sanitized campaign source, medium and name. Arbitrary incoming query values are not copied.

#### Scenario: Analytics preference

- **WHEN** configured analytics has no stored permission or the visitor declines it
- **THEN** the Google Analytics script is not loaded by the consent controller. Visitors can reopen their analytics preferences.

#### Scenario: Meta Pixel on production

- **WHEN** any page of the production site at `prophotoacademy.com.ua` is loaded, whatever the visitor's analytics preference
- **THEN** the document head loads the Meta Pixel for ID `1375902409737408` and records one `PageView`, and a no-script image fallback records the view when JavaScript is disabled.

#### Scenario: Meta Pixel on client-side navigation

- **WHEN** a visitor on the production site moves to a different path without a full page load
- **THEN** one further `PageView` is recorded for the new path, and the first page is not counted twice.

#### Scenario: Meta Pixel outside production

- **WHEN** a page is served by staging, local development or a review export
- **THEN** the Meta Pixel script and its no-script image are absent and no request is made to Meta.
