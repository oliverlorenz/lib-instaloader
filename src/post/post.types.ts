import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { Session } from '../session';

export type RawPost = {
  shortcode: string;
  mediaid: number;
  caption: string | null;
  likes: number;
  comments: number;
  is_video: boolean;
  date_utc: string;
  owner_username: string;
  url: string;
};

export type Post = CamelCasedPropertiesDeep<RawPost>;

export type DownloadPostOptions = {
  session?: Session;
};
