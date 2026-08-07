import type { Session } from './session.types';

export type BridgeSessionParams = {
  sessionUsername?: string;
  sessionFilePath?: string;
};

export class SessionMapper {
  public static toBridgeParams(session: Session | undefined): BridgeSessionParams {
    if (!session) {
      return {};
    }
    return { sessionUsername: session.username, sessionFilePath: session.sessionFilePath };
  }
}
