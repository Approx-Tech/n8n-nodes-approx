/**
 * Lint config for an n8n community node package.
 * Uses the n8n-nodes-base community ruleset required for Creator Portal verification.
 */
module.exports = {
    root: true,
    env: {
        node: true,
        es2022: true,
    },
    ignorePatterns: ['dist/**', 'node_modules/**', 'examples/**', '*.js'],
    overrides: [
        {
            files: ['**/*.ts'],
            parser: '@typescript-eslint/parser',
            parserOptions: {
                project: ['./tsconfig.json'],
                sourceType: 'module',
                ecmaVersion: 2022,
            },
        },
        {
            files: ['package.json'],
            parser: 'jsonc-eslint-parser',
            plugins: ['eslint-plugin-n8n-nodes-base'],
            extends: ['plugin:n8n-nodes-base/community'],
            rules: {
                'n8n-nodes-base/community-package-json-name-still-default': 'off',
            },
        },
        {
            files: ['./credentials/**/*.ts'],
            plugins: ['eslint-plugin-n8n-nodes-base'],
            extends: ['plugin:n8n-nodes-base/credentials'],
            rules: {
                'n8n-nodes-base/cred-class-field-documentation-url-miscased': 'off',
            },
        },
        {
            files: ['./nodes/**/*.ts'],
            plugins: ['eslint-plugin-n8n-nodes-base'],
            extends: ['plugin:n8n-nodes-base/nodes'],
            rules: {
                // The node declares its connections as `[NodeConnectionTypes.Main]` — the typed form n8n's
                // community-package review requires (`@n8n/community-nodes/no-unsafe-connection-type-cast`,
                // 2026-11-30: "remove the `as any` cast on inputs / outputs"). These two legacy rules still
                // demand the untyped `['main']` literal, which does not compile without that cast.
                'n8n-nodes-base/node-class-description-inputs-wrong-regular-node': 'off',
                'n8n-nodes-base/node-class-description-outputs-wrong': 'off',
            },
        },
    ],
};
