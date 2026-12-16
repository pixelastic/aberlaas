import { env, firostError, run } from 'firost';

export let __;

/**
 * Read the token of a service, from the ABERLAAS_{SERVICE}_TOKEN env variable.
 * If not set, falls back to running the ABERLAAS_{SERVICE}_TOKEN_COMMAND
 * command and using its trimmed stdout.
 * Results are cached for the lifetime of the process.
 * @param {string} service - Name of the service (GITHUB, CIRCLECI, etc)
 * @returns {Promise<string>} The token
 * @throws {Error} ABERLAAS_HELPER_NO_TOKEN if no token can be found
 * @throws {Error} ABERLAAS_HELPER_TOKEN_COMMAND_FAILED if the command fails
 */
export async function getEnvToken(service) {
  const variable = `ABERLAAS_${service}_TOKEN`;

  const envToken = env(variable);
  if (envToken) {
    return envToken;
  }

  if (!__.cache[service]) {
    __.cache[service] = await __.readFromCommand(variable);
  }
  return __.cache[service];
}

__ = {
  cache: {},
  clearCache() {
    __.cache = {};
  },
  run,
  /**
   * Run ABERLAAS_{SERVICE}_TOKEN_COMMAND and return its trimmed stdout
   * @param {string} variable - Name of the token env variable
   * @returns {Promise<string>} The token
   * @throws {Error} ABERLAAS_HELPER_NO_TOKEN if no command or empty output
   * @throws {Error} ABERLAAS_HELPER_TOKEN_COMMAND_FAILED if the command fails
   */
  async readFromCommand(variable) {
    const commandVariable = `${variable}_COMMAND`;
    const command = env(commandVariable);
    if (!command) {
      throw firostError(
        'ABERLAAS_HELPER_NO_TOKEN',
        `${variable} is not set, and neither is ${commandVariable}`,
      );
    }

    let stdout = '';
    try {
      // Silenced, so the token never reaches the terminal
      ({ stdout } = await __.run(command, { stdout: false, stderr: false }));
    } catch (error) {
      throw firostError(
        'ABERLAAS_HELPER_TOKEN_COMMAND_FAILED',
        `${commandVariable} (${command}) failed: ${error.stderr || error.message}`,
      );
    }

    const token = stdout.trim();
    if (!token) {
      throw firostError(
        'ABERLAAS_HELPER_NO_TOKEN',
        `${commandVariable} (${command}) printed nothing`,
      );
    }
    return token;
  },
};
