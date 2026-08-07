def serialize_post(post):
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
