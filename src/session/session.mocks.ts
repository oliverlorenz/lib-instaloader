import { mock } from 'jest-mock-extended';
import type { SessionService } from './session.service';
import type { Session } from './session.types';

export const mockSessionService = mock<SessionService>();

export const mockSession: Session = {
  username: 'nasa',
  sessionFilePath: '/tmp/nasa-session',
};
