# lib-instaloader

a description

## Requirements

This library wraps the Python [instaloader](https://instaloader.github.io/) package: `npm install` gets you the TypeScript API, but Python and `instaloader` must be installed separately and available on the machine running the code.

- Python 3.9+ available as `python3` on `PATH` (or pass a `pythonExecutable` to `PythonBridgeService.createInstance()`)
- The `instaloader` Python package, pinned in this repo's `python/requirements.txt`:

  ```bash
  pip install -r node_modules/@oliverlorenz/lib-instaloader/python/requirements.txt
  # or simply:
  pip install instaloader
  ```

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

#### Importing a session from a browser

Instead of a scripted login, you can reuse a session already logged in on the same machine's browser — useful since Instagram tends to trust an established, human-authenticated browser session far more than a freshly scripted login:

```typescript
const session = await sessionService.importBrowserSessionOrFail('chrome', 'my-username', {
  sessionFilePath: './my-username.session',
});
```

- `importBrowserSession(browser, username, options)` → `Session | undefined` — `undefined` if the browser isn't logged in to Instagram, or the logged-in session belongs to a different user than `username`.
- `importBrowserSessionOrFail(browser, username, options)` → `Session` — throws in the same cases.
- `browser` is one of `brave`, `chrome`, `chromium`, `edge`, `firefox`, `librewolf`, `opera`, `opera_gx`, `safari`, `vivaldi` (via [`browser_cookie3`](https://github.com/borisbabic/browser_cookie3), installed alongside `instaloader` from this repo's `python/requirements.txt`).

### Profile

`ProfileService` reads a profile's metadata and lists its posts. Pass a `Session` (from `SessionService.login`/`loadSession`) to access private profiles you follow.

- `getProfile(username, session?)` → `Profile | undefined` — `undefined` if the profile does not exist.
- `getProfileOrFail(username, session?)` → `Profile` — throws if the profile does not exist.
- `getPosts(username, options?)` → `Post[] | undefined` — `options.limit` caps how many posts are fetched; `undefined` if the profile does not exist.
- `getPostsOrFail(username, options?)` → `Post[]` — throws if the profile does not exist.

### Post

`PostService` downloads the media for a post returned by `ProfileService.getPosts`.

- `downloadPost(post, targetDir, options?)` → `string[] | undefined` — the paths of the downloaded files, or `undefined` if the post no longer exists.
- `downloadPostOrFail(post, targetDir, options?)` → `string[]` — throws if the post no longer exists.

```typescript
const profileService = ProfileService.createInstance(pythonBridgeService);
const postService = PostService.createInstance(pythonBridgeService);

const posts = await profileService.getPostsOrFail('nasa', { limit: 5 });
for (const post of posts) {
  await postService.downloadPostOrFail(post, './downloads/nasa');
}
```

### Story

`StoryService` reads a profile's active stories and highlight reels. Both require a `Session` — Instagram only serves stories/highlights to logged-in requests. Pass `targetDir` to download each item's media as part of the same call (`items[].filePath` is set once downloaded); omit it to only fetch metadata.

- `getStories(username, options?)` → `Story[] | undefined` — `undefined` if the profile does not exist.
- `getStoriesOrFail(username, options?)` → `Story[]` — throws if the profile does not exist.
- `getHighlights(username, options?)` → `Highlight[] | undefined` — `undefined` if the profile does not exist.
- `getHighlightsOrFail(username, options?)` → `Highlight[]` — throws if the profile does not exist.

```typescript
const storyService = StoryService.createInstance(pythonBridgeService);

const stories = await storyService.getStoriesOrFail('nasa', {
  session,
  targetDir: './downloads/nasa/stories',
});
```

### Hashtag

`HashtagService` lists recent posts for a hashtag (without the `#` prefix).

- `getPosts(hashtag, options?)` → `Post[] | undefined` — `options.limit` caps how many posts are fetched; `undefined` if the hashtag does not exist.
- `getPostsOrFail(hashtag, options?)` → `Post[]` — throws if the hashtag does not exist.

```typescript
const hashtagService = HashtagService.createInstance(pythonBridgeService);

const posts = await hashtagService.getPostsOrFail('nasa', { limit: 10 });
```

### Location

`LocationService` lists recent posts tagged with a numeric location ID (find one via a post's `location` metadata or Instagram's location search). Instagram requires a logged-in session for this endpoint — pass a `Session` in `options`.

- `getPosts(locationId, options?)` → `Post[] | undefined` — `options.limit` caps how many posts are fetched; `undefined` if the location does not exist.
- `getPostsOrFail(locationId, options?)` → `Post[]` — throws if the location does not exist.

```typescript
const locationService = LocationService.createInstance(pythonBridgeService);

const posts = await locationService.getPostsOrFail('212999109', { session, limit: 10 });
```

## Troubleshooting

If any call throws `PythonRuntimeUnavailableError`, Python or the `instaloader` module could not be found on the configured `pythonExecutable` (`python3` by default). See [Requirements](#requirements) above — install Python 3.9+ and run `pip install instaloader`, or pass a `pythonExecutable` pointing at a Python interpreter that has `instaloader` installed:

```typescript
const pythonBridgeService = PythonBridgeService.createInstance({
  pythonExecutable: '/path/to/venv/bin/python3',
});
```

You can check availability up front instead of waiting for a call to fail:

```typescript
await pythonBridgeService.checkAvailabilityOrFail();
```

## Testing

`@oliverlorenz/lib-instaloader/testing` exports [`jest-mock-extended`](https://github.com/marchaos/jest-mock-extended) fixtures (`mockPythonBridgeService`, `mockSession`, `mockProfile`, `mockPost`, `mockStory`, `mockHighlight`, etc.) for reuse in your own Jest tests. It requires `jest-mock-extended` as a peer dependency and only works inside a Jest test environment — do not import it from production code:

```typescript
import { mockPythonBridgeService, mockProfile } from '@oliverlorenz/lib-instaloader/testing';
```
