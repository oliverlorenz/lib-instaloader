import { spawn } from 'node:child_process';
import * as path from 'node:path';
import type {
  BridgeCommand,
  BridgeResponse,
  PythonBridgeConfig,
  PythonBridgeConfigOptions,
} from './python-bridge.types';
import {
  PythonBridgeCommandError,
  PythonBridgeProtocolError,
  PythonBridgeTimeoutError,
  PythonRuntimeUnavailableError,
  RateLimitError,
} from './python-bridge.errors';

const DEFAULT_SCRIPT_PATH = path.join(__dirname, '..', '..', 'python', 'bridge.py');
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_RETRY_MAX_ATTEMPTS = 3;
const DEFAULT_RETRY_BASE_DELAY_MS = 1_000;
const RATE_LIMIT_ERROR_TYPES = new Set(['TooManyRequestsException', 'ConnectionException']);

export class PythonBridgeService {
  public static createInstance(options: PythonBridgeConfigOptions = {}): PythonBridgeService {
    return new PythonBridgeService({
      pythonExecutable: options.pythonExecutable ?? 'python3',
      scriptPath: options.scriptPath ?? DEFAULT_SCRIPT_PATH,
      timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      retry: options.retry ?? {
        maxAttempts: DEFAULT_RETRY_MAX_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
      },
    });
  }

  constructor(private readonly config: PythonBridgeConfig) {}

  public async runCommand<TData>(command: string, params: Record<string, unknown>): Promise<TData> {
    return this.runCommandWithRetry<TData>(command, params, 1);
  }

  public async checkAvailability(): Promise<boolean> {
    try {
      await this.runCommand('ping', {});
      return true;
    } catch {
      return false;
    }
  }

  public async checkAvailabilityOrFail(): Promise<void> {
    const available = await this.checkAvailability();
    if (!available) {
      throw new PythonRuntimeUnavailableError(
        `Python runtime or the instaloader module is unavailable for "${this.config.pythonExecutable}". Ensure Python is installed and run "pip install -r python/requirements.txt".`,
      );
    }
  }

  private async runCommandWithRetry<TData>(
    command: string,
    params: Record<string, unknown>,
    attempt: number,
  ): Promise<TData> {
    try {
      return await this.executeOnce<TData>(command, params);
    } catch (error) {
      if (error instanceof RateLimitError && attempt < this.config.retry.maxAttempts) {
        await this.delay(this.config.retry.baseDelayMs * attempt);
        return this.runCommandWithRetry<TData>(command, params, attempt + 1);
      }
      throw error;
    }
  }

  private async executeOnce<TData>(
    command: string,
    params: Record<string, unknown>,
  ): Promise<TData> {
    const payload: BridgeCommand = { command, params };
    const raw = await this.spawnPythonProcess(JSON.stringify(payload));
    const response = this.parseResponse<TData>(raw);
    if (!response.ok) {
      if (RATE_LIMIT_ERROR_TYPES.has(response.errorType)) {
        throw new RateLimitError(response.message);
      }
      throw new PythonBridgeCommandError(response.message, response.errorType);
    }
    return response.data;
  }

  private parseResponse<TData>(raw: string): BridgeResponse<TData> {
    try {
      return JSON.parse(raw) as BridgeResponse<TData>;
    } catch {
      throw new PythonBridgeProtocolError(`Received malformed JSON from python bridge: ${raw}`);
    }
  }

  private looksLikeMissingModule(stderr: string): boolean {
    return stderr.includes('ModuleNotFoundError') || stderr.includes('ImportError');
  }

  private async delay(ms: number): Promise<void> {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  private async spawnPythonProcess(input: string): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const child = spawn(this.config.pythonExecutable, [this.config.scriptPath]);

      let stdout = '';
      let stderr = '';

      const timeout = setTimeout(() => {
        child.kill();
        reject(
          new PythonBridgeTimeoutError(
            `Python bridge command timed out after ${this.config.timeoutMs}ms`,
          ),
        );
      }, this.config.timeoutMs);

      child.stdout.on('data', (chunk: Buffer): void => {
        stdout += chunk.toString();
      });

      child.stderr.on('data', (chunk: Buffer): void => {
        stderr += chunk.toString();
      });

      child.on('error', (error: Error): void => {
        clearTimeout(timeout);
        reject(
          new PythonRuntimeUnavailableError(`Failed to start python process: ${error.message}`),
        );
      });

      child.on('close', (code: number | null): void => {
        clearTimeout(timeout);
        if (code !== 0 && stdout.trim() === '') {
          if (this.looksLikeMissingModule(stderr)) {
            reject(
              new PythonRuntimeUnavailableError(
                `The instaloader Python module is not installed for "${this.config.pythonExecutable}". Run "pip install -r python/requirements.txt". Details: ${stderr.trim()}`,
              ),
            );
            return;
          }
          reject(
            new PythonBridgeProtocolError(
              `Python bridge exited with code ${String(code)}: ${stderr.trim()}`,
            ),
          );
          return;
        }
        resolve(stdout.trim());
      });

      child.stdin.write(input);
      child.stdin.end();
    });
  }
}
