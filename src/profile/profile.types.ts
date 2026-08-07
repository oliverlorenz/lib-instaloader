import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { Session } from '../session';

export type RawProfile = {
  userid: number;
  username: string;
  full_name: string;
  biography: string;
  followers: number;
  followees: number;
  mediacount: number;
  is_private: boolean;
  is_verified: boolean;
  profile_pic_url: string;
  external_url: string | null;
};

export type Profile = CamelCasedPropertiesDeep<RawProfile>;

export type GetPostsOptions = {
  limit?: number;
  session?: Session;
};
