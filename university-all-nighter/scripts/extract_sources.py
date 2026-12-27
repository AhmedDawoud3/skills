"""Extract course material so nothing is missed.

Usage:  python -I extract_sources.py <input_folder> <out_dir> [--dpi 60]

For every PDF and PPTX in <input_folder>:
  - writes <out_dir>/<name>.txt with the text of each page/slide under "=== page N ===" markers
  - lists image-heavy pages (little text + images): their content is often a table, formula or
    figure that text extraction cannot see
  - (PDF only) renders those pages into contact sheets <out_dir>/sheets/<name>-K.png, 4 per sheet,
    so they can be viewed with the Read tool

Needs PyMuPDF (fitz) and Pillow for PDFs. PPTX is read with the standard library only.
"""
import io, os, re, sys, zipfile

def pptx_slides(path):
    z = zipfile.ZipFile(path)
    names = sorted((n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)),
                   key=lambda n: int(re.findall(r"\d+", n)[-1]))
    for n in names:
        xml = z.read(n).decode("utf-8", "ignore")
        text = "\n".join(re.findall(r"<a:t>([^<]*)</a:t>", xml))
        pics = len(re.findall(r"<p:pic>", xml))
        yield text, pics

def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    src, out = sys.argv[1], sys.argv[2]
    dpi = int(sys.argv[sys.argv.index("--dpi") + 1]) if "--dpi" in sys.argv else 60
    os.makedirs(os.path.join(out, "sheets"), exist_ok=True)
    sys.stdout.reconfigure(encoding="utf-8")
    files = sorted(f for f in os.listdir(src) if f.lower().endswith((".pdf", ".pptx")))
    if not files:
        print("No PDF or PPTX files in", src)
    for f in files:
        path, base = os.path.join(src, f), os.path.splitext(f)[0]
        heavy, chunks = [], []
        if f.lower().endswith(".pdf"):
            import fitz
            from PIL import Image
            doc = fitz.open(path)
            for i, page in enumerate(doc):
                t = page.get_text().strip()
                chunks.append(f"=== page {i+1} ===\n{t}")
                if page.get_images() and len(t) < 400:
                    heavy.append(i)
            for k in range(0, len(heavy), 4):
                ims = [Image.open(io.BytesIO(doc[i].get_pixmap(dpi=dpi).tobytes("png"))) for i in heavy[k:k+4]]
                w, h = max(i.width for i in ims), max(i.height for i in ims)
                sheet = Image.new("RGB", (w * 2, h * 2), "white")
                for j, im in enumerate(ims):
                    sheet.paste(im, ((j % 2) * w, (j // 2) * h))
                sheet.save(os.path.join(out, "sheets", f"{base}-{k//4+1}.png"))
            n_pages = len(doc)
        else:
            for i, (t, pics) in enumerate(pptx_slides(path)):
                chunks.append(f"=== page {i+1} ===\n{t}")
                if pics and len(t) < 400:
                    heavy.append(i)
            n_pages = len(chunks)
        with open(os.path.join(out, base + ".txt"), "w", encoding="utf-8") as fh:
            fh.write("\n\n".join(chunks))
        print(f"{f}: {n_pages} pages, {sum(len(c) for c in chunks)} chars; image-heavy pages: "
              + (", ".join(str(i + 1) for i in heavy) or "none"))
    print("Sheets in", os.path.join(out, "sheets"), "(PPTX image pages: open the original slides)")

if __name__ == "__main__":
    main()
