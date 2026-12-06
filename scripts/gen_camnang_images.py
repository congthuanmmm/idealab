"""Ảnh cho bài Cẩm nang: ảnh chụp màn hình thật trang công khai (Chrome headless) hoặc ảnh Pexels/Pixabay có credit. Lưu webp vào public/cam-nang-anh.
Phụ thuộc Python: Pillow. Chế độ --replan cần thêm google-auth và requests.
Dùng: PEXELS_API_KEY=... PIXABAY_API_KEY=... python3 scripts/gen_camnang_images.py [slug ...] [--force] [--replan]
--replan: hỏi lại Vertex kế hoạch ảnh từ nội dung bài (cần GOOGLE_VERTEX_SA_JSON).
"""
import concurrent.futures as cf, io, json, os, re, pathlib, shutil, subprocess, sys, tempfile, urllib.parse, urllib.request
from PIL import Image, ImageStat

ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / "scripts/.image-jobs"
UA = {"User-Agent": "Mozilla/5.0 idealab-camnang"}
PLAN = """Lên kế hoạch 3 ảnh (cover + 2 ảnh trong bài) cho bài viết tiếng Việt dưới đây. Ít nhất 1 ảnh là "screenshot" nếu chủ đề có công cụ/trang web công khai liên quan.
- kind "screenshot": url trang công khai có thật, ổn định, không cần đăng nhập, minh hoạ đúng section (docs chính thức, trang sản phẩm, directory...).
- kind "photo": query tiếng Anh 2-4 từ cụ thể cho Pexels/Pixabay, hợp section.
- caption: chú thích ngắn tiếng Việt. alt: mô tả ảnh tiếng Việt. section: index section (từ 0), không trùng nhau.
Trả JSON: {"cover":{"kind","url","query","caption","alt"},"images":[{"section","kind","url","query","caption","alt"}]}"""

def get(url, headers=None):
    return urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **(headers or {})}), timeout=120).read()

def pexels(query, skip):
    key = os.environ.get("PEXELS_API_KEY")
    if not key:
        return None
    q = urllib.parse.urlencode({"query": query, "orientation": "landscape", "per_page": 15})
    for p in json.loads(get(f"https://api.pexels.com/v1/search?{q}", {"Authorization": key}))["photos"]:
        if p["url"] not in skip and p["photographer"] not in skip:
            skip.add(p["photographer"])
            return get(p["src"]["large2x"]), f"Ảnh: {p['photographer']} / Pexels", p["url"]

def pixabay(query, skip):
    key = os.environ.get("PIXABAY_API_KEY")
    if not key:
        return None
    q = urllib.parse.urlencode({"key": key, "q": query, "image_type": "photo", "orientation": "horizontal", "per_page": 20, "safesearch": "true"})
    for h in json.loads(get(f"https://pixabay.com/api/?{q}"))["hits"]:
        if h["pageURL"] not in skip and h["user"] not in skip:
            skip.add(h["user"])
            return get(h["largeImageURL"]), f"Ảnh: {h['user']} / Pixabay", h["pageURL"]

def stock_photo(query, used, providers=(pexels, pixabay)):
    for search, term in [*((provider, query) for provider in providers), (pexels, " ".join(query.split()[:2]))]:
        try:
            result = search(term, used)
        except (OSError, ValueError, KeyError) as error:
            print(f"  {search.__name__}: {type(error).__name__}", flush=True)
            continue
        if result:
            return result
    raise RuntimeError("No suitable stock image. Check provider keys and the search query.")

def screenshot(url):
    chrome = os.environ.get("CHROME_PATH") or shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome and os.name == "nt":
        chrome = str(pathlib.Path(os.environ.get("ProgramFiles", "C:/Program Files")) / "Google/Chrome/Application/chrome.exe")
    if not chrome:
        raise RuntimeError("Chrome not found. Set CHROME_PATH.")
    with tempfile.TemporaryDirectory() as d:
        out = pathlib.Path(d) / "s.png"
        subprocess.run([chrome, "--headless=new", "--no-sandbox", "--hide-scrollbars", "--disable-gpu", f"--user-data-dir={d}/p",
                        "--window-size=1440,900", "--virtual-time-budget=8000", f"--screenshot={out}", url], capture_output=True, timeout=90, check=True)
        raw = out.read_bytes()
    im = Image.open(io.BytesIO(raw)).convert("L")
    if max(ImageStat.Stat(im).stddev) < 12:
        raise RuntimeError(f"blank screenshot {url}")
    return raw

def save(raw, rel):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    out = ROOT / "public" / rel.lstrip("/")
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=82)
    return im.width, im.height

FLOW = pathlib.Path(os.environ.get("FLOW_OUT", "/home/ubuntu/flow-out/gen"))
STYLES = [
    ("flat vector illustration with bold shapes", "teal and coral"),
    ("soft watercolor illustration with loose brush strokes", "warm peach and sage green"),
    ("3D clay render, cute claymation characters", "pastel mint and butter yellow"),
    ("retro 1980s comic book style with halftone dots", "red, cream and navy"),
    ("isometric 3D illustration, clean and detailed", "sky blue and orange"),
    ("paper cut-out collage illustration with layered paper", "mustard yellow and forest green"),
    ("hand-drawn doodle sketch with crayon texture", "black ink with bright yellow highlights"),
    ("16-bit pixel art scene", "vibrant neon pink and cyan on dark background"),
    ("mid-century modern poster illustration", "burnt orange, olive and beige"),
    ("Japanese anime style illustration", "fresh spring blue and cherry pink"),
    ("minimal line art with a single accent color", "charcoal lines on off-white with emerald green accent"),
    ("chunky cartoon meme comic style with thick outlines", "bright lime green and hot pink"),
]

def style_for(slug):
    cat = json.load(open(ROOT / "scripts/camnang-catalog.json", encoding="utf-8"))
    slugs = [e[0] for g in cat.values() for e in g]
    return STYLES[(slugs.index(slug) * 5) % len(STYLES)] if slug in slugs else STYLES[0]

def flow_prompt(slug, scene):
    st, pal = style_for(slug)
    return f"{st}, {pal} color palette, humorous and friendly mood, 16:9 composition. Scene: {scene} Absolutely no text, no letters, no words, no numbers, no logos."

def make(spec, rel, used):
    base = {"src": rel, "alt": spec["alt"]}
    if spec.get("caption"):
        base["caption"] = spec["caption"]
    if spec.get("kind") == "illustration":
        f = FLOW / (pathlib.Path(rel).stem + "-a")
        if f.exists():
            w, h = save(f.read_bytes(), rel)
            return {**base, "width": w, "height": h}
        print(f"  thiếu ảnh Flow {f.name}, dùng ảnh stock", flush=True)
    if spec.get("kind") == "screenshot" and spec.get("url"):
        try:
            w, h = save(screenshot(spec["url"]), rel)
            host = urllib.parse.urlparse(spec["url"]).netloc
            return {**base, "width": w, "height": h, "credit": f"Ảnh chụp màn hình: {host}", "creditUrl": spec["url"]}
        except Exception as e:
            print(f"  screenshot fail {spec['url']}: {e}", flush=True)
    query = spec.get("query") or spec["alt"]
    raw, credit, url = stock_photo(query, used)
    used.add(url)
    w, h = save(raw, rel)
    return {**base, "width": w, "height": h, "credit": credit, "creditUrl": url}

def replan(e):
    sys.path.insert(0, str(ROOT / "scripts"))
    from gen_camnang import call
    article = {"title": e["title"], "sections": [{"i": i, "heading": s["heading"], "text": " ".join(s.get("paragraphs", []))[:600]} for i, s in enumerate(e["sections"])]}
    d = json.loads(call(json.dumps(article, ensure_ascii=False), PLAN))
    return d[0] if isinstance(d, list) else d

def run(job, force, re_plan):
    path = ROOT / "content/cam-nang" / job["group"] / f"{job['slug']}.json"
    e = json.load(open(path, encoding="utf-8"))
    if e.get("cover") and not force and not re_plan:
        return f"skip {job['slug']}"
    if re_plan:
        job.update(replan(e))
        JOBS.mkdir(exist_ok=True)
        json.dump(job, open(JOBS / f"{job['slug']}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    for s in e["sections"]:
        s.pop("image", None)
    base = f"/cam-nang-anh/{job['group']}/{job['slug']}"
    used = set()
    e["cover"] = make(job["cover"], f"{base}-cover.webp", used)
    taken = set()
    for n, spec in enumerate(job["images"][:2], 1):
        idx = max(0, min(int(spec.get("section", n)), len(e["sections"]) - 1))
        if idx in taken:
            idx = next((i for i in range(len(e["sections"])) if i not in taken), None)
            if idx is None:
                break
        taken.add(idx)
        e["sections"][idx]["image"] = make(spec, f"{base}-{n}.webp", used)
    json.dump(e, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return f"ok {job['slug']}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    jobs = [json.load(open(p, encoding="utf-8")) for p in sorted(JOBS.glob("*.json")) if not args or p.stem in args]
    if "--replan" in sys.argv:
        have = {j["slug"] for j in jobs}
        jobs += [{"group": c.parent.name, "slug": c.stem, "cover": {}, "images": []}
                 for c in sorted((ROOT / "content/cam-nang").glob("*/*.json")) if c.stem not in have and (not args or c.stem in args)]
    if "--covers" in sys.argv:
        used = set()
        for j in jobs:
            path = ROOT / "content/cam-nang" / j["group"] / f"{j['slug']}.json"
            e = json.load(open(path, encoding="utf-8"))
            if e.get("cover", {}).get("creditUrl"): used.add(e["cover"]["creditUrl"])
        for n, j in enumerate(jobs):
            path = ROOT / "content/cam-nang" / j["group"] / f"{j['slug']}.json"
            e = json.load(open(path, encoding="utf-8"))
            q = j["cover"].get("query")
            if not q:
                print("skip cover (chưa có kế hoạch ảnh, chạy --replan trước)", j["slug"], flush=True)
                continue
            providers = (pixabay, pexels) if n % 3 == 2 else (pexels, pixabay)
            raw, credit, url = stock_photo(q, used, providers)
            used.add(url)
            rel = f"/cam-nang-anh/{j['group']}/{j['slug']}-cover.webp"
            w, h = save(raw, rel)
            e["cover"] = {"src": rel, "alt": j["cover"]["alt"], "caption": j["cover"]["caption"], "width": w, "height": h, "credit": credit, "creditUrl": url}
            json.dump(e, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            print("cover", j["slug"], credit, flush=True)
        sys.exit(0)
    if "--flow-jobs" in sys.argv:
        out = [{"name": f"{j['slug']}-{n}", "prompt": flow_prompt(j["slug"], sp["scene"])}
               for j in jobs for n, sp in enumerate(j["images"][:2], 1) if sp.get("kind") == "illustration" and sp.get("scene")
               and not (FLOW / f"{j['slug']}-{n}-a").exists()]
        json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
        sys.exit(0)
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda j: run(j, "--force" in sys.argv, "--replan" in sys.argv), jobs):
            print(r, flush=True)
