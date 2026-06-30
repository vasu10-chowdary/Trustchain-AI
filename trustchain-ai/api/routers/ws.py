"""WebSocket router for real-time agent pipeline updates."""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from agents import orchestrator

router = APIRouter(tags=["websocket"])


@router.websocket("/ws/{job_id}")
async def websocket_endpoint(websocket: WebSocket, job_id: str):
    await websocket.accept()
    orchestrator.register_ws(job_id, websocket)
    try:
        while True:
            # Keep connection alive; messages are pushed via broadcast()
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text('{"type":"pong"}')
    except WebSocketDisconnect:
        orchestrator.unregister_ws(job_id, websocket)
