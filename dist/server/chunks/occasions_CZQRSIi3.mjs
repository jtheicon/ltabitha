import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { c as occasions, t as getDb, u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { n as ok } from "./response_B7AYJxDz.mjs";
import { asc } from "drizzle-orm";
// src/server/modules/occasions/occasions.repository.ts
var occasionsRepository = { findAll() {
	return getDb().select({
		slug: occasions.slug,
		name: occasions.name
	}).from(occasions).orderBy(asc(occasions.sortOrder), asc(occasions.name));
} };
// src/server/modules/occasions/occasions.service.ts
var occasionsService = { list() {
	return occasionsRepository.findAll();
} };
// src/server/modules/occasions/occasions.controller.ts
var occasionsController = { async list(context) {
	return ok(context, await occasionsService.list(), { cacheControl: "public, max-age=300" });
} };
// src/pages/api/v1/occasions.ts
var occasions_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
var GET = (context) => occasionsController.list(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/occasions@_@ts
var page = () => occasions_exports;
export { page };
