# Core Commit

It is a Git manager; for now, it only serves to make commits and add files to the
staging area

## Commit

For do a commit, is needed use the next command:

```bash
core-commit commit
```

In the event that there are no staged files, use the following command:

```bash
core-commit commit --files-to-add-staged
# or
core-commit commit --ftas
```

### Types of commits

- feat
- fix
- docs
- refactor
- chore
- perf

### Commit message structure

```text
feat(./): add expiration validation for JWT tokens <--- Main message
↑     ⮤ Package or Packages
└------ Type of commit

| Previously, expired tokens were still accepted if the client failed to
| clear its local storage.
|
| - Add `exp` claim verification in the session middleware.
| - Return a 401 status code when the token has expired.
| - Include unit tests for both valid and expired tokens.
↳ Description

| BREAKING CHANGES:
| Tokens without an `exp` claim are now rejected, and passing
| the JWT via query parameters (`?token=`) is no longer supported. Clients must
| migrate to the `Authorization` header and handle 401 responses by triggering a
| token refresh flow.
↳ BREAKING CHANGES
```
