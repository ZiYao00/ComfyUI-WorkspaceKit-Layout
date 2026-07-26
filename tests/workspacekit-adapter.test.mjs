import assert from "node:assert/strict";
import test from "node:test";

import {
  WORKSPACEKIT_PROVIDER_REGISTRY_KEY,
  publishWorkspaceKitProviderRegistry,
  registerWorkspaceKitProvider,
} from "../web/integrations/workspacekit-adapter.js";

const provider = Object.freeze({ apiVersion: 1, id: "workspacekit.layout", render() {} });

test("records a provider when WorkspaceKit loads later", () => {
  const target = {};
  assert.equal(registerWorkspaceKitProvider(provider, target).code, "deferred");
  assert.deepEqual(target[WORKSPACEKIT_PROVIDER_REGISTRY_KEY].getProviders(), [provider]);
  // The provider is already recorded, but the public outcome is still
  // deferred until a compatible WorkspaceKit host becomes available.
  assert.equal(registerWorkspaceKitProvider(provider, target).code, "deferred");
});

test("uses an already-published compatible WorkspaceKit API", () => {
  const registered = [];
  const target = { WorkspaceKitPanelAPI: { version: 1, register: (candidate) => { registered.push(candidate); return Object.freeze({ ok: true, code: "registered", id: candidate.id }); } } };
  assert.deepEqual(registerWorkspaceKitProvider(provider, target), { ok: true, code: "registered", id: provider.id });
  assert.deepEqual(registered, [provider]);
});

test("rejects incompatible public registry and API contracts", () => {
  assert.equal(publishWorkspaceKitProviderRegistry({ [WORKSPACEKIT_PROVIDER_REGISTRY_KEY]: { version: 99 } }).code, "registry-conflict");
  const target = { WorkspaceKitPanelAPI: { version: 2, register() {} } };
  assert.equal(registerWorkspaceKitProvider(provider, target).code, "incompatible-workspacekit-api");
});
