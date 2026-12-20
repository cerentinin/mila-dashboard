// Opens Mila's mail app. The data has no TA email addresses, so TA messages leave "to" empty
// rather than inventing one.
export function mailto({ to = '', subject = '', body = '' }) {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  return `mailto:${to}?${params.toString().replace(/\+/g, '%20')}`;
}
