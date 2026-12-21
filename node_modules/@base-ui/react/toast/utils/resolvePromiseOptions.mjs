export function resolvePromiseOptions(options, result) {
  const resolvedOptions = typeof options === 'function' ? options(result) : options;
  return typeof resolvedOptions === 'string' ? {
    description: resolvedOptions
  } : resolvedOptions;
}