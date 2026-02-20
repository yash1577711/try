import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
    runCalendarEditIntegrationTests,
    testCalendarEventEdit,
    testCalendarEventDelete
} from '../utils/calendarEditTest';

interface TestResult {
    success: boolean;
    message: string;
    [key: string]: any;
}

interface TestSuiteResult {
    testEventId: string;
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

const CalendarEditTest: React.FC = () => {
    const { toast } = useToast();
    const [isRunning, setIsRunning] = useState(false);
    const [testResults, setTestResults] = useState<TestSuiteResult | null>(null);
    const [testEventId, setTestEventId] = useState('');

    const runTests = async () => {
        if (!testEventId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a test event ID",
                variant: "destructive"
            });
            return;
        }

        setIsRunning(true);
        setTestResults(null);

        try {
            const results = await runCalendarEditIntegrationTests(testEventId);
            setTestResults(results);
            
            if (results.summary.failed === 0) {
                toast({
                    title: "Success",
                    description: "All tests passed! Calendar event editing is working correctly."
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
        if (!testEventId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a test event ID",
                variant: "destructive"
            });
            return;
        }

        setIsRunning(true);

        try {
            const result = await testFunction(testEventId);
            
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
                        Calendar Event Edit Test Suite
                    </CardTitle>
                    <p className="text-gray-600">
                        Test that calendar event editing and deletion works correctly
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Test Event ID
                            </label>
                            <input
                                type="text"
                                value={testEventId}
                                onChange={(e) => setTestEventId(e.target.value)}
                                placeholder="Enter event ID to test with"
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
                            onClick={() => runIndividualTest('Edit Test', testCalendarEventEdit)}
                            disabled={isRunning}
                            variant="outline"
                        >
                            Test Edit Event
                        </Button>
                        
                        <Button
                            onClick={() => runIndividualTest('Delete Test', testCalendarEventDelete)}
                            disabled={isRunning}
                            variant="outline"
                        >
                            Test Delete Event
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
                            <span>Event ID: {testResults.testEventId}</span>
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
                        <p>• You need to have at least one calendar event created</p>
                        <p>• Get the event ID from the browser's developer tools or database</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">2. Running Tests</h4>
                        <p>• Enter the event ID of an existing calendar event</p>
                        <p>• Click "Run All Tests" to execute the complete test suite</p>
                        <p>• Or run individual tests to check specific functionality</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">3. What the Tests Check</h4>
                        <p>• <strong>Edit Test:</strong> Updates an event and verifies the changes are saved</p>
                        <p>• <strong>Delete Test:</strong> Deletes an event and verifies it's removed</p>
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-900">4. Expected Results</h4>
                        <p>• All tests should pass if the edit functionality is working correctly</p>
                        <p>• Events should be successfully updated and deleted</p>
                        <p>• Changes should be reflected immediately in the calendar</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default CalendarEditTest;
