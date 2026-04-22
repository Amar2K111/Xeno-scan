const toNullableString = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

const buildCandidateRows = (user) => {
  const metadata = user?.user_metadata ?? {};
  const email = toNullableString(user?.email);
  const fullName =
    toNullableString(metadata.full_name) ??
    toNullableString(metadata.name) ??
    toNullableString(metadata.user_name);
  const avatarUrl =
    toNullableString(metadata.avatar_url) ?? toNullableString(metadata.picture);

  // Try richer payload first, then progressively smaller fallbacks.
  return [
    { id: user.id, email, full_name: fullName, avatar_url: avatarUrl },
    { id: user.id, email, full_name: fullName },
    { id: user.id, email },
    { id: user.id },
  ];
};

const normalizeError = (error) =>
  error?.message || error?.details || error?.hint || String(error || "Unknown error");

export async function ensureUserProfileRow(supabase, user) {
  if (!supabase?.from) {
    return { ok: false, reason: "Invalid Supabase client" };
  }
  if (!user?.id) {
    return { ok: false, reason: "Missing authenticated user" };
  }

  const candidates = buildCandidateRows(user);
  let lastError = null;

  for (const row of candidates) {
    const { error } = await supabase.from("user_profiles").upsert(row, { onConflict: "id" });
    if (!error) return { ok: true };
    lastError = error;
  }

  return { ok: false, reason: normalizeError(lastError) };
}
