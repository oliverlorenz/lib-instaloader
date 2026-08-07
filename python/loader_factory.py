import instaloader


def build_loader(params):
    loader = instaloader.Instaloader(quiet=True)
    session_file_path = params.get("sessionFilePath")
    session_username = params.get("sessionUsername")
    if session_file_path:
        loader.load_session_from_file(session_username, filename=session_file_path)
    return loader
