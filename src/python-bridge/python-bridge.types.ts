export type BridgeCommand = {
  command: string;
  params: Record<string, unknown>;
};

export type BridgeSuccessResponse<TData> = {
  ok: true;
  data: TData;
};

export type BridgeErrorResponse = {
  ok: false;
  errorType: string;
  message: string;
};

export type BridgeResponse<TData> = BridgeSuccessResponse<TData> | BridgeErrorResponse;

export type BridgePrompt = {
  prompt: string;
};

export type PythonBridgeRetryOptions = {
  maxAttempts: number;
  baseDelayMs: number;
};

export type PythonBridgeConfig = {
  pythonExecutable: string;
  scriptPath: string;
  timeoutMs: number;
  retry: PythonBridgeRetryOptions;
};

export type PythonBridgeConfigOptions = Partial<PythonBridgeConfig>;
