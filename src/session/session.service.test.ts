import { mockReset } from 'jest-mock-extended';
import { PythonBridgeCommandError, RateLimitError } from '../python-bridge';
import { mockPythonBridgeService } from '../testing';
import { TwoFactorCallbackRequiredError } from './session.errors';
import { SessionService } from './session.service';
import { mockSession } from './session.mocks';

describe('SessionService', () => {
  let sessionService: SessionService;

  beforeEach(() => {
    mockReset(mockPythonBridgeService);
    sessionService = SessionService.createInstance(mockPythonBridgeService);
  });

  describe('login', () => {
    test('returns a session on successful login and forwards credentials to the bridge', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockResolvedValue(mockSession);

      const session = await sessionService.login(
        { username: 'nasa', password: 'secret' },
        { sessionFilePath: '/tmp/nasa-session' },
      );

      expect(session).toEqual(mockSession);
      expect(mockPythonBridgeService.runInteractiveCommand).toHaveBeenCalledWith(
        'login',
        { username: 'nasa', password: 'secret', sessionFilePath: '/tmp/nasa-session' },
        expect.any(Function),
      );
    });

    test('returns undefined when the bridge reports invalid credentials', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockRejectedValue(
        new PythonBridgeCommandError('bad credentials', 'BadCredentialsException'),
      );

      const session = await sessionService.login(
        { username: 'nasa', password: 'wrong' },
        { sessionFilePath: '/tmp/nasa-session' },
      );

      expect(session).toBeUndefined();
    });

    test('rethrows errors that are not credentials failures', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockRejectedValue(
        new RateLimitError('too many requests'),
      );

      await expect(
        sessionService.login(
          { username: 'nasa', password: 'secret' },
          { sessionFilePath: '/tmp/nasa-session' },
        ),
      ).rejects.toThrow(RateLimitError);
    });

    test('resolves the two-factor code through the onTwoFactorCodeRequired callback', async () => {
      const onTwoFactorCodeRequired = jest.fn().mockResolvedValue('123456');
      mockPythonBridgeService.runInteractiveCommand.mockImplementation(
        async (_command, _params, onPrompt) => {
          const code = await onPrompt({ prompt: 'twoFactorCode' });
          expect(code).toBe('123456');
          return mockSession;
        },
      );

      const session = await sessionService.login(
        { username: 'nasa', password: 'secret' },
        { sessionFilePath: '/tmp/nasa-session', onTwoFactorCodeRequired },
      );

      expect(session).toEqual(mockSession);
      expect(onTwoFactorCodeRequired).toHaveBeenCalledTimes(1);
    });

    test('rejects with TwoFactorCallbackRequiredError when no callback is provided for a two-factor prompt', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockImplementation(
        async (_command, _params, onPrompt) =>
          onPrompt({ prompt: 'twoFactorCode' }) as Promise<never>,
      );

      await expect(
        sessionService.login(
          { username: 'nasa', password: 'secret' },
          { sessionFilePath: '/tmp/nasa-session' },
        ),
      ).rejects.toThrow(TwoFactorCallbackRequiredError);
    });

    test('rejects for unsupported bridge prompts', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockImplementation(
        async (_command, _params, onPrompt) =>
          onPrompt({ prompt: 'checkpointChallenge' }) as Promise<never>,
      );

      await expect(
        sessionService.login(
          { username: 'nasa', password: 'secret' },
          { sessionFilePath: '/tmp/nasa-session' },
        ),
      ).rejects.toThrow('Unsupported bridge prompt: checkpointChallenge');
    });
  });

  describe('loginOrFail', () => {
    test('returns the session when login succeeds', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockResolvedValue(mockSession);

      const session = await sessionService.loginOrFail(
        { username: 'nasa', password: 'secret' },
        { sessionFilePath: '/tmp/nasa-session' },
      );

      expect(session).toEqual(mockSession);
    });

    test('throws when login fails with invalid credentials', async () => {
      mockPythonBridgeService.runInteractiveCommand.mockRejectedValue(
        new PythonBridgeCommandError('bad credentials', 'BadCredentialsException'),
      );

      await expect(
        sessionService.loginOrFail(
          { username: 'nasa', password: 'wrong' },
          { sessionFilePath: '/tmp/nasa-session' },
        ),
      ).rejects.toThrow('Failed to login as "nasa": invalid credentials');
    });
  });

  describe('loadSession', () => {
    test('returns the session when the file exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(mockSession);

      const session = await sessionService.loadSession('nasa', '/tmp/nasa-session');

      expect(session).toEqual(mockSession);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('loadSession', {
        username: 'nasa',
        sessionFilePath: '/tmp/nasa-session',
      });
    });

    test('returns undefined when the session file does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('missing file', 'FileNotFoundError'),
      );

      const session = await sessionService.loadSession('nasa', '/tmp/missing');

      expect(session).toBeUndefined();
    });

    test('rethrows errors that are not a missing session file', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(sessionService.loadSession('nasa', '/tmp/nasa-session')).rejects.toThrow(
        RateLimitError,
      );
    });
  });

  describe('loadSessionOrFail', () => {
    test('returns the session when it exists', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(mockSession);

      const session = await sessionService.loadSessionOrFail('nasa', '/tmp/nasa-session');

      expect(session).toEqual(mockSession);
    });

    test('throws when the session file does not exist', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('missing file', 'FileNotFoundError'),
      );

      await expect(sessionService.loadSessionOrFail('nasa', '/tmp/missing')).rejects.toThrow(
        'Failed to load session for "nasa" from "/tmp/missing"',
      );
    });
  });

  describe('importBrowserSession', () => {
    test('returns a session on success and forwards params to the bridge', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(mockSession);

      const session = await sessionService.importBrowserSession('chrome', 'nasa', {
        sessionFilePath: '/tmp/nasa-session',
      });

      expect(session).toEqual(mockSession);
      expect(mockPythonBridgeService.runCommand).toHaveBeenCalledWith('importBrowserSession', {
        browser: 'chrome',
        username: 'nasa',
        sessionFilePath: '/tmp/nasa-session',
      });
    });

    test('returns undefined when not logged in or the session belongs to a different user', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('mismatch', 'LoginException'),
      );

      const session = await sessionService.importBrowserSession('chrome', 'nasa', {
        sessionFilePath: '/tmp/nasa-session',
      });

      expect(session).toBeUndefined();
    });

    test('rethrows errors that are not a login failure', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(new RateLimitError('too many requests'));

      await expect(
        sessionService.importBrowserSession('chrome', 'nasa', {
          sessionFilePath: '/tmp/nasa-session',
        }),
      ).rejects.toThrow(RateLimitError);
    });
  });

  describe('importBrowserSessionOrFail', () => {
    test('returns the session when it succeeds', async () => {
      mockPythonBridgeService.runCommand.mockResolvedValue(mockSession);

      const session = await sessionService.importBrowserSessionOrFail('chrome', 'nasa', {
        sessionFilePath: '/tmp/nasa-session',
      });

      expect(session).toEqual(mockSession);
    });

    test('throws when the import fails', async () => {
      mockPythonBridgeService.runCommand.mockRejectedValue(
        new PythonBridgeCommandError('mismatch', 'LoginException'),
      );

      await expect(
        sessionService.importBrowserSessionOrFail('chrome', 'nasa', {
          sessionFilePath: '/tmp/nasa-session',
        }),
      ).rejects.toThrow('Failed to import browser session for "nasa" from chrome');
    });
  });
});
