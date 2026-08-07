import { mock } from 'jest-mock-extended';
import type { StoryService } from './story.service';
import type { Highlight, Story, StoryItem } from './story.types';

export const mockStoryService = mock<StoryService>();

export const mockStoryItem: StoryItem = {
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

export const mockStory: Story = {
  ownerUsername: 'nasa',
  itemcount: 1,
  items: [mockStoryItem],
};

export const mockHighlight: Highlight = {
  title: 'Launches',
  ownerUsername: 'nasa',
  itemcount: 1,
  items: [mockStoryItem],
};
