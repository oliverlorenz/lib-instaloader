import { mock } from 'jest-mock-extended';
import type { ProfileService } from './profile.service';
import type { Profile } from './profile.types';

export const mockProfileService = mock<ProfileService>();

export const mockProfile: Profile = {
  userid: 1234567890,
  username: 'nasa',
  fullName: 'NASA',
  biography: 'Exploring the universe.',
  followers: 100_000_000,
  followees: 100,
  mediacount: 5000,
  isPrivate: false,
  isVerified: true,
  profilePicUrl: 'https://instagram.example/nasa-profile-pic.jpg',
  externalUrl: 'https://www.nasa.gov',
};
