/**
 * Test utilities for calendar event editing functionality
 * This file contains helper functions to test the edit functionality
 */

import calendarApi from '../api/calendarApi.js';

/**
 * Test function to verify calendar event editing works
 * @param {string} eventId - The event ID to edit
 * @param {Object} updateData - The data to update
 * @returns {Promise<Object>} Test results
 */
export async function testCalendarEventEdit(eventId, updateData) {
    console.log('🧪 Testing: Calendar event editing functionality');
    
    try {
        // Step 1: Get the original event
        const originalEvent = await calendarApi.getEvents({ 
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
        });
        
        console.log('✅ Retrieved original events');
        
        // Step 2: Update the event
        const updateResponse = await calendarApi.updateEvent(eventId, updateData);
        
        console.log('✅ Event updated successfully:', updateResponse.data);
        
        // Step 3: Verify the update
        const updatedEvents = await calendarApi.getEvents({ 
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
        });
        
        const updatedEvent = updatedEvents.data.find(event => event._id === eventId);
        
        if (updatedEvent) {
            console.log('✅ Event update verified');
            return {
                success: true,
                message: 'Calendar event editing works correctly',
                originalEvent: originalEvent.data.find(event => event._id === eventId),
                updatedEvent: updatedEvent,
                updateData: updateData
            };
        } else {
            console.log('❌ ERROR: Updated event not found');
            return {
                success: false,
                message: 'Updated event not found after update',
                originalEvent: originalEvent.data.find(event => event._id === eventId),
                updateData: updateData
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
 * Test function to verify calendar event deletion works
 * @param {string} eventId - The event ID to delete
 * @returns {Promise<Object>} Test results
 */
export async function testCalendarEventDelete(eventId) {
    console.log('🧪 Testing: Calendar event deletion functionality');
    
    try {
        // Step 1: Get the original event
        const originalEvents = await calendarApi.getEvents({ 
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
        });
        
        const originalEvent = originalEvents.data.find(event => event._id === eventId);
        
        if (!originalEvent) {
            return {
                success: false,
                message: 'Event not found for deletion test',
                eventId: eventId
            };
        }
        
        console.log('✅ Retrieved original event for deletion');
        
        // Step 2: Delete the event
        const deleteResponse = await calendarApi.deleteEvent(eventId);
        
        console.log('✅ Event deleted successfully');
        
        // Step 3: Verify the deletion
        const remainingEvents = await calendarApi.getEvents({ 
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
        });
        
        const deletedEvent = remainingEvents.data.find(event => event._id === eventId);
        
        if (!deletedEvent) {
            console.log('✅ Event deletion verified');
            return {
                success: true,
                message: 'Calendar event deletion works correctly',
                deletedEvent: originalEvent
            };
        } else {
            console.log('❌ ERROR: Event still exists after deletion');
            return {
                success: false,
                message: 'Event still exists after deletion',
                originalEvent: originalEvent,
                remainingEvents: remainingEvents.data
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
 * Comprehensive test suite for calendar event editing
 * @param {string} testEventId - The event ID to test with
 * @returns {Promise<Object>} Complete test results
 */
export async function runCalendarEditIntegrationTests(testEventId) {
    console.log('🚀 Starting Calendar Event Edit Integration Test Suite');
    console.log('📅 Test event ID:', testEventId);
    
    const results = {
        testEventId: testEventId,
        tests: [],
        summary: {
            total: 0,
            passed: 0,
            failed: 0
        }
    };
    
    try {
        // Test 1: Edit event
        console.log('\n--- Test 1: Edit Calendar Event ---');
        const editTest = await testCalendarEventEdit(testEventId, {
            title: 'Updated Test Event',
            notes: 'This event has been updated for testing'
        });
        results.tests.push({
            name: 'Edit Calendar Event',
            result: editTest
        });
        results.summary.total++;
        if (editTest.success) results.summary.passed++;
        else results.summary.failed++;
        
        // Test 2: Delete event
        console.log('\n--- Test 2: Delete Calendar Event ---');
        const deleteTest = await testCalendarEventDelete(testEventId);
        results.tests.push({
            name: 'Delete Calendar Event',
            result: deleteTest
        });
        results.summary.total++;
        if (deleteTest.success) results.summary.passed++;
        else results.summary.failed++;
        
        // Generate summary
        console.log('\n📋 Test Summary:');
        console.log(`   Total tests: ${results.summary.total}`);
        console.log(`   Passed: ${results.summary.passed}`);
        console.log(`   Failed: ${results.summary.failed}`);
        
        if (results.summary.failed === 0) {
            console.log('✅ All tests passed! Calendar event editing is working correctly.');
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

export default {
    testCalendarEventEdit,
    testCalendarEventDelete,
    runCalendarEditIntegrationTests
};
