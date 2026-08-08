import type { BridgePrompt, PythonBridgeService } from '../python-bridge';
import { PythonBridgeCommandError } from '../python-bridge';
import { TwoFactorCallbackRequiredError } from './session.errors';
import type {
  ImportBrowserSessionOptions,
  LoginCredentials,
  LoginOptions,
  Session,
  SupportedBrowser,
} from './session.types';

const CREDENTIALS_ERROR_TYPES = new Set(['BadCredentialsException', 'LoginException']);

export class SessionService {
  public static createInstance(pythonBridgeService: PythonBridgeService): SessionService {
    return new SessionService(pythonBridgeService);
  }

  constructor(private readonly pythonBridgeService: PythonBridgeService) {}

  public async login(
    credentials: LoginCredentials,
    options: LoginOptions,
  ): Promise<Session | undefined> {
    try {
      return await this.pythonBridgeService.runInteractiveCommand<Session>(
        'login',
        {
          username: credentials.username,
          password: credentials.password,
          sessionFilePath: options.sessionFilePath,
        },
        async (prompt) => this.answerPrompt(prompt, options),
      );
    } catch (error) {
      if (
        error instanceof PythonBridgeCommandError &&
        CREDENTIALS_ERROR_TYPES.has(error.errorType)
      ) {
        return undefined;
      }
      throw error;
    }
  }

  public async loginOrFail(credentials: LoginCredentials, options: LoginOptions): Promise<Session> {
    const session = await this.login(credentials, options);
    if (!session) {
      throw new Error(`Failed to login as "${credentials.username}": invalid credentials`);
    }
    return session;
  }

  public async loadSession(
    username: string,
    sessionFilePath: string,
  ): Promise<Session | undefined> {
    try {
      return await this.pythonBridgeService.runCommand<Session>('loadSession', {
        username,
        sessionFilePath,
      });
    } catch (error) {
      if (error instanceof PythonBridgeCommandError && error.errorType === 'FileNotFoundError') {
        return undefined;
      }
      throw error;
    }
  }

  public async loadSessionOrFail(username: string, sessionFilePath: string): Promise<Session> {
    const session = await this.loadSession(username, sessionFilePath);
    if (!session) {
      throw new Error(`Failed to load session for "${username}" from "${sessionFilePath}"`);
    }
    return session;
  }

  public async importBrowserSession(
    browser: SupportedBrowser,
    username: string,
    options: ImportBrowserSessionOptions,
  ): Promise<Session | undefined> {
    try {
      return await this.pythonBridgeService.runCommand<Session>('importBrowserSession', {
        browser,
        username,
        sessionFilePath: options.sessionFilePath,
      });
    } catch (error) {
      if (error instanceof PythonBridgeCommandError && error.errorType === 'LoginException') {
        return undefined;
      }
      throw error;
    }
  }

  public async importBrowserSessionOrFail(
    browser: SupportedBrowser,
    username: string,
    options: ImportBrowserSessionOptions,
  ): Promise<Session> {
    const session = await this.importBrowserSession(browser, username, options);
    if (!session) {
      throw new Error(
        `Failed to import browser session for "${username}" from ${browser}: not logged in or session belongs to a different user`,
      );
    }
    return session;
  }

  private async answerPrompt(prompt: BridgePrompt, options: LoginOptions): Promise<string> {
    if (prompt.prompt !== 'twoFactorCode') {
      throw new Error(`Unsupported bridge prompt: ${prompt.prompt}`);
    }
    if (options.onTwoFactorCodeRequired === undefined) {
      throw new TwoFactorCallbackRequiredError(
        'Instagram requires a two-factor authentication code. Provide "onTwoFactorCodeRequired" in the login options.',
      );
    }
    return options.onTwoFactorCodeRequired();
  }
}
