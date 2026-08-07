import type { PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { SessionMapper } from '../session';
import type { Post, RawPost } from '../post';
import { PostMapper } from '../post';
import type { GetLocationPostsOptions } from './location.types';

export class LocationService {
  public static createInstance(pythonBridgeService: PythonBridgeService): LocationService {
    return new LocationService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async getPosts(
    locationId: string,
    options: GetLocationPostsOptions = {},
  ): Promise<Post[] | undefined> {
    try {
      const rawPosts = await this.pythonBridgeService.runCommand<RawPost[]>('getLocationPosts', {
        locationId,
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
    locationId: string,
    options: GetLocationPostsOptions = {},
  ): Promise<Post[]> {
    const posts = await this.getPosts(locationId, options);
    if (!posts) {
      throw new Error(`Failed to get posts for location "${locationId}": location does not exist`);
    }
    return posts;
  }
}
