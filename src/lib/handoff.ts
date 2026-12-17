/**
 * The landing page hands a description to /workload through sessionStorage, never the URL,
 * so private workload details stay out of browser history, logs and referrers.
 */
export const HANDOFF_KEY = "costiq:handoff-description";
