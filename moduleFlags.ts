const allModuleIds = ['events','learning','work','marketplace','security'];
/** Comma-separated server-side feature flags. An explicitly empty ENABLED_MODULES disables every optional module. */
export function enabledModuleIds(env: NodeJS.ProcessEnv = process.env): string[] {
  if (Object.prototype.hasOwnProperty.call(env, 'ENABLED_MODULES')) {
    return String(env.ENABLED_MODULES ?? '').split(',').map((value) => value.trim()).filter(Boolean);
  }
  if (env.NODE_ENV === 'test') return [...allModuleIds];
  // Backwards-compatible local default for the preceding Events assignment.
  return env.FEATURE_EVENTS === 'false' ? [] : ['events'];
}
export function isModuleEnabled(id: string, env: NodeJS.ProcessEnv = process.env): boolean { return enabledModuleIds(env).includes(id); }
