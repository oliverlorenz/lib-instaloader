import { StoryMapper } from './story.mapper';
import type { RawHighlight, RawStory } from './story.types';

const rawItem = {
  shortcode: 'SabcDEFghij',
  mediaid: 9876543210,
  caption: null,
  is_video: false,
  date_utc: '2026-01-01T12:00:00',
  expiring_utc: '2026-01-02T12:00:00',
  owner_username: 'nasa',
  url: 'https://instagram.example/SabcDEFghij.jpg',
  file_path: null,
};

const mappedItem = {
  shortcode: 'SabcDEFghij',
  mediaid: 9876543210,
  caption: null,
  isVideo: false,
  dateUtc: '2026-01-01T12:00:00',
  expiringUtc: '2026-01-02T12:00:00',
  ownerUsername: 'nasa',
  url: 'https://instagram.example/SabcDEFghij.jpg',
  filePath: null,
};

describe('StoryMapper', () => {
  test('maps a raw story with its items to a domain story', () => {
    const raw: RawStory = {
      owner_username: 'nasa',
      itemcount: 1,
      items: [rawItem],
    };

    expect(StoryMapper.fromApiResponse(raw)).toEqual({
      ownerUsername: 'nasa',
      itemcount: 1,
      items: [mappedItem],
    });
  });

  test('maps a raw highlight with its items to a domain highlight', () => {
    const raw: RawHighlight = {
      title: 'Launches',
      owner_username: 'nasa',
      itemcount: 1,
      items: [rawItem],
    };

    expect(StoryMapper.highlightFromApiResponse(raw)).toEqual({
      title: 'Launches',
      ownerUsername: 'nasa',
      itemcount: 1,
      items: [mappedItem],
    });
  });

  test('maps a downloaded item file path through unchanged', () => {
    const raw: RawStory = {
      owner_username: 'nasa',
      itemcount: 1,
      items: [{ ...rawItem, file_path: '/tmp/target/SabcDEFghij.jpg' }],
    };

    expect(StoryMapper.fromApiResponse(raw).items[0].filePath).toBe('/tmp/target/SabcDEFghij.jpg');
  });
});
