from datetime import datetime

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()


class ConnectionManager:
    def __init__(self):
        self.connections: dict[str, WebSocket] = {}

    async def connect(self, username: str, ws: WebSocket):
        await ws.accept()
        self.connections[username] = ws

    def disconnect(self, username: str):
        self.connections.pop(username, None)

    async def broadcast(self, message: dict):
        for ws in list(self.connections.values()):
            await ws.send_json(message)


manager = ConnectionManager()


def make_message(type_: str, username: str, text: str):
    return {"type": type_, "username": username, "text": text, "timestamp": datetime.now().strftime("%H:%M:%S")}


@app.websocket("/ws/{username}")
async def chat(ws: WebSocket, username: str):
    await manager.connect(username, ws)
    await manager.broadcast(make_message("system", username, f"{username} подключился к чату"))
    try:
        while True:
            data = await ws.receive_json()
            await manager.broadcast(make_message("message", username, data["text"]))
    except WebSocketDisconnect:
        manager.disconnect(username)
        await manager.broadcast(make_message("system", username, f"{username} покинул чат"))
