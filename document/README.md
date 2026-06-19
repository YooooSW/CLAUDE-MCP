# 로컬 문서 검색 도구 — 실행 안내

검색 전용 도구입니다. 파일을 읽기만 하며, 수정·이동·삭제하지 않습니다.

---

## A. 맥북에서 바로 테스트 (exe 없이, 빠른 확인용)

맥에는 보통 Python3가 이미 있습니다. 터미널에서:

```
pip3 install python-docx python-pptx openpyxl pdfminer.six
python3 doc_search.py
```

실행 전, `doc_search.py` 맨 아래 `SEARCH_ROOTS` 경로를
맥의 실제 폴더로 바꾸세요. 예:

```python
SEARCH_ROOTS = ["/Users/내이름/Documents/업무"]
```

→ 인덱싱 후 "추출 진단" 표가 나오고, 검색어를 입력하면 됩니다.
   여기서 확장자별 본문 추출 성공률을 먼저 확인하는 게 핵심입니다.

(주의: 맥에는 한글 HWPX는 추출되지만, 구형 HWP는 어차피 0%로 나옵니다.)

---

## B. 윈도우 데스크탑에서 exe 만들기 (지인 전달용)

윈도우 exe는 반드시 "윈도우 PC에서" 만들어야 합니다.
맥에서 만든 실행파일은 윈도우에서 안 돕니다.

1. 데스크탑에 Python 설치 (https://www.python.org)
   - 설치 화면에서 "Add Python to PATH" 반드시 체크
2. `doc_search.py` 와 `build_exe.bat` 를 같은 폴더에 둠
3. `build_exe.bat` 더블클릭
4. 끝나면 `dist\doc_search.exe` 생성됨
5. 실행 전, `doc_search.py` 의 `SEARCH_ROOTS` 를
   윈도우 경로로 수정해야 함. 예:
   ```python
   SEARCH_ROOTS = [r"C:\Users\사용자\Documents\업무"]
   ```
   (경로를 바꿨으면 bat을 다시 돌려 exe를 새로 빌드)

---

## 검색 사용법

- 실행하면 먼저 인덱싱 + 추출 진단 표가 나옵니다.
- 그다음 "검색어:" 프롬프트에 단어를 입력 → 결과(파일명·경로·본문 미리보기) 표시
- 엔터만 누르면 종료

## 알아둘 점

- 구형 HWP(.hwp 바이너리)는 현재 본문 추출이 안 됩니다(진단에서 0%).
  지인 문서가 HWPX가 아닌 구형 HWP 위주면 이 부분 보강이 다음 과제입니다.
- 스캔된 PDF(이미지)는 글자가 없어 추출 안 됩니다.
- 검색 대상 폴더(SEARCH_ROOTS)는 업무 폴더만 지정하세요.
  C드라이브 전체를 넣으면 매우 느려지고 시스템 폴더 오류가 납니다.# test_activity
