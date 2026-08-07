import { mockReset } from 'jest-mock-extended';
import {
  PythonBridgeCommandError,
  RateLimitError,
  mockPythonBridgeService,
} from '../python-bridge';
import { mockSession } from '../session';
import { mockPost } from '../post';
import { HashtagService } from './hashtag.service';

const rawPost = {
  shortcode: mockPost.shortcode,
  mediaid: mockPost.mediaid,
  caption: mockPost.caption,
  likes: mockPost.likes,
  comments: mockPost.comments,
  is_video: mockPost.isVideo,
  date_utc: mockPost.dateUtc,
  owner_username: mockPost.ownerUsername,
  url: mockPost.url,
};

describe('HashtagService', () => {
  let hashtagService: HashtagService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    hashtagService = HashtagService.createInstance(mockPythonBridgeService);
  });

  describe('getPosts', () => {
    test('returns the mapped posts on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await hashtagService.getPosts('nasa', { limit: 5 });

      expect(posts).toEqual([mockPost]);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getHashtagPosts', {
        hashtag: 'nasa',
        limit: 5,
      });
    });

    test('forwards session params when a session is provided', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      await hashtagService.getPosts('nasa', { session: mockSession });

      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getHashtagPosts', {
        hashtag: 'nasa',
        limit: undefined,
        sessionUsername: mockSession.username,
        sessionFilePath: mockSession.sessionFilePath,
      });
    });

    test('returns undefined when the hashtag does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      const posts = await hashtagService.getPosts('does-not-exist');

      expect(posts).toBeUndefined();
    });

    test('rethrows errors that are not a missing hashtag', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(hashtagService.getPosts('nasa')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getPostsOrFail', () => {
    test('returns the posts when the hashtag exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await hashtagService.getPostsOrFail('nasa');

      expect(posts).toEqual([mockPost]);
    });

    test('throws when the hashtag does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      await expect(hashtagService.getPostsOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get posts for hashtag "does-not-exist": hashtag does not exist',
      );
    });
  });
});
