import { _ } from 'golgoth';
import { __, getEnvToken } from '../getEnvToken.js';

describe('getEnvToken', () => {
  beforeEach(() => {
    __.clearCache();
    vi.stubEnv('ABERLAAS_FOO_TOKEN', '');
    vi.stubEnv('ABERLAAS_FOO_TOKEN_COMMAND', '');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    {
      title: 'token in env',
      env: { ABERLAAS_FOO_TOKEN: 'from-env' },
      commandResult: { stdout: 'from-command' },
      expected: 'from-env',
      expectedCalls: 0,
    },
    {
      title: 'token in env wins over command',
      env: {
        ABERLAAS_FOO_TOKEN: 'from-env',
        ABERLAAS_FOO_TOKEN_COMMAND: 'secret-read FOO',
      },
      commandResult: { stdout: 'from-command' },
      expected: 'from-env',
      expectedCalls: 0,
    },
    {
      title: 'token from command, trimmed',
      env: { ABERLAAS_FOO_TOKEN_COMMAND: 'secret-read FOO' },
      commandResult: { stdout: 'from-command\n' },
      expected: 'from-command',
      expectedCalls: 1,
    },
  ])('$title', async ({ env, commandResult, expected, expectedCalls }) => {
    _.each(env, (value, key) => vi.stubEnv(key, value));
    const run = vi.spyOn(__, 'run').mockReturnValue(commandResult);

    const actual = await getEnvToken('FOO');

    expect(actual).toEqual(expected);
    expect(run).toHaveBeenCalledTimes(expectedCalls);
  });

  it('runs the command with the configured string', async () => {
    vi.stubEnv('ABERLAAS_FOO_TOKEN_COMMAND', 'secret-read FOO');
    const run = vi.spyOn(__, 'run').mockReturnValue({ stdout: 'abc' });

    await getEnvToken('FOO');

    expect(run).toHaveBeenCalledWith('secret-read FOO', {
      stdout: false,
      stderr: false,
    });
  });

  it('caches the result', async () => {
    vi.stubEnv('ABERLAAS_FOO_TOKEN_COMMAND', 'secret-read FOO');
    const run = vi.spyOn(__, 'run').mockReturnValue({ stdout: 'abc' });

    await getEnvToken('FOO');
    await getEnvToken('FOO');

    expect(run).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      title: 'no env, no command',
      env: {},
      expected: 'ABERLAAS_HELPER_NO_TOKEN',
    },
    {
      title: 'command prints nothing',
      env: { ABERLAAS_FOO_TOKEN_COMMAND: 'secret-read FOO' },
      commandResult: { stdout: '  \n' },
      expected: 'ABERLAAS_HELPER_NO_TOKEN',
    },
    {
      title: 'command fails',
      env: { ABERLAAS_FOO_TOKEN_COMMAND: 'secret-read FOO' },
      commandError: new Error('exit 1'),
      expected: 'ABERLAAS_HELPER_TOKEN_COMMAND_FAILED',
    },
  ])('$title', async ({ env, commandResult, commandError, expected }) => {
    _.each(env, (value, key) => vi.stubEnv(key, value));
    vi.spyOn(__, 'run').mockImplementation(() => {
      if (commandError) {
        throw commandError;
      }
      return commandResult;
    });

    let actual = null;
    try {
      await getEnvToken('FOO');
    } catch (error) {
      actual = error?.code;
    }

    expect(actual).toEqual(expected);
  });
});
