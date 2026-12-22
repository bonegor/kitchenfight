/** A cross-origin player may expose an API without delegating permission to use it.
 * Asking a denied API can log a policy violation even if the caller catches its error. */
export function allowedInPlayer(name: 'screen-wake-lock' | 'gamepad'): boolean {
  type Policy = { allowsFeature(name: string): boolean; features?(): string[] };
  const doc = document as Document & { permissionsPolicy?: Policy; featurePolicy?: Policy };
  const policy = doc.permissionsPolicy ?? doc.featurePolicy;
  if (policy?.allowsFeature && (!policy.features || policy.features().includes(name))) {
    return policy.allowsFeature(name);
  }
  // Browsers without a permissions-policy query can still support controller input.
  return name === 'gamepad' || window.self === window.top;
}
