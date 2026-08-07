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
