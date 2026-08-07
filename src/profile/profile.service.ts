import type { PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { SessionMapper } from '../session';
import type { Session } from '../session';
import type { Post, RawPost } from '../post';
import { PostMapper } from '../post';
import { ProfileMapper } from './profile.mapper';
import type { GetPostsOptions, Profile, RawProfile } from './profile.types';

export class ProfileService {
  public static createInstance(pythonBridgeService: PythonBridgeService): ProfileService {
    return new ProfileService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async getProfile(username: string, session?: Session): Promise<Profile | undefined> {
    try {
      const raw = await this.pythonBridgeService.runCommand<RawProfile>('getProfile', {
        profileUsername: username,
        ...SessionMapper.toBridgeParams(session),
      });
      return ProfileMapper.fromApiResponse(raw);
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

  public async getProfileOrFail(username: string, session?: Session): Promise<Profile> {
    const profile = await this.getProfile(username, session);
    if (!profile) {
      throw new Error(`Failed to get profile "${username}": profile does not exist`);
    }
    return profile;
  }

  public async getPosts(
    username: string,
    options: GetPostsOptions = {},
  ): Promise<Post[] | undefined> {
    try {
      const rawPosts = await this.pythonBridgeService.runCommand<RawPost[]>('getPosts', {
        profileUsername: username,
        limit: options.limit,
        ...SessionMapper.toBridgeParams(options.session),
      });
      return rawPosts.map((raw) => PostMapper.fromApiResponse(raw));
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

  public async getPostsOrFail(username: string, options: GetPostsOptions = {}): Promise<Post[]> {
    const posts = await this.getPosts(username, options);
    if (!posts) {
      throw new Error(`Failed to get posts for "${username}": profile does not exist`);
    }
    return posts;
  }
}
