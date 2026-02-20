import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
    runCalendarBookingIntegrationTests,
    testCalendarEventBlocksBooking,
    testCalendarAppointmentBlocksBooking,
    testNoteEventDoesNotBlockBooking,
    cleanupTestEvents
} from '../utils/calendarBookingTest';

interface TestResult {
    success: boolean;
    message: string;
    [key: string]: any;
}

interface TestSuiteResult {
    testDate: string;
    professionalId: string;
    tests: Array<{
        name: string;
        result: TestResult;
    }>;
    summary: {
        total: number;
        passed: number;
        failed: number;
    };
    error?: string;
}

const CalendarBookingTest: React.FC = () => {
    const { toast } = useToast();
    const [isRunning, setIsRunning] = useState(false);
    const [testResults, setTestResults] = useState<TestSuiteResult | null>(null);
    const [professionalId, setProfessionalId] = useState('');
    const [testDate, setTestDate] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000));

    const runTests = async () => {
        if (!professionalId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a professional ID",
                variant: "destructive"
            });
            return;
        }

        setIsRunning(true);
        setTestResults(null);

        try {
            const results = await runCalendarBookingIntegrationTests(professionalId, testDate);
            setTestResults(results);
            
            if (results.summary.failed === 0) {
                toast({
                    title: "Success",
                    description: "All tests passed! Calendar-booking integration is working correctly."
                });
            } else {
                toast({
                    title: "Warning",
                    description: `${results.summary.failed} test(s) failed. Please check the implementation.`,
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error('Test suite failed:', error);
            toast({
                title: "Error",
                description: `Test suite failed: ${error.message}`,
                variant: "destructive"
            });
        } finally {
            setIsRunning(false);
        }
    };

    const runIndividualTest = async (testName: string, testFunction: Function) => {
        if (!professionalId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a professional ID",
                variant: "destructive"
            });
            return;
        }

        setIsRunning(true);

        try {
            const result = await testFunction(professionalId, testDate);
            
            toast({
                title: result.success ? "Success" : "Failed",
                description: result.message,
                variant: result.success ? "default" : "destructive"
            });
        } catch (error) {
            console.error(`${testName} failed:`, error);
            toast({
                title: "Error",
                description: `${testName} failed: ${error.message}`,
                variant: "destructive"
            });
        } finally {
            setIsRunning(false);
        }
    };

    const getStatusIcon = (success: boolean) => {
        return success ? (
            <span className="text-green-600">✅</span>
        ) : (
            <span className="text-red-600">❌</span>
        );
    };

    const getStatusColor = (success: boolean) => {
        return success ? 'text-green-600' : 'text-red-600';
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900">
                        Calendar-Booking Integration Test Suite
                    </CardTitle>
                    <p className="text-gray-600">
                        Test that calendar events properly block booking availability
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Professional ID
                            </label>
                            <input
                                type="text"
                                value={professionalId}
                                onChange={(e) => setProfessionalId(e.target.value)}
                                placeholder="Enter professional ID"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Test Date
                            </label>
                            <input
                                type="date"
                                value={testDate.toISOString().split('T')[0]}
                                onChange={(e) => setTestDate(new Date(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            onClick={runTests}
                            disabled={isRunning}
                            className="bg-pink-600 hover:bg-pink-700 text-white"
                        >
                            {isRunning ? 'Running Tests...' : 'Run All Tests'}
                        </Button>
                        
                        <Button
                            onClick={() => runIndividualTest('Blocked Time Test', testCalendarEventBlocksBooking)}
                            disabled={isRunning}
                            variant="outline"
                        >
                            Test Blocked Time
                        </Button>
                        
                        <Button
                            onClick={() => runIndividualTest('Appointment Test', testCalendarAppointmentBlocksBooking)}
                            disabled={isRunning}
                            variant="outline"
                        >
                            Test Calendar Appointment
                        </Button>
                        
                        <Button
                            onClick={() => runIndividualTest('Note Test', testNoteEventDoesNotBlockBooking)}
                            disabled={isRunning}
                            variant="outline"
                        >
                            Test Note Event
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {testResults && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl font-bold text-gray-900">
                            Test Results
                        </CardTitle>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>Date: {new Date(testResults.testDate).toLocaleDateString()}</span>
                            <span>Professional: {testResults.professionalId}</span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Summary */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm">
                                        Total: <span className="font-medium">{testResults.summary.total}</span>
                                    </span>
                                    <span className="text-sm text-green-600">
                                        Passed: <span className="font-medium">{testResults.summary.passed}</span>
                                    </span>
                                    <span className="text-sm text-red-600">
                                        Failed: <span className="font-medium">{testResults.summary.failed}</span>
                                    </span>
                                </div>
                            </div>

                            {/* Individual Test Results */}
                            <div className="space-y-3">
                                {testResults.tests.map((test, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="font-medium text-gray-900">{test.name}</h4>
                                            {getStatusIcon(test.result.success)}
                                        </div>
                                        <p className={`text-sm ${getStatusColor(test.result.success)}`}>
                                            {test.result.message}
                                        </p>
                                        {test.result.error && (
                                            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                                                Error: {test.result.error}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {testResults.error && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <h4 className="font-medium text-red-900 mb-2">Test Suite Error</h4>
                                    <p className="text-sm text-red-700">{testResults.error}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Instructions */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-bold text-gray-900">
                        How to Use This Test Suite
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-600">
                    <div>
                        <h4 className="font-medium text-gray-900">1. Prerequisites</h4>
                        <p>• You need to be logged in as a professional</p>
                        <p>• The professional must have availability settings configured</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">2. Running Tests</h4>
                        <p>• Enter your professional ID (your user ID)</p>
                        <p>• Select a test date (defaults to tomorrow)</p>
                        <p>• Click "Run All Tests" to execute the complete test suite</p>
                        <p>• Or run individual tests to check specific functionality</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">3. What the Tests Check</h4>
                        <p>• <strong>Blocked Time Test:</strong> Creates a blocked time event and verifies it blocks booking availability</p>
                        <p>• <strong>Calendar Appointment Test:</strong> Creates a calendar appointment and verifies it blocks booking availability</p>
                        <p>• <strong>Note Test:</strong> Creates a note event and verifies it does NOT block booking availability</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">4. Expected Results</h4>
                        <p>• All tests should pass if the integration is working correctly</p>
                        <p>• Blocked time and calendar appointments should prevent booking during those times</p>
                        <p>• Notes should not affect booking availability</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default CalendarBookingTest;
