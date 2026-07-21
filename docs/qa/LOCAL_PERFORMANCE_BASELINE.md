# Local Performance Baseline

## Scope

This is a desktop Chrome diagnostic, not physical-iPad, Safari, school-Wi-Fi, or classroom evidence. It exists to catch large regressions before the physical pilot.

Evidence: `output/playwright/ecosystem-fieldwork-local-performance-2026-07-20-2158/run-result.json`

- Browser: Chrome `150.0.7871.128`
- Local runtime: production Vite preview
- Viewports: `768x1024` then `1024x768`
- Motion setting: reduced
- Briefing ready: `63 ms`
- Cold habitat ready: `1,019 ms`
- Cached habitat ready: `469 ms`
- Animal transfer on cold load: `9,628,777` bytes
- Cached animal requests: `300` transfer bytes per model with decoded assets reused
- Maximum measured station change: `293 ms`
- Orientation-style viewport recovery: `14 ms`
- Manual accessible-view activation: `54 ms`
- 120-frame headless sample: `16.67 ms` mean, `16.8 ms` p95
- Forced-GC heap snapshot: `21,128,825` bytes at first ready and `10,806,776` bytes after remount
- Response-bearing requests: none
- External origins: none

## Provisional classroom targets

- The briefing must remain usable without waiting for Three.js or animal assets.
- The first habitat should become usable within approximately 10 seconds on representative school Wi-Fi.
- Later station changes should complete within approximately 2 seconds.
- The accessible field view should be immediately selectable while loading.
- No Safari reload, steadily increasing memory, or unrecoverable orientation fault may occur.

The local measurements are within the timing targets and did not justify asset conversion in this remediation. The approximately `9.63 MB` animal transfer remains a school-network risk until physical testing. If the iPad or Wi-Fi target fails, optimize in this order: preserve the lazy briefing boundary, load current-station assets first, measure GLB conversion, then reduce texture or mesh cost while preserving `Idle`, `Walk`, and `Eating`.
