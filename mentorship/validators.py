from django.core.exceptions import ValidationError
from pathlib import Path

def validate_profile_image(value):
    if value.size > 2 * 1024 * 1024:
        raise ValidationError('Profile images must be at most 2 MiB.')
    position = value.tell()
    header = value.read(8)
    value.seek(position)
    suffix = Path(value.name).suffix.lower()
    if not ((suffix == '.png' and header == b'\x89PNG\r\n\x1a\n') or
            (suffix in {'.jpg', '.jpeg'} and header.startswith(b'\xff\xd8\xff'))):
        raise ValidationError('Upload a PNG or JPEG image. Other file types are not accepted.')
