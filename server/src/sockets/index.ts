import type { Server } from "socket.io";
import { verifyAuth } from "./middlewares/auth";
import { handleKanbanDisconnect, registerKanbanHandlers } from "./handlers/kanban_scaled";

export const initializeSocket = (io: Server) => {

    io.use(verifyAuth);

    io.on('connection', (socket) => {
        // some request handlers
        registerKanbanHandlers(socket, io);

        socket.on('disconnect', () => {
            handleKanbanDisconnect(socket, io);
        });
    });

}