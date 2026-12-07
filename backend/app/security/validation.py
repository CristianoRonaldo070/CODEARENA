from fastapi import HTTPException, status


def validate_no_null_bytes(text: str, field_name: str = "input") -> None:
    if "\x00" in text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid null byte detected in {field_name}.",
        )


def truncate_output(raw: bytes, max_bytes: int) -> str:
    if len(raw) <= max_bytes:
        return raw.decode("utf-8", errors="replace")
    clipped = raw[:max_bytes].decode("utf-8", errors="replace")
    return f"{clipped}\n... [output truncated at {max_bytes} bytes]"
