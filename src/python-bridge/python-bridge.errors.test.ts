import {
  PythonBridgeCommandError,
  PythonBridgeError,
  PythonBridgeProtocolError,
  PythonBridgeTimeoutError,
  PythonRuntimeUnavailableError,
  RateLimitError,
} from './python-bridge.errors';

describe('python-bridge errors', () => {
  test('PythonBridgeError sets message and is an instance of Error', () => {
    const error = new PythonBridgeError('boom');

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('boom');
    expect(error.name).toBe('PythonBridgeError');
  });

  test.each([
    [PythonRuntimeUnavailableError, 'PythonRuntimeUnavailableError'],
    [PythonBridgeTimeoutError, 'PythonBridgeTimeoutError'],
    [PythonBridgeProtocolError, 'PythonBridgeProtocolError'],
    [RateLimitError, 'RateLimitError'],
  ])('%p sets its own name and extends PythonBridgeError', (ErrorClass, expectedName) => {
    const error = new ErrorClass('failed');

    expect(error).toBeInstanceOf(PythonBridgeError);
    expect(error.name).toBe(expectedName);
    expect(error.message).toBe('failed');
  });

  test('PythonBridgeCommandError carries the original errorType', () => {
    const error = new PythonBridgeCommandError('profile missing', 'ProfileNotExistsException');

    expect(error).toBeInstanceOf(PythonBridgeError);
    expect(error.errorType).toBe('ProfileNotExistsException');
    expect(error.message).toBe('profile missing');
  });
});
