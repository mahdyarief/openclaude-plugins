---
name: oauth-login
description: Log in to Lark with the scopes listed in ~/.openclaude/lark-credentials.json ("scopes") and store the user token
---

Run this and wait for it to finish (the user approves in the browser that opens):

```bash
node "${CLAUDE_PLUGIN_ROOT}/login.mjs"
```

Report the `scope:` line it prints. On `AUTH_ERROR`, tell the user which scope the app has not been granted: it must be added under the app's Permissions & Scopes in the Lark developer console and a new app version published. Never print the token or the credentials file.
