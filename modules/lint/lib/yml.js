import { _ } from 'golgoth';
import { firostError } from 'firost';
import { findHostFiles } from 'aberlaas-helper';
import { eslintRun } from './helpers/eslintRun.js';

export let __;

/**
 * Lint all files and display results.
 * @param {Array} userPatterns Patterns to narrow the search down
 * @param {string} userConfigFile Custom config file to use
 * @param {object} userOptions Options to pass to ESLint, including fix
 * @returns {boolean} True on success
 */
export async function run(userPatterns, userConfigFile, userOptions = {}) {
  const files = await __.getInputFiles(userPatterns);

  try {
    await eslintRun(files, userConfigFile, userOptions);
    return true;
  } catch (err) {
    throw firostError('ABERLAAS_LINT_YML', err.message);
  }
}

/**
 * Autofix files in place
 * @param {Array} userPatterns Patterns to narrow the search down
 * @param {string} userConfigFile Custom config file to use
 * @returns {boolean} True on success
 */
export async function fix(userPatterns, userConfigFile) {
  try {
    return await run(userPatterns, userConfigFile, { fix: true });
  } catch (err) {
    throw firostError('ABERLAAS_LINT_YML_FIX', err.message);
  }
}

__ = {
  /**
   * Find all relevant files
   * @param {Array} userPatterns Patterns to narrow the search down
   * @returns {Array} Array of files
   */
  async getInputFiles(userPatterns) {
    // The circleci linter owns .circleci/config.yml. It passes it explicitly, so
    // we only exclude it from the default patterns to avoid parallel read/write
    // races between the two linters.
    const filePatterns = _.isEmpty(userPatterns)
      ? ['./**/*.yml', '!./.circleci/config.yml']
      : userPatterns;
    return await findHostFiles(filePatterns, ['.yml']);
  },
};

export default {
  run,
  fix,
};
