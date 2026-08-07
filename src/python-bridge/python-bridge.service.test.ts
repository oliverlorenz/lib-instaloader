import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { PythonBridgeService } from './python-bridge.service';
import {
  PythonBridgeCommandError,
  PythonBridgeProtocolError,
  PythonBridgeTimeoutError,
  PythonRuntimeUnavailableError,
  RateLimitError,
} from './python-bridge.errors';

jest.mock('node:child_process');

const spawnMock = spawn as jest.MockedFunction<typeof spawn>;

class FakeChildProcess extends EventEmitter {
  public readonly stdout = new EventEmitter();
  public readonly stderr = new EventEmitter();
  public readonly stdin = { write: jest.fn(), end: jest.fn() };
  public readonly kill = jest.fn();
}

function queueFakeChild(): FakeChildProcess {
  const fakeChild = new FakeChildProcess();
  spawnMock.mockReturnValueOnce(fakeChild as unknown as ChildProcessWithoutNullStreams);
  return fakeChild;
}

function succeed(fakeChild: FakeChildProcess, data: unknown): void {
  fakeChild.stdout.emit('data', Buffer.from(JSON.stringify({ ok: true, data })));
  fakeChild.emit('close', 0);
}

function failWithError(fakeChild: FakeChildProcess, errorType: string, message: string): void {
  fakeChild.stdout.emit('data', Buffer.from(JSON.stringify({ ok: false, errorType, message })));
  fakeChild.emit('close', 0);
}

async function waitForSpawnCallCount(count: number): Promise<void> {
  while (spawnMock.mock.calls.length < count) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 5);
    });
  }
}

function emitLine(fakeChild: FakeChildProcess, payload: unknown): void {
  fakeChild.stdout.emit('data', Buffer.from(`${JSON.stringify(payload)}\n`));
}

describe('PythonBridgeService', () => {
  beforeEach(() => {
    spawnMock.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('runCommand resolves with data from a successful bridge response', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    succeed(fakeChild, { pong: true });

    await expect(resultPromise).resolves.toEqual({ pong: true });
  });

  test('runCommand throws PythonBridgeCommandError for a generic error response', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('getProfile', {});
    failWithError(fakeChild, 'ProfileNotExistsException', 'profile does not exist');

    await expect(resultPromise).rejects.toThrow(PythonBridgeCommandError);
  });

  test('runCommand retries and succeeds after a rate limit error', async () => {
    const service = PythonBridgeService.createInstance({
      retry: { maxAttempts: 2, baseDelayMs: 0 },
    });
    const firstChild = queueFakeChild();
    const secondChild = queueFakeChild();

    const resultPromise = service.runCommand('getProfile', {});
    failWithError(firstChild, 'TooManyRequestsException', 'rate limited');
    await waitForSpawnCallCount(2);
    succeed(secondChild, { username: 'nasa' });

    await expect(resultPromise).resolves.toEqual({ username: 'nasa' });
    expect(spawnMock).toHaveBeenCalledTimes(2);
  });

  test('runCommand throws RateLimitError once retries are exhausted', async () => {
    const service = PythonBridgeService.createInstance({
      retry: { maxAttempts: 2, baseDelayMs: 0 },
    });
    const firstChild = queueFakeChild();
    const secondChild = queueFakeChild();

    const resultPromise = service.runCommand('getProfile', {});
    resultPromise.catch(() => undefined);
    failWithError(firstChild, 'TooManyRequestsException', 'rate limited');
    await waitForSpawnCallCount(2);
    failWithError(secondChild, 'TooManyRequestsException', 'rate limited');

    await expect(resultPromise).rejects.toThrow(RateLimitError);
    expect(spawnMock).toHaveBeenCalledTimes(2);
  });

  test('runCommand throws PythonBridgeProtocolError for malformed stdout JSON', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    fakeChild.stdout.emit('data', Buffer.from('not json'));
    fakeChild.emit('close', 0);

    await expect(resultPromise).rejects.toThrow(PythonBridgeProtocolError);
  });

  test('runCommand throws PythonRuntimeUnavailableError when the process cannot be spawned', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    fakeChild.emit('error', new Error('spawn python3 ENOENT'));

    await expect(resultPromise).rejects.toThrow(PythonRuntimeUnavailableError);
  });

  test('runCommand throws PythonRuntimeUnavailableError when instaloader is not installed', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    fakeChild.stderr.emit(
      'data',
      Buffer.from("ModuleNotFoundError: No module named 'instaloader'"),
    );
    fakeChild.emit('close', 1);

    await expect(resultPromise).rejects.toThrow(PythonRuntimeUnavailableError);
  });

  test('runCommand throws PythonBridgeProtocolError when the process crashes without recognizable output', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    fakeChild.stderr.emit('data', Buffer.from('SyntaxError: unexpected token'));
    fakeChild.emit('close', 1);

    await expect(resultPromise).rejects.toThrow(PythonBridgeProtocolError);
  });

  test('runCommand throws PythonBridgeTimeoutError when no response arrives in time', async () => {
    jest.useFakeTimers();
    const service = PythonBridgeService.createInstance({ timeoutMs: 50 });
    queueFakeChild();

    const resultPromise = service.runCommand('ping', {});
    const assertion = expect(resultPromise).rejects.toThrow(PythonBridgeTimeoutError);
    jest.advanceTimersByTime(50);

    await assertion;
  });

  test('checkAvailability returns true when ping succeeds', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.checkAvailability();
    succeed(fakeChild, { pong: true });

    await expect(resultPromise).resolves.toBe(true);
  });

  test('checkAvailability returns false when ping fails', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.checkAvailability();
    fakeChild.emit('error', new Error('spawn python3 ENOENT'));

    await expect(resultPromise).resolves.toBe(false);
  });

  test('checkAvailabilityOrFail throws PythonRuntimeUnavailableError when python is unavailable', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.checkAvailabilityOrFail();
    fakeChild.emit('error', new Error('spawn python3 ENOENT'));

    await expect(resultPromise).rejects.toThrow(PythonRuntimeUnavailableError);
  });

  test('checkAvailabilityOrFail resolves without error when python is available', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.checkAvailabilityOrFail();
    succeed(fakeChild, { pong: true });

    await expect(resultPromise).resolves.toBeUndefined();
  });

  test('runInteractiveCommand resolves without prompting when no prompt is required', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();
    const onPrompt = jest.fn();

    const resultPromise = service.runInteractiveCommand('loadSession', {}, onPrompt);
    emitLine(fakeChild, { ok: true, data: { username: 'nasa' } });
    fakeChild.emit('close', 0);

    await expect(resultPromise).resolves.toEqual({ username: 'nasa' });
    expect(onPrompt).not.toHaveBeenCalled();
  });

  test('runInteractiveCommand forwards a prompt to onPrompt and writes the answer back', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();
    const onPrompt = jest.fn().mockResolvedValue('123456');

    const resultPromise = service.runInteractiveCommand('login', {}, onPrompt);
    emitLine(fakeChild, { prompt: 'twoFactorCode' });
    await waitForSpawnCallCount(1);
    while (fakeChild.stdin.write.mock.calls.length < 2) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 5);
      });
    }
    emitLine(fakeChild, { ok: true, data: { username: 'nasa' } });
    fakeChild.emit('close', 0);

    await expect(resultPromise).resolves.toEqual({ username: 'nasa' });
    expect(onPrompt).toHaveBeenCalledWith({ prompt: 'twoFactorCode' });
    expect(fakeChild.stdin.write).toHaveBeenLastCalledWith(
      `${JSON.stringify({ input: '123456' })}\n`,
    );
  });

  test('runInteractiveCommand throws PythonBridgeCommandError for an error result after a prompt', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();
    const onPrompt = jest.fn().mockResolvedValue('000000');

    const resultPromise = service.runInteractiveCommand('login', {}, onPrompt);
    emitLine(fakeChild, { prompt: 'twoFactorCode' });
    while (fakeChild.stdin.write.mock.calls.length < 2) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 5);
      });
    }
    emitLine(fakeChild, { ok: false, errorType: 'BadCredentialsException', message: 'bad code' });
    fakeChild.emit('close', 0);

    await expect(resultPromise).rejects.toThrow(PythonBridgeCommandError);
  });

  test('runInteractiveCommand throws PythonBridgeProtocolError for malformed output', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runInteractiveCommand('login', {}, jest.fn());
    fakeChild.stdout.emit('data', Buffer.from('not json\n'));
    fakeChild.emit('close', 0);

    await expect(resultPromise).rejects.toThrow(PythonBridgeProtocolError);
  });

  test('runInteractiveCommand throws RateLimitError for a rate limit error after a prompt', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();
    const onPrompt = jest.fn().mockResolvedValue('123456');

    const resultPromise = service.runInteractiveCommand('login', {}, onPrompt);
    emitLine(fakeChild, { prompt: 'twoFactorCode' });
    while (fakeChild.stdin.write.mock.calls.length < 2) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 5);
      });
    }
    emitLine(fakeChild, {
      ok: false,
      errorType: 'TooManyRequestsException',
      message: 'rate limited',
    });
    fakeChild.emit('close', 0);

    await expect(resultPromise).rejects.toThrow(RateLimitError);
  });

  test('runInteractiveCommand throws PythonRuntimeUnavailableError when instaloader is not installed', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runInteractiveCommand('login', {}, jest.fn());
    fakeChild.stderr.emit(
      'data',
      Buffer.from("ModuleNotFoundError: No module named 'instaloader'"),
    );
    fakeChild.emit('close', 1);

    await expect(resultPromise).rejects.toThrow(PythonRuntimeUnavailableError);
  });

  test('runInteractiveCommand throws PythonRuntimeUnavailableError when the process cannot be spawned', async () => {
    const service = PythonBridgeService.createInstance();
    const fakeChild = queueFakeChild();

    const resultPromise = service.runInteractiveCommand('login', {}, jest.fn());
    fakeChild.emit('error', new Error('spawn python3 ENOENT'));

    await expect(resultPromise).rejects.toThrow(PythonRuntimeUnavailableError);
  });

  test('runInteractiveCommand throws PythonBridgeTimeoutError when no response arrives in time', async () => {
    jest.useFakeTimers();
    const service = PythonBridgeService.createInstance({ timeoutMs: 50 });
    queueFakeChild();

    const resultPromise = service.runInteractiveCommand('login', {}, jest.fn());
    const assertion = expect(resultPromise).rejects.toThrow(PythonBridgeTimeoutError);
    jest.advanceTimersByTime(50);

    await assertion;
  });
});
