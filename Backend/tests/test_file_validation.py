import pytest

from app.core.config import get_settings
from app.core.errors import AppError
from app.modules.files.schemas import UploadIntentRequest
from app.modules.files.service import safe_file_name, validate_upload


def make_upload(**overrides) -> UploadIntentRequest:
    values = {
        "bucket": "seedling-images",
        "file_name": "plant photo.jpg",
        "content_type": "image/jpeg",
        "size_bytes": 1024,
    }
    values.update(overrides)
    return UploadIntentRequest(**values)


def test_valid_upload_is_accepted() -> None:
    validate_upload(make_upload())


@pytest.mark.parametrize(
    ("overrides", "expected_status"),
    [
        ({"bucket": "arbitrary-bucket"}, 422),
        ({"content_type": "application/x-executable"}, 415),
        ({"bucket": "nursery-images", "content_type": "application/pdf"}, 415),
        ({"size_bytes": 20 * 1024 * 1024}, 413),
    ],
)
def test_upload_rejects_unsupported_inputs(
    overrides: dict,
    expected_status: int,
) -> None:
    with pytest.raises(AppError) as error:
        validate_upload(make_upload(**overrides))

    assert error.value.status_code == expected_status


def test_file_name_cannot_escape_its_user_object_directory() -> None:
    assert safe_file_name(r"..\..\private folder\plant photo.jpg") == "plant_photo.jpg"


def test_file_name_rejects_empty_or_dot_only_names() -> None:
    with pytest.raises(AppError):
        safe_file_name("...")
