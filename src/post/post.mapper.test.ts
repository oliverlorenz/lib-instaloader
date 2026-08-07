import { PostMapper } from './post.mapper';
import type { RawPost } from './post.types';

describe('PostMapper', () => {
  test('maps a raw post to a domain post', () => {
    const raw: RawPost = {
      shortcode: 'CabcDEFghij',
      mediaid: 1234567890,
      caption: 'A post from space',
      likes: 42,
      comments: 3,
      is_video: false,
      date_utc: '2026-01-01T12:00:00',
      owner_username: 'nasa',
      url: 'https://instagram.example/CabcDEFghij.jpg',
    };

    expect(PostMapper.fromApiResponse(raw)).toEqual({
      shortcode: 'CabcDEFghij',
      mediaid: 1234567890,
      caption: 'A post from space',
      likes: 42,
      comments: 3,
      isVideo: false,
      dateUtc: '2026-01-01T12:00:00',
      ownerUsername: 'nasa',
      url: 'https://instagram.example/CabcDEFghij.jpg',
    });
  });

  test('maps a null caption through unchanged', () => {
    const raw: RawPost = {
      shortcode: 'CabcDEFghij',
      mediaid: 1234567890,
      caption: null,
      likes: 0,
      comments: 0,
      is_video: true,
      date_utc: '2026-01-01T12:00:00',
      owner_username: 'nasa',
      url: 'https://instagram.example/CabcDEFghij.jpg',
    };

    expect(PostMapper.fromApiResponse(raw).caption).toBeNull();
  });
});
