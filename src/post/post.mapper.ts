import type { Post, RawPost } from './post.types';

export class PostMapper {
  public static fromApiResponse(raw: RawPost): Post {
    return {
      shortcode: raw.shortcode,
      mediaid: raw.mediaid,
      caption: raw.caption,
      likes: raw.likes,
      comments: raw.comments,
      isVideo: raw.is_video,
      dateUtc: raw.date_utc,
      ownerUsername: raw.owner_username,
      url: raw.url,
    };
  }
}
