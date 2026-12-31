import assert from "node:assert/strict";
import { mock, test } from "node:test";
import process from "node:process";
import axios from "axios";

// Run the controller and compiled graph without calling external services.
const model = (content) => ({ invoke: async () => ({ content }) });
const getModel = mock.fn((agent) =>
  model(agent === "router" ? "search" : "sample"),
);
const search = mock.fn(async () => ({ results: [], images: [] }));
mock.module("../config/llmModels.ts", {
  namedExports: {
    getLLMModel: getModel,
    getCodingLLMModel: () =>
      model('{"files":[{"name":"index.html","content":"Hello"}]}'),
  },
});
mock.module("../config/memory.ts", {
  namedExports: {
    addOneMessageToMemory: async () => {},
    getConversationMemory: async () => [],
  },
});
mock.module("../config/tavily.ts", {
  namedExports: {
    searchTool: { invoke: search },
  },
});
mock.module("../utils/uploadToS3.ts", {
  namedExports: { uploadToS3: async () => {} },
});
mock.module("../utils/getFromS3.ts", {
  namedExports: { getFromS3: async () => "https://example.invalid" },
});
mock.module("../utils/generatePdf.ts", {
  namedExports: {
    parsePdfData: () => ({ title: "Example" }),
    generatePdf: async () => new Uint8Array(),
  },
});
mock.module("../utils/generatePpt.ts", {
  namedExports: {
    parsePptData: () => ({ title: "Example" }),
    generatePpt: async () => new Uint8Array(),
  },
});
const deduct = mock.fn();
mock.module("../utils/deductCredits.ts", {
  namedExports: {
    checkUserCredits: async () => ({ hasEnough: true, credits: 100 }),
    deductCredits: deduct,
  },
});
process.env.POLLINATIONS_API_KEY = "test";
const { agent } = await import("../controller/agent.controller.ts");

async function prompt(t, selected, remainingCredits) {
  deduct.mock.resetCalls();
  deduct.mock.mockImplementation(async () => ({
    success: true,
    remainingCredits,
  }));
  t.mock.method(axios, "create", () => ({ post: async () => {} }));
  t.mock.method(axios, "get", async () => ({
    headers: { "content-type": "image/png" },
    data: new Uint8Array([1]),
  }));
  const request = {
    headers: { "x-user-id": "test-user" },
    body: { prompt: "Sample", conversationId: "a".repeat(24), agent: selected },
  };
  const response = {
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      return JSON.parse(JSON.stringify(data));
    },
  };
  const result = await agent(request, response);
  assert.equal(response.code, 200);
  return result;
}

for (const selected of [
  "chat",
  "coding",
  "pdf",
  "ppt",
  "vision",
  "search",
  "auto",
]) {
  test(`${selected} forwards the confirmed balance and charges once`, async (t) => {
    // Search still covers the chat summary when there are no results or credits left.
    const charged = selected === "auto" ? "search" : selected;
    const balance = charged === "search" ? 0 : 37;
    const result = await prompt(t, selected, balance);
    assert.equal(result.remainingCredits, balance);
    assert.equal(deduct.mock.callCount(), 1);
    assert.deepEqual(deduct.mock.calls[0].arguments, ["test-user", charged]);
  });
}

test("omits the balance if Auth supplied none", async (t) => {
  const result = await prompt(t, "chat", undefined);
  assert.equal(Object.hasOwn(result, "remainingCredits"), false);
});

test("code generation returns both the project files and the balance", async (t) => {
  getModel.mock.mockImplementationOnce(() => model("CODE_GENERATION"));
  const result = await prompt(t, "coding", 21);
  assert.equal(result.artifacts[0].files[0].name, "index.html");
  assert.equal(result.remainingCredits, 21);
  assert.equal(deduct.mock.callCount(), 1);
});

test("the chat summary preserves search images and the search deduction", async (t) => {
  const images = ["https://example.invalid/image.png"];
  search.mock.mockImplementationOnce(async () => ({
    results: ["sample"],
    images,
  }));
  const result = await prompt(t, "search", 42);
  assert.deepEqual(result.images, images);
  assert.equal(result.remainingCredits, 42);
  assert.equal(deduct.mock.callCount(), 1);
});
