
// Configuration for different rate-limited actions
const RATE_LIMIT_CONFIG = {
  // Allow 3 uploads in a 10-minute window
  upload: { limit: 3, windowMinutes: 10 },
  // Allow 5 regeneration requests in a 10-minute window
  regenerate: { limit: 5, windowMinutes: 10 },
};

type ActionType = keyof typeof RATE_LIMIT_CONFIG;

/**
 * Checks if an action is allowed based on its rate limit configuration.
 * It uses localStorage to track timestamps of actions.
 * **NOTE:** Rate limiting is automatically disabled in development environments (localhost/127.0.0.1) for easier testing.
 *
 * @param action The type of action to check (e.g., 'upload', 'regenerate').
 * @returns `true` if the action is allowed, `false` if it is rate-limited.
 */
export function attemptAction(action: ActionType): boolean {
  // --- Development Mode Check ---
  // If the hostname is localhost or 127.0.0.1, we assume it's a development environment
  // and disable the rate limiter to facilitate testing.
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isDevelopment) {
    console.log(`DEV MODE: Rate limiter bypassed for action: '${action}'`);
    return true;
  }
  // --- End of Development Mode Check ---

  const config = RATE_LIMIT_CONFIG[action];
  const key = `rateLimit_${action}`;

  try {
    const now = Date.now();
    // Retrieve past action timestamps from localStorage
    const records: number[] = JSON.parse(localStorage.getItem(key) || '[]');

    // Calculate the start of the current time window
    const windowStart = now - config.windowMinutes * 60 * 1000;
    
    // Filter out timestamps that are older than the time window
    const recentRecords = records.filter(timestamp => timestamp > windowStart);

    // If the number of recent actions is at or above the limit, deny the action
    if (recentRecords.length >= config.limit) {
      console.warn(`Rate limit exceeded for action: ${action}`);
      return false; // Deny action
    }

    // Add a new timestamp for the current action
    recentRecords.push(now);
    // Save the updated list of timestamps back to localStorage
    localStorage.setItem(key, JSON.stringify(recentRecords));
    
    return true; // Allow action

  } catch (error) {
    console.error("Error with rate limiter:", error);
    // If localStorage is unavailable or fails, default to allowing the action
    // to avoid blocking users due to browser issues.
    return true;
  }
}
