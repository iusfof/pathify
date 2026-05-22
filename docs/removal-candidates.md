# Removal Candidates

No files have been deleted in this pass. Each candidate below needs explicit user confirmation before removal.

| Candidate                                                                     | Reason                                                                      | Suggested Action                                                                        |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/index.ts` `createGreeting` implementation                                | Boilerplate example does not belong to Pathify.                             | Replace with the public `pathify` API during implementation.                            |
| `test/index.test.ts` greeting test                                            | Tests boilerplate behavior that will disappear once Pathify is implemented. | Replace with tests for `buildPath`, route discovery, code generation, and CLI behavior. |
| Historical boilerplate log files in `docs/logs/`                              | They describe initial setup, not Pathify behavior.                          | Keep for audit history unless the user confirms archival or deletion.                   |
| Historical boilerplate decision files in `docs/decisions/`                    | They document setup decisions rather than product decisions.                | Keep for audit history unless the user confirms archival or deletion.                   |
| Boilerplate-specific publish workflow note in `.github/workflows/publish.yml` | The dry-run publishing note may need revision before real Pathify release.  | Update during release hardening; do not delete.                                         |
