# Teaching notes

- **Show, don't describe.** You can't judge a design from text ("I just cannot imagine it without looking at it"). Any visual decision gets a mockup or a side-by-side specimen.
- **Strong taste, and you say so.** You flagged v1 as "cheap" and the hero as "from IBM", the yellow/blue badges as "Walmart", and the black About page as cheap. Generic, corporate or template looks get rejected. Image quality matters more than CSS tricks.
- **Spec-driven worker.** You already plan with Claude Code: you stress-test designs, write specs and split them into GitHub issues (see the mulegraph CV bullet). Lessons should end with a ticket-writing or PR-review exercise where it fits.
- **Background:** ML and data student (Birmingham and Gadjah Mada double degree). You think in pipelines and metrics, so analogies to data pipelines may land.
- **Prefers agreeing with recommendations and redirecting only where it matters.** Give a clear recommended answer every time.
- Environment: WSL2 on Windows. `/etc/wsl.conf` sets `appendWindowsPath = false`, so Windows programs are not on PATH. Open files in the browser with `/mnt/c/Windows/explorer.exe "$(wslpath -w <file>)"`. VS Code is installed (`code`).
