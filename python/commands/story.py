import os

import instaloader

from bridge_registry import command


def _build_loader(params):
    loader = instaloader.Instaloader()
    session_file_path = params.get("sessionFilePath")
    session_username = params.get("sessionUsername")
    if session_file_path:
        loader.load_session_from_file(session_username, filename=session_file_path)
    return loader


def _download_item(loader, item, target_dir):
    os.makedirs(target_dir, exist_ok=True)
    before = set(os.listdir(target_dir))
    loader.download_storyitem(item, target=target_dir)
    after = set(os.listdir(target_dir))
    new_files = sorted(os.path.join(target_dir, name) for name in after - before)
    return new_files[0] if new_files else None


def _serialize_story_item(item, file_path):
    return {
        "shortcode": item.shortcode,
        "mediaid": item.mediaid,
        "caption": item.caption,
        "is_video": item.is_video,
        "date_utc": item.date_utc.isoformat(),
        "expiring_utc": item.expiring_utc.isoformat(),
        "owner_username": item.owner_username,
        "url": item.url,
        "file_path": file_path,
    }


def _serialize_items(loader, items, target_dir):
    return [
        _serialize_story_item(item, _download_item(loader, item, target_dir) if target_dir else None)
        for item in items
    ]


@command("getStories")
def get_stories(params):
    loader = _build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    target_dir = params.get("targetDir")

    result = []
    for story in loader.get_stories(userids=[profile.userid]):
        result.append(
            {
                "owner_username": story.owner_username,
                "itemcount": story.itemcount,
                "items": _serialize_items(loader, story.get_items(), target_dir),
            }
        )
    return result


@command("getHighlights")
def get_highlights(params):
    loader = _build_loader(params)
    profile = instaloader.Profile.from_username(loader.context, params["profileUsername"])
    target_dir = params.get("targetDir")

    result = []
    for highlight in loader.get_highlights(profile):
        result.append(
            {
                "title": highlight.title,
                "owner_username": highlight.owner_username,
                "itemcount": highlight.itemcount,
                "items": _serialize_items(loader, highlight.get_items(), target_dir),
            }
        )
    return result
