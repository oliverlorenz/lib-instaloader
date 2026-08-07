import os

import instaloader

from bridge_registry import command


@command("downloadPost")
def download_post(params):
    loader = instaloader.Instaloader()
    session_file_path = params.get("sessionFilePath")
    session_username = params.get("sessionUsername")
    if session_file_path:
        loader.load_session_from_file(session_username, filename=session_file_path)

    target_dir = params["targetDir"]
    os.makedirs(target_dir, exist_ok=True)
    before = set(os.listdir(target_dir))

    post = instaloader.Post.from_shortcode(loader.context, params["shortcode"])
    loader.download_post(post, target=target_dir)

    after = set(os.listdir(target_dir))
    return sorted(os.path.join(target_dir, name) for name in after - before)
