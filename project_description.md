# Ultron: a reading room for historical manuscripts

Ultron is a web app for exploring historical manuscript pages. A user uploads an image and receives a draft transcription and an English translation. The original page stays alongside the text, so readers can compare the handwriting with the machine output, correct mistakes, and follow lines between the image and transcription.

The project was developed for the Advanced Software Engineering course (HS2026) by Elisa, Hans, Jules, Richmond, Valery, and Viola.

## What readers can do

- Upload a manuscript page and view it in the historical-records archive.
- Review the OCR transcription beside the original image, with line highlighting when line positions are available.
- Edit the transcription or translation and review earlier transcription versions.
- Generate an alternative transcription with an LLM, compare it with the OCR result, and choose which lines to keep.
- Ask questions about the manuscript using its image, transcription, and translation as sources.

## Language detection and translation

Ultron uses FastText on the backend to predict the most likely language in the transcription. The interface shows that prediction when its score is at least 50%. “Language not detected” means the text is empty, the top prediction scored below 50%, or the detector could not run. The detector requests only the top prediction; it does not test whether multiple languages passed the threshold.

Language detection is a best-effort clue, not a guarantee that the transcription or translation is correct. Ultron's current evaluation focus is medieval Castilian and Latin. A multilingual fallback translator is available, but quality varies across languages and manuscript scripts.

## Models and privacy

OCR and translation run in the backend using local models. The local Qwen option sends prompts and manuscript images to a llama.cpp server on the same machine. The language detector also runs locally; if its model file is missing, the backend downloads the model weights, not the manuscript text.

Gemini is an optional external provider for chat and transcription comparison. When selected, the relevant document content is sent to Google's service: chat uses the transcription and conversation context, while transcription comparison sends the manuscript image. Use the local provider when the document needs to stay on the machine.

## Scope

Ultron currently works with one image per record. It does not provide user accounts or a hosted document service. Transcriptions and translations are drafts for review, especially when the script or language is outside the project's evaluation focus.

For installation and local usage, see the [README](README.md). For implementation details, see the [technical documentation](technical_documentation.md).
