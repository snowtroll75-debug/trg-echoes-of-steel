/**
 * This book's containers (TRG Prime 3.721.132, R-0210; Graham, 30 December
 * 2026). What each holds, by name, as registerContainer takes it: see the top
 * of the core's module/containers.mjs. An older core has no such call, and
 * they are plain gear there.
 */
export const CONTAINERS = Object.freeze({
  // Never Ending Sawbones Satchel prints no limit: what is small enough goes in.
  "Never Ending Sawbones Satchel": { lbs: null, only: { label: "Small or Tiny items", size: "small" } },
  // "can hold a gallon of water"
  "Aquasteel Canteen": { amount: { label: "quarts", max: 4, step: 0.5 } }
});

export function registerContainers(api, moduleId) {
  for (const [name, spec] of Object.entries(CONTAINERS)) api.registerContainer?.(name, spec, moduleId);
}
