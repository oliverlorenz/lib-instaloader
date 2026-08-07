from bridge_registry import command
from loader_factory import build_loader
from serializers import serialize_post


@command("getLocationPosts")
def get_location_posts(params):
    loader = build_loader(params)
    location_id = params["locationId"]
    limit = params.get("limit")
    posts = []
    for index, post in enumerate(loader.get_location_posts(location_id)):
        if limit is not None and index >= limit:
            break
        posts.append(serialize_post(post))
    return posts
