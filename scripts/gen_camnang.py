"""Sinh bài Cẩm nang Vibe Code từ tài liệu Build to Own (để ngoài repo).
Dùng: BTO_SRC=/path GOOGLE_VERTEX_SA_JSON='{...}' python3 scripts/gen_camnang.py [slug ...] [--force]
"""
import concurrent.futures as cf, datetime, json, os, pathlib, re, sys, time, urllib.request, urllib.error
from google.oauth2 import service_account
import google.auth.transport.requests as gr

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(os.environ.get("BTO_SRC", "/home/ubuntu/bto-src"))
MODEL = os.environ.get("LLM_MODEL", "gemini-3.1-pro-preview")
CAT = json.load(open(ROOT / "scripts/camnang-catalog.json"))
IDEAS = {p.stem: json.load(open(p))["title"] for p in (ROOT / "content/ideas").glob("*.json")}
VALID = [f"{g}/{s}" for g, items in CAT.items() for s, *_ in items]
SA = json.loads(os.environ["GOOGLE_VERTEX_SA_JSON"])
cred = service_account.Credentials.from_service_account_info(SA, scopes=["https://www.googleapis.com/auth/cloud-platform"])

SYSTEM = f"""Bạn là biên tập viên của IdeaLab, site tiếng Việt cho người tự làm app/SaaS bằng AI (vibe code).
Viết MỘT bài gốc bằng lời của IdeaLab, dựa trên kiến thức trong tài liệu nguồn (bài giảng chương trình Build to Own).
Quy tắc:
- Tiếng Việt tự nhiên, câu ngắn, rõ, thực chiến. Thuật ngữ tiếng Anh giữ nguyên (MCP, spec, API key...) và giải thích lần đầu.
- KHÔNG chép nguyên văn hay trích dẫn lời giảng. KHÔNG nêu tên người (giảng viên, học viên, khách mời) hay tên dự án học viên. Có thể nói "theo chương trình Build to Own".
- Không bịa số liệu. Chỉ dùng con số có trong nguồn hoặc kiến thức phổ biến chắc chắn đúng.
- Không dùng dấu gạch ngang dài (—).
- answer: 2-3 câu trả lời thẳng câu hỏi của tiêu đề (để AI trích dẫn).
- 4-6 sections, mỗi section 2-4 đoạn (mỗi đoạn 50-110 từ), có thể có bullets. Tổng 900-1500 từ.
- faq: 3-4 câu, mỗi câu trả lời 2-3 câu.
- related: 3-5 mục chọn trong danh sách hợp lệ: {", ".join(VALID)}
- ideas: 0-2 slug ngách IdeaLab thật sự liên quan, chọn trong: {json.dumps(IDEAS, ensure_ascii=False)}
- sources: 1-3 link tài liệu chính thức có thật của công cụ/khái niệm (vd https://modelcontextprotocol.io). Không thêm link Build to Own (hệ thống tự thêm).
- imagePrompts: 2 mô tả ảnh minh hoạ bằng tiếng Anh (không chữ trong ảnh), mỗi cái gắn với một section (index bắt đầu 0) kèm alt tiếng Việt.
Trả về JSON đúng schema: {{"title","description"(140-160 ký tự),"answer","sections":[{{"heading","paragraphs":[],"bullets":[]}}],"faq":[{{"q","a"}}],"related":[],"ideas":[],"sources":[{{"label","url"}}],"coverPrompt","coverAlt","imagePrompts":[{{"section","prompt","alt"}}]}}"""

def lesson_text(lid):
    b, l = lid.split("/")
    out = []
    nd = SRC / "noi-dung" / f"{b}__{l}.json"
    if nd.exists():
        d = json.load(open(nd))
        les = d["buoi"][0]["lessons"][0]
        out.append(f"# {les['title']}\n" + "\n".join(x.get("text", "") for x in les.get("blocks", [])))
    bg = SRC / "ban-ghi" / f"{b}__{l}.json"
    if bg.exists():
        try:
            out.append("## Bản ghi lời giảng\n" + " ".join(p["text"] for p in json.load(open(bg))["paras"]))
        except Exception:
            pass
    return "\n\n".join(out)

def call(prompt):
    if not cred.valid:
        cred.refresh(gr.Request())
    url = f"https://aiplatform.googleapis.com/v1/projects/{SA['project_id']}/locations/global/publishers/google/models/{MODEL}:generateContent"
    body = {"systemInstruction": {"parts": [{"text": SYSTEM}]}, "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "maxOutputTokens": 32768, "temperature": 0.7}}
    for i in range(5):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {"Authorization": "Bearer " + cred.token, "Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=600))
            return "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"] if not p.get("thought"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503):
                time.sleep(20 * (i + 1)); continue
            raise RuntimeError(e.read()[:300])
    raise RuntimeError("retries exhausted")

def check(d):
    errs = []
    words = sum(len(" ".join(s.get("paragraphs", []) + s.get("bullets", [])).split()) for s in d["sections"])
    if not 4 <= len(d["sections"]) <= 6: errs.append("cần 4-6 sections")
    if words < 800: errs.append(f"quá ngắn ({words} từ)")
    if not 3 <= len(d.get("faq", [])) <= 4: errs.append("cần 3-4 faq")
    bad = [r for r in d.get("related", []) if r not in VALID]
    if bad: errs.append(f"related sai: {bad}")
    if [i for i in d.get("ideas", []) if i not in IDEAS]: errs.append("ideas sai")
    if "—" in json.dumps(d, ensure_ascii=False): errs.append("có dấu —")
    if re.search(r"\bSơn\b|Piaz", json.dumps(d, ensure_ascii=False)): errs.append("có tên người")
    return errs

def gen(group, slug, title, lessons, force):
    out = ROOT / "content/cam-nang" / group / f"{slug}.json"
    if out.exists() and not force:
        return f"skip {slug}"
    src = "\n\n---\n\n".join(lesson_text(l) for l in lessons)[:350000]
    prompt = f"Nhóm: {group}\nslug: {slug}\nTiêu đề gợi ý: {title}\n\nTÀI LIỆU NGUỒN:\n{src}"
    for attempt in range(3):
        d = json.loads(call(prompt))
        if isinstance(d, list):
            d = d[0]
        errs = check(d)
        if not errs:
            break
        prompt += f"\n\nBản trước bị lỗi: {errs}. Viết lại cho đúng quy tắc."
    else:
        return f"FAIL {slug}: {errs}"
    d["related"] = [r for r in d["related"] if r != f"{group}/{slug}"]
    d["sources"] = d.get("sources", []) + [{"label": "Build to Own (chương trình học làm sản phẩm với AI)", "url": "https://build2own.dev"}]
    entry = {"status": "published", "title": d["title"], "description": d["description"], "answer": d["answer"],
             "updated": datetime.date.today().isoformat(), "sections": [{k: v for k, v in s.items() if v} for s in d["sections"]],
             "faq": d["faq"], "sources": d["sources"], "related": d["related"], "ideas": d.get("ideas", [])}
    out.parent.mkdir(parents=True, exist_ok=True)
    json.dump(entry, open(out, "w"), ensure_ascii=False, indent=2)
    jobs = ROOT / "scripts/.image-jobs"; jobs.mkdir(exist_ok=True)
    json.dump({"group": group, "slug": slug, "cover": {"prompt": d.get("coverPrompt"), "alt": d.get("coverAlt")}, "images": d.get("imagePrompts", [])}, open(jobs / f"{slug}.json", "w"), ensure_ascii=False, indent=2)
    return f"ok {slug}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    todo = [(g, s, t, ls) for g, items in CAT.items() for s, t, ls in items if not args or s in args]
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda x: gen(*x, force), todo):
            print(r, flush=True)
