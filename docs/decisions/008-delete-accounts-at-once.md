# 008. Delete accounts at once, with the password

- **Status**: accepted
- **Context**: Privacy laws such as the GDPR give people the right to have their data deleted, and app stores require it for apps with accounts. A stolen session must not be enough to destroy an account.
- **Decision**: The settings page asks for the password and calls `DELETE /api/v1/users/me`, which deletes the user's row at once. Every foreign key to `users` deletes its rows too, or sets the column to null. Wrong passwords share the login limit, so this route gives no extra guesses.
- **Consequences**:
  - Nothing is left to clean up later, but a deletion can't be undone, except from a backup.
  - A new table with a foreign key to `users` must say what happens on deletion, which a test checks.
  - HTTP gives a `DELETE` body no general meaning, so a proxy may drop it. The request then fails, and deletes nothing.
  - Accounts without a password, such as ones from social login, need another way to confirm.
