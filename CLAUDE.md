# Working rules

- Think before coding: ask when unsure; don't silently pick one interpretation and run with it.
- Simplicity first: minimum code. Any overengineering shows at a glance.
- Surgical edits: touch only what's required; don't fix up neighboring code on the way by.
- Goal-driven: turn fuzzy instructions into verifiable targets before starting.
- New pages and artifacts follow DESIGN.md; joseqc.com adopts what fits its current look and keeps its own design system (site/shell/tokens.css).
- Commit messages: no Claude-Session link and no Co-Authored-By line. End with `Claude-Ref: <hash>` only, where hash = `printf %s <session id> | sha256sum | cut -c1-12` (the session id is the `session_…` part of the session URL).
