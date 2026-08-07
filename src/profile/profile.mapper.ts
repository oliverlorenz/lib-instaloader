import type { Profile, RawProfile } from './profile.types';

export class ProfileMapper {
  public static fromApiResponse(raw: RawProfile): Profile {
    return {
      userid: raw.userid,
      username: raw.username,
      fullName: raw.full_name,
      biography: raw.biography,
      followers: raw.followers,
      followees: raw.followees,
      mediacount: raw.mediacount,
      isPrivate: raw.is_private,
      isVerified: raw.is_verified,
      profilePicUrl: raw.profile_pic_url,
      externalUrl: raw.external_url,
    };
  }
}
