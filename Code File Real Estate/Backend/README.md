# FastAPI Backend Setup

## 1) Create and activate virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

## 2) Install dependencies

```powershell
pip install -r requirements.txt
```

## 3) Run development server

```powershell
uvicorn app.main:app --reload
```

Server will start at: `http://127.0.0.1:8000`

- Root: `GET /`
- Health: `GET /health`
- Docs: `GET /docs`
