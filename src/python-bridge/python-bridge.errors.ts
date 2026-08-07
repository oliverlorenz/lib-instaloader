export class PythonBridgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class PythonRuntimeUnavailableError extends PythonBridgeError {}

export class PythonBridgeTimeoutError extends PythonBridgeError {}

export class PythonBridgeProtocolError extends PythonBridgeError {}

export class RateLimitError extends PythonBridgeError {}

export class PythonBridgeCommandError extends PythonBridgeError {
  constructor(
    message: string,
    public readonly errorType: string,
  ) {
    super(message);
  }
}
