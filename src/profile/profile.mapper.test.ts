import { ProfileMapper } from './profile.mapper';
import type { RawProfile } from './profile.types';

describe('ProfileMapper', () => {
  test('maps a raw profile to a domain profile', () => {
    const raw: RawProfile = {
      userid: 1234567890,
      username: 'nasa',
      full_name: 'NASA',
      biography: 'Exploring the universe.',
      followers: 100_000_000,
      followees: 100,
      mediacount: 5000,
      is_private: false,
      is_verified: true,
      profile_pic_url: 'https://instagram.example/nasa-profile-pic.jpg',
      external_url: 'https://www.nasa.gov',
    };

    expect(ProfileMapper.fromApiResponse(raw)).toEqual({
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
    });
  });

  test('maps a null external url through unchanged', () => {
    const raw: RawProfile = {
      userid: 1,
      username: 'private-user',
      full_name: '',
      biography: '',
      followers: 0,
      followees: 0,
      mediacount: 0,
      is_private: true,
      is_verified: false,
      profile_pic_url: 'https://instagram.example/default.jpg',
      external_url: null,
    };

    expect(ProfileMapper.fromApiResponse(raw).externalUrl).toBeNull();
  });
});
