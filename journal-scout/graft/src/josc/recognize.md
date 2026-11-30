# src/josc/recognize.py

- find_doi · function · L17-L23 — def find_doi(text: str) -> Optional[str]
- guess_title · function · L26-L33 — def guess_title(text: str) -> Optional[str]
- recognize_document · function · L36-L44 — async def recognize_document( text: str, resolver: Callable[[str], Awaitable[Optional[Paper]]], ) -> Optional[Paper]
