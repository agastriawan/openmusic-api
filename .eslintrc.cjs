module.exports = {
  env: {
    browser: false,
    commonjs: true,
    es2021: true,
    node: true,
  },
  extends: ['airbnb-base'],
  parserOptions: {
    ecmaVersion: 'latest',
  },
  rules: {
    'no-console': 'off',
    'linebreak-style': 'off',
    'class-methods-use-this': 'off',

    'no-underscore-dangle': ['error', {
      allow: ['_service'],
      allowAfterThis: true,
      enforceInMethodNames: false,
    }],

    'import/no-unresolved': 'off',
    'import/extensions': 'off',
  },
};
