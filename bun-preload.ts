import { mock } from "bun:test";

mock.module("@google/genai", () => {
  return {
    GoogleGenAI: class {
        constructor() {}
        models = {
            generateContentStream: () => {}
        }
    },
    Type: {},
  };
});

mock.module("./types", () => {
    return {
        ProviderType: {},
    };
});
