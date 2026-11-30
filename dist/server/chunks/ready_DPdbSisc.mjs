import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { t as healthController } from "./health.controller_KQAz5ZT4.mjs";
// src/pages/api/v1/health/ready.ts
var ready_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
var GET = (context) => healthController.ready(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/health/ready@_@ts
var page = () => ready_exports;
export { page };
