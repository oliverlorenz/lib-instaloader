import { mockReset } from 'jest-mock-extended';
import {
  PythonBridgeCommandError,
  RateLimitError,
  mockPythonBridgeService,
} from '../python-bridge';
import { mockSession } from '../session';
import { PostService } from './post.service';
import { mockPost } from './post.mocks';

describe('PostService', () => {
  let postService: PostService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    postService = PostService.createInstance(mockPythonBridgeService);
  });

  describe('downloadPost', () => {
    test('returns the downloaded file paths on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(['/tmp/target/CabcDEFghij.jpg']);

      const filePaths = await postService.downloadPost(mockPost, '/tmp/target');

      expect(filePaths).toEqual(['/tmp/target/CabcDEFghij.jpg']);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('downloadPost', {
        shortcode: mockPost.shortcode,
        targetDir: '/tmp/target',
      });
    });

    test('forwards session params when a session is provided', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(['/tmp/target/CabcDEFghij.jpg']);

      await postService.downloadPost(mockPost, '/tmp/target', { session: mockSession });

      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('downloadPost', {
        shortcode: mockPost.shortcode,
        targetDir: '/tmp/target',
        sessionUsername: mockSession.username,
        sessionFilePath: mockSession.sessionFilePath,
      });
    });

    test('returns undefined when the post no longer exists', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      const filePaths = await postService.downloadPost(mockPost, '/tmp/target');

      expect(filePaths).toBeUndefined();
    });

    test('rethrows errors that are not a missing post', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(postService.downloadPost(mockPost, '/tmp/target')).rejects.toThrow(
        RateLimitError,
      );
    });
  });

  describe('downloadPostOrFail', () => {
    test('returns the file paths when the download succeeds', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(['/tmp/target/CabcDEFghij.jpg']);

      const filePaths = await postService.downloadPostOrFail(mockPost, '/tmp/target');

      expect(filePaths).toEqual(['/tmp/target/CabcDEFghij.jpg']);
    });

    test('throws when the post no longer exists', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'QueryReturnedNotFoundException'),
      );

      await expect(postService.downloadPostOrFail(mockPost, '/tmp/target')).rejects.toThrow(
        'Failed to download post "CabcDEFghij": post no longer exists',
      );
    });
  });
});
