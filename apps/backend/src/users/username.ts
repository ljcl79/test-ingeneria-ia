/** The local part of the email, reduced to letters and digits. */
export function usernameFrom(email: string): string {
  const local = email.split('@')[0] ?? '';
  return local.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
}
