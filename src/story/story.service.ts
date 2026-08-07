import type { PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { SessionMapper } from '../session';
import { StoryMapper } from './story.mapper';
import type {
  GetHighlightsOptions,
  GetStoriesOptions,
  Highlight,
  RawHighlight,
  RawStory,
  Story,
} from './story.types';

export class StoryService {
  public static createInstance(pythonBridgeService: PythonBridgeService): StoryService {
    return new StoryService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async getStories(
    username: string,
    options: GetStoriesOptions = {},
  ): Promise<Story[] | undefined> {
    try {
      const rawStories = await this.pythonBridgeService.runCommand<RawStory[]>('getStories', {
        profileUsername: username,
        targetDir: options.targetDir,
        ...SessionMapper.toBridgeParams(options.session),
      });
      return rawStories.map((raw) => StoryMapper.fromApiResponse(raw));
    } catch (error) {
      if (
        error instanceof PythonBridgeCommandError &&
        error.errorType === 'ProfileNotExistsException'
      ) {
        return undefined;
      }
      throw error;
    }
  }

  public async getStoriesOrFail(
    username: string,
    options: GetStoriesOptions = {},
  ): Promise<Story[]> {
    const stories = await this.getStories(username, options);
    if (!stories) {
      throw new Error(`Failed to get stories for "${username}": profile does not exist`);
    }
    return stories;
  }

  public async getHighlights(
    username: string,
    options: GetHighlightsOptions = {},
  ): Promise<Highlight[] | undefined> {
    try {
      const rawHighlights = await this.pythonBridgeService.runCommand<RawHighlight[]>(
        'getHighlights',
        {
          profileUsername: username,
          targetDir: options.targetDir,
          ...SessionMapper.toBridgeParams(options.session),
        },
      );
      return rawHighlights.map((raw) => StoryMapper.highlightFromApiResponse(raw));
    } catch (error) {
      if (
        error instanceof PythonBridgeCommandError &&
        error.errorType === 'ProfileNotExistsException'
      ) {
        return undefined;
      }
      throw error;
    }
  }

  public async getHighlightsOrFail(
    username: string,
    options: GetHighlightsOptions = {},
  ): Promise<Highlight[]> {
    const highlights = await this.getHighlights(username, options);
    if (!highlights) {
      throw new Error(`Failed to get highlights for "${username}": profile does not exist`);
    }
    return highlights;
  }
}
