// The one email rule, used by the form fields (as their pattern) and by the server.
// The excluded characters are the ones a mail library reads as a list or a display name,
// which could send the message to a different address than the one stored.
const PART = String.raw`[^@\s,;:<>\(\)\[\]\\"]+`;

export const EMAIL_PATTERN = `${PART}@${PART}\\.${PART}`;
