'use client';

import { 
    useState,
    useEffect,
    useRef,
    createContext,
    useContext, 
} from "react";
import io, { Socket } from "socket.io-client";
import { useAuth } from "@/app/contexts/AuthContext";

interface IServerWebsocketContext {
    socket: Socket | null;
    isConnected: boolean;
}

const ServerWebsocketContext = createContext<IServerWebsocketContext|undefined>(undefined);

interface ServerWebsocketProviderProps {
    children: React.ReactNode;
}

export const ServerWebsocketProvider : React.FC<ServerWebsocketProviderProps> = ({children}) => {
    const socketRef = useRef<Socket | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user, isAuthenticated } = useAuth();

    useEffect(() => {
        // Only connect if user is authenticated
        if (!isAuthenticated || !user) {
            return;
        }

        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001";
        const _socket = io(`${wsUrl}/ws`, {
            path: '/socket.io/',
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
            autoConnect: true,
            auth: (cb) => cb({ token: localStorage.getItem('token') }),
            forceNew: false
        });

        _socket.on('connect',  () => {
            console.log('✅ Connected to server websocket, Socket ID:', _socket.id);
            setIsConnected(true);
            
            // Subscribe to backtest updates for this user
            console.log('📡 Subscribing to backtest updates for user:', user.userId);
            _socket.emit('backtest:subscribe', { userId: user.userId });
        });

        _socket.on('disconnect', (reason) => {
            console.log('❌ Disconnected from server websocket, reason:', reason);
            setIsConnected(false);
        });

        _socket.on('reconnect', (attemptNumber) => {
            console.log('🔄 Reconnected after', attemptNumber, 'attempts');
            // Re-subscribe after reconnection
            _socket.emit('backtest:subscribe', { userId: user.userId });
        });

        _socket.on('reconnect_attempt', (attemptNumber) => {
            console.log('🔄 Attempting to reconnect...', attemptNumber);
        });

        _socket.on('backtest:subscribed', (data) => {
            console.log('✅ Subscribed to backtest updates:', data);
        });

        // Socket identity is fixed at handshake time, so an expired/missing token
        // leaves the socket unauthenticated. Reconnect (the auth callback re-reads
        // localStorage) at most once per distinct token value.
        let lastRetriedToken: string | null | undefined = undefined;
        const reconnectWithFreshToken = (reason: string): boolean => {
            const current = localStorage.getItem('token');
            if (lastRetriedToken === current) return false;
            lastRetriedToken = current;
            console.log(`🔄 Reconnecting websocket with current token (${reason})`);
            _socket.disconnect().connect();
            return true;
        };

        _socket.on('error', (error) => {
            console.error('❌ WebSocket error:', error);
            if (error?.message === 'Authentication required') {
                if (!reconnectWithFreshToken('authentication required')) {
                    console.warn(
                        '⚠️ Websocket authentication failed after retry; real-time backtest progress will not be delivered until you sign in again or the token refreshes.',
                    );
                }
            }
        });

        // Token refreshed elsewhere in the app (axios interceptor) or in another tab
        const onTokenRefreshed = () => {
            lastRetriedToken = undefined;
            reconnectWithFreshToken('token refreshed');
        };
        const onStorage = (e: StorageEvent) => {
            if (e.key === 'token') onTokenRefreshed();
        };
        window.addEventListener('auth:token-refreshed', onTokenRefreshed);
        window.addEventListener('storage', onStorage);

        _socket.on('connect_error', (error) => {
            console.error('❌ Connection error:', error.message);
        });

        // Store in ref and update state
        socketRef.current = _socket;
        // Use setTimeout to avoid synchronous setState in effect
        setTimeout(() => setSocket(_socket), 0);

        return () => {
            window.removeEventListener('auth:token-refreshed', onTokenRefreshed);
            window.removeEventListener('storage', onStorage);
            if (user) {
                _socket.emit('backtest:unsubscribe', { userId: user.userId });
            }
            _socket.disconnect();
            socketRef.current = null;
        }
    }, [isAuthenticated, user]);

    return (
        <ServerWebsocketContext.Provider value={{socket, isConnected}}>
            {children}
        </ServerWebsocketContext.Provider>
    )
}

export const useServerWebsocket = (): IServerWebsocketContext => {
    const context = useContext(ServerWebsocketContext);
    if (!context) {
        throw new Error('useServerWebsocket must be used within ServerWebsocketProvider');
    }
    return context;
}