module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Types autorisés
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    // Scopes autorisés (optionnel mais recommandé)
    'scope-enum': [
      1,
      'always',
      [
        'auth',
        'db',
        'api',
        'ui',
        'billing',
        'dashboard',
        'landing',
        'config',
        'deps',
        'ci',
        'release',
      ],
    ],
    // Max 72 caractères pour le sujet
    'header-max-length': [2, 'always', 72],
    // Le sujet ne doit pas finir par un point
    'subject-full-stop': [2, 'never', '.'],
    // Le type doit être en minuscules
    'type-case': [2, 'always', 'lower-case'],
  },
};
