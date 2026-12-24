# Postman collection: Lockbox Hub API

Import `lockbox-hub.postman_collection.json` into Postman. It has a request for every API route.

## Run it

1. Start the app (`npm run dev`). `baseUrl` is `http://localhost:5000`; change it in the collection's Variables tab.
2. Set the `email` variable to an inbox you can read. Left empty, Sign up makes an `@example.com` address, which receives nothing.
3. Send **Sign up**, copy the token from the emailed link into `verifyToken`, then send **Verify email**.
4. Send **Log in**. The session is saved, so the signed in requests work.
5. For a reset, send **Request reset**, copy the token into `resetToken`, then send **Confirm reset**.

## Know before you send

- **Test accounts only.** The keys and items are random bytes, not real encryption. Such an account and its items cannot be opened in the app, because the app derives the keys from a master password in the browser.
- **Check which database you use.** A local app writes to the database in `.env.local`.
- **Confirm reset deletes every saved login** of the account.
- **Rate limits apply**, for example 5 sign ups an hour per IP (429 `rate_limited`).
- Request bodies must be JSON with `Content-Type: application/json`, and unknown fields are refused.
