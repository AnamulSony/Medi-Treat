from pydantic import BaseModel


class ProviderDocumentModel(BaseModel):
    provider_id: str
    document_type: str
    file_url: str
