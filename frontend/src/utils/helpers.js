export const detectCategory = (title, desc) => {
  const text = ((title || '') + ' ' + (desc || '')).toLowerCase();
  if (text.includes('vpn') || text.includes('wifi') || text.includes('network') || text.includes('dns') || text.includes('internet')) {
    return 'network';
  }
  if (text.includes('outlook') || text.includes('slack') || text.includes('teams') || text.includes('software') || text.includes('excel') || text.includes('app')) {
    return 'software';
  }
  if (text.includes('monitor') || text.includes('screen') || text.includes('printer') || text.includes('cable') || text.includes('keyboard') || text.includes('charger')) {
    return 'hardware';
  }
  if (text.includes('password') || text.includes('login') || text.includes('access') || text.includes('permission') || text.includes('account')) {
    return 'access';
  }
  if (text.includes('phishing') || text.includes('email') || text.includes('threat') || text.includes('virus') || text.includes('security') || text.includes('hack')) {
    return 'security';
  }
  return 'general';
};

export const BOOT_LINES = [
  '> connecting to supabase ... ok',
  '> spring-security context loaded',
  '> sqlite embedding indexes: sync',
  '> claude assistant bridge: ready',
  '> 5 agents online, system healthy',
];

export const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};
