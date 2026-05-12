import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { AppContext } from "./AppContext";
import { toast } from "react-hot-toast";

export const SocketContext = createContext();

export const SocketContextProvider = ({ children }) => {
    const { backendUrl, isLoggedin } = useContext(AppContext);
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [socketError, setSocketError] = useState(null);

    useEffect(() => {
        setSocketError(null);
        // Connect immediately — backend cookie middleware handles auth
        const newSocket = io(backendUrl, {
            withCredentials: true,
        });

        newSocket.on("connect", () => {
            console.log("Socket connected:", newSocket.id);
            setIsConnected(true);
            setSocketError(null);
        });

        newSocket.on("disconnect", () => {
            console.log("Socket disconnected");
            setIsConnected(false);
        });

        newSocket.on("connect_error", (err) => {
            console.warn("Socket auth/connection error:", err.message);
            setSocketError(err.message);
            setIsConnected(false);
        });

        // Global Notifications Listeners
        newSocket.on("new_donation_request", (data) => {
            toast.success("New donation request received!");
        });

        newSocket.on("request_accepted", (data) => {
            toast.success("Your donation has been accepted by the branch!");
        });

        newSocket.on("task-assigned", (data) => {
            toast.success("You have been assigned a new pickup task!");
        });

        newSocket.on("task_completed", (data) => {
            toast.success("Delivery confirmed by branch manager!");
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
            setSocket(null);
            setIsConnected(false);
        };
    }, [backendUrl, isLoggedin]); // Re-create socket when login status changes to ensure correct rooms are joined

    // Disconnect when user logs out
    useEffect(() => {
        if (!isLoggedin && socket && isConnected) {
            socket.disconnect();
        }
    }, [isLoggedin]);

    return (
        <SocketContext.Provider value={{ socket, isConnected, socketError }}>
            {children}
        </SocketContext.Provider>
    );
};
