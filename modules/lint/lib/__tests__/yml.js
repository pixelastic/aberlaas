import { _ } from 'golgoth';
import { absolute, gitRoot, newFile, read, remove, write } from 'firost';
import { hostGitPath, hostPackagePath, mockHelperPaths } from 'aberlaas-helper';
import { __, fix, run } from '../yml.js';

describe('lint/yml', () => {
  // IMPORTANT: This test MUST use a directory inside the repository (not /tmp system)
  // because ESLint refuses to lint files outside of its base directory.
  // This is an ESLint technical constraint, not a choice.
  const testDirectory = absolute(gitRoot(), 'tmp/lint/yml');
  beforeEach(async () => {
    mockHelperPaths(testDirectory);
  });
  afterEach(async () => {
    await remove(testDirectory);
  });
  describe('getInputFiles', () => {
    it.each([
      // Default find
      { filepath: '.yarnrc.yml', expected: true, userPatterns: null },
      {
        filepath: '.circleci/workflows/build.yml',
        expected: true,
        userPatterns: null,
      },
      {
        filepath: 'src/config/data.yml',
        expected: true,
        userPatterns: null,
      },
      // Default exclude
      { filepath: 'data/something.yaml', expected: false, userPatterns: null },
      { filepath: 'src/index.json', expected: false, userPatterns: null },
      { filepath: 'dist/script.yml', expected: false, userPatterns: null },
      // Owned by the circleci linter
      { filepath: '.circleci/config.yml', expected: false, userPatterns: null },
      {
        filepath: '.circleci/config.yml',
        expected: false,
        userPatterns: [],
      },
      // Explicit patterns pass through
      {
        filepath: '.circleci/config.yml',
        expected: true,
        userPatterns: ['.circleci/config.yml'],
      },
      {
        filepath: '.circleci/config.yml',
        expected: true,
        userPatterns: ['./.circleci/**/*.yml'],
      },
      // Focused folder
      {
        filepath: '.yarnrc.yml',
        expected: false,
        userPatterns: './data/**/*',
      },
      {
        filepath: 'lib/src/data.yml',
        expected: false,
        userPatterns: './src/**/*',
      },
    ])('$filepath', async ({ filepath, expected, userPatterns }) => {
      const absolutePath = hostGitPath(filepath);
      await newFile(absolutePath);

      const actual = await __.getInputFiles(userPatterns);
      const hasFile = _.includes(actual, absolutePath);
      expect(hasFile).toEqual(expected);
    });
  });

  describe('run', () => {
    it('should run on all .yml files and return true if all passes', async () => {
      await write('foo: bar\n', hostPackagePath('foo.yml'));
      await write('foo: bar\n', hostPackagePath('deep/bar.yml'));

      const actual = await run();

      expect(actual).toBe(true);
    });
    it('stop early if no file found', async () => {
      const actual = await run();

      expect(actual).toBe(true);
    });
    it.each([
      { title: 'style error', content: 'foo: "bar"\n' },
      { title: 'syntax error', content: 'foo: bar\n bar: baz\n' },
    ])('should throw on a $title', async ({ content }) => {
      await write('foo: bar\n', hostPackagePath('good.yml'));
      await write(content, hostPackagePath('bad.yml'));

      let actual = null;
      try {
        await run();
      } catch (error) {
        actual = error;
      }

      expect(actual).toHaveProperty('code', 'ABERLAAS_LINT_YML');
      expect(actual).toHaveProperty(
        'message',
        expect.stringContaining('bad.yml'),
      );
    });
    it('should throw all error message if a file fails', async () => {
      await write('foo: bar\n', hostPackagePath('good.yml'));
      await write('foo: "bar"\n', hostPackagePath('foo.yml'));
      await write('foo: "bar"\n', hostPackagePath('deep/bar.yml'));

      let actual = null;
      try {
        await run();
      } catch (error) {
        actual = error;
      }

      expect(actual).toHaveProperty(
        'message',
        expect.stringContaining('foo.yml'),
      );
      expect(actual).toHaveProperty(
        'message',
        expect.stringContaining('deep/bar.yml'),
      );
    });
  });
  describe('fix', () => {
    it('stop early if no file found', async () => {
      const actual = await fix();

      expect(actual).toBe(true);
    });

    it('should rewrite a badly formatted file', async () => {
      await write('foo: "bar: baz"\n', hostPackagePath('foo.yml'));

      await fix();

      const actual = await read(hostPackagePath('foo.yml'));

      expect(actual).toBe("foo: 'bar: baz'");
    });

    it('should throw if an error remains after fixing', async () => {
      await write('foo: bar\n bar: baz\n', hostPackagePath('foo.yml'));

      let actual = null;
      try {
        await fix();
      } catch (err) {
        actual = err;
      }

      expect(actual).toHaveProperty('code', 'ABERLAAS_LINT_YML_FIX');
    });
  });
});
