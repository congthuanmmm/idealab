"""Sinh ảnh bìa + 2 ảnh minh hoạ cho bài Cẩm nang bằng Vertex gemini-2.5-flash-image, lưu webp vào public/cam-nang.
Dùng: GOOGLE_VERTEX_SA_JSON='{...}' python3 scripts/gen_camnang_images.py [slug ...] [--force]
"""
import base64, concurrent.futures as cf, io, json, os, pathlib, sys, time, urllib.error, urllib.request
from PIL import Image
from google.oauth2 import service_account
import google.auth.transport.requests as gr

ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / "scripts/.image-jobs"
MODEL = os.environ.get("IMAGE_MODEL", "gemini-2.5-flash-image")
SA = json.loads(os.environ["GOOGLE_VERTEX_SA_JSON"])
cred = service_account.Credentials.from_service_account_info(SA, scopes=["https://www.googleapis.com/auth/cloud-platform"])
STYLE = " Editorial illustration for a Vietnamese tech blog about building apps with AI. Deep plum and violet ambient lighting, soft purple glow, clean modern composition, high detail, 16:9. Absolutely no text, letters, numbers, logos or watermarks."

def image(prompt):
    if not cred.valid:
        cred.refresh(gr.Request())
    url = f"https://aiplatform.googleapis.com/v1/projects/{SA['project_id']}/locations/global/publishers/google/models/{MODEL}:generateContent"
    body = {"contents": [{"role": "user", "parts": [{"text": prompt + STYLE}]}],
            "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "16:9"}}}
    for i in range(5):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {"Authorization": "Bearer " + cred.token, "Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=300))
            for p in d.get("candidates", [{}])[0].get("content", {}).get("parts", []):
                if "inlineData" in p:
                    return base64.b64decode(p["inlineData"]["data"])
            time.sleep(5)
            continue
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503):
                time.sleep(20 * (i + 1)); continue
            raise RuntimeError(e.read()[:300])
    raise RuntimeError("retries exhausted")

def save(raw, rel):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    out = ROOT / "public" / rel.lstrip("/")
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=80)
    return im.width, im.height

def run(job, force):
    entry_path = ROOT / "content/cam-nang" / job["group"] / f"{job['slug']}.json"
    e = json.load(open(entry_path))
    if e.get("cover") and not force:
        return f"skip {job['slug']}"
    base = f"/cam-nang/{job['group']}/{job['slug']}"
    w, h = save(image(job["cover"]["prompt"]), f"{base}-cover.webp")
    e["cover"] = {"src": f"{base}-cover.webp", "alt": job["cover"]["alt"], "width": w, "height": h, "credit": "Ảnh minh hoạ tạo bằng AI"}
    for n, im in enumerate(job["images"][:2], 1):
        idx = min(int(im["section"]), len(e["sections"]) - 1)
        if e["sections"][idx].get("image"):
            idx = next((i for i, s in enumerate(e["sections"]) if not s.get("image")), idx)
        w, h = save(image(im["prompt"]), f"{base}-{n}.webp")
        e["sections"][idx]["image"] = {"src": f"{base}-{n}.webp", "alt": im["alt"], "width": w, "height": h, "credit": "Ảnh minh hoạ tạo bằng AI"}
    json.dump(e, open(entry_path, "w"), ensure_ascii=False, indent=2)
    return f"ok {job['slug']}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    jobs = [json.load(open(p)) for p in sorted(JOBS.glob("*.json")) if not args or p.stem in args]
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda j: run(j, "--force" in sys.argv), jobs):
            print(r, flush=True)
