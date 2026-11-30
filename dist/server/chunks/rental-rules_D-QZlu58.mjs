import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { u as methodNotAllowed } from "./client_Iba8XBuk.mjs";
import { n as ok } from "./response_B7AYJxDz.mjs";
import { t as settingsService } from "./settings.service_BYdxWeUz.mjs";
// src/server/modules/settings/settings.controller.ts
var settingsController = { async rentalRules(context) {
	const rules = await settingsService.getRentalRules();
	return ok(context, rules, { cacheControl: "public, max-age=60" });
} };
// src/pages/api/v1/rental-rules.ts
var rental_rules_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	GET: () => GET,
	prerender: () => false
});
/** Public business rules: rental length, extension fee, deposit, service areas. */
var GET = (context) => settingsController.rentalRules(context);
var ALL = methodNotAllowed(["GET"]);
// \0virtual:astro:page:src/pages/api/v1/rental-rules@_@ts
var page = () => rental_rules_exports;
export { page };
