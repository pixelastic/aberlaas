import { ESLint } from 'eslint';
import configYml from '../yml.js';

/**
 * Lint YAML text and return rule IDs of all errors
 * @param {string} input - YAML content to lint
 * @returns {string[]} Array of rule IDs that triggered
 */
async function lintYml(input) {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: configYml,
  });
  const results = await eslint.lintText(input, { filePath: 'test.yml' });
  return results[0].messages.map((message) => message.ruleId);
}

describe('yml eslint config', () => {
  it('should pass valid YAML without errors', async () => {
    const input = `name: foo
version: 1.5
tags:
  - alpha
  - beta
`;
    const actual = await lintYml(input);

    expect(actual).toEqual([]);
  });

  it.each([
    {
      title: 'single quotes',
      input: "name: 'foo'\n",
      expected: 'yml/quotes',
    },
    {
      title: 'bad indentation',
      input: 'parent:\n    child: foo\n',
      expected: 'yml/indent',
    },
    {
      title: 'bad key spacing',
      input: 'name:   foo\n',
      expected: 'yml/key-spacing',
    },
    {
      title: 'trailing zeros in floats',
      input: 'value: 1.50\n',
      expected: 'yml/no-trailing-zeros',
    },
    {
      title: 'an empty mapping value',
      input: 'name:\n',
      expected: 'yml/no-empty-mapping-value',
    },
    {
      title: 'tab indentation',
      input: 'name: foo\n\t\n',
      expected: 'yml/no-tab-indent',
    },
  ])('should report $title', async ({ input, expected }) => {
    const actual = await lintYml(input);

    expect(actual).toContain(expected);
  });

  it('should not report unsorted keys', async () => {
    const input = 'zebra: z\nalpha: a\n';
    const actual = await lintYml(input);

    expect(actual).toEqual([]);
  });

  it('should report a syntax error', async () => {
    const input = 'foo: [bar\n';
    const actual = await lintYml(input);

    expect(actual).toEqual([null]);
  });

  it('should report duplicate keys', async () => {
    const input = 'name: a\nname: b\n';
    const actual = await lintYml(input);

    expect(actual).toEqual([null]);
  });
});
