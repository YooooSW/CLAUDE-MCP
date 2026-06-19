@echo off
REM ============================================================
REM  doc_search.exe 빌드 스크립트 (Windows 전용)
REM
REM  사용법:
REM    1) 이 파일(build_exe.bat)과 doc_search.py 를 같은 폴더에 둡니다.
REM    2) build_exe.bat 을 더블클릭합니다.
REM    3) 끝나면 같은 폴더의 dist\doc_search.exe 가 생성됩니다.
REM
REM  참고: 이 스크립트는 윈도우 PC 에서만 동작합니다.
REM       (맥에서 만든 exe 는 윈도우에서 실행되지 않습니다.)
REM ============================================================

chcp 65001 >nul
setlocal ENABLEDELAYEDEXPANSION

REM 현재 bat 파일이 있는 폴더로 이동 (탐색기 더블클릭 시 작업 디렉터리 보정)
cd /d "%~dp0"

echo.
echo ============================================================
echo  doc_search.exe 빌드를 시작합니다.
echo ============================================================
echo.

REM ----------------------------------------------------------------
REM 1) doc_search.py 존재 확인
REM ----------------------------------------------------------------
if not exist "doc_search.py" (
    echo [오류] doc_search.py 파일을 찾을 수 없습니다.
    echo        이 bat 파일과 같은 폴더에 doc_search.py 를 두고 다시 실행하세요.
    echo.
    pause
    exit /b 1
)

REM ----------------------------------------------------------------
REM 2) Python 설치 확인 (python --version 시도)
REM ----------------------------------------------------------------
python --version >nul 2>&1
if errorlevel 1 (
    echo [오류] Python 이 설치되어 있지 않거나 PATH 에 없습니다.
    echo.
    echo  Python 공식 사이트에서 설치하세요:
    echo    https://www.python.org/downloads/
    echo.
    echo  설치 화면에서 반드시 "Add Python to PATH" 를 체크해야 합니다.
    echo.
    echo  설치 페이지를 잠시 후 자동으로 열어드립니다...
    timeout /t 3 >nul
    start "" "https://www.python.org/downloads/"
    pause
    exit /b 1
)

echo [확인] Python 설치됨:
python --version
echo.

REM ----------------------------------------------------------------
REM 3) pip 업데이트 (실패해도 진행 — 일부 환경에서 권한 경고만 뜸)
REM ----------------------------------------------------------------
echo [1/4] pip 업그레이드 중...
python -m pip install --upgrade pip >nul 2>&1
echo.

REM ----------------------------------------------------------------
REM 4) 필수 패키지 설치 (이미 설치돼 있으면 자동으로 건너뜀)
REM ----------------------------------------------------------------
echo [2/4] 필요한 패키지 설치 중... (몇 분 걸릴 수 있습니다)
python -m pip install pyinstaller python-docx python-pptx openpyxl pdfminer.six defusedxml
if errorlevel 1 (
    echo.
    echo [오류] 패키지 설치 중 문제가 발생했습니다.
    echo        인터넷 연결을 확인하고 다시 시도하세요.
    pause
    exit /b 1
)
echo.

REM ----------------------------------------------------------------
REM 5) 기존 빌드 산출물 정리
REM ----------------------------------------------------------------
echo [3/4] 이전 빌드 폴더 정리 중...
if exist "build" rmdir /s /q "build"
if exist "dist" rmdir /s /q "dist"
if exist "doc_search.spec" del /q "doc_search.spec"
echo.

REM ----------------------------------------------------------------
REM 6) PyInstaller 빌드 (단일 exe, 콘솔 창 표시)
REM ----------------------------------------------------------------
echo [4/4] exe 빌드 중... (시간이 걸립니다, 창을 닫지 마세요)
REM --windowed: GUI 모드(검은 콘솔 창 없이 창만 뜸).
REM tkinter 는 Python 표준 라이브러리라 추가 패키지 불필요.
python -m PyInstaller --onefile --windowed --name doc_search ^
    --collect-all pdfminer ^
    --collect-all docx ^
    --collect-all pptx ^
    --collect-all openpyxl ^
    doc_search.py
if errorlevel 1 (
    echo.
    echo [오류] 빌드 실패. 위 메시지를 확인하세요.
    pause
    exit /b 1
)
echo.

REM ----------------------------------------------------------------
REM 7) 빌드 부산물 정리 (dist\doc_search.exe 만 남기기)
REM ----------------------------------------------------------------
if exist "build" rmdir /s /q "build"
if exist "doc_search.spec" del /q "doc_search.spec"

REM ----------------------------------------------------------------
REM 완료
REM ----------------------------------------------------------------
echo.
echo ============================================================
echo  완료! 빌드된 파일:
echo    %~dp0dist\doc_search.exe
echo.
echo  이 exe 파일 하나만 지인에게 전달하면 됩니다.
echo  (Python 설치 없이도 실행됩니다.)
echo ============================================================
echo.

REM 빌드 결과 폴더 자동 열기
start "" "%~dp0dist"

pause
endlocal
