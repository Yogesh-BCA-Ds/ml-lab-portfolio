"""Neon Object Storage adapter (S3-compatible, server-side only)."""
import os
from urllib.parse import quote

from botocore.config import Config

PRIVATE_BUCKET = os.getenv("NEON_PRIVATE_BUCKET", "ml-lab-drafts")
PUBLIC_BUCKET = os.getenv("NEON_PUBLIC_BUCKET", "ml-lab-public")


def storage_enabled():
    required = [
        "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY",
        "AWS_ENDPOINT_URL_S3", "AWS_REGION",
    ]
    return all(os.getenv(name) for name in required)


def client():
    if not storage_enabled():
        raise RuntimeError("Neon Object Storage environment variables are incomplete.")
    import boto3
    return boto3.client(
        "s3",
        region_name=os.environ["AWS_REGION"],
        endpoint_url=os.environ["AWS_ENDPOINT_URL_S3"],
        aws_access_key_id=os.environ["AWS_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["AWS_SECRET_ACCESS_KEY"],
        config=Config(signature_version="s3v4", s3={"addressing_style": "path"}),
    )


def upload_bytes(bucket, key, content, content_type):
    client().put_object(
        Bucket=bucket,
        Key=key,
        Body=content,
        ContentType=content_type,
        CacheControl="public, max-age=3600" if bucket == PUBLIC_BUCKET else "private, no-store",
    )


def delete_object(bucket, key):
    if storage_enabled() and bucket and key:
        client().delete_object(Bucket=bucket, Key=key)


def move_object(source_bucket, destination_bucket, key):
    if source_bucket == destination_bucket:
        return
    s3 = client()
    s3.copy_object(
        Bucket=destination_bucket,
        Key=key,
        CopySource={"Bucket": source_bucket, "Key": key},
        MetadataDirective="COPY",
    )
    s3.delete_object(Bucket=source_bucket, Key=key)


def object_url(bucket, key):
    endpoint = os.environ["AWS_ENDPOINT_URL_S3"].rstrip("/")
    encoded_key = quote(key, safe="/")
    return "{}/{}/{}".format(endpoint, bucket, encoded_key)


def file_url(bucket, key, private=False):
    if bucket == PUBLIC_BUCKET and not private:
        return object_url(bucket, key)
    return client().generate_presigned_url(
        "get_object",
        Params={"Bucket": bucket, "Key": key},
        ExpiresIn=3600,
    )


def sync_project_visibility(project, make_public):
    """Move all tracked assets between private and public buckets."""
    destination = PUBLIC_BUCKET if make_public else PRIVATE_BUCKET
    notebook = project.get("notebook") or {}
    notebook_keys = [notebook.get(name) for name in ("htmlUrlKey", "downloadUrlKey", "ipynbUrlKey")]
    notebook_keys = list(set(key for key in notebook_keys if key))
    if notebook_keys:
        source = notebook.get("bucket") or PRIVATE_BUCKET
        if source != destination:
            for key in notebook_keys:
                move_object(source, destination, key)
            notebook["bucket"] = destination
    for image in project.get("visualizations") or []:
        key = image.get("key")
        source = image.get("bucket") or PRIVATE_BUCKET
        if key and source != destination:
            move_object(source, destination, key)
            image["bucket"] = destination


def delete_project_assets(project):
    notebook = project.get("notebook") or {}
    notebook_bucket = notebook.get("bucket") or PRIVATE_BUCKET
    for field in ("htmlUrlKey", "downloadUrlKey", "ipynbUrlKey"):
        key = notebook.get(field)
        if key:
            try:
                delete_object(notebook_bucket, key)
            except Exception:
                pass
    for image in project.get("visualizations") or []:
        if image.get("key"):
            try:
                delete_object(image.get("bucket") or PRIVATE_BUCKET, image.get("key"))
            except Exception:
                pass


def expose_project_urls(project, admin=False):
    """Return URLs appropriate to the caller without persisting expiring URLs."""
    result = dict(project)
    notebook = result.get("notebook")
    if isinstance(notebook, dict):
        notebook = dict(notebook)
        for field in ("htmlUrl", "downloadUrl", "ipynbUrl"):
            key = notebook.get(field + "Key")
            bucket = notebook.get(field + "Bucket") or notebook.get("bucket") or PRIVATE_BUCKET
            if key:
                notebook[field] = file_url(bucket, key, private=(bucket != PUBLIC_BUCKET))
        result["notebook"] = notebook
    visualizations = []
    for image in result.get("visualizations") or []:
        image = dict(image)
        if image.get("key"):
            bucket = image.get("bucket") or PRIVATE_BUCKET
            image["url"] = file_url(bucket, image["key"], private=(bucket != PUBLIC_BUCKET))
        visualizations.append(image)
    if "visualizations" in result:
        result["visualizations"] = visualizations
    return result


