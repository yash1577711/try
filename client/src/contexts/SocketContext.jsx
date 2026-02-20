import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import config from '../config/environment';

const SocketContext = createContext();

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user, isAuthenticated } = useSelector(state => state.auth);

    useEffect(() => {
        if (isAuthenticated && user?._id) {
            // Get the backend URL from configuration
            const backendUrl = config.backendUrl;
            
            // Initialize socket connection
            const newSocket = io(backendUrl, {
                query: {
                    userId: user._id
                },
                transports: ['polling', 'websocket'],
                timeout: 20000,
                forceNew: true,
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
                upgrade: true
            });

            newSocket.on('connect', () => {
                setIsConnected(true);
            });

            newSocket.on('disconnect', () => {
                setIsConnected(false);
            });

            newSocket.on('connect_error', (error) => {
                setIsConnected(false);
            });

            newSocket.on('error', (error) => {
            });

            // Listen for booking notifications
            newSocket.on('newBooking', (data) => {
                // This will be handled by the dashboard components
            });

            newSocket.on('bookingConfirmed', (data) => {
                // This will be handled by the client dashboard
            });

            setSocket(newSocket);

            return () => {
                newSocket.close();
            };
        } else {
            // Disconnect socket if user is not authenticated
            if (socket) {
                socket.close();
                setSocket(null);
                setIsConnected(false);
            }
        }
    }, [isAuthenticated, user?._id, user]);

    const value = {
        socket,
        isConnected
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};
