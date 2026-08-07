import { TwoFactorCallbackRequiredError } from './session.errors';

describe('TwoFactorCallbackRequiredError', () => {
  test('sets message and name', () => {
    const error = new TwoFactorCallbackRequiredError('callback missing');

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('callback missing');
    expect(error.name).toBe('TwoFactorCallbackRequiredError');
  });
});
