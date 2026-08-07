import { mockReset } from 'jest-mock-extended';
import {
  PythonBridgeCommandError,
  RateLimitError,
  mockPythonBridgeService,
} from '../python-bridge';
import { mockSession } from '../session';
import { mockPost } from '../post';
import { LocationService } from './location.service';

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

describe('LocationService', () => {
  let locationService: LocationService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    locationService = LocationService.createInstance(mockPythonBridgeService);
  });

  describe('getPosts', () => {
    test('returns the mapped posts on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await locationService.getPosts('123456', { limit: 5 });

      expect(posts).toEqual([mockPost]);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getLocationPosts', {
        locationId: '123456',
        limit: 5,
      });
    });

    test('forwards session params when a session is provided', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      await locationService.getPosts('123456', { session: mockSession });

      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getLocationPosts', {
        locationId: '123456',
        limit: undefined,
        sessionUsername: mockSession.username,
        sessionFilePath: mockSession.sessionFilePath,
      });
    });

    test('returns undefined when the location does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      const posts = await locationService.getPosts('does-not-exist');

      expect(posts).toBeUndefined();
    });

    test('rethrows errors that are not a missing location', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(locationService.getPosts('123456')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getPostsOrFail', () => {
    test('returns the posts when the location exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await locationService.getPostsOrFail('123456');

      expect(posts).toEqual([mockPost]);
    });

    test('throws when the location does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      await expect(locationService.getPostsOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get posts for location "does-not-exist": location does not exist',
      );
    });
  });
});
