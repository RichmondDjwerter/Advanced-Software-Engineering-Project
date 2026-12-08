<img alt="ultron logo" src="ultron-app/public/ultron/logo.png" width=500/>

## About Ultron
Ultron helps people work with historical manuscript pages. Upload a page to get a draft transcription and English translation, then review the image and text side by side, correct the transcription, and ask questions about the document.

For a detailed description of the project, its objectives, and features, please refer to [project description](project_description.md).

For technical details, refer to the [technical documentation](technical_documentation.md).

## Technology stack

| Area | Technology | What it does in Ultron |
|---|---|---|
| Web app | Next.js, React, TypeScript | Provides the archive, manuscript workspace, and chat interface. |
| Styling and components | Tailwind CSS, shadcn/ui | Builds the responsive interface and reusable controls. |
| API | Python, FastAPI | Handles uploads, records, transcription, translation, and chat requests. |
| Database | PostgreSQL, SQLAlchemy | Stores records, text, language results, and transcription history. |
| Local development | Docker Compose | Starts PostgreSQL for local development. |
| Line segmentation | Kraken or Ultron's built-in profile splitter | Finds text lines before OCR; `auto` uses Kraken when installed and falls back to the built-in splitter. |
| Handwritten text recognition | TrOCR via Hugging Face Transformers and PyTorch | Reads the detected manuscript lines. The default checkpoint is `medieval-data/trocr-medieval-base`. |
| Language detection | FastText | Predicts the most likely language locally; Ultron displays it when the score is at least 50%. |
| English translation | Helsinki-NLP OPUS-MT via Transformers and PyTorch | Translates the transcription locally, using the multilingual model when no language-specific model is configured. |
| Local vision-language model | Qwen3-VL served by llama.cpp | Powers local document chat and alternative-transcription comparison, including image input. |
| Optional hosted model | Gemini API | Provides chat and transcription comparison when the user selects Gemini. Document content is sent to Google for those requests. |
| Python dependencies | uv | Creates and synchronizes the backend environment from `backend/pyproject.toml` and `backend/uv.lock`. |
| Frontend dependencies | npm | Installs and runs the Next.js application in `ultron-app`. |

## Getting Started 

### Requirements
- Node.js >= 26.8.2
- npm >= 12.0.2
- Python (version specified in the backend configuration)
- uv – Python package and project manager
- Docker and Docker Compose
- Git

## Installing and deploying the project locally

### 1. Clone the repository


Git clone the project:
```
git clone https://github.com/RichmondDjwerter/Advanced-Software-Engineering-Project.git
```

### 2. Set up the database

Navigate to the `backend` directory and start the database using Docker:

```
docker compose up
```

### 3. Set up and start the backend

Still in the `backend` directory, install the backend dependencies using uv:
   
```
uv sync --frozen
```

Start the backend: 

```
uv run main.py
```

Existing PostgreSQL databases are automatically upgraded with missing image metadata and detected-language columns when the backend starts.

The `--frozen` flag ensures that dependencies are installed according to the committed `uv.lock` file without modifying it.

When a record has text, the backend uses FastText to predict its most likely language. It shows that language when the top prediction reaches 50%. “Language not detected” means the text is empty, the top prediction is below 50%, or the detector could not run. FastText returns only its top prediction here, so this message does not mean that several languages passed the threshold.

FastText runs on the backend. The first detection may download its model file to `backend/.cache/lid.176.ftz` (or to the location set with `FASTTEXT_LANGUAGE_MODEL_PATH`); the download contains the model, not manuscript text. Detected language codes are passed to the translator. If there is no language-specific translator configured for that code, Ultron uses its multilingual default translator. To add a language-specific model, add a `TranslatorConfig` entry in `backend/translation.py`.

Spanish/Castilian (`es`) and Old Spanish/Castilian (`osp`) use `Helsinki-NLP/opus-mt-es-en`. Older Castilian text detected as Spanish is routed through it, but the model is not specifically trained for historical Castilian.

The detected language code is saved with each record and shown on its transcription panel. Older records with transcription text are automatically checked when opened.

#### Optional: Gemini

Gemini can be used for the chat and for "Compare transcription" instead of the local LLM. Document content is sent to Google when you use it.

1. Create a key at https://aistudio.google.com/apikey.
2. Copy `backend/.env.example` to `backend/.env` (git-ignored, UTF-8) and replace `your-key`. Optionally set `GEMINI_MODEL`.
3. Select Gemini in the chat. If no key is found, a dialog guides you through these steps. A backend restart is not needed.

### 4. Set up and start the frontend

Open a new terminal and navigate to the `ultron-app` directory.

Install the dependencies: 

```
npm install
```

Start the Next.js server:
``` 
npm run build
npm run start
```

Or use:

```
npm run dev 
```

This starts the application in development mode.

### 5. Access the application 
 Check if the server is running locally by following this URL: http://localhost:3000/

## Running automated tests

Run the backend API tests from the `backend` directory:

```
uv sync --frozen
uv run python -m pytest -q
```

The backend tests use an isolated in-memory SQLite database and do not require PostgreSQL.

Run the frontend tests from the `ultron-app` directory:

```
npm ci
npm test
```

## OCR model configuration and quality gate

The OCR (`backend/ocr.py`) reads a page in two steps: it splits the page into lines, then reads each line with a TrOCR model. Both steps can be changed with environment variables, without touching the code:

| Variable | Default | Meaning |
| --- | --- | --- |
| `OCR_MODEL_ID` | `medieval-data/trocr-medieval-base` | Hugging Face model that reads each line |
| `OCR_SEGMENTER` | `auto` | `kraken`, `profile` (built-in splitter) or `auto` (Kraken if installed, otherwise the built-in splitter) |
| `OCR_KRAKEN_BIN` | `backend/.venv-kraken/bin/kraken` | Path to the Kraken executable |

The production model was chosen by comparing several models on the same CATMuS test lines (see the MLflow notebook `notebooks/ultron_ocr_mlflow.ipynb`: it logs every experiment, compares them and records the production choice in a model registry). In a contest of 5 models on the same 100 lines (11 November 2026), TrOCR base reached 19.4 % character error rate (CER) at about 1 second per line. MEDUSA 0.2 (4B) did much better (8.9 % CER) but needs a 14 GB GPU and about 7 seconds per line, and it was trained on CATMuS, so we still have to confirm it never saw our test lines. TrOCR base therefore stays the default; MEDUSA is the main candidate.

To check that a change does not make the transcription worse, run the quality gate from the `backend` directory. It reads 20 CATMuS test lines and fails if the CER is above the limit:

```
uv run python -m evaluation.ocr_quality --lines 20 --max-cer 0.30
```

The same check runs on GitHub (workflow "OCR quality gate") for every pull request that changes the OCR, and can be started by hand from the Actions tab to evaluate another model.


## Frontend UI with shadcn/ui

The frontend uses [shadcn/ui](https://ui.shadcn.com/) for UI components. When adding new features or pages, shadcn/ui components should be used wherever possible to keep the design consistent across the application.

If a suitable component is not available, a custom component can be created when needed.


## Backend development with uv 

The backend uses uv, a fast Python package and project manager, to manage dependencies and the development environment.

### 1. Install uv

Windows (PowerShell)
```
irm https://astral.sh/uv/install.ps1 | iex
```

macOS / Linux / Git Bash
```
curl -LsSf https://astral.sh/uv/install.sh | sh
```

After installation, reopen your terminal and verify that uv is available:
```
uv --version
```

### 2. Install dependencies

Synchronize the environment with the project's lock file:

```
uv sync --frozen`
```

This installs the dependencies in the backend folder defined in `pyproject.toml` and locked in `uv.lock`, ensuring that team members use consistent package versions.

### 4. Add a new library

To add a new Python dependency, use:
```
uv add <library-name>
```

uv updates the project configuration and lock file.
