<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the shared seashell SVG in ShellFanIcon so all uses preserve their existing sizes and share one silhouette.
- Emotion-card text must sit in a full-height container so percentage height limits cannot collapse and clip the caption.
- Use the document as the page scroller and app-screen for viewport minimum heights; avoid nested page overflow containers so mobile touch scrolling can reach all content.
- Use game-card-slot for the card, empty-table prompt, shuffle ghosts and exhausted-deck state to preserve the same width-based 5:8 footprint and control positions on mobile.
- Keep shuffle timing and its four-cycle limit in useShuffle; use synchronous phase guards and one timer pair to prevent overlapping deals, and capture airborne transforms before the locked landing.
