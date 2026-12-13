module.exports = {
  presets: ['babel-preset-expo'],
  // Zod 4 uses `export * as ns from`, which the RN preset does not transform.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
