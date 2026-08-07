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
