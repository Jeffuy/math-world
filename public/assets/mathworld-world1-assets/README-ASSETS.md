# Mathworld World One Art Pack v1

World: **The Counting Wilds**

This pack replaces the prototype CSS/SVG scenery with original raster artwork.

## Integration rules

- Use `world/counting-wilds-background.webp` as the authored environmental base.
- Use transparent PNGs for Pip, Mibbles, supporting characters and landmarks.
- Keep interactive stage markers, labels, focus rings and progress state as React/CSS UI.
- Do not place every landmark asset at once; the background already contains environmental landmarks, so standalone assets are optional accents.
- Show only a local camera view around Pip rather than the entire 16-stage graph.
- Do not display permanent lesson titles; reveal them on hover/focus/selection.
- Keep the curriculum graph as the only prerequisite/unlock source of truth.
- The source sheets are included only for reference or re-cropping.

## Important

Some transparent assets were automatically cropped from generated reference sheets. If a crop has unwanted neighboring pixels, use the source sheet to refine that crop rather than regenerating the whole visual system.
