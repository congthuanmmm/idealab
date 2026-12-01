"""Ảnh cho bài Cẩm nang: ảnh chụp màn hình thật trang công khai (Chrome headless) hoặc ảnh Pexels/Pixabay có credit. Lưu webp vào public/cam-nang.
Dùng: PEXELS_API_KEY=... PIXABAY_API_KEY=... python3 scripts/gen_camnang_images.py [slug ...] [--force] [--replan]
--replan: hỏi lại Vertex kế hoạch ảnh từ nội dung bài (cần GOOGLE_VERTEX_SA_JSON).
"""
import concurrent.futures as cf, io, json, os, pathlib, subprocess, sys, tempfile, urllib.parse, urllib.request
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
    q = urllib.parse.urlencode({"query": query, "orientation": "landscape", "per_page": 15})
    for p in json.loads(get(f"https://api.pexels.com/v1/search?{q}", {"Authorization": os.environ["PEXELS_API_KEY"]}))["photos"]:
        if p["url"] not in skip and p["photographer"] not in skip:
            skip.add(p["photographer"])
            return get(p["src"]["large2x"]), f"Ảnh: {p['photographer']} / Pexels", p["url"]

def pixabay(query, skip):
    q = urllib.parse.urlencode({"key": os.environ["PIXABAY_API_KEY"], "q": query, "image_type": "photo", "orientation": "horizontal", "per_page": 20, "safesearch": "true"})
    for h in json.loads(get(f"https://pixabay.com/api/?{q}"))["hits"]:
        if h["pageURL"] not in skip and h["user"] not in skip:
            skip.add(h["user"])
            return get(h["largeImageURL"]), f"Ảnh: {h['user']} / Pixabay", h["pageURL"]

def screenshot(url):
    with tempfile.TemporaryDirectory() as d:
        out = pathlib.Path(d) / "s.png"
        subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--hide-scrollbars", "--disable-gpu", f"--user-data-dir={d}/p",
                        "--window-size=1440,900", "--virtual-time-budget=8000", f"--screenshot={out}", url], capture_output=True, timeout=90)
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

def make(spec, rel, used):
    base = {"src": rel, "alt": spec["alt"]}
    if spec.get("caption"):
        base["caption"] = spec["caption"]
    if spec.get("kind") == "screenshot" and spec.get("url"):
        try:
            w, h = save(screenshot(spec["url"]), rel)
            host = urllib.parse.urlparse(spec["url"]).netloc
            return {**base, "width": w, "height": h, "credit": f"Ảnh chụp màn hình: {host}", "creditUrl": spec["url"]}
        except Exception as e:
            print(f"  screenshot fail {spec['url']}: {e}", flush=True)
    query = spec.get("query") or spec["alt"]
    hit = pexels(query, used) or pixabay(query, used) or pexels(" ".join(query.split()[:2]), used)
    raw, credit, url = hit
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
    e = json.load(open(path))
    if e.get("cover") and not force:
        return f"skip {job['slug']}"
    if re_plan:
        job.update(replan(e))
        json.dump(job, open(JOBS / f"{job['slug']}.json", "w"), ensure_ascii=False, indent=2)
    for s in e["sections"]:
        s.pop("image", None)
    base = f"/cam-nang/{job['group']}/{job['slug']}"
    used = set()
    e["cover"] = make(job["cover"], f"{base}-cover.webp", used)
    taken = set()
    for n, spec in enumerate(job["images"][:2], 1):
        idx = min(int(spec.get("section", n)), len(e["sections"]) - 1)
        if idx in taken:
            idx = next(i for i in range(1, len(e["sections"])) if i not in taken)
        taken.add(idx)
        e["sections"][idx]["image"] = make(spec, f"{base}-{n}.webp", used)
    json.dump(e, open(path, "w"), ensure_ascii=False, indent=2)
    return f"ok {job['slug']}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    jobs = [json.load(open(p)) for p in sorted(JOBS.glob("*.json")) if not args or p.stem in args]
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda j: run(j, "--force" in sys.argv, "--replan" in sys.argv), jobs):
            print(r, flush=True)
