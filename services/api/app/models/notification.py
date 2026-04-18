from pydantic import BaseModel


class NotificationModel(BaseModel):
    user_id: str
    title: str
    body: str
