import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { t as healthController } from "./health.controller_KQAz5ZT4.mjs";
// src/pages/api/v1/health/live.ts
var live_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
var GET = (context) => healthController.live(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/health/live@_@ts
var page = () => live_exports;
export { page };
