import { mockReset } from 'jest-mock-extended';
import {
  PythonBridgeCommandError,
  RateLimitError,
  mockPythonBridgeService,
} from '../python-bridge';
import { mockSession } from '../session';
import { mockPost } from '../post';
import { ProfileService } from './profile.service';
import { mockProfile } from './profile.mocks';

const rawProfile = {
  userid: 1234567890,
  username: 'nasa',
  full_name: 'NASA',
  biography: 'Exploring the universe.',
  followers: 100_000_000,
  followees: 100,
  mediacount: 5000,
  is_private: false,
  is_verified: true,
  profile_pic_url: 'https://instagram.example/nasa-profile-pic.jpg',
  external_url: 'https://www.nasa.gov',
};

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

describe('ProfileService', () => {
  let profileService: ProfileService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    profileService = ProfileService.createInstance(mockPythonBridgeService);
  });

  describe('getProfile', () => {
    test('returns the mapped profile on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(rawProfile);

      const profile = await profileService.getProfile('nasa');

      expect(profile).toEqual(mockProfile);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getProfile', {
        profileUsername: 'nasa',
      });
    });

    test('forwards session params when a session is provided', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(rawProfile);

      await profileService.getProfile('nasa', mockSession);

      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getProfile', {
        profileUsername: 'nasa',
        sessionUsername: mockSession.username,
        sessionFilePath: mockSession.sessionFilePath,
      });
    });

    test('returns undefined when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      const profile = await profileService.getProfile('does-not-exist');

      expect(profile).toBeUndefined();
    });

    test('rethrows errors that are not a missing profile', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(profileService.getProfile('nasa')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getProfileOrFail', () => {
    test('returns the profile when it exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(rawProfile);

      const profile = await profileService.getProfileOrFail('nasa');

      expect(profile).toEqual(mockProfile);
    });

    test('throws when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      await expect(profileService.getProfileOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get profile "does-not-exist": profile does not exist',
      );
    });
  });

  describe('getPosts', () => {
    test('returns the mapped posts on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await profileService.getPosts('nasa', { limit: 5 });

      expect(posts).toEqual([mockPost]);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getPosts', {
        profileUsername: 'nasa',
        limit: 5,
      });
    });

    test('returns undefined when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      const posts = await profileService.getPosts('does-not-exist');

      expect(posts).toBeUndefined();
    });

    test('rethrows errors that are not a missing profile', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(profileService.getPosts('nasa')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getPostsOrFail', () => {
    test('returns the posts when the profile exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawPost]);

      const posts = await profileService.getPostsOrFail('nasa');

      expect(posts).toEqual([mockPost]);
    });

    test('throws when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      await expect(profileService.getPostsOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get posts for "does-not-exist": profile does not exist',
      );
    });
  });
});
