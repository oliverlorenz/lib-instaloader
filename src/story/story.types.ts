import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { Session } from '../session';

export type RawStoryItem = {
  shortcode: string;
  mediaid: number;
  caption: string | null;
  is_video: boolean;
  date_utc: string;
  expiring_utc: string;
  owner_username: string;
  url: string;
  file_path: string | null;
};

export type StoryItem = CamelCasedPropertiesDeep<RawStoryItem>;

export type RawStory = {
  owner_username: string;
  itemcount: number;
  items: RawStoryItem[];
};

export type Story = CamelCasedPropertiesDeep<RawStory>;

export type RawHighlight = {
  title: string;
  owner_username: string;
  itemcount: number;
  items: RawStoryItem[];
};

export type Highlight = CamelCasedPropertiesDeep<RawHighlight>;

export type GetStoriesOptions = {
  targetDir?: string;
  session?: Session;
};

export type GetHighlightsOptions = GetStoriesOptions;
