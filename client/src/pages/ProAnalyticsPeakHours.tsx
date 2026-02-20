import { ArrowLeft, Clock } from 'lucide-react';
import { useLocation } from 'wouter';

export default function ProAnalyticsPeakHours() {
  const [, setLocation] = useLocation();

  return (
    <div style={{ 
      position: 'relative',
      width: '1440px',
      minHeight: '100vh',
      background: '#FFFFFF',
      padding: '32px 120px'
    }}>
      {/* Header with Back button and Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '48px'
      }}>
        <button 
          onClick={() => setLocation('/dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            color: '#374151',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          <ArrowLeft style={{ width: '20px', height: '20px' }} />
        </button>
        
        <div>
          <h1 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '28px',
            lineHeight: '34px',
            color: '#111827',
            margin: '0',
            marginBottom: '4px'
          }}>
            Best Booking Times
          </h1>
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Based on actual client behavior analysis
          </p>
        </div>
      </div>

      {/* Top Row - Peak Activities */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '32px',
        marginBottom: '64px'
      }}>
        
        {/* Peak Views */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(34, 197, 94, 0.1)',
            color: '#059669',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '20px',
            marginBottom: '24px',
            fontFamily: 'Roboto'
          }}>
            Peak Views
          </div>
          
          <h3 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '20px',
            lineHeight: '24px',
            color: '#111827',
            margin: '0 0 16px 0'
          }}>
            Tuesday - Wednesday
          </h3>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock style={{ width: '16px', height: '16px', color: '#6B7280' }} />
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>1:00 PM</span>
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>4:00 PM</span>
          </div>
          
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Highest profile activity
          </p>
        </div>

        {/* Peak Bookings */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(236, 72, 153, 0.1)',
            color: '#BE185D',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '20px',
            marginBottom: '24px',
            fontFamily: 'Roboto'
          }}>
            Peak Bookings
          </div>
          
          <h3 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '20px',
            lineHeight: '24px',
            color: '#111827',
            margin: '0 0 16px 0'
          }}>
            Thursday - Friday
          </h3>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock style={{ width: '16px', height: '16px', color: '#6B7280' }} />
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>1:00 PM</span>
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>4:00 PM</span>
          </div>
          
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Most bookings confirmed
          </p>
        </div>

        {/* New Clients */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(34, 197, 94, 0.1)',
            color: '#059669',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '20px',
            marginBottom: '24px',
            fontFamily: 'Roboto'
          }}>
            New Clients
          </div>
          
          <h3 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '20px',
            lineHeight: '24px',
            color: '#111827',
            margin: '0 0 16px 0'
          }}>
            Saturday
          </h3>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock style={{ width: '16px', height: '16px', color: '#6B7280' }} />
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>11:00 AM</span>
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>2:00 PM</span>
          </div>
          
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Most new client activity
          </p>
        </div>
      </div>

      {/* Bottom Row - Low Activity */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '32px',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        
        {/* Low Activity */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(107, 114, 128, 0.1)',
            color: '#6B7280',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '20px',
            marginBottom: '24px',
            fontFamily: 'Roboto'
          }}>
            Low Activity
          </div>
          
          <h3 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '20px',
            lineHeight: '24px',
            color: '#111827',
            margin: '0 0 16px 0'
          }}>
            Monday Morning
          </h3>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock style={{ width: '16px', height: '16px', color: '#6B7280' }} />
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>1:00 AM</span>
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>4:00 PM</span>
          </div>
          
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Lowest activity observed
          </p>
        </div>

        {/* Minimal Activity */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '32px',
          border: '1px solid #E5E7EB',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(107, 114, 128, 0.1)',
            color: '#6B7280',
            fontSize: '14px',
            fontWeight: '500',
            padding: '6px 12px',
            borderRadius: '20px',
            marginBottom: '24px',
            fontFamily: 'Roboto'
          }}>
            Minimal Activity
          </div>
          
          <h3 style={{
            fontFamily: 'Roboto',
            fontWeight: '600',
            fontSize: '20px',
            lineHeight: '24px',
            color: '#111827',
            margin: '0 0 16px 0'
          }}>
            Sunday Evening
          </h3>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock style={{ width: '16px', height: '16px', color: '#6B7280' }} />
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>1:00 PM</span>
            <span style={{
              fontFamily: 'Roboto',
              fontSize: '16px',
              color: '#6B7280'
            }}>4:00 PM</span>
          </div>
          
          <p style={{
            fontFamily: 'Roboto',
            fontSize: '14px',
            lineHeight: '20px',
            color: '#6B7280',
            margin: '0'
          }}>
            Minimal engagement
          </p>
        </div>
      </div>
    </div>
  );
}