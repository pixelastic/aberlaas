const bannedMethods = ['toThrow', 'toThrowError'];
const modifiers = ['not', 'rejects', 'resolves'];

/**
 * Check if a node is an expect(...) chain, with only modifiers after it
 * @param {import('estree').Node} node - Node to check
 * @returns {boolean} True if the node is expect(...), optionally followed by
 * not, rejects or resolves
 */
function isExpectChain(node) {
  let current = node;
  while (
    current.type === 'MemberExpression' &&
    current.property.type === 'Identifier' &&
    modifiers.includes(current.property.name)
  ) {
    current = current.object;
  }
  return (
    current.type === 'CallExpression' &&
    current.callee.type === 'Identifier' &&
    current.callee.name === 'expect'
  );
}

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow `toThrow` and `toThrowError` in `expect` chains',
    },
    schema: [],
    messages: {
      noToThrow:
        'Do not use toThrow/toThrowError. Capture the error instead: ' +
        '`let actual = null; try { await fn(); } catch (error) { actual = error; } ' +
        'expect(actual)...`. The same pattern covers "no error": ' +
        'assert that the captured error is null.',
    },
  },
  /**
   * @param {import('eslint').Rule.RuleContext} context - ESLint rule context
   * @returns {import('eslint').Rule.RuleListener} Rule visitor object
   */
  create(context) {
    return {
      MemberExpression(node) {
        if (node.property.type !== 'Identifier') {
          return;
        }
        if (!bannedMethods.includes(node.property.name)) {
          return;
        }
        if (!isExpectChain(node.object)) {
          return;
        }

        context.report({
          node: node.property,
          messageId: 'noToThrow',
        });
      },
    };
  },
};
