import instaloader

from bridge_registry import command
from loader_factory import build_loader
from serializers import serialize_post


@command("getHashtagPosts")
def get_hashtag_posts(params):
    loader = build_loader(params)
    hashtag = instaloader.Hashtag.from_name(loader.context, params["hashtag"])
    limit = params.get("limit")
    posts = []
    for index, post in enumerate(hashtag.get_posts_resumable()):
        if limit is not None and index >= limit:
            break
        posts.append(serialize_post(post))
    return posts
