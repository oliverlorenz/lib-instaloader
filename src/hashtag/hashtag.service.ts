import type { PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { SessionMapper } from '../session';
import type { Post, RawPost } from '../post';
import { PostMapper } from '../post';
import type { GetHashtagPostsOptions } from './hashtag.types';

export class HashtagService {
  public static createInstance(pythonBridgeService: PythonBridgeService): HashtagService {
    return new HashtagService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async getPosts(
    hashtag: string,
    options: GetHashtagPostsOptions = {},
  ): Promise<Post[] | undefined> {
    try {
      const rawPosts = await this.pythonBridgeService.runCommand<RawPost[]>('getHashtagPosts', {
        hashtag,
        limit: options.limit,
        ...SessionMapper.toBridgeParams(options.session),
      });
      return rawPosts.map((raw) => PostMapper.fromApiResponse(raw));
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

  public async getPostsOrFail(
    hashtag: string,
    options: GetHashtagPostsOptions = {},
  ): Promise<Post[]> {
    const posts = await this.getPosts(hashtag, options);
    if (!posts) {
      throw new Error(`Failed to get posts for hashtag "${hashtag}": hashtag does not exist`);
    }
    return posts;
  }
}
