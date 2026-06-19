# -*- coding: utf-8 -*-
"""
로컬 문서 검색 도구 (읽기 전용)

- SEARCH_ROOTS 에 지정한 폴더를 재귀적으로 인덱싱한 뒤,
  검색어를 입력받아 파일명/경로/본문 미리보기를 출력합니다.
- 파일을 수정/이동/삭제하지 않습니다.

지원 확장자:
  .txt .md .csv         (텍스트로 직접 읽기)
  .docx                 (python-docx)
  .pptx                 (python-pptx)
  .xlsx .xlsm           (openpyxl, 셀 값만)
  .pdf                  (pdfminer.six)
  .hwpx                 (zip 내부 XML 텍스트 추출)
  .hwp                  (구형 바이너리 — 추출 불가, 0%로 진단됨)

설치:
  pip3 install python-docx python-pptx openpyxl pdfminer.six
"""

from __future__ import annotations

import os
import re
import sys
import json
import time
import zipfile
import hashlib
import platform
import subprocess
import traceback
from collections import defaultdict

# defusedxml 이 있으면 XXE/billion-laughs 방어가 되는 안전한 파서를 사용.
# 없으면 표준 ElementTree 로 폴백 (HWPX 처리만 위험 영역).
try:
    from defusedxml import ElementTree as ET  # type: ignore
    _XML_SAFE = True
except Exception:
    from xml.etree import ElementTree as ET  # type: ignore
    _XML_SAFE = False

# ---------------------------------------------------------------------------
# 선택적 의존성: 없으면 해당 확장자만 건너뛰고, 나머지는 동작합니다.
# ---------------------------------------------------------------------------
try:
    import docx  # python-docx
except Exception:
    docx = None

try:
    from pptx import Presentation  # python-pptx
except Exception:
    Presentation = None

try:
    from openpyxl import load_workbook
except Exception:
    load_workbook = None

try:
    from pdfminer.high_level import extract_text as pdf_extract_text
except Exception:
    pdf_extract_text = None


TEXT_EXTS = {".txt", ".md", ".csv", ".log"}
SUPPORTED_EXTS = TEXT_EXTS | {
    ".docx", ".pptx", ".xlsx", ".xlsm", ".pdf", ".hwpx", ".hwp",
}

PREVIEW_RADIUS = 60  # 검색어 앞뒤로 보여줄 글자 수
MAX_RESULTS = 30
MAX_FILE_BYTES = 50 * 1024 * 1024  # 50MB 초과 파일은 건너뜀


# ---------------------------------------------------------------------------
# 확장자별 본문 추출기
# ---------------------------------------------------------------------------

def _read_text_file(path: str) -> str:
    for enc in ("utf-8", "cp949", "euc-kr", "latin-1"):
        try:
            with open(path, "r", encoding=enc, errors="strict") as f:
                return f.read()
        except UnicodeDecodeError:
            continue
        except Exception:
            return ""
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    except Exception:
        return ""


def _read_docx(path: str) -> str:
    if docx is None:
        return ""
    d = docx.Document(path)
    parts = [p.text for p in d.paragraphs if p.text]
    for table in d.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text:
                    parts.append(cell.text)
    return "\n".join(parts)


def _read_pptx(path: str) -> str:
    if Presentation is None:
        return ""
    prs = Presentation(path)
    parts = []
    for slide in prs.slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                for para in shape.text_frame.paragraphs:
                    for run in para.runs:
                        if run.text:
                            parts.append(run.text)
    return "\n".join(parts)


def _read_xlsx(path: str) -> str:
    if load_workbook is None:
        return ""
    wb = load_workbook(path, read_only=True, data_only=True)
    parts = []
    for ws in wb.worksheets:
        parts.append(f"[Sheet] {ws.title}")
        for row in ws.iter_rows(values_only=True):
            for cell in row:
                if cell is None:
                    continue
                parts.append(str(cell))
    wb.close()
    return "\n".join(parts)


def _read_pdf(path: str) -> str:
    if pdf_extract_text is None:
        return ""
    return pdf_extract_text(path) or ""


_HWPX_TEXT_TAG = re.compile(r"\}t$")  # OWPML: {namespace}t 태그가 글자 노드


def _read_hwpx(path: str) -> str:
    parts = []
    with zipfile.ZipFile(path) as zf:
        section_names = [
            n for n in zf.namelist()
            if n.startswith("Contents/") and n.endswith(".xml")
        ]
        for name in section_names:
            try:
                with zf.open(name) as fp:
                    tree = ET.parse(fp)
            except Exception:
                continue
            for el in tree.iter():
                if _HWPX_TEXT_TAG.search(el.tag) and el.text:
                    parts.append(el.text)
    return "\n".join(parts)


def _read_hwp(path: str) -> str:
    # 구형 HWP(.hwp 바이너리)는 OLE 구조라 표준 라이브러리로는 추출이 어렵습니다.
    # 진단 표에서 0% 로 잡히도록 항상 빈 문자열을 반환합니다.
    return ""


EXTRACTORS = {
    ".docx": _read_docx,
    ".pptx": _read_pptx,
    ".xlsx": _read_xlsx,
    ".xlsm": _read_xlsx,
    ".pdf": _read_pdf,
    ".hwpx": _read_hwpx,
    ".hwp": _read_hwp,
}


def extract_text(path: str, ext: str) -> str:
    if ext in TEXT_EXTS:
        return _read_text_file(path)
    fn = EXTRACTORS.get(ext)
    if fn is None:
        return ""
    return fn(path)


# ---------------------------------------------------------------------------
# 인덱싱 + 진단
# ---------------------------------------------------------------------------

class IndexEntry:
    __slots__ = ("path", "ext", "text", "size", "mtime")

    def __init__(self, path: str, ext: str, text: str, size: int, mtime: float):
        self.path = path
        self.ext = ext
        self.text = text
        self.size = size
        self.mtime = mtime  # 파일 수정 시각 — 변경 감지에 사용


def iter_candidate_files(roots):
    for root in roots:
        if not os.path.isdir(root):
            print(f"  [경고] 폴더 없음: {root}")
            continue
        for dirpath, dirnames, filenames in os.walk(root):
            # 시스템/숨김 폴더 건너뛰기
            dirnames[:] = [
                d for d in dirnames
                if not d.startswith(".") and d.lower() not in {
                    "node_modules", "__pycache__", "$recycle.bin",
                    "system volume information",
                }
            ]
            for name in filenames:
                if name.startswith("~$"):
                    continue
                ext = os.path.splitext(name)[1].lower()
                if ext in SUPPORTED_EXTS:
                    yield os.path.join(dirpath, name), ext


def _shorten_path(path: str, max_len: int = 70) -> str:
    if len(path) <= max_len:
        return path
    keep = (max_len - 3) // 2
    return path[:keep] + "..." + path[-keep:]


# ---------------------------------------------------------------------------
# 인덱스 캐시 — 디스크에 저장해 두고 변경분만 다시 인덱싱
# ---------------------------------------------------------------------------

CACHE_VERSION = 2  # JSON 으로 바뀌어 v1(pickle) 캐시는 자동 폐기됨
CACHE_DIR = os.path.join(os.path.expanduser("~"), ".doc_search_cache")


def _cache_path_for(roots) -> str:
    """루트 폴더 조합별로 캐시 파일을 분리해 충돌을 피합니다."""
    key = "|".join(sorted(os.path.abspath(r) for r in roots))
    digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
    return os.path.join(CACHE_DIR, f"index_{digest}.json")


def load_cache(roots):
    """저장된 인덱스를 path→IndexEntry 딕셔너리로 돌려줍니다. 없으면 빈 dict.

    JSON 기반 캐시 — pickle 과 달리 임의 코드 실행 위험이 없습니다.
    """
    cache_file = _cache_path_for(roots)
    if not os.path.exists(cache_file):
        return {}
    try:
        with open(cache_file, "r", encoding="utf-8") as f:
            data = json.load(f)
        if data.get("version") != CACHE_VERSION:
            print("  (캐시 형식이 달라 새로 인덱싱합니다)")
            return {}
        result = {}
        for raw in data.get("entries", []):
            try:
                result[raw["path"]] = IndexEntry(
                    raw["path"], raw["ext"], raw["text"], raw["size"], raw["mtime"]
                )
            except (KeyError, TypeError):
                # 형식이 어긋난 항목은 조용히 건너뜀
                continue
        return result
    except Exception:
        print("  (캐시를 읽지 못해 새로 인덱싱합니다)")
        return {}


def save_cache(roots, entries_by_path):
    cache_file = _cache_path_for(roots)
    try:
        os.makedirs(CACHE_DIR, exist_ok=True)
        # 캐시에는 본문 평문이 들어가므로 본인 계정만 읽도록 권한을 최소화
        # (윈도우는 chmod 효과가 제한적이지만 유닉스에서는 0600 효과)
        payload = {
            "version": CACHE_VERSION,
            "entries": [
                {
                    "path": e.path,
                    "ext": e.ext,
                    "text": e.text,
                    "size": e.size,
                    "mtime": e.mtime,
                }
                for e in entries_by_path.values()
            ],
        }
        tmp = cache_file + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False)
        try:
            os.chmod(tmp, 0o600)
        except OSError:
            pass
        os.replace(tmp, cache_file)  # 원자적 저장 — 도중에 죽어도 손상 안 됨
    except Exception as e:
        print(f"  [경고] 캐시 저장 실패: {e}")


def build_index(roots):
    print("파일 목록 수집 중...")
    t_scan = time.time()
    candidates = list(iter_candidate_files(roots))
    total = len(candidates)
    print(f"  대상 파일 {total}개 발견 ({time.time() - t_scan:.1f}초)")

    if total == 0:
        return [], defaultdict(lambda: {"total": 0, "ok": 0, "fail": 0})

    # 기존 캐시 로드 — path → IndexEntry
    cached = load_cache(roots)
    if cached:
        print(f"  이전 인덱스에서 {len(cached)}개 파일 로드됨")

    # 현재 후보 파일들의 (size, mtime) 빠르게 수집해서 변경 판별
    current_paths = set()
    to_reindex = []  # (path, ext) 새로 추출해야 할 파일
    reusable = {}    # path → IndexEntry  캐시 그대로 재사용
    for path, ext in candidates:
        try:
            st = os.stat(path)
        except OSError:
            continue
        current_paths.add(path)
        prev = cached.get(path)
        if prev is not None and prev.size == st.st_size and prev.mtime == st.st_mtime:
            reusable[path] = prev  # 변경 없음 → 재사용
        else:
            to_reindex.append((path, ext, st.st_size, st.st_mtime))

    removed = set(cached.keys()) - current_paths
    if removed:
        print(f"  삭제된 파일 {len(removed)}개는 인덱스에서 제거")
    print(f"  재사용 {len(reusable)}개 / 새로 인덱싱 {len(to_reindex)}개")

    diag = defaultdict(lambda: {"total": 0, "ok": 0, "fail": 0})
    # 진단 표는 "이번 실행에서 본 전체 파일" 기준으로 채움 (재사용 포함)
    for path, ext in candidates:
        diag[ext]["total"] += 1
    for path, entry in reusable.items():
        if entry.text.strip():
            diag[entry.ext]["ok"] += 1
        else:
            diag[entry.ext]["fail"] += 1

    if not to_reindex:
        print("변경된 파일이 없습니다. 캐시만으로 검색 가능합니다.")
        entries = list(reusable.values())
        save_cache(roots, reusable)
        return entries, diag

    print("\n인덱싱 시작 (변경분만)...")
    start = time.time()
    SLOW_THRESHOLD = 3.0
    last_status_len = 0
    new_entries = {}

    n_new = len(to_reindex)
    for i, (path, ext, size, mtime) in enumerate(to_reindex, 1):
        status = f"  [{i}/{n_new}] {ext} {_shorten_path(path)}"
        sys.stdout.write("\r" + status.ljust(last_status_len))
        sys.stdout.flush()
        last_status_len = len(status)

        if size > MAX_FILE_BYTES:
            diag[ext]["fail"] += 1
            continue

        t_file = time.time()
        try:
            text = extract_text(path, ext)
        except Exception:
            text = ""
        file_elapsed = time.time() - t_file

        if text.strip():
            diag[ext]["ok"] += 1
        else:
            diag[ext]["fail"] += 1

        new_entries[path] = IndexEntry(path, ext, text, size, mtime)

        if file_elapsed >= SLOW_THRESHOLD:
            sys.stdout.write("\r" + " " * last_status_len + "\r")
            print(f"  (느림 {file_elapsed:.1f}초) {_shorten_path(path)}")
            last_status_len = 0

    sys.stdout.write("\r" + " " * last_status_len + "\r")
    sys.stdout.flush()

    # 캐시 갱신: 재사용분 + 새로 인덱싱한 것
    final_by_path = {**reusable, **new_entries}
    save_cache(roots, final_by_path)

    elapsed = time.time() - start
    print(f"인덱싱 완료: 신규/변경 {len(new_entries)}개, {elapsed:.1f}초 "
          f"(전체 {len(final_by_path)}개)")
    return list(final_by_path.values()), diag


def print_diagnostics(diag):
    if not diag:
        print("\n[추출 진단] 대상 파일이 없습니다.\n")
        return
    print("\n[추출 진단] 확장자별 본문 추출 성공률")
    print(f"  {'확장자':<8} {'개수':>6} {'성공':>6} {'실패':>6} {'성공률':>8}")
    print(f"  {'-'*8} {'-'*6} {'-'*6} {'-'*6} {'-'*8}")
    for ext in sorted(diag.keys()):
        s = diag[ext]
        total = s["total"]
        ok = s["ok"]
        fail = s["fail"]
        rate = (ok / total * 100) if total else 0.0
        print(f"  {ext:<8} {total:>6} {ok:>6} {fail:>6} {rate:>7.0f}%")
    print()


# ---------------------------------------------------------------------------
# 파일/폴더 열기 — OS 기본 프로그램으로
# ---------------------------------------------------------------------------

def open_file(path: str) -> tuple[bool, str]:
    """파일을 OS 기본 프로그램으로 엽니다. (성공여부, 메시지)."""
    if not os.path.exists(path):
        return False, "파일을 찾을 수 없습니다 (이동/삭제된 듯)"
    try:
        system = platform.system()
        if system == "Windows":
            os.startfile(path)  # type: ignore[attr-defined]
        elif system == "Darwin":
            subprocess.run(["open", path], check=False)
        else:
            subprocess.run(["xdg-open", path], check=False)
        return True, "열기 요청 완료"
    except Exception as e:
        return False, f"열기 실패: {e}"


def reveal_in_explorer(path: str) -> tuple[bool, str]:
    """파일이 있는 폴더를 탐색기에서 열고 해당 파일을 선택합니다."""
    if not os.path.exists(path):
        return False, "파일을 찾을 수 없습니다"
    try:
        system = platform.system()
        if system == "Windows":
            # /select 는 백슬래시 경로, 쉼표 뒤 공백 없이 따옴표로 감싸기
            subprocess.run(["explorer", f"/select,{os.path.normpath(path)}"], check=False)
        elif system == "Darwin":
            subprocess.run(["open", "-R", path], check=False)
        else:
            # 리눅스는 표준 "select" 기능이 없어 부모 폴더만 엶
            subprocess.run(["xdg-open", os.path.dirname(path)], check=False)
        return True, "탐색기 열기 완료"
    except Exception as e:
        return False, f"탐색기 열기 실패: {e}"


# ---------------------------------------------------------------------------
# 검색
# ---------------------------------------------------------------------------

def make_preview(text: str, query: str, radius: int = PREVIEW_RADIUS) -> str:
    lower_text = text.lower()
    lower_query = query.lower()
    idx = lower_text.find(lower_query)
    if idx < 0:
        return ""
    start = max(0, idx - radius)
    end = min(len(text), idx + len(query) + radius)
    snippet = text[start:end].replace("\n", " ").replace("\r", " ")
    snippet = re.sub(r"\s+", " ", snippet).strip()
    prefix = "..." if start > 0 else ""
    suffix = "..." if end < len(text) else ""
    return f"{prefix}{snippet}{suffix}"


def search(entries, query: str):
    if not query.strip():
        return []
    q_lower = query.lower()
    hits = []
    for e in entries:
        if not e.text:
            continue
        if q_lower in e.text.lower():
            hits.append(e)
    return hits


def run_search_loop(entries):
    print("검색어를 입력하세요. 엔터만 누르면 종료합니다.")
    while True:
        try:
            query = input("\n검색어: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if not query:
            break

        t0 = time.time()
        hits = search(entries, query)
        elapsed = time.time() - t0

        if not hits:
            print(f"  결과 없음 ({elapsed:.2f}초)")
            continue

        print(f"  {len(hits)}건 발견 ({elapsed:.2f}초)"
              + (f" — 상위 {MAX_RESULTS}건만 표시" if len(hits) > MAX_RESULTS else ""))
        for i, e in enumerate(hits[:MAX_RESULTS], 1):
            preview = make_preview(e.text, query)
            print(f"\n  [{i}] {os.path.basename(e.path)}")
            print(f"      경로: {e.path}")
            if preview:
                print(f"      미리보기: {preview}")


# ---------------------------------------------------------------------------
# 진입점
# ---------------------------------------------------------------------------

def check_optional_deps():
    missing = []
    if docx is None:
        missing.append("python-docx (.docx)")
    if Presentation is None:
        missing.append("python-pptx (.pptx)")
    if load_workbook is None:
        missing.append("openpyxl (.xlsx)")
    if pdf_extract_text is None:
        missing.append("pdfminer.six (.pdf)")
    if missing:
        print("[안내] 다음 패키지가 없어 해당 확장자는 건너뜁니다:")
        for m in missing:
            print(f"  - {m}")
        print("  설치: pip3 install python-docx python-pptx openpyxl pdfminer.six defusedxml\n")
    if not _XML_SAFE:
        print("[보안 안내] defusedxml 패키지가 없어 표준 XML 파서로 동작합니다.")
        print("  HWPX 처리 시 XXE 방어를 강화하려면: pip3 install defusedxml\n")


def prompt_search_roots():
    """사용자에게 검색할 폴더 경로를 입력받습니다. 여러 폴더 입력 가능 (빈 줄로 종료)."""
    print("검색할 폴더 경로를 입력하세요. 여러 개 입력하려면 한 줄에 하나씩.")
    print("입력을 마치려면 빈 줄에서 엔터를 누르세요.")
    print("(예시 - 맥: /Users/이름/Documents/업무   윈도우: C:\\Users\\이름\\Documents\\업무)")
    roots = []
    while True:
        try:
            line = input(f"폴더 {len(roots) + 1}: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if not line:
            if roots:
                break
            print("  최소 한 개의 폴더는 입력해야 합니다.")
            continue
        # 따옴표로 감싼 경로 처리 (윈도우 탐색기에서 복사 시 따옴표 포함되는 경우)
        if (line.startswith('"') and line.endswith('"')) or \
           (line.startswith("'") and line.endswith("'")):
            line = line[1:-1]
        if not os.path.isdir(line):
            print(f"  [경고] 폴더를 찾을 수 없습니다: {line}")
            print(f"          (그래도 추가하려면 다시 입력하세요. 잘못 입력했다면 새 경로를 입력하세요.)")
            continue
        roots.append(line)
        print(f"  추가됨: {line}")
    return roots


def main_cli():
    """콘솔(CLI) 모드 — 기존 동작 유지."""
    check_optional_deps()

    valid_roots = [r for r in SEARCH_ROOTS if r]
    if not valid_roots:
        valid_roots = prompt_search_roots()
        if not valid_roots:
            print("[오류] 검색할 폴더가 지정되지 않았습니다. 종료합니다.")
            sys.exit(1)
        print()

    print("검색 대상 폴더:")
    for r in valid_roots:
        print(f"  - {r}")
    print()

    try:
        entries, diag = build_index(valid_roots)
    except Exception:
        print("[오류] 인덱싱 중 예외가 발생했습니다.")
        traceback.print_exc()
        sys.exit(1)

    print_diagnostics(diag)
    run_search_loop(entries)
    print("종료합니다.")


# ---------------------------------------------------------------------------
# GUI 모드 (tkinter)
# ---------------------------------------------------------------------------

def main_gui():
    """GUI 모드 — 일반 사용자용. 검색 결과를 더블클릭하면 파일이 열립니다."""
    import threading
    import tkinter as tk
    from tkinter import ttk, filedialog, messagebox

    state = {
        "roots": list(SEARCH_ROOTS),
        "entries": [],
        "hits": [],
        "indexing": False,
    }

    root = tk.Tk()
    root.title("문서 검색 도구")
    root.geometry("900x600")
    root.minsize(700, 450)

    # --- 상단: 폴더 영역 ---
    top = ttk.Frame(root, padding=8)
    top.pack(fill=tk.X)

    ttk.Label(top, text="검색 대상 폴더:").pack(anchor=tk.W)

    folder_listbox = tk.Listbox(top, height=3)
    folder_listbox.pack(fill=tk.X, pady=(2, 4))

    folder_btns = ttk.Frame(top)
    folder_btns.pack(fill=tk.X)

    def refresh_folder_list():
        folder_listbox.delete(0, tk.END)
        for r in state["roots"]:
            folder_listbox.insert(tk.END, r)

    def add_folder():
        d = filedialog.askdirectory(title="검색할 폴더를 선택하세요")
        if d and d not in state["roots"]:
            state["roots"].append(d)
            refresh_folder_list()

    def remove_folder():
        sel = folder_listbox.curselection()
        if not sel:
            return
        for idx in reversed(sel):
            del state["roots"][idx]
        refresh_folder_list()

    ttk.Button(folder_btns, text="폴더 추가...", command=add_folder).pack(side=tk.LEFT)
    ttk.Button(folder_btns, text="선택 제거", command=remove_folder).pack(side=tk.LEFT, padx=4)

    # --- 인덱싱 영역 ---
    index_frame = ttk.Frame(root, padding=(8, 0, 8, 4))
    index_frame.pack(fill=tk.X)

    status_var = tk.StringVar(value="폴더를 추가한 뒤 [인덱싱 시작] 버튼을 눌러주세요.")
    status_label = ttk.Label(index_frame, textvariable=status_var, foreground="#444")
    status_label.pack(side=tk.LEFT, fill=tk.X, expand=True)

    def do_indexing():
        if state["indexing"]:
            return
        if not state["roots"]:
            messagebox.showwarning("폴더 없음", "검색할 폴더를 먼저 추가하세요.")
            return
        state["indexing"] = True
        index_btn.config(state=tk.DISABLED)
        search_btn.config(state=tk.DISABLED)
        status_var.set("인덱싱 중... (처음에는 시간이 걸릴 수 있습니다)")

        def worker():
            try:
                entries, diag = build_index(list(state["roots"]))
                state["entries"] = entries
                # 진단 요약 문자열 만들기
                lines = []
                for ext in sorted(diag.keys()):
                    s = diag[ext]
                    rate = (s["ok"] / s["total"] * 100) if s["total"] else 0
                    lines.append(f"{ext} {s['total']}개 (성공률 {rate:.0f}%)")
                summary = " · ".join(lines) if lines else "대상 파일 없음"
                root.after(0, lambda: status_var.set(
                    f"인덱싱 완료: 총 {len(entries)}개 — {summary}"
                ))
            except Exception as e:
                root.after(0, lambda: messagebox.showerror("오류", f"인덱싱 실패: {e}"))
                root.after(0, lambda: status_var.set("인덱싱 실패"))
            finally:
                state["indexing"] = False
                root.after(0, lambda: index_btn.config(state=tk.NORMAL))
                root.after(0, lambda: search_btn.config(state=tk.NORMAL))

        threading.Thread(target=worker, daemon=True).start()

    index_btn = ttk.Button(index_frame, text="인덱싱 시작", command=do_indexing)
    index_btn.pack(side=tk.RIGHT)

    # --- 검색 영역 ---
    search_frame = ttk.Frame(root, padding=8)
    search_frame.pack(fill=tk.X)

    ttk.Label(search_frame, text="검색어:").pack(side=tk.LEFT)
    query_var = tk.StringVar()
    query_entry = ttk.Entry(search_frame, textvariable=query_var)
    query_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=4)

    result_count_var = tk.StringVar(value="")
    ttk.Label(search_frame, textvariable=result_count_var, foreground="#444").pack(side=tk.RIGHT)

    # --- 결과 영역 (Treeview: 파일명 + 경로) ---
    result_frame = ttk.Frame(root, padding=(8, 0, 8, 8))
    result_frame.pack(fill=tk.BOTH, expand=True)

    columns = ("name", "path", "preview")
    tree = ttk.Treeview(result_frame, columns=columns, show="headings")
    tree.heading("name", text="파일명")
    tree.heading("path", text="경로")
    tree.heading("preview", text="본문 미리보기")
    tree.column("name", width=200, anchor=tk.W)
    tree.column("path", width=300, anchor=tk.W)
    tree.column("preview", width=350, anchor=tk.W)

    vsb = ttk.Scrollbar(result_frame, orient="vertical", command=tree.yview)
    tree.configure(yscrollcommand=vsb.set)
    tree.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
    vsb.pack(side=tk.RIGHT, fill=tk.Y)

    def do_search(*_):
        query = query_var.get().strip()
        if not query:
            tree.delete(*tree.get_children())
            result_count_var.set("")
            return
        if not state["entries"]:
            messagebox.showinfo("안내", "먼저 [인덱싱 시작] 버튼을 눌러주세요.")
            return
        hits = search(state["entries"], query)
        state["hits"] = hits
        tree.delete(*tree.get_children())
        for i, e in enumerate(hits[:200]):  # GUI에서는 200건까지
            preview = make_preview(e.text, query)
            tree.insert("", tk.END, iid=str(i), values=(
                os.path.basename(e.path),
                e.path,
                preview[:200] if preview else "",
            ))
        if len(hits) > 200:
            result_count_var.set(f"{len(hits)}건 발견 (상위 200건 표시)")
        else:
            result_count_var.set(f"{len(hits)}건")

    search_btn = ttk.Button(search_frame, text="검색", command=do_search)
    search_btn.pack(side=tk.LEFT)
    query_entry.bind("<Return>", do_search)

    # --- 결과 더블클릭/우클릭 ---
    def on_double_click(event):
        sel = tree.selection()
        if not sel:
            return
        idx = int(sel[0])
        if idx >= len(state["hits"]):
            return
        path = state["hits"][idx].path
        ok, msg = open_file(path)
        if not ok:
            messagebox.showerror("열기 실패", f"{path}\n\n{msg}")

    def show_in_explorer():
        sel = tree.selection()
        if not sel:
            return
        idx = int(sel[0])
        if idx >= len(state["hits"]):
            return
        path = state["hits"][idx].path
        ok, msg = reveal_in_explorer(path)
        if not ok:
            messagebox.showerror("탐색기 열기 실패", msg)

    def copy_path():
        sel = tree.selection()
        if not sel:
            return
        idx = int(sel[0])
        if idx >= len(state["hits"]):
            return
        path = state["hits"][idx].path
        root.clipboard_clear()
        root.clipboard_append(path)

    tree.bind("<Double-1>", on_double_click)
    tree.bind("<Return>", on_double_click)

    # 우클릭 메뉴
    menu = tk.Menu(root, tearoff=0)
    menu.add_command(label="파일 열기", command=lambda: on_double_click(None))
    menu.add_command(label="탐색기에서 보기", command=show_in_explorer)
    menu.add_command(label="경로 복사", command=copy_path)

    def show_menu(event):
        row = tree.identify_row(event.y)
        if row:
            tree.selection_set(row)
            menu.tk_popup(event.x_root, event.y_root)

    # 윈도우/리눅스는 버튼3, 맥은 버튼2 — 양쪽 다 바인딩
    tree.bind("<Button-3>", show_menu)
    tree.bind("<Button-2>", show_menu)

    # 시작 시 폴더 목록 채우기 + 자동 인덱싱 시도
    refresh_folder_list()
    if state["roots"]:
        # SEARCH_ROOTS 가 미리 지정돼 있으면 자동 인덱싱
        root.after(100, do_indexing)

    root.mainloop()


def main():
    """기본 진입점 — 인자 없으면 GUI, --cli 또는 -c 면 콘솔."""
    if "--cli" in sys.argv or "-c" in sys.argv:
        main_cli()
    else:
        try:
            main_gui()
        except Exception:
            # GUI 실패 시 콘솔로 폴백 (tkinter 없는 환경 등)
            print("[알림] GUI 모드 시작 실패. 콘솔 모드로 전환합니다.")
            traceback.print_exc()
            main_cli()


# ---------------------------------------------------------------------------
# 사용자 설정
# ---------------------------------------------------------------------------
# SEARCH_ROOTS 가 비어 있으면 실행 시 폴더 경로를 직접 물어봅니다.
# (exe 로 배포할 때는 비워둔 채로 빌드하세요 — 받는 사람이 본인 폴더를 입력하면 됩니다.)
#
# 본인 환경에서 매번 같은 폴더만 검색한다면 아래에 미리 적어둘 수도 있습니다.
# 맥 예시:
#   SEARCH_ROOTS = ["/Users/내이름/Documents/업무"]
# 윈도우 예시:
#   SEARCH_ROOTS = [r"C:\Users\사용자\Documents\업무"]
SEARCH_ROOTS = []


if __name__ == "__main__":
    main()
