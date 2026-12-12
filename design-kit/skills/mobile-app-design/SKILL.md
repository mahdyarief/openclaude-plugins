---
name: mobile-app-design
description: Plan or review mobile flows, touch targets, system insets, keyboard behavior and accessible states in an iOS or Android design.
disable-model-invocation: true
---

# Mobile review

Identify the device family, units, screen size and supported orientations. Separate the viewport from long scrollable content. Record which values came from the design and which are assumptions.

1. Trace one real task with one hand. Mark the primary control, the exit and recovery from an interrupted action. Keep frequent actions reachable. For risky actions, show the affected object and provide confirmation or undo when the product supports it.
2. Inspect the actual hit area. Use 44 × 44 pt as an iOS design target and 48 × 48 dp on Android. A small glyph can sit inside a larger control. Check for overlapping hit regions and preserve spacing. Verify the implementation before claiming an accessible hit area.
3. Review the narrowest supported viewport and enlarged text. Test long translated labels, multiline errors, missing optional values and large counts. Check that keyboard, safe areas and sticky actions leave the focused control visible. Check the final item is reachable by scrolling.
4. Review relevant states for repeated taps, pending requests, loss of connectivity, validation and permission recovery. Use the project's actual requirements. Record unsupported scenarios as questions.
5. Verify reading order, labels for icon buttons, focus return after a sheet, contrast and non-color cues. A static board cannot prove screen-reader behavior. Report what remains to be tested in the app.

Return board, layer, observed issue, user consequence, proposed change and retest. Keep review read-only unless edits were requested. Follow [the design review guide](../../references/review.md) for Penpot revisions.

Platform references include [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [Android accessible apps](https://developer.android.com/guide/topics/ui/accessibility/apps).
