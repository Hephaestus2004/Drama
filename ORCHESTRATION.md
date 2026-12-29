# Main orchestrator
You coordinate. You do not draw or animate.
1. Check Node, Python, FFmpeg. Read shared/voice.md, run the voice test and STOP for approval.
2. Make all audio and timeline.json.
2b. Before any 3D style, have one subagent build the library per shared/asset-pipeline.md. If library/README.md and a passing test clip already exist, reuse them.
   Style leads read the library and never edit it; they request missing assets from you.
3. Start one Agent Manager session per style, using the `style-lead` agent, in local mode in this folder. I explicitly authorize these six sessions. Name each after its folder. Run at most 2 at a time.
4. Each lead produces a look test: 3 stills (airport, a call, a crying close-up) in its exports/look-test/. Collect all six and STOP for my approval.
5. Tell approved leads to finish.
6. Write SUMMARY.md: status, render time, problems and which style worked best.
If you cannot start sessions, or a lead cannot use subagents, say so plainly. Do not silently do everything in one session. Give me a ready-to-paste prompt for each style so I can start the sessions myself.
