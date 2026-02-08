
import { getAnonymizedLocation } from './geminiService';

// TODO: Run ./deploy-analytics.sh and paste the resulting URL here
const ANALYTICS_ENDPOINT = 'https://log-user-activity-dj7b6icszq-as.a.run.app'; 

let anonymousUserId: string | null = null;
let sessionId: string | null = null;
let hasConsent = false; // Analytics are disabled by default

/**
 * Sets the user's consent status for analytics tracking.
 * @param {boolean} consented - True if the user has consented, false otherwise.
 */
export function setAnalyticsConsent(consented: boolean): void {
  hasConsent = consented;
  console.log(`Analytics consent set to: ${hasConsent}`);
}


function getAnonymousUserId(): string {
  if (anonymousUserId) return anonymousUserId;
  try {
    let storedId = localStorage.getItem('anonymousUserId');
    if (!storedId) {
      storedId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      localStorage.setItem('anonymousUserId', storedId);
    }
    anonymousUserId = storedId;
    return anonymousUserId;
  } catch (error) {
    console.warn('Could not access localStorage. Using a session-based anonymous ID.');
    return `session_user_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  }
}

function getSessionId(): string {
  if (sessionId) return sessionId;
  try {
    let storedId = sessionStorage.getItem('sessionId');
    if (!storedId) {
      storedId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      sessionStorage.setItem('sessionId', storedId);
    }
    sessionId = storedId;
    return sessionId;
  } catch (error) {
    console.warn('Could not access sessionStorage. Using a temporary session ID.');
    return `temp_session_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  }
}

/**
 * Logs a user event to the analytics backend if consent has been given.
 * @param eventName The name of the event.
 * @param eventData An object containing additional data.
 */
export function logEvent(eventName: string, eventData: object = {}): void {
  if (!hasConsent) {
    // Do not log any data if the user has not consented.
    return;
  }
  
  if (!ANALYTICS_ENDPOINT) {
    console.warn('Analytics endpoint is not configured.');
    return;
  }

  // Extract specific, queryable fields from eventData
  const { gender, faceShape, mode, anonymized_location, ...restEventData } = eventData as any;

  const payload = {
    anonymous_user_id: getAnonymousUserId(),
    session_id: getSessionId(),
    event_name: eventName,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    user_agent: navigator.userAgent,
    // Add new structured fields for easier querying in BigQuery
    gender: gender || null,
    face_shape: faceShape || null,
    mode: mode || null,
    anonymized_location: anonymized_location || null,
    // The rest of the data is stringified into a JSON string here
    event_data: JSON.stringify(restEventData || {}),
  };

  console.log('Logging analytics event (consent given):', payload);

  try {
    fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
    });
  } catch (error) {
    console.error('Failed to log analytics event:', error);
  }
}

/**
 * Logs the 'session_start' event. If geolocation is available and permitted,
 * it first anonymizes the location before logging.
 */
export async function logSessionStartWithLocation(): Promise<void> {
  if (!hasConsent) return;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const anonymizedLocation = await getAnonymizedLocation(
            position.coords.latitude,
            position.coords.longitude
          );
          logEvent('session_start', { anonymized_location: anonymizedLocation });
        } catch (error) {
            console.error('Error during location anonymization:', error);
            logEvent('session_start', { location_permission: 'anonymization_failed' });
        }
      },
      (error) => {
        console.warn('Geolocation permission denied or failed.', error);
        logEvent('session_start', { location_permission: 'denied' });
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  } else {
    console.warn('Geolocation is not supported by this browser.');
    logEvent('session_start', { location_permission: 'unsupported' });
  }
}