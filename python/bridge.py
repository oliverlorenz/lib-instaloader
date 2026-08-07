import json
import sys

import instaloader

COMMANDS = {}


def command(name):
    def decorator(func):
        COMMANDS[name] = func
        return func

    return decorator


@command("ping")
def ping(params):
    return {"pong": True, "instaloaderVersion": instaloader.__version__}


def main():
    raw_input = sys.stdin.read()
    try:
        request = json.loads(raw_input)
        handler = COMMANDS.get(request["command"])
        if handler is None:
            raise ValueError(f"Unknown command: {request['command']}")
        data = handler(request.get("params", {}))
        print(json.dumps({"ok": True, "data": data}))
    except Exception as error:
        print(json.dumps({"ok": False, "errorType": type(error).__name__, "message": str(error)}))


if __name__ == "__main__":
    main()
