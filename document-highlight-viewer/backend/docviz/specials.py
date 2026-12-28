"""Special non-text fields that carry their own geometry (copied through, not text-matched)."""
from typing import Any


def is_barcode_hit(x: Any) -> bool:
    return isinstance(x, dict) and "value" in x and ("kind" in x or "polygon" in x)


def is_barcode_field_value(value: Any) -> bool:
    """A non-empty list of barcode/QR hits ``[{kind, value, page, polygon}]``."""
    return isinstance(value, list) and bool(value) and all(is_barcode_hit(x) for x in value)


def is_signature_field_value(value: Any) -> bool:
    """A signature object ``{present, signature_type?, page?, polygon?, image_base64?}``."""
    if not isinstance(value, dict) or "present" not in value:
        return False
    return "signature_type" in value or "image_base64" in value or "polygon" in value
