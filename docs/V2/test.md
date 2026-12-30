# Tests: Phase L

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`.

| # | Case | Expected |
|---|---|---|
| 1 | Call a vault, audit or settings route with no session | 401 `no_session` |
| 2 | A database error inside such a route | 500 `server_error`, fixed log message |
| 3 | Choose a login in the list | It opens with no `/api/vault/items/{id}` request |
| 4 | Edit a login, save | The detail shows the new values |
| 5 | Open the edit form | The login is fetched from the server |
| 6 | Delete a login | It leaves the list and cannot be opened from memory |
| 7 | Choose a login after the session ended | Sent to log in |
| 8 | Log in when old sessions and tokens have expired | Expired rows are deleted, live rows stay |
