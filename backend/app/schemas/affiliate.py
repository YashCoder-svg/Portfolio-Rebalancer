from pydantic import BaseModel, HttpUrl


class AffiliateClickRequest(BaseModel):
    broker: str
    context: str | None = None
    destination_url: HttpUrl


class AffiliateClickResponse(BaseModel):
    redirect_url: HttpUrl
    tracked: bool
