# lib-instaloader

a description

## Installation

To install lib-instaloader, use npm:

```bash
npm install @oliverlorenz/lib-instaloader
```

## Usage

```typescript
import { PythonBridgeService, SessionService } from '@oliverlorenz/lib-instaloader';

const pythonBridgeService = PythonBridgeService.createInstance();
const sessionService = SessionService.createInstance(pythonBridgeService);

const session = await sessionService.loginOrFail(
  { username: 'my-username', password: 'my-password' },
  {
    sessionFilePath: './my-username.session',
    onTwoFactorCodeRequired: async () => promptUserForCode(),
  },
);
```

### Session

`SessionService` logs in to Instagram and persists the session to a file so subsequent calls can reuse it without logging in again.

- `login(credentials, options)` → `Session | undefined` — `undefined` if the credentials are invalid.
- `loginOrFail(credentials, options)` → `Session` — throws if the credentials are invalid.
- `loadSession(username, sessionFilePath)` → `Session | undefined` — `undefined` if no session file exists at that path.
- `loadSessionOrFail(username, sessionFilePath)` → `Session` — throws if no session file exists at that path.

If Instagram requires two-factor authentication, pass an `onTwoFactorCodeRequired` callback in `options`; it is awaited for the code and the login completes within the same call. Without it, `login`/`loginOrFail` reject with `TwoFactorCallbackRequiredError`.
