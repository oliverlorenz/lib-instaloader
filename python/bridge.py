import inspect
import json
import sys

import instaloader

from bridge_registry import COMMANDS, command
import commands.session  # noqa: F401
import commands.profile  # noqa: F401
import commands.post  # noqa: F401
import commands.story  # noqa: F401
import commands.hashtag  # noqa: F401
import commands.location  # noqa: F401


@command("ping")
def ping(params):
    return {"pong": True, "instaloaderVersion": instaloader.__version__}


def run_handler(handler, params):
    if not inspect.isgeneratorfunction(handler):
        return handler(params)

    generator = handler(params)
    send_value = None
    while True:
        try:
            prompt = generator.send(send_value)
        except StopIteration as stop:
            return stop.value
        print(json.dumps({"prompt": prompt["prompt"]}), flush=True)
        input_line = sys.stdin.readline()
        input_data = json.loads(input_line)
        send_value = input_data.get("input")


def main():
    raw_input = sys.stdin.readline()
    try:
        request = json.loads(raw_input)
        handler = COMMANDS.get(request["command"])
        if handler is None:
            raise ValueError(f"Unknown command: {request['command']}")
        data = run_handler(handler, request.get("params", {}))
        print(json.dumps({"ok": True, "data": data}), flush=True)
    except Exception as error:
        print(json.dumps({"ok": False, "errorType": type(error).__name__, "message": str(error)}), flush=True)


if __name__ == "__main__":
    main()
