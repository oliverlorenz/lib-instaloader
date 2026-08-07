import { mock } from 'jest-mock-extended';
import type { PostService } from './post.service';
import type { Post } from './post.types';

export const mockPostService = mock<PostService>();

export const mockPost: Post = {
  shortcode: 'CabcDEFghij',
  mediaid: 1234567890,
  caption: 'A post from space',
  likes: 42,
  comments: 3,
  isVideo: false,
  dateUtc: '2026-01-01T12:00:00',
  ownerUsername: 'nasa',
  url: 'https://instagram.example/CabcDEFghij.jpg',
};
