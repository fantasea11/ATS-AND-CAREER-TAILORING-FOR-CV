import io
from typing import BinaryIO

import pdfplumber
from pypdf import PdfReader


def extract_text_from_pdf(source: BinaryIO | bytes) -> str:
    if isinstance(source, bytes):
        data = source
    else:
        data = source.read()

    chunks: list[str] = []

    try:
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            for page in pdf.pages:
                text = page.extract_text() or ""
                if text.strip():
                    chunks.append(text.strip())
    except Exception:
        pass

    if chunks:
        return "\n\n".join(chunks)

    reader = PdfReader(io.BytesIO(data))
    for page in reader.pages:
        text = page.extract_text() or ""
        if text.strip():
            chunks.append(text.strip())

    return "\n\n".join(chunks)
