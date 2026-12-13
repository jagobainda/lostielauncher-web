# 0001 — Deliberate differences between the launcher replicas and the apps

## Context

The replicas in `src/components/launcher/` copy the real LostieLauncher 1:1, but they live inside a fixed frame
on a web page and cannot perform the apps' actions.

## Decision

- Both replicas open on Library (the apps open on Home) to showcase the catalogue.
- Dates follow the page locale, also on desktop, where WPF shows them in English.
- The desktop theme and language dropdowns open upwards (`bottom-[36em]`): WPF pops them below the window,
  but the replica frame clips anything outside its 1000 × 650 area. The theme list keeps the app's 200 px
  maximum height with scroll.
- The Android dropdowns always open downwards: Compose picks the side with more room at runtime, and in the
  replica's fixed layout both menus fit below in every locale, so a static position gives the same result.
- Choosing a language the web does not have closes the dropdown and returns focus to it once the demo box
  closes, as the app's combo box keeps focus after a selection.
- Actions the web cannot perform open a demo message box (`data-replica-demo`) that links to the download for
  that platform. The desktop box has no backdrop, like the WPF `CustomMessageBox`, while Android dims the
  screen as `LauncherDialog` does.

## Consequences

Matching the app more closely in these points would need the real app, a page-wide overlay or content the web
does not have.
