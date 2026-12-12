# Palette checks

Use the approved primary hex value. Run Node from the plugin root or resolve the script relative to this guide. Example input for a smoke test only:

```sh
node scripts/design-palette.mjs 'primary=#1F7A4D' 'danger=#D92D20'
```

The JSON contains primitive colors, the exact brand anchor and sampled contrast pairs. Map reviewed primitives to semantic roles. Test each actual foreground and adjacent background, including focus, error and dark theme. A palette passing these samples does not certify the UI. Use exit 2 to find failures and adjust the semantic step before applying. Preserve the brand swatch. Count required control boundaries separately from decorative separators. Test the final rendered colors after compositing transparency.

See [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
