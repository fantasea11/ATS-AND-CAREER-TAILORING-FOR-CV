import sys
from backend.app.pdf_extract import extract_text_from_pdf

with open('/home/rama/Downloads/Umang.pdf', 'rb') as f:
    text1 = extract_text_from_pdf(f.read())
print("=== ORIGINAL (Umang.pdf) ===")
print(text1)
print("\n" + "="*50 + "\n")

with open('/home/rama/Downloads/CV Results/MASRULLAH_ATS (7).pdf', 'rb') as f:
    text2 = extract_text_from_pdf(f.read())
print("=== LATEST GENERATED (MASRULLAH_ATS (7).pdf) ===")
print(text2)
