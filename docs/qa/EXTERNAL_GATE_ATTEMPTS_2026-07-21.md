# External Delivery Gate Attempts — July 21, 2026

## Scope and release boundary

Keyur approved two external actions for the clean Ecosystem Fieldwork release candidate:

1. create and verify a Vercel **Preview** only, without a Production deployment; and
2. import the corrected PPTX once as a native Google Slides presentation in the root of My Drive, with sharing unchanged.

The source anchor for both attempts was branch `codex/ecosystem-fieldwork-readiness-fixes` at `79815e5b615a36996c9dd7eaac6db549dd835f5b`. The corrected presentation was `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`, SHA-256 `6936ABE06042DE72DE18A3D284DD6F27C3F526E70B637DD028C37F251BF66394`.

## Google Slides outcome

- A pre-import search found no native presentation titled **Ecosystem Fieldwork — Student Walkthrough**.
- The native Google Slides import was called exactly once.
- Google Drive rejected the write with `403 ACCESS_TOKEN_SCOPE_INSUFFICIENT`; the connected token lacks the file-create/write scope required by the importer.
- The failed call returned no presentation ID or URL.
- A post-failure search, repeated on July 21, returned no matching native presentation.
- No Drive file, sharing permission, or folder placement changed.

Safe resume condition: reconnect or reauthorize the Google Drive extension with file-create/write access, search the exact title again, then make at most one import attempt. Preserve existing sharing. If the importer again returns `403` or an ambiguous result, stop and search before any further write.

## Vercel Preview outcome

- A Vercel project named `biology-ecosystem-fieldwork` was created under the connected account.
- CLI, REST, Git-source, and the dashboard action explicitly labeled **Create Preview Deployment** were tested as Preview-only paths.
- On this empty project, every created deployment was classified by Vercel as **Production**, including the dashboard's Preview-labeled branch action.
- Each unintended Production-classified deployment was removed immediately. None was accepted, promoted, or left live.
- The temporary GitHub repository connection was disconnected so later pushes cannot auto-deploy.
- Final verification on July 21: Vercel listed zero deployments and `https://biology-ecosystem-fieldwork.vercel.app` returned HTTP `404`.

There is therefore no Preview URL, Production URL, class URL, deployed network audit, or QR target. The Vercel project itself remains, but it is empty and disconnected from Git.

Safe resume condition: obtain explicit approval for a draft pull request at the verified branch commit and use the PR event as the next Preview-only trigger. Reconnect Git only for that bounded attempt. A temporary Production bootstrap is a materially different release action and still requires separate explicit approval.

## Current release interpretation

These attempts do not close FR-07 or Phase 7/8. They prove that the approved delivery actions were attempted safely, that neither external artifact now exists, and that no unintended Production deployment or duplicate Drive deck remains.
