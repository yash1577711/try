/**
 * Frontend test utilities for calendar-booking integration
 * This file contains helper functions to test the integration between
 * calendar events and booking availability
 */

import calendarApi from '../api/calendarApi.js';
import professionalCalendarApi from '../api/professionalCalendarApi.js';

/**
 * Test function to verify calendar events block booking availability
 * @param {string} professionalId - The professional's ID
 * @param {Date} testDate - The date to test
 * @returns {Promise<Object>} Test results
 */
export async function testCalendarEventBlocksBooking(professionalId, testDate) {
    console.log('🧪 Testing: Calendar event blocks booking availability');
    
    try {
        // Step 1: Create a blocked time event
        const blockedStartTime = new Date(testDate);
        blockedStartTime.setHours(14, 0, 0, 0); // 2 PM
        
        const blockedEndTime = new Date(testDate);
        blockedEndTime.setHours(16, 0, 0, 0); // 4 PM
        
        const blockedEvent = await calendarApi.createEvent({
            type: 'blocked',
            title: 'Test Blocked Time',
            startTime: blockedStartTime.toISOString(),
            endTime: blockedEndTime.toISOString(),
            notes: 'Test blocking event'
        });
        
        console.log('✅ Created blocked time event:', blockedEvent.data);
        
        // Step 2: Check availability for the same time slot
        const availabilityResponse = await professionalCalendarApi.getProfessionalAvailability(
            professionalId,
            testDate.toISOString().split('T')[0]
        );
        
        const availableSlots = availabilityResponse.data.availableSlots || [];
        const blockedTimeSlots = availableSlots.filter(slot => {
            const slotStart = new Date(slot.startTime);
            const slotEnd = new Date(slot.endTime);
            
            // Check if slot overlaps with blocked time (2-4 PM)
            return (slotStart < blockedEndTime && slotEnd > blockedStartTime);
        });
        
        console.log('📊 Availability check results:');
        console.log('   Total available slots:', availableSlots.length);
        console.log('   Slots during blocked time:', blockedTimeSlots.length);
        
        if (blockedTimeSlots.length === 0) {
            console.log('✅ CORRECT: Blocked time properly excluded from availability');
            return {
                success: true,
                message: 'Calendar event successfully blocks booking availability',
                blockedEvent: blockedEvent.data,
                availableSlots: availableSlots.length,
                blockedSlots: blockedTimeSlots.length
            };
        } else {
            console.log('❌ ERROR: Blocked time should not be available for booking');
            return {
                success: false,
                message: 'Calendar event did not block booking availability',
                blockedEvent: blockedEvent.data,
                availableSlots: availableSlots.length,
                blockedSlots: blockedTimeSlots.length
            };
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        return {
            success: false,
            message: 'Test failed with error: ' + error.message,
            error: error
        };
    }
}

/**
 * Test function to verify calendar appointment events block booking
 * @param {string} professionalId - The professional's ID
 * @param {Date} testDate - The date to test
 * @returns {Promise<Object>} Test results
 */
export async function testCalendarAppointmentBlocksBooking(professionalId, testDate) {
    console.log('🧪 Testing: Calendar appointment blocks booking availability');
    
    try {
        // Step 1: Create a calendar appointment event
        const appointmentStartTime = new Date(testDate);
        appointmentStartTime.setHours(13, 0, 0, 0); // 1 PM
        
        const appointmentEndTime = new Date(testDate);
        appointmentEndTime.setHours(14, 0, 0, 0); // 2 PM
        
        const appointmentEvent = await calendarApi.createEvent({
            type: 'appointment',
            clientName: 'Test Client',
            service: 'Test Service',
            startTime: appointmentStartTime.toISOString(),
            endTime: appointmentEndTime.toISOString(),
            notes: 'Test appointment event'
        });
        
        console.log('✅ Created calendar appointment event:', appointmentEvent.data);
        
        // Step 2: Check availability for the same time slot
        const availabilityResponse = await professionalCalendarApi.getProfessionalAvailability(
            professionalId,
            testDate.toISOString().split('T')[0]
        );
        
        const availableSlots = availabilityResponse.data.availableSlots || [];
        const appointmentTimeSlots = availableSlots.filter(slot => {
            const slotStart = new Date(slot.startTime);
            const slotEnd = new Date(slot.endTime);
            
            // Check if slot overlaps with appointment time (1-2 PM)
            return (slotStart < appointmentEndTime && slotEnd > appointmentStartTime);
        });
        
        console.log('📊 Availability check results:');
        console.log('   Total available slots:', availableSlots.length);
        console.log('   Slots during appointment time:', appointmentTimeSlots.length);
        
        if (appointmentTimeSlots.length === 0) {
            console.log('✅ CORRECT: Calendar appointment properly excluded from availability');
            return {
                success: true,
                message: 'Calendar appointment successfully blocks booking availability',
                appointmentEvent: appointmentEvent.data,
                availableSlots: availableSlots.length,
                appointmentSlots: appointmentTimeSlots.length
            };
        } else {
            console.log('❌ ERROR: Calendar appointment should not be available for booking');
            return {
                success: false,
                message: 'Calendar appointment did not block booking availability',
                appointmentEvent: appointmentEvent.data,
                availableSlots: availableSlots.length,
                appointmentSlots: appointmentTimeSlots.length
            };
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        return {
            success: false,
            message: 'Test failed with error: ' + error.message,
            error: error
        };
    }
}

/**
 * Test function to verify note events do not block booking
 * @param {string} professionalId - The professional's ID
 * @param {Date} testDate - The date to test
 * @returns {Promise<Object>} Test results
 */
export async function testNoteEventDoesNotBlockBooking(professionalId, testDate) {
    console.log('🧪 Testing: Note event does not block booking availability');
    
    try {
        // Step 1: Create a note event
        const noteEvent = await calendarApi.createEvent({
            type: 'note',
            note: 'Test note - should not block booking',
            notes: 'This is a test note'
        });
        
        console.log('✅ Created note event:', noteEvent.data);
        
        // Step 2: Check availability - should be unaffected
        const availabilityResponse = await professionalCalendarApi.getProfessionalAvailability(
            professionalId,
            testDate.toISOString().split('T')[0]
        );
        
        const availableSlots = availabilityResponse.data.availableSlots || [];
        
        console.log('📊 Availability check results:');
        console.log('   Total available slots:', availableSlots.length);
        
        // Note events should not affect availability
        if (availableSlots.length > 0) {
            console.log('✅ CORRECT: Note event does not block booking availability');
            return {
                success: true,
                message: 'Note event does not block booking availability',
                noteEvent: noteEvent.data,
                availableSlots: availableSlots.length
            };
        } else {
            console.log('❌ ERROR: Note event should not affect availability');
            return {
                success: false,
                message: 'Note event incorrectly blocked booking availability',
                noteEvent: noteEvent.data,
                availableSlots: availableSlots.length
            };
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        return {
            success: false,
            message: 'Test failed with error: ' + error.message,
            error: error
        };
    }
}

/**
 * Comprehensive test suite for calendar-booking integration
 * @param {string} professionalId - The professional's ID
 * @param {Date} testDate - The date to test (defaults to tomorrow)
 * @returns {Promise<Object>} Complete test results
 */
export async function runCalendarBookingIntegrationTests(professionalId, testDate = new Date(Date.now() + 24 * 60 * 60 * 1000)) {
    console.log('🚀 Starting Calendar-Booking Integration Test Suite');
    console.log('📅 Test date:', testDate.toDateString());
    console.log('👤 Professional ID:', professionalId);
    
    const results = {
        testDate: testDate.toISOString(),
        professionalId: professionalId,
        tests: [],
        summary: {
            total: 0,
            passed: 0,
            failed: 0
        }
    };
    
    try {
        // Test 1: Blocked time blocks booking
        console.log('\n--- Test 1: Blocked Time Blocks Booking ---');
        const blockedTest = await testCalendarEventBlocksBooking(professionalId, testDate);
        results.tests.push({
            name: 'Blocked Time Blocks Booking',
            result: blockedTest
        });
        results.summary.total++;
        if (blockedTest.success) results.summary.passed++;
        else results.summary.failed++;
        
        // Test 2: Calendar appointment blocks booking
        console.log('\n--- Test 2: Calendar Appointment Blocks Booking ---');
        const appointmentTest = await testCalendarAppointmentBlocksBooking(professionalId, testDate);
        results.tests.push({
            name: 'Calendar Appointment Blocks Booking',
            result: appointmentTest
        });
        results.summary.total++;
        if (appointmentTest.success) results.summary.passed++;
        else results.summary.failed++;
        
        // Test 3: Note does not block booking
        console.log('\n--- Test 3: Note Does Not Block Booking ---');
        const noteTest = await testNoteEventDoesNotBlockBooking(professionalId, testDate);
        results.tests.push({
            name: 'Note Does Not Block Booking',
            result: noteTest
        });
        results.summary.total++;
        if (noteTest.success) results.summary.passed++;
        else results.summary.failed++;
        
        // Generate summary
        console.log('\n📋 Test Summary:');
        console.log(`   Total tests: ${results.summary.total}`);
        console.log(`   Passed: ${results.summary.passed}`);
        console.log(`   Failed: ${results.summary.failed}`);
        
        if (results.summary.failed === 0) {
            console.log('✅ All tests passed! Calendar-booking integration is working correctly.');
        } else {
            console.log('❌ Some tests failed. Please check the implementation.');
        }
        
        return results;
        
    } catch (error) {
        console.error('❌ Test suite failed:', error);
        results.error = error.message;
        return results;
    }
}

/**
 * Helper function to clean up test events
 * @param {Array} eventIds - Array of event IDs to delete
 */
export async function cleanupTestEvents(eventIds) {
    console.log('🧹 Cleaning up test events...');
    
    for (const eventId of eventIds) {
        try {
            await calendarApi.deleteEvent(eventId);
            console.log(`✅ Deleted event: ${eventId}`);
        } catch (error) {
            console.error(`❌ Failed to delete event ${eventId}:`, error);
        }
    }
}

export default {
    testCalendarEventBlocksBooking,
    testCalendarAppointmentBlocksBooking,
    testNoteEventDoesNotBlockBooking,
    runCalendarBookingIntegrationTests,
    cleanupTestEvents
};
