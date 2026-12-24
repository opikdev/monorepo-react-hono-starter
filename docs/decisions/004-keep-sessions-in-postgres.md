# 004. Keep sessions in Postgres

- **Status**: accepted
- **Context**: Login needs to work without setup, and logging out must take effect at once. Signed tokens such as JWTs need a secret, and can't be cancelled without a list of cancelled ones.
- **Decision**: Login creates a random token and stores only its SHA-256 hash. Browsers get it in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie. Other clients can ask for it in the response, and send it as a bearer token. Passwords are hashed with Argon2id at OWASP's minimum. Requests that change data are refused when they come from another site.
- **Consequences**:
  - A bug in the web app can't leak the token, and a leaked database holds no usable ones.
  - There's no secret to configure.
  - Each signed-in request runs one extra query.
  - Password reset, email confirmation, and social login aren't included. Better Auth is a good choice when you need them.
