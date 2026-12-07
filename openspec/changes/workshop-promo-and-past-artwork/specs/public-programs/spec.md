# Spec Delta

## MODIFIED Requirements

### Requirement: Consistent published workshop entries
The Academy workshop listing SHALL present published editor-created workshops with the same title hierarchy, separators and responsive layout as the other workshop entries, and with a details action.

#### Scenario: Browse workshops from the homepage
- **WHEN** a visitor follows the Workshops direction on the Academy homepage
- **THEN** the published workshop appears once in the workshop list, and its row opens the workshop at its own public URL on desktop and mobile.

## ADDED Requirements

### Requirement: Finished workshop entries

The Academy workshop listing SHALL place a finished AI Artwork event after active workshops and label its action «Як це було».

#### Scenario: AI Artwork has taken place

- **WHEN** a visitor browses the workshop list after the AI Artwork offering is archived
- **THEN** active workshops come first with «Детальніше», AI Artwork follows with «Як це було» and still opens its page, and earlier past workshops come after it.

#### Scenario: Open the finished event

- **WHEN** a visitor opens the AI Artwork page
- **THEN** its ticket formats state that sales have ended, no purchase link is shown, and an inquiry remains available.
