import instaloader

from bridge_registry import command


def _build_loader(params):
    loader = instaloader.Instaloader()
    session_file_path = params.get("sessionFilePath")
    session_username = params.get("sessionUsername")
    if session_file_path:
        loader.load_session_from_file(session_username, filename=session_file_path)
    return loader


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


def _serialize_post(post):
    return {
        "shortcode": post.shortcode,
        "mediaid": post.mediaid,
        "caption": post.caption,
        "likes": post.likes,
        "comments": post.comments,
        "is_video": post.is_video,
        "date_utc": post.date_utc.isoformat(),
        "owner_username": post.owner_username,
        "url": post.url,
    }


@command("getProfile")
def get_profile(params):
    loader = _build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    return _serialize_profile(profile)


@command("getPosts")
def get_posts(params):
    loader = _build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    limit = params.get("limit")
    posts = []
    for index, post in enumerate(profile.get_posts()):
        if limit is not None and index >= limit:
            break
        posts.append(_serialize_post(post))
    return posts
