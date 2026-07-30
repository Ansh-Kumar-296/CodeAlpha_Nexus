import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { io } from "socket.io-client";

import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();

  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] =
    useState([]);

  const userId = user?._id || user?.id;

  useEffect(() => {
    if (!userId) {
      setSocket(null);
      setOnlineUsers([]);
      return;
    }

    const newSocket = io(
      "http://localhost:5000",
      {
        transports: ["websocket", "polling"],
      }
    );

    newSocket.on("connect", () => {
      console.log(
        "Socket connected:",
        newSocket.id
      );

      newSocket.emit(
        "addUser",
        userId.toString()
      );
    });

    newSocket.on(
      "onlineUsers",
      (users) => {
        setOnlineUsers(
          Array.isArray(users) ? users : []
        );
      }
    );

    newSocket.on(
      "connect_error",
      (error) => {
        console.error(
          "Socket connection error:",
          error.message
        );
      }
    );

    setSocket(newSocket);

    return () => {
      newSocket.off("connect");
      newSocket.off("onlineUsers");
      newSocket.off("connect_error");
      newSocket.disconnect();

      setSocket(null);
      setOnlineUsers([]);
    };
  }, [userId]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error(
      "useSocket must be used inside SocketProvider"
    );
  }

  return context;
};