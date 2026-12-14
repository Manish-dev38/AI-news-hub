export default [
  { ignores: ["**/node_modules/**", "**/.next/**", "**/dist/**", ".superpowers/**"] },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: { ecmaVersion: 2022, sourceType: "module" },
    rules: { "no-unused-vars": "off" },
  },
];
