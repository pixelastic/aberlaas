import ruleTester from '../../helpers/ruleTester.js';
import rule from '../no-to-throw.js';

ruleTester.run('aberlaas/no-to-throw', rule, {
  valid: [
    {
      name: 'should allow expect(actual).toBeNull()',
      code: 'expect(actual).toBeNull()',
    },
    {
      name: 'should allow the try/catch capture pattern',
      code: `
        let actual = null;
        try {
          await fn();
        } catch (error) {
          actual = error;
        }
        expect(actual).toHaveProperty('code', 'ERROR');
      `,
    },
    {
      name: 'should allow toThrow on an object that is not an expect chain',
      code: 'foo.toThrow()',
    },
    {
      name: 'should allow toThrowError on an object that is not an expect chain',
      code: 'foo.not.toThrowError()',
    },
  ],
  invalid: [
    {
      name: 'should report expect(fn).toThrow()',
      code: 'expect(fn).toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report expect(fn).toThrowError()',
      code: 'expect(fn).toThrowError()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report calls with arguments',
      code: "expect(fn).toThrow('message')",
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report not.toThrow',
      code: 'expect(fn).not.toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report not.toThrowError',
      code: 'expect(fn).not.toThrowError()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report rejects.toThrow',
      code: 'await expect(fn).rejects.toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report rejects.toThrowError',
      code: 'await expect(fn).rejects.toThrowError()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report rejects.not.toThrow',
      code: 'await expect(fn).rejects.not.toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report not.rejects.toThrow',
      code: 'await expect(fn).not.rejects.toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report resolves.toThrow',
      code: 'await expect(fn).resolves.toThrow()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report resolves.not.toThrowError',
      code: 'await expect(fn).resolves.not.toThrowError()',
      errors: [{ messageId: 'noToThrow' }],
    },
    {
      name: 'should report once per offending chain',
      code: `
        expect(a).toThrow();
        expect(b).not.toThrow();
      `,
      errors: [{ messageId: 'noToThrow' }, { messageId: 'noToThrow' }],
    },
  ],
});
