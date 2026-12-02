"""Sinh bài Cẩm nang Vibe Code từ tài liệu Build to Own (để ngoài repo).
Phụ thuộc Python: google-auth, requests.
Dùng: BTO_SRC=/path GOOGLE_VERTEX_SA_JSON='{...}' python3 scripts/gen_camnang.py [slug ...] [--force]
"""
import concurrent.futures as cf, datetime, json, os, pathlib, re, sys, time, urllib.request, urllib.error
from google.oauth2 import service_account
import google.auth.transport.requests as gr

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(os.environ.get("BTO_SRC", "/home/ubuntu/bto-src"))
MODEL = os.environ.get("LLM_MODEL", "gemini-3.1-pro-preview")
CAT = json.load(open(ROOT / "scripts/camnang-catalog.json", encoding="utf-8"))
IDEAS = {p.stem: json.load(open(p, encoding="utf-8"))["title"] for p in (ROOT / "content/ideas").glob("*.json")}
VALID = [f"{g}/{s}" for g, items in CAT.items() for s, *_ in items]
SA = json.loads(os.environ["GOOGLE_VERTEX_SA_JSON"])
cred = service_account.Credentials.from_service_account_info(SA, scopes=["https://www.googleapis.com/auth/cloud-platform"])

SYSTEM = f"""Bạn là biên tập viên của IdeaLab, site tiếng Việt cho người tự làm app/SaaS bằng AI (vibe code).
Viết MỘT bài gốc về đúng chủ đề của tiêu đề. Tài liệu nguồn là bài giảng chương trình Build to Own: chỉ lấy phần kiến thức liên quan trực tiếp tới chủ đề, bỏ hết phần còn lại.
Quy tắc nội dung:
- Đi thẳng vào chủ đề ngay từ câu đầu. Mỗi section phải giúp người đọc hiểu hoặc làm được đúng chủ đề của tiêu đề. Không có section nào lạc đề, không mở bài vòng vo, không triết lý chung chung.
- Không viết theo trình tự buổi học. Không nhắc "buổi học", "bài giảng", "trong khóa", "giảng viên nói". Sắp xếp theo logic của chủ đề (khái niệm, cách hoạt động, cách làm, lỗi hay gặp, khi nào dùng).
- Ví dụ trong nguồn (ghi âm cuộc họp làm context cho AI, các case study cụ thể...) chỉ được dùng như một ví dụ minh hoạ ngắn khi thật sự hợp, tối đa 1 lần trong bài, không làm trục bài.
- Tiếng Việt tự nhiên, câu ngắn, rõ, thực chiến. Thuật ngữ tiếng Anh giữ nguyên và giải thích lần đầu.
- KHÔNG chép nguyên văn lời giảng. KHÔNG nêu tên người (giảng viên, học viên, khách mời) hay tên dự án học viên.
- Không bịa số liệu. Không dùng dấu gạch ngang dài (—).
- answer: 2-3 câu trả lời thẳng câu hỏi của tiêu đề (để Google/AI trích dẫn).
- 4-6 sections, mỗi section 2-4 đoạn (50-110 từ/đoạn), có thể có bullets. Tổng 900-1500 từ.
- faq: 3-4 câu hỏi sát chủ đề, mỗi câu trả lời 2-3 câu.
- related: 3-5 mục chọn trong danh sách hợp lệ: {", ".join(VALID)}
- ideas: 0-2 slug ngách IdeaLab thật sự liên quan, chọn trong: {json.dumps(IDEAS, ensure_ascii=False)}
- sources: 1-3 link tài liệu chính thức có thật (vd https://modelcontextprotocol.io). Không thêm link Build to Own.
Quy tắc ảnh (3 ảnh: cover + 2 ảnh trong bài):
- cover (thumbnail) BẮT BUỘC là ảnh thật: kind "photo" hoặc "screenshot", không dùng "illustration".
- kind "screenshot": chụp màn hình thật một trang công khai minh hoạ đúng section (trang docs chính thức, trang sản phẩm, trang directory...). url: link có thật, ổn định, không cần đăng nhập.
- kind "photo": ảnh chụp thật từ Pexels/Pixabay. query: từ khoá tiếng Anh 2-4 từ, cụ thể, hợp chủ đề (vd "developer laptop code", "team whiteboard planning").
- kind "illustration": ảnh minh hoạ vẽ, vui kiểu meme. scene: mô tả cảnh bằng tiếng Anh 1-2 câu, cụ thể, có nhân vật và hành động thể hiện đúng ý của section, không có chữ trong ảnh.
- 2 ảnh trong bài: ít nhất 1 ảnh "illustration"; ảnh còn lại là "screenshot" nếu section có công cụ/trang web công khai liên quan, nếu không thì "illustration".
- caption: chú thích ngắn tiếng Việt cho ảnh. alt: mô tả ảnh tiếng Việt.
Trả về JSON object: {{"title","description"(140-160 ký tự),"answer","sections":[{{"heading","paragraphs":[],"bullets":[]}}],"faq":[{{"q","a"}}],"related":[],"ideas":[],"sources":[{{"label","url"}}],"cover":{{"kind","url","query","caption","alt"}},"images":[{{"section"(index từ 0),"kind","url","query","scene","caption","alt"}}]}}"""

REVIEW = """Bạn là biên tập viên trưởng, khó tính, kiểm duyệt bài trước khi đăng lên IdeaLab. Đọc tiêu đề và bài (JSON). Chấm theo tiêu chí:
1. Bài đi thẳng vào chủ đề tiêu đề? Có section, đoạn, câu nào lạc đề hoặc không giúp hiểu chủ đề không? (lỗi nặng)
2. Có kể theo trình tự buổi học, nhắc buổi học/bài giảng/khóa học không? (lỗi nặng)
3. Ví dụ từ khóa học (ghi âm cuộc họp, case study...) có bị dùng quá 1 lần hoặc làm trục bài không? (lỗi nặng)
4. Thông tin kỹ thuật có sai, mơ hồ, bịa số liệu không?
5. answer có trả lời thẳng tiêu đề không? FAQ có sát chủ đề không?
6. Ảnh (url/query/caption) có hợp với section và chủ đề không? url screenshot có phải trang công khai có thật không?
7. Có nêu tên người, dấu —, câu sáo rỗng không?
Trả về JSON: {"pass": true/false, "score": 1-10, "issues": [{"where": "...", "problem": "...", "fix": "..."}]}. pass=true chỉ khi score >= 8 và không có lỗi nặng."""

def lesson_text(lid):
    b, l = lid.split("/")
    out = []
    nd = SRC / "noi-dung" / f"{b}__{l}.json"
    if nd.exists():
        d = json.load(open(nd, encoding="utf-8"))
        les = d["buoi"][0]["lessons"][0]
        out.append(f"# {les['title']}\n" + "\n".join(x.get("text", "") for x in les.get("blocks", [])))
    bg = SRC / "ban-ghi" / f"{b}__{l}.json"
    if bg.exists():
        try:
            out.append("## Bản ghi lời giảng\n" + " ".join(p["text"] for p in json.load(open(bg, encoding="utf-8"))["paras"]))
        except Exception:
            pass
    return "\n\n".join(out)

def call(prompt, system=None):
    if not cred.valid:
        cred.refresh(gr.Request())
    url = f"https://aiplatform.googleapis.com/v1/projects/{SA['project_id']}/locations/global/publishers/google/models/{MODEL}:generateContent"
    body = {"systemInstruction": {"parts": [{"text": system or SYSTEM}]}, "contents": [{"role": "user", "parts": [{"text": prompt}]}],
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
    if [x for x in d.get("sources", []) if not re.match(r"https?://", x.get("url", ""))]: errs.append("sources.url phải bắt đầu bằng https://")
    t = json.dumps(d, ensure_ascii=False)
    if re.search(r"\bSơn\b|Piaz", t): errs.append("có tên người")
    if re.search(r"buổi học|bài giảng|trong buổi|khóa học", t, re.I): errs.append("nhắc buổi học/khóa học")
    if not d.get("cover") or len(d.get("images", [])) < 2: errs.append("thiếu kế hoạch ảnh")
    elif d["cover"].get("kind") not in ("photo", "screenshot"): errs.append("cover phải là ảnh thật")
    elif not any(i.get("kind") == "illustration" and i.get("scene") for i in d["images"]): errs.append("cần ít nhất 1 ảnh illustration có scene")
    return errs

def gen(group, slug, title, lessons, force):
    out = ROOT / "content/cam-nang" / group / f"{slug}.json"
    if out.exists() and not force:
        return f"skip {slug}"
    src = "\n\n---\n\n".join(lesson_text(l) for l in lessons)[:350000]
    prompt = f"Nhóm: {group}\nslug: {slug}\nTiêu đề gợi ý: {title}\n\nTÀI LIỆU NGUỒN:\n{src}"
    review = None
    for attempt in range(4):
        d = json.loads(call(prompt))
        if isinstance(d, list):
            d = d[0]
        errs = check(d)
        if errs:
            prompt += f"\n\nBản trước bị lỗi: {errs}. Viết lại cho đúng quy tắc."
            continue
        review = json.loads(call(f"Tiêu đề: {title}\n\nBÀI:\n{json.dumps(d, ensure_ascii=False)}", REVIEW))
        if isinstance(review, list):
            review = review[0]
        (ROOT / "scripts/.reviews").mkdir(exist_ok=True)
        json.dump(review, open(ROOT / f"scripts/.reviews/{slug}-{attempt}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        if review.get("pass") and review.get("score", 0) >= 8:
            break
        prompt = f"Nhóm: {group}\nslug: {slug}\nTiêu đề gợi ý: {title}\n\nBẢN NHÁP:\n{json.dumps(d, ensure_ascii=False)}\n\nBIÊN TẬP VIÊN YÊU CẦU SỬA:\n{json.dumps(review.get('issues', []), ensure_ascii=False)}\n\nViết lại toàn bộ bài, sửa hết các lỗi trên, giữ đúng quy tắc.\n\nTÀI LIỆU NGUỒN:\n{src}"
    else:
        return f"FAIL {slug}: {errs or review}"
    d["related"] = [r for r in d["related"] if r != f"{group}/{slug}"]
    d["sources"] = d.get("sources", []) + [{"label": "Build to Own (chương trình học làm sản phẩm với AI)", "url": "https://build2own.dev"}]
    entry = {"status": "published", "title": d["title"], "description": d["description"], "answer": d["answer"],
             "updated": datetime.date.today().isoformat(), "sections": [{k: v for k, v in s.items() if v} for s in d["sections"]],
             "faq": d["faq"], "sources": d["sources"], "related": d["related"], "ideas": d.get("ideas", [])}
    out.parent.mkdir(parents=True, exist_ok=True)
    json.dump(entry, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    jobs = ROOT / "scripts/.image-jobs"; jobs.mkdir(exist_ok=True)
    json.dump({"group": group, "slug": slug, "cover": d["cover"], "images": d["images"]}, open(jobs / f"{slug}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return f"ok {slug} score={review.get('score')}"

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    todo = [(g, s, t, ls) for g, items in CAT.items() for s, t, ls in items if not args or s in args]
    with cf.ThreadPoolExecutor(3) as ex:
        for r in ex.map(lambda x: gen(*x, force), todo):
            print(r, flush=True)
