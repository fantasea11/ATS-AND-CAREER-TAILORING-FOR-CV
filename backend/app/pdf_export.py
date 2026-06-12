import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

_playwright_ready = False


async def ensure_playwright_browser() -> None:
    global _playwright_ready
    if _playwright_ready:
        return
    try:
        from playwright.async_api import async_playwright as _  # noqa: F401
    except ImportError as exc:
        raise RuntimeError("Install playwright: pip install playwright") from exc
    _playwright_ready = True


async def html_to_pdf_bytes(html: str) -> bytes:
    await ensure_playwright_browser()
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            page = await browser.new_page()
            await page.set_content(html, wait_until="networkidle")
            pdf = await page.pdf(
                format="A4",
                print_background=True,
                margin={
                    "top": "0",
                    "right": "0",
                    "bottom": "0",
                    "left": "0",
                },
            )
            return pdf
        finally:
            await browser.close()


def html_to_pdf_sync(html: str) -> bytes:
    return asyncio.run(html_to_pdf_bytes(html))
