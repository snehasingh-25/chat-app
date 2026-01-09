import { WebSocketServer, WebSocket } from "ws";
const wss = new WebSocketServer({ port: 3000 });
let clientCount = 0;
let allSockets = [];
wss.on("connection", (socket) => {
    clientCount++;
    console.log("Client connected #" + clientCount);
    socket.on("message", (msg) => {
        const parsedMsg = JSON.parse(msg.toString());
        // When someone joins a room
        if (parsedMsg.type === "join") {
            allSockets.push({
                socket,
                room: parsedMsg.payload.roomId,
                name: parsedMsg.payload.name ?? "Anonymous",
            });
            console.log(`${parsedMsg.payload.name ?? "Anonymous"} joined room ${parsedMsg.payload.roomId}`);
        }
        // When someone sends a chat message
        if (parsedMsg.type === "chat") {
            const user = allSockets.find((x) => x.socket === socket);
            if (!user)
                return;
            const room = user.room;
            allSockets.forEach((x) => {
                if (x.room === room && x.socket !== socket) {
                    if (x.room === room) {
                        x.socket.send(JSON.stringify({
                            type: "chat",
                            from: user.name,
                            message: parsedMsg.payload.message,
                        }));
                    }
                }
            });
        }
    });
    socket.on("close", () => {
        clientCount--;
        // remove disconnected user
        allSockets = allSockets.filter((u) => u.socket !== socket);
        console.log("Client disconnected. Active clients: " + clientCount);
    });
});
//# sourceMappingURL=index.js.map