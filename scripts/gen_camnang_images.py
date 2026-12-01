"""Ảnh cho bài Cẩm nang: hoạt hình kiểu meme (ai33 Nano Banana, chèn caption tiếng Việt) hoặc ảnh Pexels. Lưu webp vào public/cam-nang.
Dùng: AI33_API_KEY=... PEXELS_API_KEY=... python3 scripts/gen_camnang_images.py [slug ...] [--force]
"""
import concurrent.futures as cf, io, json, os, pathlib, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / "scripts/.image-jobs"
FONT = str(ROOT / "scripts/fonts/Mali-Bold.ttf")
AI33 = "https://api.ai33.pro"
STYLE = ("Funny meme-style cartoon illustration in the look of a classic 2D animated TV sitcom: bold clean black outlines, flat vibrant colors, "
         "expressive exaggerated faces, simple background. Original characters only, not any existing copyrighted character. "
         "Leave the bottom fifth of the image visually simple. Absolutely no text, letters, captions, logos or watermarks in the image. Scene: ")

def http(method, url, body=None, headers=None, timeout=120):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data, {"Content-Type": "application/json", "User-Agent": "idealab-camnang", **(headers or {})}, method=method)
    return urllib.request.urlopen(req, timeout=timeout).read()

def first_url(m):
    for k in ("image_urls", "images", "result_urls", "urls", "outputs"):
        v = m.get(k)
        if v:
            v = v[0]
            return v.get("url") if isinstance(v, dict) else v
    return m.get("image_url") or m.get("url")

def cartoon(scene):
    h = {"xi-api-key": os.environ["AI33_API_KEY"]}
    for i in range(5):
        try:
            t = json.loads(http("POST", f"{AI33}/v3/image", {"prompt": STYLE + scene, "resolution": "1K", "aspect_ratio": "16:9", "generations_count": 1}, h))
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 503):
                time.sleep(int(e.headers.get("Retry-After") or 15 * (i + 1))); continue
            raise RuntimeError(e.read()[:300])
    tid = t["task_id"]
    for _ in range(90):
        time.sleep(5)
        d = json.loads(http("GET", f"{AI33}/v1/task/{tid}", headers=h))
        if d["status"] == "done":
            url = first_url(d.get("metadata") or {})
            if not url:
                raise RuntimeError(f"no url in {json.dumps(d)[:500]}")
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "idealab-camnang"}), timeout=120).read()
        if d["status"] not in ("doing", "pending", "queued", "processing"):
            raise RuntimeError(f"ai33 task {tid}: {d.get('status')} {d.get('error_message')}")
    raise RuntimeError("ai33 timeout")

def pexels(query):
    q = urllib.parse.urlencode({"query": query, "orientation": "landscape", "per_page": 5})
    d = json.loads(http("GET", f"https://api.pexels.com/v1/search?{q}", headers={"Authorization": os.environ["PEXELS_API_KEY"]}))
    p = d["photos"][0]
    return urllib.request.urlopen(p["src"]["large2x"], timeout=120).read(), f"Ảnh: {p['photographer']} / Pexels", p["url"]

def caption(im, text):
    draw = ImageDraw.Draw(im)
    size = im.width // 18
    while size > 18:
        font = ImageFont.truetype(FONT, size)
        if draw.textlength(text, font=font) <= im.width * 0.92:
            break
        size -= 2
    w = draw.textlength(text, font=font)
    draw.text(((im.width - w) / 2, im.height - size * 1.6), text, font=font, fill="white", stroke_width=max(3, size // 10), stroke_fill="black")
    return im

def save(raw, rel, text=None):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    if text:
        im = caption(im, text)
    out = ROOT / "public" / rel.lstrip("/")
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=82)
    return im.width, im.height

def make(spec, rel):
    if spec.get("kind") == "photo" and spec.get("query"):
        raw, credit, url = pexels(spec["query"])
        w, h = save(raw, rel)
        return {"src": rel, "alt": spec["alt"], "width": w, "height": h, "credit": credit, "creditUrl": url}
    w, h = save(cartoon(spec["scene"]), rel, spec.get("caption"))
    return {"src": rel, "alt": spec["alt"], "width": w, "height": h}

def run(job, force):
    path = ROOT / "content/cam-nang" / job["group"] / f"{job['slug']}.json"
    e = json.load(open(path))
    if e.get("cover") and not force:
        return f"skip {job['slug']}"
    base = f"/cam-nang/{job['group']}/{job['slug']}"
    e["cover"] = make(job["cover"], f"{base}-cover.webp")
    used = set()
    for n, spec in enumerate(job["images"][:2], 1):
        idx = min(int(spec.get("section", n)), len(e["sections"]) - 1)
        if idx in used:
            idx = next(i for i in range(1, len(e["sections"])) if i not in used)
        used.add(idx)
        e["sections"][idx]["image"] = make(spec, f"{base}-{n}.webp")
    json.dump(e, open(path, "w"), ensure_ascii=False, indent=2)
    return f"ok {job['slug']}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    jobs = [json.load(open(p)) for p in sorted(JOBS.glob("*.json")) if not args or p.stem in args]
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda j: run(j, "--force" in sys.argv), jobs):
            print(r, flush=True)
