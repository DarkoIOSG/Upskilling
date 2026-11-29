import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('llm', true);

// Tokenization and the pre-training objective. Mapped to Raschka chapters 1,
// 2, 5 and 7, Hands-On LLMs chapters 1, 2 and 12, the Chinchilla paper and
// the Llama 3 report.
export const trainingLessons = [
  lesson(
    'subwords',
    'Why LLMs read subword tokens',
    'Tokenization',
    ['raschka:2.2', 'raschka:2.3', 'holm:2.tokenizers', 'llama3:3.2'],
    [
      'The trade-offs of word, character and byte vocabularies',
      'How subwords handle rare and unseen words',
      'Tokens, token IDs and compression',
    ],
    'A language model reads a sequence of integers, so text must first be split into units from a fixed vocabulary and each unit mapped to an ID. Word-level vocabularies are intuitive but fail on rare words, names, typos and new words, which all collapse into one unknown token, and a vocabulary covering every inflection of a language would be enormous. Characters or bytes solve coverage completely, since any text is a sequence of them, but make sequences several times longer, so the model spends compute, context and attention assembling words from letters. Subword tokenization sits between the two: common words become single tokens, and rarer words break into reusable pieces such as “un”, “believ” and “able”.\n\nRaschka’s chapter 2 builds a simple word tokenizer first, shows where it fails — an unseen word needs a special <|unk|> token — and then switches to GPT-2’s byte-level BPE, for which no input is ever unknown. Hands-On LLMs compares the tokenizers of real models side by side, showing how they differ on capital letters, code, emoji and other languages. The tokenizer also fixes the model’s compression rate, the average number of characters per token. Better compression means more text fits in the context and less compute per document: Llama 3’s 128K-token vocabulary improved compression on English from 3.17 to 3.94 characters per token compared with Llama 2’s, which its paper says lets the model read more text for the same training compute.',
    'Tokens are the model’s alphabet. Too small an alphabet and every word becomes a long string of letters; too large and the model has rarely seen most of its own symbols. Subwords give a middle ground of whole common words and reusable pieces.',
    'A subword tokenizer might keep “ the” and “ house” as single tokens but split a rarer word such as “ tokenization” into “ token” and “ization”. Both pieces are common, so the model has seen each many times and can combine their meanings, and no word is ever outside the vocabulary.',
    [
      'Rule out whole words: rare and new words have no entry.',
      'Rule out raw characters: sequences become too long.',
      'Use subwords: frequent strings get their own tokens, and anything else is built from smaller pieces, down to single bytes.',
    ],
    'Equating tokens with words. An English token averages roughly three quarters of a word, but code, numbers and many other languages use far more tokens per word, which changes cost, effective context length and what the model can easily see.',
    [
      [
        'Why do LLMs use subword tokens rather than whole words?',
        [
          'Rare and new words can be built from known pieces, and common words stay short',
          'Subwords match morphemes exactly, so the model understands word structure',
          'Whole-word vocabularies are too large to fit in a GPU’s memory',
        ],
        0,
        'Word vocabularies leave rare words unknown; characters make sequences long. Subwords cover everything with sequences of reasonable length.',
      ],
      [
        'What is the main cost of character-level or byte-level models?',
        [
          'Sequences become several times longer, raising compute and attention cost',
          'They cannot represent digits, punctuation or emoji without extra tokens',
          'They need a separately trained model for every language they handle',
        ],
        0,
        'Every word becomes many positions, so the same text takes more compute and more of the context window.',
      ],
      [
        'Llama 3’s tokenizer improved English compression from 3.17 to 3.94 characters per token. Why does that help?',
        [
          'The same text needs fewer tokens, so more fits and training covers more text',
          'It makes every English word exactly one token, so spelling is never split',
          'It lets the model use a smaller embedding table for the same text',
        ],
        0,
        'Fewer tokens per document means cheaper training and inference and more text in each context window, as the Llama 3 paper notes.',
      ],
    ],
    [
      [
        'Why does tokenization matter for an LLM, and what are the trade-offs between word, character and subword vocabularies?',
        [
          'Words give short sequences but huge vocabularies and unknown tokens for rare or new words.',
          'Characters or bytes give no unknowns and tiny vocabularies, but long sequences and more work to compose meaning.',
          'Subwords (BPE, WordPiece, Unigram) give full coverage with short sequences, the standard choice.',
          'The tokenizer fixes compression, cost per request, effective context length and some failure modes, and cannot be swapped without retraining.',
        ],
        'Can you change a model’s tokenizer after training?',
        'Not freely, because the embedding and output matrices are indexed by token ID. You can add tokens and train their new embedding rows, as Raschka’s notebook on extending tiktoken shows, or swap tokenizers and retrain the embeddings with continued pre-training, but the model has to relearn how its inputs are segmented and quality usually drops at first.',
      ],
      [
        'Why do LLM APIs charge and limit by tokens rather than characters or words?',
        [
          'The model’s compute and memory scale with the number of tokens it processes.',
          'Each token is one position: one entry in attention and in the KV cache, and one forward step when generated.',
          'Output tokens usually cost more than input tokens because they are generated one at a time, while the prompt is processed in parallel.',
        ],
        'Why are output tokens slower and more expensive than input tokens?',
        'The prompt is processed in one parallel prefill pass that keeps the GPU busy. Output tokens are generated one at a time, and each step must read all the model weights and the KV cache from memory to produce a single token per sequence, so per token it uses the hardware far less efficiently.',
      ],
    ],
  ),
  lesson(
    'bpe',
    'Byte pair encoding',
    'Tokenization',
    [
      'raschka:2.5',
      'raschka:bpe',
      'token-papers:bpe',
      'token-papers:gpt2',
      'token-papers:sentencepiece',
    ],
    [
      'Training BPE by repeatedly merging the most frequent pair',
      'Encoding new text by applying merges in order',
      'Byte-level BPE, pre-tokenization and other algorithms',
    ],
    'Byte pair encoding began as a compression algorithm before Sennrich and colleagues adapted it for machine translation. Training starts with a vocabulary of single symbols — in byte-level BPE, the 256 possible byte values — and a corpus split into those symbols. Count every adjacent pair, merge the most frequent pair into a new symbol, add it to the vocabulary and repeat until the vocabulary reaches its target size, recording each merge in order. To encode new text, split it into bytes and apply the recorded merges in the order they were learned. Common words end up as one token; rare words stay as several. Raschka uses GPT-2’s tokenizer through tiktoken in section 2.5, and a bonus notebook builds BPE from scratch.\n\nGPT-2 made BPE byte-level: its base vocabulary is the 256 bytes, so any string can be encoded and nothing is ever unknown, and with 50,000 merges and one end-of-text token it has 50,257 entries. Before merging, a regular expression pre-splits text into chunks such as words with their leading space, runs of digits and punctuation, and merges never cross those boundaries; otherwise the vocabulary would fill with variants such as “dog.”, “dog!” and “dog?”. Other algorithms choose units differently. WordPiece, used by BERT, picks the merge that most increases the likelihood of the training data rather than the most frequent pair. The Unigram method in SentencePiece starts from a large vocabulary and prunes it, and SentencePiece treats spaces as ordinary symbols, so it also works for languages written without spaces.',
    'BPE invents shorthand the way a busy note-taker would: notice which pairs of symbols keep appearing together, give each such pair its own symbol and keep going until common words have become single symbols.',
    'Start with “low” ×5, “lower” ×2, “newest” ×6 and “widest” ×3. The pairs “e s” and “s t” each appear 9 times, more than any other pair, so “e s” is merged into “es”; then “es t”, still 9 times, becomes “est”. Words ending in “est” now share one token, while “low” and “lower” stay split until “l o” and then “lo w” are merged.',
    [
      'Start from single bytes and count every adjacent pair in the training corpus.',
      'Merge the most frequent pair into a new token, record the merge and repeat up to the target vocabulary size.',
      'Encode new text by splitting it into bytes and applying the recorded merges in order.',
    ],
    'Thinking the tokenizer is trained together with the model. It is fitted beforehand, by counting, on its own corpus and then frozen; a mismatch between that corpus and the model’s training data is how glitch tokens arise.',
    [
      [
        'How does BPE training decide which tokens to add?',
        [
          'It repeatedly merges the most frequent adjacent pair of symbols',
          'It adds the most common dictionary words of the language',
          'It learns token boundaries by gradient descent along with the model',
        ],
        0,
        'BPE is a greedy counting procedure: each step merges the currently most frequent pair until the vocabulary reaches the chosen size.',
      ],
      [
        'Why can GPT-2’s byte-level BPE encode any input string?',
        [
          'Its base vocabulary holds all 256 byte values, so text can fall back to bytes',
          'It contains a token for every Unicode character in the standard',
          'It maps any unknown word to a special unknown token before encoding',
        ],
        0,
        'Every string is a sequence of UTF-8 bytes and every byte is in the vocabulary, so nothing is ever out of vocabulary.',
      ],
      [
        'What is GPT-2’s pre-tokenization step for?',
        [
          'Stopping merges from crossing boundaries, such as word and punctuation',
          'Lowercasing the text so capitals do not need separate tokens',
          'Splitting long words into syllables before any merging starts',
        ],
        0,
        'Splitting text into word-like chunks first avoids wasting entries on tokens such as “dog.” and “dog!”.',
      ],
    ],
    [
      [
        'Explain how a BPE tokenizer is trained and then applied.',
        [
          'Training: start from bytes or characters, count adjacent pairs, merge the most frequent into a new token, record the merge and repeat to the target vocabulary size.',
          'Encoding: split new text into base units and apply the merges in learned order, so frequent strings collapse into single tokens.',
          'Byte-level BPE guarantees coverage of any input; a pre-tokenization regular expression keeps merges inside word-like chunks.',
          'Vocabulary size is a hyperparameter trading sequence length against embedding size.',
        ],
        'How do WordPiece and Unigram differ from BPE?',
        'WordPiece also merges, but chooses the merge that most increases the likelihood of the training data rather than the most frequent pair; BERT uses it. Unigram starts from a large set of candidate pieces and prunes those whose removal hurts likelihood least, and it can sample different segmentations of the same text. SentencePiece implements BPE and Unigram on raw text, treating spaces as ordinary symbols.',
      ],
      [
        'Is tokenization deterministic, and does the same word always get the same tokens?',
        [
          'A fixed BPE tokenizer is deterministic: the same string always gives the same tokens.',
          'The same word can be tokenized differently in different surroundings: with or without a leading space, capitalized or not, attached to punctuation.',
          'Only the string matters, not its meaning: “ bank” is the same token for rivers and for money.',
        ],
        'Why does a leading space matter?',
        'GPT-style tokenizers attach the space to the following word, so “ hello” and “hello” are different tokens with different embeddings, and the model has seen the space-prefixed form far more often mid-sentence. A prompt that ends in a trailing space forces the model to continue from an unusual split, which can noticeably degrade the next token.',
      ],
    ],
  ),
  lesson(
    'tokenizer-quirks',
    'Tokenization failure modes',
    'Tokenization',
    ['holm:2.tokenizers', 'token-papers:unfairness', 'token-papers:magikarp', 'raschka:bpe'],
    [
      'Why spelling, letter counting and arithmetic are hard over tokens',
      'Uneven costs across languages and formats',
      'Glitch tokens and other tokenizer–model mismatches',
    ],
    'The model never sees characters, only token IDs, so tasks about characters are surprisingly hard. Counting the letters in a word that is a single token requires the model to have memorized that token’s spelling. Numbers are split by the tokenizer, not by place value: GPT-2 merges digit strings irregularly, so similar numbers can be split in different ways, which makes arithmetic harder to learn. Later tokenizers, such as the one Llama 3 builds on from tiktoken, split digits into groups of at most three. Whitespace and code formatting matter too: GPT-2 often spends a separate token on each space of indentation, while later tokenizers have tokens for runs of spaces, one reason they compress source code far better. Hands-On LLMs shows these differences across several real tokenizers.\n\nCosts are uneven across languages. Tokenizers trained mostly on English give English words their own tokens and split other languages, especially non-Latin scripts, into many short pieces. Petrov et al. found the same text can take up to 15 times as many tokens in some languages, which means higher cost, slower responses and less room in the context. Finally, the tokenizer is trained separately from the model, sometimes on different data. Strings that were common in the tokenizer’s corpus but almost absent from the model’s training data, such as the notorious “ SolidGoldMagikarp”, get tokens whose embeddings are barely trained, and the model can behave erratically when it meets them. Land and Bartolo found such under-trained tokens across many model families.',
    'The model reads in chunks it did not choose. When a question is about the letters, digits or exact spacing inside those chunks, it is like asking someone to count the letters of a word they have only ever seen as a picture.',
    'Asked how many times “r” appears in “strawberry”, a model sees a few tokens, perhaps “str”, “aw” and “berry”, not ten letters. It must recall the spelling of each token from training, and errors are common unless it first spells the word out one letter per token.',
    [
      'When a task fails strangely, look at the tokens rather than the characters.',
      'Check for digit splits, leading or trailing spaces, unusual whitespace and non-English text that distort or inflate the tokenization.',
      'Work around it: have the model spell out or reformat, use tools for arithmetic, or choose a model whose tokenizer suits the data.',
    ],
    'Concluding that a model “cannot reason” from a character-level failure. Many such errors are tokenization artifacts, and the same model may succeed when the input is presented one character or digit at a time.',
    [
      [
        'Why do LLMs often miscount the letters in a word?',
        [
          'They see the word as a few tokens, not as individual characters',
          'Their training data rarely contains words spelled out letter by letter',
          'Counting requires more context than a single word provides',
        ],
        0,
        'A word that is one or two tokens gives no direct view of its letters; the model has to have memorized each token’s spelling.',
      ],
      [
        'What did Petrov et al. find about tokenizers and languages?',
        [
          'The same text can need up to 15 times more tokens in some languages',
          'Multilingual tokenizers give every language the same token count',
          'Byte-level tokenizers remove any difference between languages',
        ],
        0,
        'Tokenizers fitted mostly to English split other languages into more pieces, making them costlier, slower and shorter in effective context.',
      ],
      [
        'What is a glitch token such as “ SolidGoldMagikarp”?',
        [
          'A token the model almost never saw in training, so its embedding is barely trained',
          'A padding token that leaked into the model’s training text by mistake',
          'A token deliberately added to detect when a model is being misused',
        ],
        0,
        'The tokenizer was fitted on data where the string was common, but the model hardly saw it, so it has no meaningful representation and reacts unpredictably.',
      ],
    ],
    [
      [
        'Give examples of model failures caused by tokenization rather than by the model itself.',
        [
          'Character tasks: counting letters, reversing or spelling words that are single tokens.',
          'Arithmetic: digits split irregularly, so tokens do not line up with place value; newer tokenizers split numbers into groups of up to three digits.',
          'Formatting: leading or trailing spaces, indentation and unusual whitespace change the tokens and can degrade output.',
          'Under-trained glitch tokens, and much higher token counts for some languages.',
        ],
        'How would you check whether a failure is a tokenization problem?',
        'Tokenize the input and look at the pieces. Then change the presentation without changing the task: separate the letters or digits with spaces, remove trailing whitespace or rephrase. If accuracy jumps, the tokenizer was the problem. Comparing models with different tokenizers on the same task helps too.',
      ],
      [
        'Why might the same request cost very different amounts in different languages or with different models?',
        [
          'Cost and context limits are counted in tokens, and token counts depend on the tokenizer.',
          'Tokenizers trained mostly on English split other languages, especially non-Latin scripts, into more pieces.',
          'Different models’ tokenizers compress the same text differently, so prices per token are not directly comparable across models.',
        ],
        'What can a team serving many languages do about it?',
        'Measure tokens per word on real traffic in each language, choose a model whose tokenizer covers those languages well, and budget context and cost per language rather than globally. For a model you train yourself, fit the tokenizer on a balanced multilingual corpus or extend the vocabulary for the languages that matter, as Llama 3 did by adding 28K tokens for non-English languages.',
      ],
    ],
  ),
  lesson(
    'vocab-embeddings',
    'Token embeddings and the output layer',
    'Tokenization',
    [
      'raschka:2.1',
      'raschka:2.7',
      'raschka:embedding-vs-linear',
      'raschka:extend',
      'holm:2.embeddings',
      'transformer:3.4',
      'token-papers:weight-tying',
    ],
    [
      'The embedding table as a lookup of learned vectors',
      'The output projection, logits and weight tying',
      'How vocabulary size trades off against parameters',
    ],
    'Token IDs are arbitrary integers, so the first layer of an LLM is an embedding table with one learned vector per vocabulary entry: a V × d matrix. Looking up row i is the same as multiplying a one-hot vector by the matrix, which Raschka’s bonus notebook demonstrates; the lookup is just the efficient way to do it. The vectors start random and are trained with everything else, and tokens used in similar contexts end up with similar vectors. They are static, though. “ bank” has one input vector whatever it means, and only the layers above give it a context-dependent meaning, which is why Hands-On LLMs separates token embeddings from the contextualized embeddings a model produces.\n\nAt the top, an output projection of size d × V maps each final hidden vector back to the vocabulary, giving one logit per token, which a softmax turns into next-token probabilities. Because both matrices pair one vector with each token, many models share them. Weight tying, studied by Press and Wolf and used by the original Transformer and GPT-2, uses the embedding matrix’s transpose as the output layer and saves V × d parameters, which matters most in small models; larger models such as Llama 3 8B keep the two separate. Vocabulary size is a trade-off: more tokens shorten sequences, but each adds a row to both matrices, and rare tokens get few training updates. Adding tokens to a trained model means training new rows from scratch, as Raschka’s notebook on extending the tiktoken tokenizer shows.',
    'The embedding table is a dictionary from token numbers to learned meaning vectors. The output layer runs the dictionary backwards, scoring every token in the vocabulary against what the model wants to say next.',
    'GPT-2 small has a 50,257 × 768 embedding table, about 38.6M parameters, nearly a third of its 124M total. Because it ties the output layer to the same matrix, those parameters do double duty; untied, the model would need another 38.6M for the output layer.',
    [
      'Look up each token ID’s row in the V × d embedding table.',
      'Run the transformer blocks to get a contextual vector at each position.',
      'Project each final vector to V logits with the output layer, often the transposed embedding matrix, and apply a softmax.',
    ],
    'Treating input token embeddings as the model’s understanding of a word in context. They are context-free starting points; meaning in context exists only in the hidden states after the attention layers.',
    [
      [
        'What is an embedding lookup equivalent to?',
        [
          'Multiplying a one-hot vector for the token by a learned V × d matrix',
          'Hashing the token’s characters into a fixed, untrained vector of size d',
          'Running a small recurrent network over the token’s letters',
        ],
        0,
        'Selecting a row is exactly what a one-hot vector times the matrix computes; the lookup is the efficient implementation.',
      ],
      [
        'What is weight tying in a language model?',
        [
          'Using the transposed input embedding matrix as the output projection',
          'Sharing one set of attention weights across all the transformer blocks',
          'Freezing the embedding matrix so it keeps its initial values',
        ],
        0,
        'Both matrices associate one d-dimensional vector with each token, so sharing them saves V × d parameters, as GPT-2 does.',
      ],
      [
        'Why does “ bank” have the same input embedding in “river bank” and “bank account”?',
        [
          'Input embeddings are a fixed lookup; context is added by the layers above',
          'The tokenizer merges both meanings into a single dictionary word',
          'Embeddings are updated only once per document, after the first use',
        ],
        0,
        'Each token ID maps to one row. The hidden states after attention differ between the two sentences, and that is where the meanings separate.',
      ],
    ],
    [
      [
        'What happens between a token ID and the next-token probabilities?',
        [
          'The ID selects a row of the embedding matrix; position information is added to it or applied inside attention.',
          'The transformer blocks turn the embeddings into contextual hidden states.',
          'A final normalization and the output projection produce one logit per vocabulary entry at each position.',
          'A softmax, with temperature when sampling, turns the logits into a probability distribution.',
        ],
        'Why work with logits rather than probabilities?',
        'Logits are unbounded and numerically safe, and temperature, masks and penalties can be applied to them before the softmax. Probabilities of rare tokens can fall below floating-point precision, so quantities such as the loss are computed with log-softmax directly from the logits.',
      ],
      [
        'How would you choose a vocabulary size for a new model?',
        [
          'Larger vocabularies compress text better: shorter sequences, more text per context and cheaper attention.',
          'They also add embedding and output parameters and spread training signal over more rows, so rare tokens are under-trained.',
          'Multilingual and code coverage usually justify a larger vocabulary; Llama 3 moved from Llama 2’s 32K to 128K tokens.',
          'Decide empirically: measure compression on representative data and downstream quality at fixed compute.',
        ],
        'How many parameters does a 128K vocabulary cost an 8B model?',
        'With a width of 4,096, the embedding matrix is about 128,000 × 4,096 ≈ 525M parameters, and an untied output layer adds the same again, about 1B in total, roughly an eighth of the model. In a 1B model the same vocabulary would be a far larger share, one reason small models often tie the two matrices.',
      ],
    ],
  ),
  lesson(
    'special-tokens',
    'Special tokens and chat templates',
    'Tokenization',
    ['raschka:2.4', 'raschka:7', 'llama3:4', 'holm:12.sft'],
    [
      'End-of-text, padding and other control tokens',
      'How chat templates turn messages into one token sequence',
      'Why templates and special tokens matter for quality and safety',
    ],
    'Besides text, a vocabulary holds special tokens that the tokenizer never produces from ordinary text. Raschka’s section 2.4 introduces them with a simple tokenizer, adding <|unk|> for unknown words and <|endoftext|> for the boundary between unrelated texts, and explains that GPT-2 needs only the second: byte-level BPE leaves nothing unknown, and <|endoftext|> also serves as padding, since padded positions are masked out anyway. Other models add separate beginning-of-sequence, padding and mask tokens, and chat models add tokens that mark who is speaking. Generation stops when the model emits an end token, which it learns to do from seeing those tokens at the ends of training examples.\n\nA chat model still sees one token sequence. A chat template turns a list of messages into that sequence with special tokens: Llama 3 wraps each message’s role in header tokens, <|start_header_id|> and <|end_header_id|>, and ends each turn with <|eot_id|>, a multi-message protocol its paper describes in the section on post-training. Templates must match the format used in fine-tuning exactly; a missing newline or the wrong end token can noticeably change the output. Special tokens are also a security boundary. If user text containing the characters “<|eot_id|>” were encoded as the real control token, a user could end their own turn and forge a message from the system or the assistant, so tokenizers encode such strings as ordinary text unless the application explicitly allows the special token.',
    'Special tokens are stage directions in a script: “new document”, “the user is speaking”, “the assistant has finished”. A chat template is the house style for writing those directions, and a model only understands the style it was trained on.',
    'In Llama 3’s format, a user turn is written as <|start_header_id|>user<|end_header_id|>, two newlines, the message and <|eot_id|>. The application then appends <|start_header_id|>assistant<|end_header_id|> and two newlines, and the model writes its reply and ends it with <|eot_id|>, which tells the server to stop.',
    [
      'Reserve special tokens for structure: document boundaries, roles and the end of each turn.',
      'Render conversations with exactly the template the model was fine-tuned on.',
      'Never let user-supplied text be encoded as a control token.',
    ],
    'Formatting chat prompts by hand and getting the template slightly wrong. The model still answers, so the mistake goes unnoticed, but quality and instruction following quietly degrade. Use the tokenizer’s own chat template.',
    [
      [
        'Why is <|endoftext|> placed between documents during pre-training?',
        [
          'So the model learns where one text ends and an unrelated one begins',
          'To mark tokens that should be left out when the loss is computed',
          'To pad every document in the corpus to the same fixed length',
        ],
        0,
        'Concatenated documents need a boundary marker, and it gives the model a token it can emit to signal that generation should stop.',
      ],
      [
        'What does a chat template do?',
        [
          'Turns role-tagged messages into one token sequence using special tokens',
          'Chooses a different sampling temperature for each role in the chat',
          'Stores past turns outside the context so they cost no tokens',
        ],
        0,
        'The model only processes token sequences. The template encodes roles and turn boundaries in exactly the format used during fine-tuning.',
      ],
      [
        'Why must user input never be encoded as real special tokens?',
        [
          'A user could forge turn boundaries, such as a fake system message',
          'Special tokens are billed at a higher rate than ordinary tokens',
          'Special tokens cannot be decoded back into text for display',
        ],
        0,
        'Control tokens carry authority about structure, so tokenizers treat matching strings in user text as plain characters unless explicitly told otherwise.',
      ],
    ],
    [
      [
        'How does a chat model know who is speaking and when to stop?',
        [
          'Everything is one token sequence; a chat template inserts special tokens marking each role and the end of each turn.',
          'Fine-tuning on conversations in that format teaches the model to answer after the assistant header and to emit the end-of-turn token.',
          'The server stops generating at the end-of-turn token or at a configured stop sequence.',
        ],
        'What goes wrong if the template at inference differs from the one used in training?',
        'The model sees a format it was not fine-tuned on, so it may not recognize the roles, may continue the user’s turn, ignore the system prompt or fail to stop. Because the output still looks plausible, the degradation is easy to miss; using the tokenizer’s built-in template avoids it.',
      ],
      [
        'How are special tokens related to prompt injection?',
        [
          'Special tokens define structure, such as where the system prompt ends and the user’s turn begins.',
          'If raw user text could produce them, a user could close their turn and inject a fake system or assistant message.',
          'Tokenizers therefore encode special-token strings in user text as ordinary characters by default.',
          'That blocks forged structure, but not instructions written in plain language, which need other defences.',
        ],
        'What does tiktoken do with the string “<|endoftext|>” in input text?',
        'By default it raises an error rather than silently encoding it, because the string matches a disallowed special token. You must either allow it explicitly, which inserts the real control token, as Raschka does with allowed_special to separate documents, or pass an empty disallowed_special so the string is encoded as ordinary text.',
      ],
    ],
  ),
  lesson(
    'next-token',
    'Next-token prediction',
    'Pretraining objective',
    ['raschka:1', 'raschka:2.6', 'raschka:5.2', 'holm:3.io', 'token-papers:gpt2'],
    [
      'Self-supervised learning from raw text',
      'Inputs and targets offset by one position',
      'Teacher forcing and exposure bias',
    ],
    'Pre-training needs no labels, because the text supplies them. The model reads tokens x₁ … xₜ and is trained to give high probability to xₜ₊₁, and by the chain rule the probability of a whole text is the product of these next-token probabilities. To build training examples, Raschka slides a window over the token stream: the input is a chunk of tokens and the target is the same chunk offset by one position, so each target is the token that follows its input. With the causal mask, one chunk of n tokens trains n predictions at once. Hands-On LLMs shows the same thing from the inference side: a trained model takes in tokens and returns a probability for every possible next token.\n\nDuring training, every position conditions on the true previous tokens, never on the model’s own guesses. This is teacher forcing, and it is what lets all positions be computed in parallel. At generation time the model conditions on its own outputs instead, so an early mistake is fed back as input, a mismatch called exposure bias. Simple as it is, the objective is demanding: to predict the next token of a physics derivation, a dialogue or a program, the model has to pick up grammar, facts, reasoning patterns and style. The GPT-2 paper argued that a large enough language model trained this way starts to perform tasks such as translation and summarization without explicit supervision.',
    'The model reads text with the next word covered, guesses it, uncovers it and adjusts. Doing that billions of times over a huge amount of text teaches it a great deal about language and the world.',
    'From the tokens “The cat sat on the mat”, the input “The cat sat on the” is paired with the target “cat sat on the mat”. Position 1 learns that “cat” follows “The”, position 2 that “sat” follows “The cat”, and so on: five predictions from one six-token window.',
    [
      'Cut the token stream into windows and pair each with the same tokens offset by one.',
      'Run the model once with the causal mask, getting a prediction at every position.',
      'Compare each prediction with the true next token and average the losses.',
    ],
    'Getting the offset wrong, for example using the input itself as the target. The model then learns to copy the current token, the training loss falls almost to zero, and it can generate nothing useful.',
    [
      [
        'In next-token training, how are the targets made from the input?',
        [
          'The same tokens offset by one, so each target is the following token',
          'The same tokens in the same positions, so each token predicts itself',
          'Human-written labels describing what each sequence is about',
        ],
        0,
        'Position t is trained to predict token t + 1, so the targets are the input shifted along by one.',
      ],
      [
        'What is teacher forcing?',
        [
          'Conditioning each prediction on the true previous tokens, not the model’s own',
          'Fine-tuning a small model on the outputs of a larger teacher model',
          'Feeding the model its own samples during training to mimic generation',
        ],
        0,
        'Because the true prefix is always given, every position trains in parallel. The cost is exposure bias: at inference the model must condition on its own, possibly flawed, outputs.',
      ],
      [
        'Why is next-token prediction called self-supervised?',
        [
          'The labels are the text’s own next tokens, so no annotation is needed',
          'The model generates its own training text and then learns from it',
          'The model chooses which of its own predictions to learn from',
        ],
        0,
        'Any text supplies its own targets, which is why pre-training can use trillions of tokens.',
      ],
    ],
    [
      [
        'What is the pre-training objective of a GPT-style LLM, and why does such a simple objective produce capable models?',
        [
          'Maximize the log-likelihood of each token given the previous ones, that is, minimize next-token cross-entropy over a huge corpus.',
          'It is self-supervised, so it scales to trillions of tokens with no labels.',
          'Predicting text well requires modelling grammar, facts, reasoning and the intentions of writers, so these are learned as a by-product.',
          'Capability improves predictably with model size, data and compute.',
        ],
        'What can this objective not give you on its own?',
        'It imitates the training distribution, including its errors and unhelpful styles, so a base model continues text rather than following instructions or reliably telling the truth. Post-training, through supervised fine-tuning and preference tuning, shapes it into an assistant. The objective also gives no reason to say “I do not know” when the text would usually continue confidently.',
      ],
      [
        'What are teacher forcing and exposure bias?',
        [
          'Teacher forcing: during training each position conditions on the true prefix, so all positions train in parallel.',
          'Exposure bias: at generation the model conditions on its own outputs, a distribution it never trained on, so errors can compound.',
          'Large models turn out to be fairly robust to it, and sampling choices and post-training reduce degeneration further.',
        ],
        'Could you train on the model’s own samples instead?',
        'Yes. Scheduled sampling mixes model outputs into training, and reinforcement learning trains on whole sampled sequences scored by a reward. Both are slower, because sampling is sequential, and harder to stabilize, so pre-training uses teacher forcing and methods that learn from the model’s own samples are saved for post-training.',
      ],
    ],
  ),
  lesson(
    'cross-entropy',
    'Cross-entropy and perplexity',
    'Pretraining objective',
    ['raschka:5.1', 'llama3:3.2.1'],
    [
      'The next-token loss as negative log-likelihood',
      'Perplexity as an effective number of choices',
      'Why losses are only comparable with the same tokenizer',
    ],
    'At each position the model outputs a probability distribution over the vocabulary, and the loss looks only at the probability p it gave the true next token: the cross-entropy loss is −log p, averaged over all positions. A confident correct prediction, p near 1, costs almost nothing; a confident wrong one, p near 0, costs a lot. This equals the cross-entropy between the one-hot target and the model’s distribution, and minimizing it is maximum-likelihood training. An untrained model spreads probability evenly, so its loss starts near log V: for GPT-2’s 50,257 tokens, ln 50,257 ≈ 10.8, close to the 10.79 Raschka’s freshly initialized model reports in chapter 5.\n\nPerplexity is the exponential of the average loss, e^loss. It can be read as the number of equally likely tokens the model is effectively choosing between at each step: a perplexity of 20 means it is about as uncertain as if picking uniformly among 20 tokens. Raschka computes it alongside the loss. Both numbers depend on the tokenizer. A tokenizer with longer tokens packs more text into each prediction, so its per-token loss is higher for an equally good model; comparisons across tokenizers should normalize by characters or bytes instead, for example as bits per byte. The loss is also what scaling laws predict: Llama 3 forecast benchmark accuracy from the negative log-likelihood of correct answers.',
    'Cross-entropy measures how surprised the model was by each actual next token. Perplexity turns that into a number of choices: the model was about as unsure as if it were rolling a die with that many sides.',
    'If the model gives the true next token a probability of 0.5, the loss at that position is −ln 0.5 ≈ 0.69; at 0.01 it is about 4.6. A model whose loss averages 3.0 nats has a perplexity of e³ ≈ 20.',
    [
      'Take the model’s probability for each true next token.',
      'Average −log p over all positions to get the loss.',
      'Exponentiate the average to get perplexity, and compare models only with the same tokenizer and evaluation data.',
    ],
    'Comparing perplexities across models with different tokenizers or evaluation texts. A lower number can simply mean shorter tokens or easier text, not a better model.',
    [
      [
        'The model gives the correct next token a probability of 0.25. What is the cross-entropy loss at that position, in nats?',
        ['About 1.39', 'About 0.25', 'About 4.0'],
        0,
        'The loss is −ln 0.25 = ln 4 ≈ 1.39. Only the probability of the true token matters.',
      ],
      [
        'Roughly what loss should a randomly initialized model with a 50,257-token vocabulary have?',
        [
          'About ln 50,257 ≈ 10.8',
          'About 0, since nothing has been learned yet',
          'About 50,257, one unit per vocabulary entry',
        ],
        0,
        'Uniform probabilities give each token 1/V, and −ln(1/V) = ln V. A starting loss far above this usually signals a bug.',
      ],
      [
        'Why should perplexities not be compared across models with different tokenizers?',
        [
          'Tokens of different lengths carry different amounts of text per prediction',
          'Perplexity ignores the vocabulary, so differences come only from the data',
          'Larger vocabularies always give lower perplexity, so it only measures size',
        ],
        0,
        'A model with longer tokens predicts more text per step and naturally has a higher per-token loss. Normalizing by bytes or characters puts models on a common scale.',
      ],
    ],
    [
      [
        'What is perplexity, and what are its limitations as a metric?',
        [
          'The exponential of the average per-token negative log-likelihood on held-out text.',
          'It reads as the effective number of equally likely choices per token; lower is better.',
          'It depends on the tokenizer and the evaluation data, so it is only comparable under the same setup.',
          'Low perplexity does not guarantee helpfulness, factuality or instruction following, and post-trained models often score worse on it than their base models.',
        ],
        'How would you compare language models with different tokenizers?',
        'Use bits per byte or per character: sum the negative log-likelihood of the evaluation text in bits and divide by its length in bytes. That measures how well each model compresses the same text regardless of how it is segmented. For capabilities, use downstream benchmarks rather than likelihood alone.',
      ],
      [
        'Why do we minimize cross-entropy rather than, say, maximize the accuracy of the top prediction?',
        [
          'Accuracy is not differentiable and ignores how much probability went to the right answer.',
          'Cross-entropy is the negative log-likelihood, so minimizing it is maximum-likelihood estimation of the data distribution.',
          'It is a proper scoring rule: expected loss is lowest when the model predicts the true distribution, which keeps probabilities meaningful for sampling.',
        ],
        'What is label smoothing, and does LLM pre-training use it?',
        'Label smoothing replaces the one-hot target with a mix of the one-hot vector and a uniform distribution, which penalizes overconfidence. The original Transformer used a value of 0.1 for translation and noted that it hurt perplexity but improved accuracy and BLEU. LLM pre-training generally does not use it, because the goal is a calibrated model of the text distribution.',
      ],
    ],
  ),
  lesson(
    'clm-vs-mlm',
    'Causal versus masked language modelling',
    'Pretraining objective',
    ['token-papers:bert', 'token-papers:gpt3', 'holm:1', 'holm:2.embeddings', 'raschka:1'],
    [
      'Masked language modelling in encoders such as BERT',
      'Causal language modelling in decoders such as GPT',
      'Why decoder-only models dominate general-purpose generation',
    ],
    'BERT (Devlin et al., 2018) is trained with masked language modelling: 15% of input positions are chosen, most of them replaced with a [MASK] token — 80% masked, 10% replaced with a random token and 10% left unchanged — and the model predicts the original tokens using context on both sides. Its attention is bidirectional, so each token’s representation draws on the whole input, which makes encoders strong for classification, retrieval and embeddings: the representation models that Hands-On LLMs contrasts with generative ones. But only the chosen 15% of positions provide a training signal, and the model is never trained to continue text.\n\nGPT-style models use causal language modelling: predict each token from the ones before it, with every position contributing to the loss. A causal model generates by repeatedly sampling its own next token, and any task can be phrased as text to continue. GPT-3 showed that at large scale such a model can learn a task from a few examples in its prompt, with no gradient updates, which its paper calls in-context learning. Encoder–decoder models such as T5 sit in between, with a bidirectional encoder for the input and a causal decoder for the output. For general-purpose assistants decoder-only models won, mainly because a single objective scales simply, trains on every token and handles every task in one generative format. Encoders remain the efficient choice for embeddings and classification.',
    'BERT plays fill-in-the-blanks with the whole sentence in view; GPT plays guess-the-next-word reading left to right. Fill-in-the-blanks makes good readers, and next-word guessing makes writers.',
    'For “The [MASK] sat on the mat”, BERT uses both “The” and “sat on the mat” to predict “cat”. GPT, given “The cat sat on the”, predicts “mat” from the left context alone, but it can then keep writing the next sentence, which BERT cannot.',
    [
      'Ask what the model must do: produce text or represent it.',
      'For representation, mask tokens and predict them from both sides, as BERT does.',
      'For generation and general use, predict every next token from the left, as GPT does.',
    ],
    'Using a generative LLM’s hidden state as a sentence embedding without adaptation. Embeddings work best from models trained or fine-tuned for that purpose, typically encoders trained with contrastive objectives.',
    [
      [
        'In BERT’s masked language modelling, roughly what share of positions is selected for prediction?',
        ['15%', '50%', '100%'],
        0,
        'BERT selects 15% of positions; of those, 80% become [MASK], 10% a random token and 10% stay unchanged, and only these positions contribute to the loss.',
      ],
      [
        'Why is a causal language model naturally suited to generation?',
        [
          'Predicting each token from earlier ones is exactly the generation step',
          'It sees the following tokens during training, so it knows what comes next',
          'It is trained only on dialogue, which matches how people use it',
        ],
        0,
        'Generation is repeated next-token prediction, so a causal model’s training task and its inference task match.',
      ],
      [
        'What did GPT-3 demonstrate about large causal language models?',
        [
          'They can do new tasks from a few examples in the prompt, without updates',
          'They need separate fine-tuning before they can perform any task',
          'They reach their best accuracy with no examples at all in the prompt',
        ],
        0,
        'Few-shot in-context learning appeared at scale: the examples condition the model while its weights stay unchanged.',
      ],
    ],
    [
      [
        'Compare encoder-only, decoder-only and encoder–decoder transformers. When would you use each?',
        [
          'Encoder-only (BERT): bidirectional attention and masked language modelling; classification, retrieval and embeddings.',
          'Decoder-only (GPT, Llama): causal attention and next-token prediction; generation and general-purpose assistants.',
          'Encoder–decoder (T5, the original Transformer): a bidirectional encoder plus a causal decoder with cross-attention; translation, summarization and speech recognition.',
          'Decoder-only dominates large general models thanks to its simple, scalable objective and one format for every task.',
        ],
        'Why are encoders still used if decoders can do everything?',
        'Cost and fit. For embeddings, retrieval and classification, a small bidirectional encoder is far cheaper per query, sees the whole input at once and naturally produces one vector. Many retrieval and RAG systems use an encoder embedding model for search and a decoder LLM only for the final answer.',
      ],
      [
        'What is in-context learning, and how does it differ from fine-tuning?',
        [
          'In-context learning: the model infers the task from instructions or examples in the prompt and performs it, with no weight changes.',
          'Fine-tuning updates the weights on task data, so the change persists and uses no context space.',
          'In-context learning is flexible and cheap to try, but limited by context length and sensitive to the choice and order of examples.',
        ],
        'What mechanism might explain in-context learning?',
        'One concrete piece is the induction head, an attention head that finds an earlier occurrence of the current pattern and copies what followed it. Olsson et al. found these heads form in a sudden phase of training that coincides with a jump in in-context learning. More complex in-context behaviour is much less well understood.',
      ],
    ],
  ),
  lesson(
    'pretraining-data',
    'Pre-training data and compute',
    'Pretraining objective',
    ['chinchilla:3', 'chinchilla:4', 'llama3:3.1', 'llama3:3.2.1', 'llama3:3.4'],
    [
      'Compute-optimal training: the Chinchilla result',
      'Why modern models train far past compute-optimal',
      'Data quality, mixtures and annealing in Llama 3',
    ],
    'Hoffmann et al. (2022) asked how to split a fixed compute budget between model size and training tokens. Three different methods agreed that both should grow in equal proportion: double the model, double the data. Their 70B-parameter Chinchilla, trained on 1.4 trillion tokens, about 20 tokens per parameter, used the same compute as the 280B-parameter Gopher and outperformed it, showing that earlier large models had been undertrained. Llama 3 repeated the analysis on its own data. Extrapolating its fits to a budget of 3.8 × 10²⁵ FLOPs suggested a 402B-parameter model trained on 16.55T tokens, and Meta trained a 405B model on 15.6T tokens.\n\nCompute-optimal means the lowest loss for a given training budget, not the best model to deploy. Smaller models are cheaper on every request, so Llama 3 also trained its smaller models on its roughly 15T-token corpus, about 1,900 tokens per parameter for the 8B model, far past compute-optimal; the paper reports that they beat compute-optimal models with the same inference budget. What the tokens are matters as much as how many there are. Llama 3 filtered and deduplicated web data, used classifiers to judge quality and to downsample over-represented topics, settled on a mix of roughly 50% general knowledge, 25% mathematics and reasoning, 17% code and 8% multilingual text, and finished with annealing: over the final 40M tokens the learning rate fell to zero while very high-quality sources were upsampled, and averaged checkpoints formed the final model.',
    'For a fixed training budget, Chinchilla says grow the model and the dataset together. When many people will use the model, it pays to train a smaller one for much longer, and the quality of what it reads matters as much as the amount.',
    'Chinchilla’s ratio of about 20 tokens per parameter would give an 8B model 160B tokens. Llama 3 8B saw roughly 15T, almost a hundred times more: extra training compute paid once, in exchange for a model that is cheap to serve and stronger than its size suggests.',
    [
      'Fix the compute budget and fit how loss depends on model size and training tokens.',
      'Choose the compute-optimal split, then shift towards a smaller model trained longer if inference cost matters.',
      'Spend as much care on data quality and mixture as on quantity, and anneal on the best data at the end.',
    ],
    'Treating 20 tokens per parameter as a law for training any model. It describes the cheapest way to reach a given loss with a fixed training budget, under one paper’s setup and data, not the best model to ship.',
    [
      [
        'What did the Chinchilla paper conclude about model size and training data?',
        [
          'For a fixed compute budget, size and data should grow in equal proportion',
          'Model size matters far more than data, so spend compute on parameters',
          'Data matters far more than size, so train the smallest workable model',
        ],
        0,
        'Its three approaches agreed that parameters and tokens should grow together, which showed that models such as Gopher were undertrained.',
      ],
      [
        'Why did Llama 3 train its 8B model far beyond the compute-optimal number of tokens?',
        [
          'A smaller model trained longer gives better quality for its inference cost',
          'Compute-optimal training is unstable for models below about 10B parameters',
          'Extra tokens were needed to train the larger 128K-token vocabulary',
        ],
        0,
        'Inference cost depends on model size, not on training tokens, so over-training a small model buys quality that is cheap to serve.',
      ],
      [
        'What is the annealing stage at the end of Llama 3’s pre-training?',
        [
          'Lowering the learning rate to zero at the end while upsampling the best data',
          'Freezing every layer except the embeddings for the final tokens',
          'Raising the learning rate again to escape a poor local minimum',
        ],
        0,
        'Over the final 40M tokens the learning rate fell linearly to zero, the mix favoured very high-quality sources, and checkpoints were averaged.',
      ],
    ],
    [
      [
        'What is the Chinchilla result, and is it still how models are trained?',
        [
          'For a fixed training budget, loss is lowest when parameters and tokens grow together, about 20 tokens per parameter in that paper.',
          'It showed that earlier models were undertrained: Chinchilla, 70B on 1.4T tokens, beat the 280B Gopher at equal compute.',
          'Today smaller models are trained far past that point because inference cost depends on model size; Llama 3 8B saw roughly 15T tokens.',
          'Compute-optimal analysis is still used to size the largest model a budget allows, as Llama 3 did for 405B.',
        ],
        'What limits training on ever more tokens?',
        'High-quality data. The supply of good, deduplicated text is finite, and repeating data gives diminishing returns after a few passes. Labs respond with better filtering, more code and mathematics, multilingual and synthetic data and carefully tuned mixtures, which is why data work fills so much of every recent technical report.',
      ],
      [
        'How do labs decide what goes into a pre-training mix?',
        [
          'Clean and filter: remove boilerplate, personal data and unsafe content, deduplicate, and score quality with heuristics and model-based classifiers.',
          'Balance domains: classify content, downsample over-represented categories and upsample code, mathematics and multilingual text.',
          'Choose proportions with small-scale experiments and scaling laws; Llama 3 ended near 50% general knowledge, 25% maths and reasoning, 17% code and 8% multilingual.',
          'Anneal on high-quality data at the end, and keep benchmark training sets out to avoid contamination.',
        ],
        'How did Llama 3 use annealing to judge the value of a new dataset?',
        'It took an 8B model halfway through training, annealed its learning rate to zero over 40B tokens with 30% of the mix from the new dataset and 70% from the default mix, and measured the gain on benchmarks. That is far cheaper than running a scaling-law study for every small dataset.',
      ],
    ],
  ),
  lesson(
    'post-training',
    'From pre-trained model to assistant',
    'Pretraining objective',
    [
      'raschka:7',
      'holm:12.sft',
      'holm:12.pref',
      'llama3:4',
      'token-papers:instructgpt',
      'token-papers:dpo',
    ],
    [
      'What a base model does and does not do',
      'Supervised fine-tuning on instructions and conversations',
      'Preference tuning with RLHF and DPO',
    ],
    'A pre-trained base model continues text. Ask it a question and it may answer it, or it may produce more questions, because that is often how such text continues on the web. Post-training turns it into an assistant. Supervised fine-tuning (SFT) trains on examples of instructions or conversations paired with good responses, using the same next-token loss but usually counting only the response tokens. Raschka’s chapter 7 fine-tunes the book’s GPT model on instruction data in exactly this way, and Hands-On LLMs walks through the three stages of building an assistant: pre-training, supervised fine-tuning and preference tuning.\n\nPreference tuning learns from comparisons rather than demonstrations: for one prompt, which of two responses is better? InstructGPT (Ouyang et al., 2022) trained a reward model on human comparisons and optimized the language model against it with reinforcement learning (PPO), with a penalty for drifting from the SFT model. Direct preference optimization (DPO) skips the separate reward model and the RL loop, training directly on preferred and rejected pairs with a classification-style loss on log-probability ratios. Llama 3 combined the ideas: a reward model picked the best of several sampled responses, SFT trained on those, then DPO, repeated over six rounds with fresh data. Post-training mostly changes behaviour rather than knowledge; what the model knows comes overwhelmingly from pre-training.',
    'Pre-training produces a model that has read a vast amount but is not trying to help anyone. Fine-tuning on good examples teaches it the assistant’s role, and preference tuning teaches it which of its own answers people prefer.',
    'Asked “What is the capital of France?”, a base model might continue “What is the capital of Germany? What is the capital of Italy?” as if writing a quiz. After SFT on question-and-answer conversations it replies “The capital of France is Paris.” Preference tuning then nudges it, for example, towards clear answers over rambling ones.',
    [
      'Pre-train on raw text to learn language and knowledge.',
      'Fine-tune on curated instruction and conversation examples, with the loss on the response tokens.',
      'Tune on preferences, through a reward model and RL or directly with DPO, while staying close to the fine-tuned model.',
    ],
    'Expecting post-training to supply missing knowledge. It mostly shapes format, style and behaviour; facts the base model never learned are hard to add this way, and fine-tuning on unfamiliar facts can encourage confident errors.',
    [
      [
        'How does supervised fine-tuning differ from pre-training?',
        [
          'It uses curated instruction–response data, usually with loss only on responses',
          'It replaces next-token loss with a reward for responses people rate highly',
          'It trains a fresh model from random weights on conversation data',
        ],
        0,
        'SFT keeps the next-token objective but changes the data to demonstrations of the behaviour you want.',
      ],
      [
        'What does DPO avoid, compared with RLHF using PPO?',
        [
          'A separate reward model and a reinforcement learning loop',
          'Any need for pairs of preferred and rejected responses',
          'A reference model to measure how far the policy has moved',
        ],
        0,
        'DPO turns preference pairs directly into a loss on the policy’s log-probability ratios relative to a reference model.',
      ],
      [
        'What does the reward model do in RLHF?',
        [
          'Scores responses to predict which ones people would prefer',
          'Writes new prompts so the policy sees more varied requests',
          'Generates the preferred responses that the policy imitates',
        ],
        0,
        'It is trained on human comparisons and then serves as the optimization target, standing in for a person rating every sample.',
      ],
    ],
    [
      [
        'Walk me through how a base LLM becomes a chat assistant.',
        [
          'Pre-training on trillions of tokens produces a base model that continues text.',
          'Supervised fine-tuning on instruction and multi-turn conversation data, in a chat template, teaches the assistant format.',
          'Preference tuning, RLHF with a reward model and PPO or DPO, aligns responses with human or AI preferences for helpfulness and safety.',
          'Labs iterate in rounds with new data, as in Llama 3’s rejection sampling, SFT and DPO repeated six times.',
        ],
        'Why are post-trained models often less well calibrated than base models?',
        'Preference tuning rewards answers people prefer, and those tend to be confident and decisive, so the model learns to put high probability on a single answer even when it is unsure. The GPT-4 technical report shows a well-calibrated pre-trained model whose calibration was reduced by post-training.',
      ],
      [
        'How does DPO work at a high level?',
        [
          'It uses pairs of responses to the same prompt, one preferred and one rejected.',
          'It raises the log-probability of the preferred response and lowers the rejected one, measured relative to a frozen reference model.',
          'It is derived from the same objective as RLHF with a KL penalty, but needs no explicit reward model and no sampling during training.',
        ],
        'What are DPO’s weaknesses compared with online reinforcement learning?',
        'It learns only from a fixed set of pairs, so it cannot explore or get feedback on its own new outputs, and it can overfit the preference data, for example by lowering the probability of both responses. Online methods sample fresh responses and score them, which costs more but adapts as the model changes; Llama 3 approximates this by running several rounds with newly collected preferences.',
      ],
    ],
  ),
];
