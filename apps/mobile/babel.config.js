const nativewindBabel = require("nativewind/babel");

module.exports = function (api) {
  api.cache(true);
  const nativewind = nativewindBabel();
  return {
    presets: ["babel-preset-expo"],
    plugins: (nativewind.plugins ?? []).filter(Boolean),
  };
};
