# AZ Chart.ai — Smart Search Strategy

Use this for every question inside the platform and inside the chat.

## 1. Classify the question
- Fact from repo/data?
- Design/motion?
- External API/docs?
- Strategy/research?
- Implementation request?

## 2. Read before answering
- Repo files and `docs/`.
- Session history / previous research.
- Live site if the question is about rendered UI.

## 3. Primary sources first
- Official docs before blogs.
- At least two sources when the answer affects architecture.
- Mark anything unverified as assumption.

## 4. Verify practically
- `npm run test:next` for UI.
- `npm run verify` before claiming completion.
- `curl` for live endpoints.
- Playwright for gestures/dialogs.

## 5. Record the outcome
- `docs/` for decisions.
- `research.json` for numeric results.
- Commit message describing why, not only what.

## 6. Separate truth from opinion
- **مؤكد:** official doc + test.
- **محتمل:** single source or dynamic pricing.
- **رأي:** design taste / suggestion.
- **غير مثبت:** do not present as fact.

## 7. Never invent numbers
- If sample is small, write `sample insufficient`.
- If no live data, write `historical fixture`.
- If no trade execution, write `not advice`.

## 8. Rights and privacy
- No watermark removal.
- No copyrighted image in production without license.
- No API key in chat or client bundle.
- Revoke exposed tokens.

## 9. State format at the end of every task
- **اتعمل:** what was actually done.
- **اتحقق:** commands / HTTP / tests.
- **متبقي:** what is not done yet.
