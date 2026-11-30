/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** Set by src/middleware.ts for every /api request. */
    requestId: string;
    /** Request-scoped structured logger (includes requestId). */
    log: import("pino").Logger;
  }
}
