import instaloader

from bridge_registry import command


@command("login")
def login(params):
    username = params["username"]
    password = params["password"]
    session_file_path = params["sessionFilePath"]

    loader = instaloader.Instaloader(quiet=True)
    try:
        loader.login(username, password)
    except instaloader.TwoFactorAuthRequiredException:
        code = yield {"prompt": "twoFactorCode"}
        loader.two_factor_login(code)

    loader.save_session_to_file(filename=session_file_path)
    return {"username": username, "sessionFilePath": session_file_path}


@command("loadSession")
def load_session(params):
    username = params["username"]
    session_file_path = params["sessionFilePath"]

    loader = instaloader.Instaloader(quiet=True, max_connection_attempts=1)
    loader.load_session_from_file(username, filename=session_file_path)
    return {"username": username, "sessionFilePath": session_file_path}
