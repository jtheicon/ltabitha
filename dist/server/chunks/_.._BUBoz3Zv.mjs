import { t as __exportAll } from "./rolldown-runtime_D3KUYPsf.mjs";
import { n as NotFoundError } from "./errors_C7hi7ZM_.mjs";
// src/pages/api/[...path].ts
var ____path__exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	prerender: () => false
});
/** Any unknown /api/* path returns a JSON 404 in the standard error format. */
var ALL = ({ url }) => {
	throw new NotFoundError(`No API endpoint at ${url.pathname}.`);
};
// \0virtual:astro:page:src/pages/api/[...path]@_@ts
var page = () => ____path__exports;
export { page };
