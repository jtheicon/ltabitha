import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { t as dressesController } from "./dresses.controller_CTpiTCqR.mjs";
// src/pages/api/v1/dresses/index.ts
var dresses_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
/** GET /api/v1/dresses?size=small&occasion=debut&sort=price_asc&page=1&pageSize=24 */
var GET = (context) => dressesController.list(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/dresses/index@_@ts
var page = () => dresses_exports;
export { page };
