# Design

## Context

The contents sit in a native `details` element. Package cards stack in one column up to 760px and in three columns above it.

## Goals / Non-Goals

**Goals:** open contents on desktop without a script or a flash on load.

**Non-Goals:** changing the phone cards or other course layouts.

## Decisions

1. The card renders an open block for desktop and the `details` element for phones, and CSS displays one of them at the existing 760px breakpoint. Styling a closed `details` as open is not supported in Safari versions still in use. Other package cards already use this pattern.
2. The grid stretches the cards and the action keeps its automatic top margin. The raised featured card adds its offset to its top padding, so rows align with its neighbors.

## Risks / Trade-offs

- [The contents appear twice in the markup] → The hidden copy is not displayed, so assistive technology reads one.
