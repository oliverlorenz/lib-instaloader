export type LoginCredentials = {
  username: string;
  password: string;
};

export type Session = {
  username: string;
  sessionFilePath: string;
};

export type LoginOptions = {
  sessionFilePath: string;
  onTwoFactorCodeRequired?: () => Promise<string>;
};

export type SupportedBrowser =
  | 'brave'
  | 'chrome'
  | 'chromium'
  | 'edge'
  | 'firefox'
  | 'librewolf'
  | 'opera'
  | 'opera_gx'
  | 'safari'
  | 'vivaldi';

export type ImportBrowserSessionOptions = {
  sessionFilePath: string;
};
