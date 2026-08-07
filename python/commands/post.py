import os

import instaloader

from bridge_registry import command
from loader_factory import build_loader


@command("downloadPost")
def download_post(params):
    loader = build_loader(params)

    target_dir = params["targetDir"]
    os.makedirs(target_dir, exist_ok=True)
    before = set(os.listdir(target_dir))

    post = instaloader.Post.from_shortcode(loader.context, params["shortcode"])
    loader.download_post(post, target=target_dir)

    after = set(os.listdir(target_dir))
    return sorted(os.path.join(target_dir, name) for name in after - before)
