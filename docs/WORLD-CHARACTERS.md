# World characters

Characters give Mathworld recurring identity and can later become mathematical objects or concise contextual guides. They do not replace interaction, state required information only through decoration, or deliver long tutorial monologues.

## Pip

- **Role:** learner companion and primary world explorer.
- **Silhouette:** a warm yellow explorer with a leaf-topped hat, backpack, compass, two clear eyes, and compact feet. On the overworld the supplied raster silhouette reads at roughly the same or slightly greater weight than a 58-pixel stage marker.
- **Personality:** observant, brave enough to try, pleased by relationships rather than scores, and comfortable being uncertain.
- **Speaking style:** one short question, observation, or invitation. Pip says things such as “What stayed the same?” rather than explaining a full procedure.
- **Mathematical uses:** models a move, notices an invariant, offers a plausible misconception for the learner to correct, points to a representation, or celebrates useful effort.
- **Visual restrictions:** never looks like a baby animal, licensed game mascot, or reward currency. Lesson and overworld poses come from the local World One raster pack, with Pip's core silhouette and yellow body kept stable.
- **Accessibility:** required information is repeated in text and controls. Animation is optional. The overworld uses the supplied idle, alternating walk, and happy images; lesson presentation retains its existing task-safe states.

## Mibbles

- **Role:** the first reusable mathematical creature species and a quiet population of The Counting Wilds.
- **Silhouette:** one compact rounded body, two separated eyes, two tiny visible feet, and one simple surface mark. Groups keep enough spacing to count every body.
- **Personality:** curious and social without constant dialogue. A Mibble may watch, gather, separate, or sleep.
- **Speaking style:** Mibbles do not normally speak. Small reactions are visual and never mathematically necessary.
- **Mathematical uses:** countable objects that can be touched, moved, compared, combined, rearranged, or divided into part-whole groups. `CreatureGroup` supports exact collections from 0 to 20, stable actor IDs, touched/selected/moved state, arrangements, and part roles; validation remains outside the component.
- **Variants:** Meadow has a warm rounded body; Leaf has a leaf-like body and vertical mark; Courier has a warm body and square mark; Cave has a stonier irregular body and circular mark; Moon has a cool body and light round mark. Variant differences combine colour, silhouette, and mark.
- **Visual restrictions:** avoid fur, accessories, internal detail, overlap, dramatic size differences, or poses that obscure one-to-one counting. Do not encode a mathematical value or group difference with colour alone.
- **Accessibility:** a static mathematical group has one safe group label while individual creatures are hidden from the accessibility tree. Interactive creatures expose generic touch controls and counted state without announcing an unknown total. Decorative Mibbles are fully hidden and never marked as mathematical. Position, silhouette, and pattern supplement colour.

Ambient Mibbles and mathematical Mibbles are separate roles. The overworld uses only three decorative raster Mibbles from the art pack, while lessons reuse the same raster family for both safe ambient roles and individually countable mathematical actors. Ambient groups disappear in assessments and count-sensitive scenes; the Empty Clearing has none. Mathematical actors preserve identity across conservation, part movement, and group combination. See [WORLD-LESSONS.md](./WORLD-LESSONS.md).

## Orli

- **Role:** quiet keeper of signs in Symbol Village.
- **Silhouette:** a tall parchment-coloured rounded figure with a broad coral sign-band.
- **Personality:** precise, calm, and interested in how a mark can name an experienced amount.
- **Speaking style:** brief labels and questions: “Which mark names this group?” Orli introduces symbols after meaning, never as magic codes.
- **Mathematical uses:** future numeral, notation, and symbol-transition context.
- **Visual restrictions:** no wizard, scholar robe, book stereotype, or dense written decoration. Orli must not imply that symbols are more important than quantities.
- **Accessibility:** the sign-band is not the only identifier; Orli has a stable tall silhouette and a text name whenever interactive.

## Kivi

- **Role:** Splitstone pathfinder who notices how wholes can travel through different chambers.
- **Silhouette:** a compact green-grey asymmetric body with a pale triangular splitstone marker.
- **Personality:** practical, patient, and delighted by several correct decompositions of the same whole.
- **Speaking style:** concise prompts such as “Another split, same whole?”
- **Mathematical uses:** future part-whole, equivalent decomposition, number-bond, and recombination context.
- **Visual restrictions:** no miner, dwarf, weapon, or cave-fantasy stereotype. The splitstone mark is a character identifier, not an equals sign or encoded answer.
- **Accessibility:** silhouette and triangular mark supplement colour; any mathematical relationship appears in the actual interactive representation and its label.

## Cast limits

World One uses only Pip, Mibbles, Orli, and Kivi. Add a character only when a recurring mathematical or geographic role cannot be served clearly by this cast. New dialogue should remain optional context and fit in one or two short sentences.
