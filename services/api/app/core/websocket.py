class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[str, str] = {}

    def register(self, booking_id: str, connection_id: str) -> None:
        self.active_connections[booking_id] = connection_id

    def unregister(self, booking_id: str) -> None:
        self.active_connections.pop(booking_id, None)


connection_manager = ConnectionManager()
