import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { t as dressesController } from "./dresses.controller_CTpiTCqR.mjs";
// src/pages/api/v1/dresses/[slug].ts
var _slug__exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
/** GET /api/v1/dresses/elliana */
var GET = (context) => dressesController.get(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/dresses/[slug]@_@ts
var page = () => _slug__exports;
export { page };
