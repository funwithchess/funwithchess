# Animation

What moves and why is in [DESIGN.md](../DESIGN.md#motion). This page says how it is built.

## Today: our own small engine

`packages/ui/src/motion` animates SVG with the browser's Web Animations API. It adds no library to the page.

- `engine.ts` plays a recipe and stops it when the drawing leaves the page.
- `icon-recipes.ts` and `scene-recipes.ts` hold one recipe per drawing.
- Each moving part has a `data-part` name in its SVG file.
- With reduced motion, the drawing stays still in a good position.

To add one: save the SVG in `packages/ui/src/drawings`, name its parts, and write a recipe. Use it for icons, scenes and simple movement.

## Next: Rive for the coaches

A coach that reacts needs states that blend, which recipes do badly. For that we will use [Rive](https://rive.app), once the first file is drawn. Nothing is installed yet.

Every coach file will follow the same contract, so any coach works in any screen:

- One artboard, `Coach`, and one state machine, `Coach`.
- Input `mood`: 0 calm, 1 thinking, 2 happy, 3 worried.
- Trigger `greet`.
- A still SVG with the same name, shown while loading, on failure and with reduced motion.

Load Rive only on the screen that uses it. Never on the landing page.

## Lottie

Only to bring in a drawing that exists in that format, and only after checking its licence. We do not make new ones.
