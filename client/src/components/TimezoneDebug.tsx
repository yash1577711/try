import React, { useEffect, useState } from 'react';
import { getBrowserTimezone, formatTimeInTimezone } from '../utils/timeUtils';

/**
 * Debug component to show browser timezone information
 * Add this temporarily to any page to verify timezone detection
 */
export const TimezoneDebug: React.FC = () => {
  const [timezoneInfo, setTimezoneInfo] = useState<any>(null);

  useEffect(() => {
    const detectedTimezone = getBrowserTimezone();
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const offsetHours = Math.abs(offset / 60);
    const offsetSign = offset <= 0 ? '+' : '-';

    // Test with a known UTC time (14:00 UTC = 9:00 AM EST)
    const testUTC = new Date('2025-11-30T14:00:00.000Z');
    const formatted = formatTimeInTimezone(testUTC, detectedTimezone, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    // Direct Intl format for comparison
    const directFormat = new Intl.DateTimeFormat('en-US', {
      timeZone: detectedTimezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(testUTC);

    setTimezoneInfo({
      detectedTimezone,
      timezoneOffset: offset,
      offsetString: `UTC${offsetSign}${offsetHours}:${String(Math.abs(offset % 60)).padStart(2, '0')}`,
      currentLocalTime: now.toLocaleString(),
      currentUTCTime: now.toISOString(),
      testUTC: '2025-11-30T14:00:00.000Z',
      testFormatted: formatted,
      testDirectFormat: directFormat,
      expectedEST: '9:00 AM',
      expectedPST: '6:00 AM',
      expectedPKT: '7:00 PM',
    });
  }, []);

  if (!timezoneInfo) {
    return <div>Loading timezone info...</div>;
  }

  return (
    <div style={{ 
      padding: '20px', 
      margin: '20px', 
      border: '2px solid #ccc', 
      borderRadius: '8px',
      backgroundColor: '#f9f9f9',
      fontFamily: 'monospace'
    }}>
      <h3>🌍 Browser Timezone Information</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Detected Timezone:</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.detectedTimezone}</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Timezone Offset:</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.offsetString} ({timezoneInfo.timezoneOffset} minutes)</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Current Local Time:</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.currentLocalTime}</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Current UTC Time:</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.currentUTCTime}</td>
          </tr>
        </tbody>
      </table>
      
      <h4 style={{ marginTop: '20px' }}>🧪 Test Conversion (14:00 UTC):</h4>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>UTC Time:</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.testUTC}</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Formatted (via function):</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.testFormatted}</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Formatted (direct Intl):</td>
            <td style={{ padding: '8px' }}>{timezoneInfo.testDirectFormat}</td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Expected (if EST):</td>
            <td style={{ padding: '8px', color: timezoneInfo.testFormatted === timezoneInfo.expectedEST ? 'green' : 'red' }}>
              {timezoneInfo.expectedEST} {timezoneInfo.testFormatted === timezoneInfo.expectedEST ? '✅' : '❌'}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Expected (if PST):</td>
            <td style={{ padding: '8px', color: timezoneInfo.testFormatted === timezoneInfo.expectedPST ? 'green' : 'red' }}>
              {timezoneInfo.expectedPST} {timezoneInfo.testFormatted === timezoneInfo.expectedPST ? '✅' : '❌'}
            </td>
          </tr>
          <tr>
            <td style={{ padding: '8px', fontWeight: 'bold' }}>Expected (if PKT):</td>
            <td style={{ padding: '8px', color: timezoneInfo.testFormatted === timezoneInfo.expectedPKT ? 'green' : 'red' }}>
              {timezoneInfo.expectedPKT} {timezoneInfo.testFormatted === timezoneInfo.expectedPKT ? '✅' : '❌'}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

