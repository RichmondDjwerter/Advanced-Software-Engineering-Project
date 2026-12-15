## Translation model evaluation

### Setup

To test the two models in regards to their spanish translation i used a text from https://home.cc.umanitoba.ca/~fernand4/parallel.pdf?utm_source=chatgpt.com#page=2 called "Las parcas del quinto — The Fates on the Fifth Floor" by Enrique Fernández (2014). The text also features a human made translation by Ulrike Hellmuth (2016).

### Test

Both the general model "Helsinki-NLP/opus-mt-mul-en" and the spanish specific model "Helsinki-NLP/opus-mt-es-en" were given the task to translate this text. The two translated text as well as the human translated text were then given to chat gpt to be rated, without it knowing who wrote which translation.

Chatgpt rated the text on the following critierias with a score from 1 to 10:
- Semantic accuracy
- Grammatical correctness
- Fluency and readability
- Completeness
- Literary style and tone

### Results

| Criterion               | General       | Spanish-specific | Human      |
|-------------------------|---------------|---------------|---------------|
| Semantic accuracy       | 3/10          | 6/10          | 9/10          |
| Grammatical correctness | 3/10          | 5/10          | 8/10          |
| Fluency and readability | 2/10          | 4/10          | 8/10          |
| Completeness            | 4/10          | 6/10          | 9/10          |
| Literary style and tone | 2/10          | 5/10          | 9/10          |
| **Overall**             | **2.90/10**   | **5.35/10**   | **8.65/10**   |

Even though this is a very basic test it can give us an indication that the spanish speciic model is superior to the general model when it comes to spanish translation.