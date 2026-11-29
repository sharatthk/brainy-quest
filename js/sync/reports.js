// ⚑ word reports (Learn words) on their way to the word list maintainer. Pure, unit tested.
// When cloud sync is on, each report is also written once to the shared, create-only `reports` collection
// (see firestore.rules): just the word, its list and the day. No names, ids or account details.

const LIMIT = 60;
const ok = v => typeof v === 'string' && v.length > 0 && v.length <= LIMIT;

// Reports in any profile that have not been shared yet: [{ profileId, key, doc }].
export function pendingReports(profiles = []) {
  const out = [];
  for (const p of profiles) {
    for (const [key, r] of Object.entries(p?.spelling?.reports || {})) {
      if (r.shared || !ok(r.w) || !ok(r.list) || !/^\d{4}-\d{2}-\d{2}$/.test(r.day || '')) continue;
      out.push({ profileId: p.id, key, doc: { kind: 'spelling', w: r.w, list: r.list, day: r.day } });
    }
  }
  return out;
}

// Marks the given reports as shared, so they are sent only once.
export function markShared(profiles, items) {
  for (const { profileId, key } of items) {
    const r = profiles.find(p => p.id === profileId)?.spelling?.reports?.[key];
    if (r) r.shared = true;
  }
}
