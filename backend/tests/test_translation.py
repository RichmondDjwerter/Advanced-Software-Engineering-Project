import pytest

import translation


@pytest.mark.parametrize("language", ["es", "osp"])
def test_spanish_uses_spanish_to_english_model(
    language: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    class FakeTranslator:
        def __init__(self, config: translation.TranslatorConfig):
            self.config = config

    translation._load_translator.cache_clear()
    monkeypatch.setattr(translation, "Translator", FakeTranslator)

    try:
        translator = translation.get_translator(language)
    finally:
        translation._load_translator.cache_clear()

    assert translator.config.model_id == "Helsinki-NLP/opus-mt-es-en"
