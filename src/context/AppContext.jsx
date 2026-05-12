import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

export const AppContext = createContext();

axios.defaults.withCredentials = true;

export const AppContextProvider = (props) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
    const [isLoggedin, setIsLoggedin] = useState(!!localStorage.getItem('isLoggedin'));
    const [userData, setUserData] = useState(JSON.parse(localStorage.getItem('userData')) || null);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (userData && userData._id) {
            const newSocket = io(backendUrl);
            setSocket(newSocket);

            // Emit join event so backend knows who this socket belongs to
            newSocket.emit('join', userData._id);

            return () => newSocket.close();
        } else {
            if (socket) {
                socket.close();
                setSocket(null);
            }
        }
    }, [userData, backendUrl]);

    const getAuthState = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/auth/is-auth');
            if (data.success) {
                setIsLoggedin(true);
                setUserData(data.user);
                localStorage.setItem('isLoggedin', 'true');
                localStorage.setItem('userData', JSON.stringify(data.user));
            } else {
                setIsLoggedin(false);
                setUserData(null);
                localStorage.removeItem('isLoggedin');
                localStorage.removeItem('userData');
            }
        } catch (error) {
            setIsLoggedin(false);
            setUserData(null);
            localStorage.removeItem('isLoggedin');
            localStorage.removeItem('userData');
            if (error.response?.status !== 401) {
                console.log(error.message);
            }
        }
    };

    const logout = async () => {
        try {
            const { data } = await axios.post(backendUrl + '/api/auth/logout');
            if (data.success) {
                setIsLoggedin(false);
                setUserData(null);
                localStorage.removeItem('isLoggedin');
                localStorage.removeItem('userData');
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    useEffect(() => {
        getAuthState();
    }, []);

    const value = {
        backendUrl,
        isLoggedin, setIsLoggedin,
        userData, setUserData,
        getAuthState,
        logout,
        socket
    };

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;
