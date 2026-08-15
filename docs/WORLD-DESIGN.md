# World design

## Purpose

Mathworld worlds turn the teachable skill graph into explorable geography. They are a navigation and orientation layer around the existing lesson, placement, progress, and mastery systems. A world may make a dependency memorable, but it does not teach, validate, unlock, or award anything by itself.

World One is **The Counting Wilds**. It contains 19 released foundation journeys. The former future landmarks at Veiled Split Gate, Growing Trail, and Tenstone Pass are now playable stages. Its regions are Arrival Meadow, Counting Grove, Symbol Village, Comparison Crossing, The Number Trail, Splitstone Caverns, and First Operation Clearing. They form one continuous map rather than separate pages.

## Sources of truth

The responsibilities are deliberately separate:

- `learning/curriculum/seed.ts` owns mathematical prerequisites, availability, and graph edges.
- `learning/worlds/counting-wilds.ts` owns coordinates, regions, landmarks, geographic route waypoints, and near-future presentation.
- `learning/worlds/world-graph.ts` joins the two. It derives paths, topology, lock state, replay state, recommendation, and learner-facing stage state.
- `learning/storage/guest-progress.ts` remains the only owner of learning progress.
- `learning/worlds/position.ts` stores Pip's last stage separately as cosmetic device state.

Coordinates never encode prerequisites. Geographic waypoints may style a real graph edge but cannot create one. Every graph edge must have exactly one bounded visual route, so a graph change fails validation until the map truthfully represents the changed released frontier.

## Stage stones

Stone colour describes graph topology only:

- **Yellow**: the represented stage has exactly one outgoing world edge.
- **Red**: the represented stage has more than one outgoing world edge.
- **Mint round stone**: the current represented trail ends here.
- **Dashed grey stone**: a limited, non-playable future landmark.

Progress is a separate layer. Available stones are clear; the recommended stone has a labelled soft ring; learning has a dot; proficient has a check; review due has a moon-like marker; mastered has a radiant mark; and locked stones and paths are desaturated. Text labels and accessible names state both meanings, so neither colour system has to carry meaning alone.

## Unlocking and replay

The same prerequisite predicate used by guided learning determines whether a new stage is ready. A world link carries lesson, world, and stage context only for a replayable stage. `/learn` independently validates that request before honouring it, so manually typing a locked lesson URL cannot bypass the graph.

Once a lesson has legitimately started or its skill has a non-new state, its stage remains replayable even if another branch later needs repair. Replay uses the existing exploration and exercise-session rules. The world does not change XP caps, evidence acceptance, guided selection, review scheduling, or lesson cursors.

Returning from completion selects the originating stage. A route illuminates only if the current graph-derived views say its destination is now replayable; the return query never creates availability. Review-due stages enter the existing short delayed review, and successful retention can upgrade the permanent stage treatment. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

## Geography and graph reading

The authored layout makes divergence and convergence visible. Parallel counting roots gather at How-Many Bridge. Numeral recognition and cardinality converge on naming and zero. Comparison and meaningful numeral connections converge before number order. Part-whole paths branch through equivalent decompositions, number bonds, equality, and addition. The Number Trail and Balance Gate are landmarks for number-line intuition and equality; the Empty Clearing represents zero without treating emptiness as absence of mathematics.

Path style follows geography—trail, bridge, rune path, stepping stones, or cavern tunnel—while every connection still comes from a real prerequisite edge. Authored waypoints let routes share junctions and follow the painted terrain instead of drawing direct graph wires. Locked routes remain softly visible so the immediate frontier is understandable.

## Interaction and camera

Pip is the learner's physical position on the map. Choosing an open stone moves Pip quickly to its coordinates, follows with a bounded scrolling camera, and opens the stage panel after arrival. Reduced motion moves immediately. Returning from a lesson selects the completed stage and gives Pip a short celebration.

Desktop supports click, scroll/pan, a Center Pip action, Escape to close the panel, visible focus, and arrow-key movement between spatially appropriate connected stages. Touch uses large stones and direct map panning; precise dragging is not required. Pip's saved location is convenience, never evidence.

The compact panel names the stage, status, stone meaning, paths ahead, and any earlier stages needed. It uses natural language and avoids implementation terms.

## Accessibility

Every stage is a native button with a combined title, progress state, and topology name. The list view provides the same stages and actions without requiring spatial interpretation. Graph meaning is repeated with shape, text, icons, line treatment, and accessible labels rather than colour alone. Targets remain at least 44 CSS pixels, keyboard focus is visible, decorative illustration is hidden from assistive technology, and mathematical creature groups expose one quantity label instead of many noisy child labels.

`prefers-reduced-motion` disables water, fog, creature, path, recommendation, and celebration animation. Motion components also use `useReducedMotion`, so the interface never depends on animation to reveal state.

## Art direction and originality

World One uses the local **Mathworld World One Art Pack v1** under `public/assets/mathworld-world1-assets`. Its authored WebP is the complete environmental base; transparent PNG crops supply Pip, a small supporting cast, and a few ambient Mibbles. The source sheets remain reference material and are not recomposed into CSS or SVG scenery.

Stage stones, route state, labels, focus rings, and progress marks remain semantic React/CSS UI above the illustration. Lesson titles are hidden until hover, focus, selection, or the recommended state, so the painted geography remains readable without losing keyboard or screen-reader access.

## Extending worlds

A future world should add another validated `WorldDefinition` and may add its own authored landscape asset. It must reuse the shared world types and graph-derived selectors rather than duplicating prerequisite logic. A future exit may hint at a small adjacent frontier; worlds must never render the whole curriculum atlas or imply that planned catalog entries are playable.
