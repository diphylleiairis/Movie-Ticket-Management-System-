// A complete live procedure and its supporting backend checks must both finish.
export function liveResult(id, entries, backendStatus, crashed = false) {
  const matches = entries.filter(test => test.name === id);
  if (matches.length !== 1) return 'Blocked';
  const test = matches[0];
  if (test.skipped) return 'Blocked';
  if (test.errs?.length || backendStatus === 'Fail') return 'Fail';
  if (crashed || backendStatus !== 'Pass') return 'Blocked';
  return 'Pass';
}
