# DOM & Spring Micro-Interactions (MIT)

Pure JavaScript + CSS interaction study modules extracted from the Continuity Craft exhibition:

- `math.js` — Analytical cubic-bezier easing (`easeApple`, `easeSpring`), clamping, and stage pointer coordinate mapping.
- `physics-core.js` — Pure JS 4th-order Runge-Kutta (`RK4Spring`) spring integrator and iOS-style `rubberBand` resistance curve.
- `engine-1-2.js` — Spatial continuity & morphing transitions (Editions 1.0–2.0).
- `engine-3-4.js` — Viscoelastic islands, tactile controls & typography studies (Editions 3.0–4.0).
- `engine-7-8.js` — Desktop cursor physics, command palette drills & tactile hardware switches (Editions 7.0–8.0).
- `engine-10.js` — AI interface vocabulary studies (structured output cards, confidence chips, inline diffs).
- `engine-11.js` — Physical craft studies (perforated thermal receipt tear & tactile micro-interactions).

Each exported study function takes a container `HTMLElement` and returns an `{ update(t, mode) }` controller (or cleanup function) that renders deterministic continuity choreography.
