import instaloader

from bridge_registry import command
from loader_factory import build_loader
from serializers import serialize_post


def _serialize_profile(profile):
    return {
        "userid": profile.userid,
        "username": profile.username,
        "full_name": profile.full_name,
        "biography": profile.biography,
        "followers": profile.followers,
        "followees": profile.followees,
        "mediacount": profile.mediacount,
        "is_private": profile.is_private,
        "is_verified": profile.is_verified,
        "profile_pic_url": profile.profile_pic_url,
        "external_url": profile.external_url,
    }


@command("getProfile")
def get_profile(params):
    loader = build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    return _serialize_profile(profile)


@command("getPosts")
def get_posts(params):
    loader = build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    limit = params.get("limit")
    posts = []
    for index, post in enumerate(profile.get_posts()):
        if limit is not None and index >= limit:
            break
        posts.append(serialize_post(post))
    return posts
