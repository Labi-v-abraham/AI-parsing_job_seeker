import httpx
from app.core.config import settings
import logging

class JSearchService:
    def __init__(self):
        self.api_key = settings.RAPIDAPI_KEY
        self.base_url = "https://jsearch.p.rapidapi.com/search"
        self.headers = {
            "X-RapidAPI-Key": self.api_key,
            "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
        }

    async def search_jobs(self, query: str, page: int = 1, num_pages: int = 1):
        if not self.api_key:
            logging.warning("RAPIDAPI_KEY not set. Returning empty job list.")
            return []

        params = {
            "query": query,
            "page": str(page),
            "num_pages": str(num_pages),
            "date_posted": "all"
        }

        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(self.base_url, headers=self.headers, params=params, timeout=10.0)
                response.raise_for_status()
                data = response.json()
                return data.get("data", [])
            except Exception as e:
                logging.error(f"Error calling JSearch API: {str(e)}")
                return []

jsearch_service = JSearchService()
