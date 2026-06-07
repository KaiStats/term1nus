/**
 * Centralized plan tier access checks.
 * Covers both current tier names (pawn, knight, queen) and legacy names (pro, agency, core).
 */

export function hasStripeAccess(planTier) {
  return ['knight', 'queen', 'pro', 'agency'].includes(planTier);
}

export function hasDiplomatAccess(planTier) {
  return ['knight', 'queen', 'pro', 'agency'].includes(planTier);
}

export function hasUnlimitedClassifications(planTier) {
  return ['queen', 'agency'].includes(planTier);
}