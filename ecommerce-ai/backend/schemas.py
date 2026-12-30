from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)


class RecommendedProduct(BaseModel):
    product_id: int
    reason: str


class ChatResponse(BaseModel):
    reply: str
    recommended_products: list[RecommendedProduct] = Field(default_factory=list)
    status: str = "success"


class HealthResponse(BaseModel):
    status: str
    ai_configured: bool
