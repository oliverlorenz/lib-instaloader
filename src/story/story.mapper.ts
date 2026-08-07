import type {
  Highlight,
  RawHighlight,
  RawStory,
  RawStoryItem,
  Story,
  StoryItem,
} from './story.types';

export class StoryMapper {
  public static fromApiResponse(raw: RawStory): Story {
    return {
      ownerUsername: raw.owner_username,
      itemcount: raw.itemcount,
      items: raw.items.map((item) => StoryMapper.itemFromApiResponse(item)),
    };
  }

  public static highlightFromApiResponse(raw: RawHighlight): Highlight {
    return {
      title: raw.title,
      ownerUsername: raw.owner_username,
      itemcount: raw.itemcount,
      items: raw.items.map((item) => StoryMapper.itemFromApiResponse(item)),
    };
  }

  private static itemFromApiResponse(raw: RawStoryItem): StoryItem {
    return {
      shortcode: raw.shortcode,
      mediaid: raw.mediaid,
      caption: raw.caption,
      isVideo: raw.is_video,
      dateUtc: raw.date_utc,
      expiringUtc: raw.expiring_utc,
      ownerUsername: raw.owner_username,
      url: raw.url,
      filePath: raw.file_path,
    };
  }
}
