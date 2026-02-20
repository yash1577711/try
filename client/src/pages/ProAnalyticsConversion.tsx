import { ArrowLeft, Clock } from 'lucide-react';
import { useLocation } from 'wouter';

export default function ProAnalyticsConversion() {
  const [, setLocation] = useLocation();

  return (
    <div style={{ 
      position: 'relative',
      width: '1440px',
      height: '1432px',
      background: '#FFFFFF'
    }}>
      {/* Back button positioned like other pages */}
      <button 
        onClick={() => setLocation('/dashboard')}
        style={{
          position: 'absolute',
          left: '120px',
          top: '32px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          color: '#374151',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '500',
          zIndex: 10
        }}
      >
        <ArrowLeft style={{ width: '20px', height: '20px' }} />
        Back to Dashboard
      </button>

      {/* Page Title */}
      <div style={{
        position: 'absolute',
        left: '120px',
        top: '80px'
      }}>
        <h1 style={{
          fontFamily: 'Roboto',
          fontStyle: 'normal',
          fontWeight: '700',
          fontSize: '32px',
          lineHeight: '38px',
          color: '#111827',
          margin: '0',
          marginBottom: '8px'
        }}>
          Conversion Rate
        </h1>
        <p style={{
          fontFamily: 'Roboto',
          fontStyle: 'normal',
          fontWeight: '400',
          fontSize: '16px',
          lineHeight: '19px',
          color: '#6B7280',
          margin: '0'
        }}>
          Track how profile views convert to bookings
        </p>
      </div>

      {/* Frame 1261157840 - First Row */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '0px',
        gap: '32px',
        position: 'absolute',
        width: '752px',
        height: '184px',
        left: 'calc(50% - 752px/2)',
        top: '180px'
      }}>
        {/* Profile Views to Bookings Card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px',
          gap: '32px',
          width: '360px',
          height: '184px',
          background: '#FFFFFF',
          boxShadow: '0px 0px 15px rgba(255, 99, 233, 0.1)',
          borderRadius: '12px'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-end',
            padding: '0px',
            gap: '14px',
            width: '296px',
            height: '120px'
          }}>
            <div style={{
              width: '296px',
              height: '28px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '800',
              fontSize: '26px',
              lineHeight: '30px',
              display: 'flex',
              alignItems: 'center',
              color: 'rgba(0, 0, 0, 0.8)'
            }}>
              18%
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Profile views to bookings
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              18 bookings from 100 profile views
            </div>
          </div>
        </div>

        {/* Messages to Bookings Card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px',
          gap: '32px',
          width: '360px',
          height: '184px',
          background: '#FFFFFF',
          boxShadow: '0px 0px 15px rgba(255, 99, 233, 0.1)',
          borderRadius: '12px'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-end',
            padding: '0px',
            gap: '14px',
            width: '296px',
            height: '120px'
          }}>
            <div style={{
              width: '296px',
              height: '28px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '800',
              fontSize: '26px',
              lineHeight: '30px',
              display: 'flex',
              alignItems: 'center',
              color: 'rgba(0, 0, 0, 0.8)'
            }}>
              42%
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Messages to bookings
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              8 bookings from 19 client messages
            </div>
          </div>
        </div>
      </div>

      {/* Frame 1261157842 - Second Row */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '0px',
        gap: '32px',
        position: 'absolute',
        width: '752px',
        height: '184px',
        left: 'calc(50% - 752px/2)',
        top: '396px'
      }}>
        {/* Platform Average Card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px',
          gap: '32px',
          width: '360px',
          height: '184px',
          background: '#FFFFFF',
          boxShadow: '0px 0px 15px rgba(255, 99, 233, 0.1)',
          borderRadius: '12px'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-end',
            padding: '0px',
            gap: '14px',
            width: '296px',
            height: '120px'
          }}>
            <div style={{
              width: '296px',
              height: '28px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '800',
              fontSize: '26px',
              lineHeight: '30px',
              display: 'flex',
              alignItems: 'center',
              color: 'rgba(0, 0, 0, 0.8)'
            }}>
              24%
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Platform average
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Top performers reach 35%
            </div>
          </div>
        </div>

        {/* Response Time Card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px',
          gap: '32px',
          width: '360px',
          height: '184px',
          background: '#FFFFFF',
          boxShadow: '0px 0px 15px rgba(255, 99, 233, 0.1)',
          borderRadius: '12px'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-end',
            padding: '0px',
            gap: '14px',
            width: '296px',
            height: '120px'
          }}>
            <div style={{
              width: '296px',
              height: '28px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '800',
              fontSize: '26px',
              lineHeight: '30px',
              display: 'flex',
              alignItems: 'center',
              color: 'rgba(0, 0, 0, 0.8)'
            }}>
              2.1h
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Average response time
            </div>
            <div style={{
              width: '296px',
              height: '21px',
              fontFamily: 'Roboto',
              fontStyle: 'normal',
              fontWeight: '400',
              fontSize: '18px',
              lineHeight: '21px',
              display: 'flex',
              alignItems: 'center',
              opacity: '0.6'
            }}>
              Under 1 hour improves booking rate
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}