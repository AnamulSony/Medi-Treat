from pydantic import BaseModel, EmailStr


class PatientModel(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
