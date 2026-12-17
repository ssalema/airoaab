/** Email address an OTP was sent to. Its owner recognises it; a stranger learns little. */
export function maskEmail(email = '') {
  const at = email.indexOf('@');
  return at > 0 ? `${email[0]}${'*'.repeat(Math.max(at - 1, 3))}${email.slice(at)}` : '';
}
