"""Header and footer images shown before and after every problem.

They personalize the output, for example with a course or university banner.
The same image files are used in the QTI package, the Learnosity JSON and the
PDFs; each is shown at the full width of the problem text.
"""
from __future__ import annotations

import base64
import struct
from dataclasses import dataclass
from pathlib import Path
from typing import Optional, Tuple

from .model import ConversionError

# The CSS width of a rendered problem image: the 160 mm text block plus the
# 4 pt preview border on each side, at 96 dpi (see ``render._render_document``).
TEXT_CSS_WIDTH = 616

_JPEG_SIZE_MARKERS = {
    0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF,
}


def _png_size(data: bytes) -> Optional[Tuple[int, int]]:
    if len(data) >= 24 and data[:8] == b"\x89PNG\r\n\x1a\n" and data[12:16] == b"IHDR":
        return struct.unpack(">II", data[16:24])
    return None


def _jpeg_size(data: bytes) -> Optional[Tuple[int, int]]:
    if data[:2] != b"\xff\xd8":
        return None
    position = 2
    while position + 4 <= len(data):
        if data[position] != 0xFF:
            return None
        marker = data[position + 1]
        if marker == 0xFF:
            position += 1
            continue
        if marker in (0x01, 0xD8) or 0xD0 <= marker <= 0xD7:
            position += 2
            continue
        (length,) = struct.unpack(">H", data[position + 2:position + 4])
        if marker in _JPEG_SIZE_MARKERS and position + 9 <= len(data):
            height, width = struct.unpack(">HH", data[position + 5:position + 9])
            return width, height
        position += 2 + length
    return None


@dataclass(frozen=True)
class FrameImage:
    """A PNG or JPEG file and its size in pixels."""

    path: Path
    pixel_width: int
    pixel_height: int
    mime: str
    suffix: str

    def css_size(self, width: int) -> Tuple[int, int]:
        """The display size when the image is ``width`` CSS pixels wide."""
        return width, max(1, round(width * self.pixel_height / self.pixel_width))

    def html(self, width: int = TEXT_CSS_WIDTH) -> str:
        """A paragraph with the image as a data URI, for Learnosity HTML."""
        encoded = base64.b64encode(self.path.read_bytes()).decode("ascii")
        css_width, css_height = self.css_size(width)
        return (
            f'<p><img src="data:{self.mime};base64,{encoded}" alt="" '
            f'width="{css_width}" height="{css_height}" '
            f'style="max-width:100%;height:auto"></p>'
        )


def load_frame_image(path: Path) -> FrameImage:
    """Read a header or footer image; only PNG and JPEG are accepted."""
    try:
        data = path.read_bytes()
    except OSError as error:
        raise ConversionError(f"Cannot read image {path}: {error}") from error
    size = _png_size(data)
    if size is not None:
        mime, suffix = "image/png", ".png"
    else:
        size = _jpeg_size(data)
        mime, suffix = "image/jpeg", ".jpg"
    if size is None:
        raise ConversionError(f"Header and footer images must be PNG or JPEG files: {path}")
    width, height = size
    if width <= 0 or height <= 0:
        raise ConversionError(f"Image has no size: {path}")
    return FrameImage(path, width, height, mime, suffix)


@dataclass(frozen=True)
class Frame:
    """The optional images before (header) and after (footer) every problem."""

    header: Optional[FrameImage] = None
    footer: Optional[FrameImage] = None

    @classmethod
    def load(cls, header: Optional[Path], footer: Optional[Path]) -> "Frame":
        return cls(
            load_frame_image(header) if header else None,
            load_frame_image(footer) if footer else None,
        )

    def images(self):
        """``(role, image)`` for each image given, header first."""
        return [
            (role, image)
            for role, image in (("header", self.header), ("footer", self.footer))
            if image is not None
        ]

    def asset_names(self):
        """The file names the images get in a package, e.g. ``header.png``."""
        return [f"{role}{image.suffix}" for role, image in self.images()]

    def html_around(self, html: str) -> str:
        """``html`` with the header before it and the footer after it."""
        before = self.header.html() if self.header else ""
        after = self.footer.html() if self.footer else ""
        return before + html + after


NO_FRAME = Frame()
