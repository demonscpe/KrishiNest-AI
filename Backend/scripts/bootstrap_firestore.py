import argparse
from datetime import datetime, timezone

from google.api_core.exceptions import AlreadyExists

from app.core.config import get_settings
from app.core.errors import AppError
from app.core.firebase import ensure_database_writes_enabled, get_firebase_app, get_firestore_client
from app.core.roles import ROLE_DEFINITIONS

COLLECTION_MANIFEST = {
    "schema_version": 1,
    "collections": {
        "users": {
            "purpose": "Firebase Auth user profiles; documents are keyed by Firebase UID.",
            "created_by": "POST /api/v1/users/me",
        },
        "roles": {
            "purpose": "Server-managed role definitions and permissions.",
            "created_by": "bootstrap script",
        },
        "audit_logs": {
            "purpose": "Append-only user profile and administrative audit events.",
            "created_by": "backend services",
        },
        "nursery_members": {
            "purpose": "Tenant membership and nursery-scoped access.",
            "status": "planned",
        },
        "files": {
            "purpose": "Authorized Supabase object metadata.",
            "created_by": "file API",
        },
        "upload_sessions": {
            "purpose": "Short-lived file upload intents.",
            "created_by": "file API",
        },
    },
}


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Seed KrishiNest role definitions and Firestore schema metadata."
    )
    parser.add_argument(
        "--project-id",
        required=True,
        help="Expected Firebase project ID; the script aborts if credentials target another project.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Write missing seed documents. Without this flag, only validates the target.",
    )
    args = parser.parse_args()

    settings = get_settings()
    firebase_app = get_firebase_app(settings)
    if firebase_app.project_id != args.project_id:
        parser.error("The service-account project does not match --project-id.")

    if not args.apply:
        print("Firebase project verified. Dry run only; no Firestore documents were changed.")
        return

    try:
        ensure_database_writes_enabled()
        db = get_firestore_client()
        now = datetime.now(timezone.utc).isoformat()
        inserted = 0
        unchanged = 0

        documents = [
            (
                db.collection("roles").document(role_id),
                {"role_id": role_id, **definition, "created_at": now},
            )
            for role_id, definition in ROLE_DEFINITIONS.items()
        ]
        documents.append(
            (db.collection("system").document("collection_manifest"), COLLECTION_MANIFEST)
        )

        for document, contents in documents:
            try:
                document.create(contents)
                inserted += 1
            except AlreadyExists:
                unchanged += 1

    except AppError as exc:
        parser.error(exc.message)

    print(f"Firestore bootstrap complete: {inserted} inserted, {unchanged} already present.")


if __name__ == "__main__":
    main()
