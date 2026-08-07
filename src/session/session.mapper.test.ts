import { SessionMapper } from './session.mapper';
import { mockSession } from './session.mocks';

describe('SessionMapper', () => {
  test('maps a session to bridge params', () => {
    expect(SessionMapper.toBridgeParams(mockSession)).toEqual({
      sessionUsername: mockSession.username,
      sessionFilePath: mockSession.sessionFilePath,
    });
  });

  test('returns an empty object when no session is provided', () => {
    expect(SessionMapper.toBridgeParams(undefined)).toEqual({});
  });
});
