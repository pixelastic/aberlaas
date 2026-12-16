import { _, got } from 'golgoth';
import { firostError } from 'firost';
import { getEnvToken } from 'aberlaas-helper';

export let __;

/**
 * Check if a CircleCI token is available
 * @returns {Promise<boolean>} True if a token is defined
 */
export async function hasToken() {
  return !!(await __.token());
}

/**
 * Make a call to the CircleCI v1 API
 * @param {string} urlPath Part of the url after the /api/v1.1/
 * @param {object} userGotOptions Options to pass to the got call
 * @returns {object} Object returned by the API
 */
export async function api(urlPath, userGotOptions = {}) {
  const token = await __.token();
  const apiUrl = `https://circleci.com/api/v1.1/${urlPath}?circle-token=${token}`;
  const defaultGotOptions = {
    responseType: 'json',
  };
  const gotOptions = _.merge({}, defaultGotOptions, userGotOptions);
  try {
    const response = await __.got(apiUrl, gotOptions);
    return response.body;
  } catch (_error) {
    throw firostError(
      'ABERLAAS_SETUP_CIRCLECI_API',
      "Can't connect to CircleCI API. Check that you have a valid ABERLAAS_CIRCLECI_TOKEN",
    );
  }
}

__ = {
  /**
   * Returns the CircleCI token, from ENV or from its command
   * @returns {Promise<string|undefined>} The CircleCI token, undefined if none
   */
  async token() {
    try {
      return await __.getEnvToken('CIRCLECI');
    } catch (error) {
      if (error.code !== 'ABERLAAS_HELPER_NO_TOKEN') {
        throw error;
      }
    }
  },
  getEnvToken,
  got,
};
