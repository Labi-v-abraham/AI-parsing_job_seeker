import boto3
from botocore.exceptions import ClientError
from app.core.config import settings
import logging

class StorageService:
    def __init__(self):
        self.s3 = boto3.client(
            "s3",
            endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
            aws_access_key_id=settings.MINIO_ACCESS_KEY,
            aws_secret_access_key=settings.MINIO_SECRET_KEY,
            region_name="us-east-1",
        )
        self.bucket = settings.MINIO_BUCKET
        self._ensure_bucket_exists()

    def _ensure_bucket_exists(self):
        try:
            self.s3.head_bucket(Bucket=self.bucket)
        except ClientError:
            self.s3.create_bucket(Bucket=self.bucket)

    def upload_file(self, file_content: bytes, file_name: str, content_type: str) -> str:
        s3_key = f"resumes/{file_name}"
        self.s3.put_object(
            Bucket=self.bucket,
            Key=s3_key,
            Body=file_content,
            ContentType=content_type
        )
        return s3_key

    def get_file(self, s3_key: str) -> bytes:
        response = self.s3.get_object(Bucket=self.bucket, Key=s3_key)
        return response["Body"].read()

    def delete_file(self, s3_key: str):
        self.s3.delete_object(Bucket=self.bucket, Key=s3_key)

storage_service = StorageService()
