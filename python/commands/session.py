import browser_cookie3
import instaloader

from bridge_registry import command

SUPPORTED_BROWSERS = {
    "brave": browser_cookie3.brave,
    "chrome": browser_cookie3.chrome,
    "chromium": browser_cookie3.chromium,
    "edge": browser_cookie3.edge,
    "firefox": browser_cookie3.firefox,
    "librewolf": browser_cookie3.librewolf,
    "opera": browser_cookie3.opera,
    "opera_gx": browser_cookie3.opera_gx,
    "safari": browser_cookie3.safari,
    "vivaldi": browser_cookie3.vivaldi,
}


def _get_instagram_cookies(browser):
    cookies = {}
    for cookie in SUPPORTED_BROWSERS[browser]():
        if "instagram" in cookie.domain:
            cookies[cookie.name] = cookie.value
    if not cookies:
        raise instaloader.LoginException(
            f"No Instagram cookies found in {browser}. Are you logged in to Instagram in {browser}?"
        )
    return cookies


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


@command("importBrowserSession")
def import_browser_session(params):
    browser = params["browser"]
    expected_username = params["username"]
    session_file_path = params["sessionFilePath"]

    cookies = _get_instagram_cookies(browser)
    loader = instaloader.Instaloader(quiet=True, max_connection_attempts=1)
    loader.context.update_cookies(cookies)
    actual_username = loader.test_login()
    if not actual_username:
        raise instaloader.LoginException(f"Not logged in to Instagram in {browser}")
    if actual_username != expected_username:
        raise instaloader.LoginException(
            f'Browser session belongs to "{actual_username}", not "{expected_username}"'
        )
    loader.context.username = actual_username
    loader.save_session_to_file(filename=session_file_path)
    return {"username": actual_username, "sessionFilePath": session_file_path}
