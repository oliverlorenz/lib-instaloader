import { mockReset } from 'jest-mock-extended';
import {
  PythonBridgeCommandError,
  RateLimitError,
  mockPythonBridgeService,
} from '../python-bridge';
import { mockSession } from '../session';
import { StoryService } from './story.service';
import { mockHighlight, mockStory, mockStoryItem } from './story.mocks';

const rawItem = {
  shortcode: mockStoryItem.shortcode,
  mediaid: mockStoryItem.mediaid,
  caption: mockStoryItem.caption,
  is_video: mockStoryItem.isVideo,
  date_utc: mockStoryItem.dateUtc,
  expiring_utc: mockStoryItem.expiringUtc,
  owner_username: mockStoryItem.ownerUsername,
  url: mockStoryItem.url,
  file_path: mockStoryItem.filePath,
};

const rawStory = {
  owner_username: mockStory.ownerUsername,
  itemcount: mockStory.itemcount,
  items: [rawItem],
};

const rawHighlight = {
  title: mockHighlight.title,
  owner_username: mockHighlight.ownerUsername,
  itemcount: mockHighlight.itemcount,
  items: [rawItem],
};

describe('StoryService', () => {
  let storyService: StoryService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    storyService = StoryService.createInstance(mockPythonBridgeService);
  });

  describe('getStories', () => {
    test('returns the mapped stories on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawStory]);

      const stories = await storyService.getStories('nasa');

      expect(stories).toEqual([mockStory]);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getStories', {
        profileUsername: 'nasa',
        targetDir: undefined,
      });
    });

    test('forwards targetDir and session params', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawStory]);

      await storyService.getStories('nasa', { targetDir: '/tmp/target', session: mockSession });

      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getStories', {
        profileUsername: 'nasa',
        targetDir: '/tmp/target',
        sessionUsername: mockSession.username,
        sessionFilePath: mockSession.sessionFilePath,
      });
    });

    test('returns undefined when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      const stories = await storyService.getStories('does-not-exist');

      expect(stories).toBeUndefined();
    });

    test('rethrows errors that are not a missing profile', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(storyService.getStories('nasa')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getStoriesOrFail', () => {
    test('returns the stories when the profile exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawStory]);

      const stories = await storyService.getStoriesOrFail('nasa');

      expect(stories).toEqual([mockStory]);
    });

    test('throws when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      await expect(storyService.getStoriesOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get stories for "does-not-exist": profile does not exist',
      );
    });
  });

  describe('getHighlights', () => {
    test('returns the mapped highlights on success', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawHighlight]);

      const highlights = await storyService.getHighlights('nasa');

      expect(highlights).toEqual([mockHighlight]);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('getHighlights', {
        profileUsername: 'nasa',
        targetDir: undefined,
      });
    });

    test('returns undefined when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      const highlights = await storyService.getHighlights('does-not-exist');

      expect(highlights).toBeUndefined();
    });

    test('rethrows errors that are not a missing profile', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(storyService.getHighlights('nasa')).rejects.toThrow(RateLimitError);
    });
  });

  describe('getHighlightsOrFail', () => {
    test('returns the highlights when the profile exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue([rawHighlight]);

      const highlights = await storyService.getHighlightsOrFail('nasa');

      expect(highlights).toEqual([mockHighlight]);
    });

    test('throws when the profile does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('not found', 'ProfileNotExistsException'),
      );

      await expect(storyService.getHighlightsOrFail('does-not-exist')).rejects.toThrow(
        'Failed to get highlights for "does-not-exist": profile does not exist',
      );
    });
  });
});
