/** The local part of the email, reduced to unaccented letters and digits. */
export function usernameFrom(email: string): string {
  const local = email.split('@')[0] ?? '';
  // NFD splits accented letters, so only the accent is dropped.
  return (
    local
      .normalize('NFD')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'user'
  );
}
