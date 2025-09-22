import { createDefaultPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
export default {
  testEnvironment: "node", // because we are testing a Node/Express app
  transform: {
    ...tsJestTransformCfg, // tells Jest to use ts-jest to handle .ts files
  },
};
