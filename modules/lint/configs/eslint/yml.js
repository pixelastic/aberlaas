import pluginYml from 'eslint-plugin-yml';

export default [
  {
    name: 'aberlaas/yml',
    files: ['**/*.yml'],
    plugins: {
      yml: pluginYml,
    },
    language: 'yml/yaml',
    rules: {
      'yml/block-mapping-colon-indicator-newline': ['error'],
      'yml/block-mapping-question-indicator-newline': ['error'],
      'yml/block-mapping': ['error'],
      'yml/block-sequence-hyphen-indicator-newline': ['error'],
      'yml/block-sequence': ['error'],
      'yml/flow-mapping-curly-newline': ['error'],
      'yml/flow-mapping-curly-spacing': ['error'],
      'yml/flow-sequence-bracket-newline': ['error'],
      'yml/flow-sequence-bracket-spacing': ['error'],
      'yml/indent': ['error'],
      'yml/key-spacing': ['error'],
      'yml/no-empty-document': ['error'],
      'yml/no-empty-key': ['error'],
      'yml/no-empty-mapping-value': ['error'],
      'yml/no-empty-sequence-entry': ['error'],
      'yml/no-irregular-whitespace': ['error'],
      'yml/no-multiple-empty-lines': ['error'],
      'yml/no-tab-indent': ['error'],
      'yml/no-trailing-spaces': ['error'],
      'yml/no-trailing-zeros': ['error'],
      'yml/plain-scalar': ['error'],
      'yml/quotes': ['error', { prefer: 'double', avoidEscape: true }],
      'yml/spaced-comment': ['error'],
      'yml/vue-custom-block/no-parsing-error': ['error'],

      // Non-standard rules
      'yml/sort-keys': ['off'],
      'yml/sort-sequence-values': ['off'],
      'yml/key-name-casing': ['off'],
      'yml/no-boolean-key': ['off'],
      'yml/require-string-key': ['off'],
      'yml/file-extension': ['off'],
    },
  },
];
