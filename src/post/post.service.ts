import type { PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { SessionMapper } from '../session';
import type { DownloadPostOptions, Post } from './post.types';

export class PostService {
  public static createInstance(pythonBridgeService: PythonBridgeService): PostService {
    return new PostService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async downloadPost(
    post: Post,
    targetDir: string,
    options: DownloadPostOptions = {},
  ): Promise<string[] | undefined> {
    try {
      return await this.pythonBridgeService.runCommand<string[]>('downloadPost', {
        shortcode: post.shortcode,
        targetDir,
        ...SessionMapper.toBridgeParams(options.session),
      });
    } catch (error) {
      if (
        error instanceof PythonBridgeCommandError &&
        error.errorType === 'QueryReturnedNotFoundException'
      ) {
        return undefined;
      }
      throw error;
    }
  }

  public async downloadPostOrFail(
    post: Post,
    targetDir: string,
    options: DownloadPostOptions = {},
  ): Promise<string[]> {
    const filePaths = await this.downloadPost(post, targetDir, options);
    if (!filePaths) {
      throw new Error(`Failed to download post "${post.shortcode}": post no longer exists`);
    }
    return filePaths;
  }
}
