# Mode: Capture

Turns work from the current conversation into a skill. Do step 1, then follow `modes/new.md` from the top.

## 1. Extract

From the conversation, list:

- **Goal:** what the user was trying to get done.
- **Path that worked:** the final sequence, with exact commands and paths. Leave out detours.
- **Corrections:** each time the user changed your output or approach. Quote them. They matter most.
- **Dead ends:** what failed and why, when a future run would try it too.
- **Inputs that vary:** what differs next time (repo, date, name) and so must not be hardcoded.

Drop anything that was true only today. Never copy secrets, tokens or personal data out of the conversation.

Show the extract to the user in a few lines.

## 2. Grill with the extract

The interview is still complete. For each decision the conversation already points to, make that the recommended option, so the user confirms it instead of explaining it again.

## 3. Baseline

This conversation is the baseline when it shows an agent doing the task without the skill. Use the corrections and dead ends as the failures. Run a fresh baseline only when the conversation shows none.
