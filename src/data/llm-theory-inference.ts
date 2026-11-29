import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('llm', true);

// Sampling, the KV cache and log-probs: what happens when a trained model is
// used. Mapped to Raschka chapters 4 and 5 and the KV-cache and attention
// bonus notebooks, Hands-On LLMs chapters 3 and 6, the Llama 3 report and the
// decoding, serving and calibration papers.
export const inferenceLessons = [
  lesson(
    'decoding',
    'From logits to text: greedy and beam search',
    'Sampling',
    ['raschka:4.7', 'holm:3.sampling', 'decoding-papers:nucleus'],
    [
      'The generation loop: predict, choose, append, repeat',
      'Greedy decoding and beam search',
      'Why maximizing probability produces dull, repetitive text',
    ],
    'Generation is a loop. Run the model on the current tokens, take the logits at the last position, turn them into a distribution over the vocabulary, choose one token, append it and repeat until an end token or a length limit. Everything about decoding lies in how that token is chosen. Greedy decoding takes the most likely token every time, which is what Raschka’s first generation function in section 4.7 does and what Hands-On LLMs starts from when it shows the model choosing a single token from the distribution. Greedy decoding is deterministic and cheap, but it can commit to a choice that looks best locally and leads somewhere worse. Beam search keeps the b most probable partial sequences at each step and extends each one, approximating the most probable whole sequence; it works well for tasks with one right answer, such as translation.\n\nFor open-ended text, the most probable sequence is often a poor one. Holtzman et al. showed that maximization-based decoding, greedy and beam search alike, produces bland, generic text that falls into repetitive loops, and that human writing is not the most probable text under a model: people regularly choose words the model ranks low. Repetition also feeds itself, because once a phrase is in the context, repeating it becomes more likely. Sampling from the distribution cures the blandness but brings the opposite problem: the long tail of unlikely tokens adds up to a lot of probability, and an occasional absurd choice can derail the text. Temperature and truncation, the next two lessons, strike the balance.',
    'Greedy decoding always picks the safest next word, so it writes like someone filling in a form: correct, flat and prone to repeating itself. Sampling adds variety, but needs guard rails so it does not pick absurd words.',
    'Greedy decoding from a small model given “I like to” can produce “I like to play with my friends. I like to play with my friends. I like to …”, because once the phrase has appeared, repeating it becomes the single most probable continuation at every step.',
    [
      'Get the next-token logits from the last position.',
      'Choose a token: the argmax for greedy decoding, the best b sequences for beam search, or a random draw for sampling.',
      'Append it and repeat until an end token or the length limit.',
    ],
    'Using greedy decoding or beam search for chat or creative writing because it is “most likely”. For open-ended text the highest-probability output is not the best one, and it invites repetition.',
    [
      [
        'What does greedy decoding do at each step?',
        [
          'Chooses the single most probable next token',
          'Samples a token in proportion to its probability',
          'Keeps several candidate sequences and extends each one',
        ],
        0,
        'Greedy decoding takes the argmax of the distribution, so the same prompt always gives the same output.',
      ],
      [
        'What did Holtzman et al. observe about maximization-based decoding for open-ended text?',
        [
          'It produces bland, repetitive text quite unlike human writing',
          'It produces the text closest to human writing, since people pick likely words',
          'It produces incoherent text, because it often picks unlikely tokens',
        ],
        0,
        'Human text often contains low-probability words. Maximizing likelihood avoids them and drifts into generic, looping text.',
      ],
      [
        'For which task is beam search a reasonable choice?',
        [
          'Translation, where each input has roughly one correct output',
          'Writing a short story, where surprising turns make the text better',
          'Brainstorming, where many different ideas are wanted from one prompt',
        ],
        0,
        'When the target is close to a single right answer, searching for the most probable sequence helps; for open-ended text it hurts both diversity and quality.',
      ],
    ],
    [
      [
        'Compare greedy decoding, beam search and sampling.',
        [
          'Greedy: the argmax at each step; deterministic and fast, but short-sighted and prone to repetition.',
          'Beam search: keep the top b partial sequences by total log-probability; better for constrained tasks such as translation, b times the cost, and inclined to short, generic outputs.',
          'Sampling: draw from the adjusted distribution; diverse and more human-like, but needs temperature or truncation to avoid incoherent tail tokens.',
          'Chat systems almost always sample; greedy decoding is kept for some deterministic and evaluation settings.',
        ],
        'Why does beam search tend to prefer short outputs?',
        'Every token multiplies the sequence probability by a number below 1, so longer sequences have lower total log-probability and ending early looks attractive. Implementations add length normalization, dividing the log-probability by a power of the length, to counter it.',
      ],
      [
        'Why does generated text repeat itself, and how can you reduce it?',
        [
          'Once a phrase is in the context, attention and in-context copying make repeating it more likely, a self-reinforcing loop.',
          'Greedy and beam decoding amplify this because they always take the most probable continuation.',
          'Remedies: sample with temperature and top-p or min-p, add repetition, frequency or presence penalties, and improve the model through data and post-training.',
        ],
        'How do frequency and presence penalties work?',
        'They lower the logits of tokens that have already appeared. A presence penalty subtracts a fixed amount from any token that has appeared at least once, encouraging new topics; a frequency penalty subtracts an amount proportional to how often it has appeared, discouraging verbatim repetition. Too strong a penalty pushes the model away from words it legitimately needs to repeat, such as names.',
      ],
    ],
  ),
  lesson(
    'temperature',
    'Temperature',
    'Sampling',
    ['raschka:5.3', 'holm:6', 'holm:3.sampling'],
    [
      'Dividing logits by T before the softmax',
      'How low and high temperatures reshape the distribution',
      'What temperature can and cannot do',
    ],
    'Sampling draws the next token from softmax(z / T), where z are the logits and T is the temperature. At T = 1 the model’s own distribution is used. Dividing by T below 1 stretches the gaps between logits, so the softmax concentrates on the top tokens, and as T approaches 0 sampling approaches greedy decoding. Dividing by T above 1 shrinks the gaps and flattens the distribution towards uniform, giving more weight to unlikely tokens. Raschka’s section 5.3 shows this with a toy vocabulary of nine words: at a low temperature the model nearly always picks the same word, and at a high one it sometimes picks words that make no sense.\n\nTemperature never changes the order of the tokens, only how sharply probability is concentrated, and it applies the same reshaping at every step whether the model is confident or not. When the model is confident, a moderate temperature changes little; when it is unsure, a high temperature hands real probability to a long tail of poor options, which is why high temperatures are usually paired with truncation such as top-p or min-p. Hands-On LLMs treats temperature and top_p as the two main dials for controlling output. Low temperatures suit extraction, classification and code; moderate ones suit conversation and writing. Even T = 0 is not always perfectly deterministic on real servers, because the order of floating-point additions can change with batch composition and kernels, flipping near-ties between tokens.',
    'Temperature is a contrast knob for the model’s choices. Turn it down and the favourite wins almost every time; turn it up and the outsiders get a real chance.',
    'Logits of 2, 1 and 0 give probabilities of about 0.67, 0.24 and 0.09 at T = 1. At T = 0.5 they become 4, 2 and 0, giving about 0.87, 0.12 and 0.02. At T = 2 they become 1, 0.5 and 0, giving about 0.51, 0.31 and 0.19.',
    [
      'Divide every logit by the temperature T.',
      'Apply the softmax to get the adjusted distribution.',
      'Sample from it: T below 1 concentrates on likely tokens, T above 1 spreads probability out.',
    ],
    'Raising the temperature for “more creative” output without any truncation. It mostly adds incoherence, because it lifts thousands of bad tokens at once, not just the interesting alternatives.',
    [
      [
        'What happens to the sampling distribution as the temperature approaches 0?',
        [
          'It approaches greedy decoding, with nearly all weight on the top token',
          'It approaches a uniform distribution over the whole vocabulary',
          'It approaches the model’s original, unmodified distribution',
        ],
        0,
        'Dividing the logits by a tiny T magnifies the gaps between them, so the softmax concentrates on the largest logit.',
      ],
      [
        'Does changing the temperature change which token is most likely?',
        [
          'No, it only changes how concentrated the probabilities are',
          'Yes, above T = 1 the least likely tokens move to the top',
          'Yes, at low temperatures close runners-up can overtake the top token',
        ],
        0,
        'Dividing every logit by the same positive number keeps their order, so the top token stays on top.',
      ],
      [
        'The logits are 2, 1 and 0. At T = 0.5, about how much probability does the top token get?',
        ['0.87', '0.67', '0.51'],
        0,
        'The logits become 4, 2 and 0, and the softmax gives about 0.87, 0.12 and 0.02. At T = 1 the top token gets about 0.67, and at T = 2 about 0.51.',
      ],
    ],
    [
      [
        'What does temperature do mathematically, and how would you choose it?',
        [
          'It divides the logits by T before the softmax: T below 1 sharpens, T above 1 flattens, and T near 0 is greedy decoding.',
          'It preserves the ranking of tokens and applies the same reshaping at every step.',
          'Use low temperatures for factual, extraction and code tasks and moderate ones for conversation and writing, combining higher temperatures with truncation.',
          'Choose it empirically for the task, since the best value depends on the model and its post-training.',
        ],
        'Why is temperature 0 not always deterministic in production?',
        'Greedy decoding is deterministic in exact arithmetic, but GPUs add floating-point numbers in orders that depend on batch size, the other requests in the batch and the kernels chosen. Tiny differences can flip a near-tie between two tokens, after which the outputs diverge. Deterministic serving needs batch-invariant kernels, at some cost in speed.',
      ],
      [
        'Is sampling temperature the same thing as temperature scaling for calibration?',
        [
          'Both divide the logits by a temperature before the softmax.',
          'Sampling temperature is a decoding choice that changes how varied the generated text is.',
          'Calibration temperature scaling, as in Guo et al., fits one T on validation data so that predicted confidence matches observed accuracy, without changing any prediction.',
        ],
        'How would you calibrate a classifier built on an LLM’s token probabilities?',
        'Collect labelled validation examples, read the probabilities the model assigns to each label token, and fit a single temperature, or a small logistic regression on the log-probabilities, to minimize negative log-likelihood. Then check calibration on held-out data with a reliability diagram or expected calibration error.',
      ],
    ],
  ),
  lesson(
    'truncation',
    'Top-k, top-p and min-p sampling',
    'Sampling',
    [
      'raschka:5.3',
      'holm:6',
      'decoding-papers:top-k',
      'decoding-papers:nucleus',
      'decoding-papers:min-p',
    ],
    [
      'Top-k: keep a fixed number of candidates',
      'Top-p: keep the smallest set covering probability p',
      'Min-p, and how truncation interacts with temperature',
    ],
    'Truncation sampling cuts off the unreliable tail of the distribution before sampling. Top-k sampling (Fan et al., 2018) keeps only the k most likely tokens, sets the rest to zero and renormalizes; Raschka implements it by setting the logits outside the top k to −∞. A fixed k is crude, though. When the model is confident, k = 50 still admits 49 poor options; when many continuations are plausible, it may cut off good ones. Nucleus or top-p sampling (Holtzman et al., 2019) adapts to the distribution: it keeps the smallest set of top tokens whose probabilities add up to at least p, such as 0.9, so the set is small when the distribution is peaked and large when it is flat.\n\nMin-p sampling (Nguyen et al., 2024) sets the threshold relative to the top token: keep every token whose probability is at least p_min times the most likely token’s. With p_min = 0.1, a top token at 0.6 sets the bar at 0.06, while a top token at only 0.05 lowers it to 0.005 and lets many candidates through. Its authors report better quality and diversity than top-p, especially at high temperatures. The order of operations matters. Common implementations apply temperature first and truncate afterwards, so raising T also enlarges the top-p set, but conventions differ between libraries. And truncation only limits which tokens are allowed; it does not improve the model’s ranking of them.',
    'Top-k says “consider the best k words”. Top-p says “consider the best words until they cover 90% of the probability”. Min-p says “consider any word at least a tenth as likely as the favourite”. All three discard the long tail before drawing.',
    'Suppose the top tokens have probabilities 0.5, 0.3, 0.1 and 0.05, and the rest share 0.05. With top-p = 0.9 the nucleus is the first three tokens (0.5 + 0.3 + 0.1 = 0.9), renormalized to about 0.56, 0.33 and 0.11. With min-p = 0.15 the threshold is 0.075, so the same three survive. With top-k = 2 only the first two remain, at 0.625 and 0.375.',
    [
      'Apply the temperature to the logits.',
      'Truncate: keep the top k, the smallest set covering p, or every token above p_min times the top probability.',
      'Renormalize the kept probabilities and sample.',
    ],
    'Stacking several truncation methods and a high temperature without checking what survives. Libraries apply them in their own order, and the combined effect can be far more or far less restrictive than intended.',
    [
      [
        'How does top-p (nucleus) sampling choose its candidates?',
        [
          'The smallest set of top tokens whose probabilities sum to at least p',
          'Exactly p × 100 tokens, whatever their individual probabilities',
          'Every token whose own probability is at least p, renormalized',
        ],
        0,
        'The set adapts to the shape of the distribution: a few tokens when the model is confident, many when it is unsure.',
      ],
      [
        'What is the main weakness of a fixed top-k?',
        [
          'One k is too many when the model is sure and too few when it is not',
          'It always keeps the least likely tokens instead of the most likely',
          'It cannot be combined with temperature in the same sampler',
        ],
        0,
        'Distributions vary from step to step. A fixed count ignores that, which motivated top-p and min-p.',
      ],
      [
        'With min-p = 0.1 and a top-token probability of 0.6, which tokens are kept?',
        [
          'Those with probability of at least 0.06',
          'Those with probability of at least 0.1',
          'Only the top token',
        ],
        0,
        'Min-p scales its threshold by the top probability: 0.1 × 0.6 = 0.06. A less confident top token would lower the bar.',
      ],
    ],
    [
      [
        'Explain top-k, top-p and min-p sampling, and when you might prefer each.',
        [
          'All three remove the low-probability tail before sampling, then renormalize.',
          'Top-k keeps a fixed number of tokens: simple, but blind to how peaked the distribution is.',
          'Top-p keeps the smallest set covering probability p: adaptive and the most widely used.',
          'Min-p keeps tokens above a fraction of the top probability: also adaptive, and more robust at high temperatures.',
        ],
        'Should temperature be applied before or after truncation?',
        'The order changes the result. Applied first, a higher temperature flattens the distribution, so the top-p set grows and more diverse tokens survive; applied after, truncation is decided on the original distribution and temperature only reshapes the survivors. Hugging Face and most servers apply temperature first, but check your library rather than assume.',
      ],
      [
        'A user reports that a chatbot sometimes produces a nonsensical word in the middle of a sentence. What would you check?',
        [
          'The sampling settings: a high temperature, no truncation, or truncation applied before temperature.',
          'Whether a strong frequency or repetition penalty is pushing the model off natural words.',
          'Tokenization or template problems, such as unusual whitespace or a mismatched chat template.',
          'Whether it still happens at low temperature; if it does, the cause is the model or the input, not sampling.',
        ],
        'How would you make outputs more varied without making them incoherent?',
        'Raise the temperature moderately together with an adaptive truncation, such as top-p around 0.9 or min-p around 0.05 to 0.1, so only plausible alternatives gain probability. For variety across many outputs, as in brainstorming, it often works better to sample several candidates and keep the diverse ones than to push the temperature high.',
      ],
    ],
  ),
  lesson(
    'constrained',
    'Structured output and constrained decoding',
    'Sampling',
    ['holm:6.grammar', 'decoding-papers:guided'],
    [
      'Masking logits so the output must follow a grammar or schema',
      'Matching a character-level grammar to token-level choices',
      'What constraints guarantee and what they do not',
    ],
    'Applications often need output in a fixed format: JSON matching a schema, one of a few labels, valid SQL. Asking nicely in the prompt usually works, but not always. Constrained decoding makes it certain. At each step, work out which tokens could continue a valid output, set the logits of all the others to −∞ and sample from what remains. Hands-On LLMs shows this with a grammar that forces a JSON response. Because the model can only choose valid continuations, the finished output is guaranteed to parse, and once the mask can be computed efficiently it adds little cost.\n\nThe difficulty is that grammars are written over characters while the model chooses tokens, which may cover several characters, part of a keyword, or a closing quote together with a comma. Willard and Louf (2023), the basis of the Outlines library, compile a regular expression or grammar into a finite-state machine and precompute, for every state, which vocabulary tokens keep the output valid, so each step’s mask becomes a quick lookup. A constraint guarantees form, not content: the JSON will parse, but its values can still be wrong. Forcing a model into a format it would not naturally produce can also lower quality, for example when a schema makes it commit to an answer field before the reasoning that would have supported it.',
    'Constrained decoding lays a stencil over the model’s choices. At every step only the tokens that keep the output valid can be picked, so the result always fits the shape you need, though what it says is still up to the model.',
    'To force an answer of exactly “yes” or “no”, allow only tokens that begin one of those words at the first step, then only tokens that complete the chosen word, then only the end token. Even if the model would have preferred “Probably”, the output is guaranteed to be one of the two answers, and the model’s own probabilities decide between them.',
    [
      'Express the required format as a grammar, a regular expression or a schema.',
      'At each step, compute which tokens keep the partial output valid and set the rest to −∞.',
      'Sample from the remaining tokens, and stop when the grammar reaches an accepting state.',
    ],
    'Ordering a JSON schema so the model must commit to an answer before it explains itself. Constrained output follows the field order, so put reasoning fields before answer fields when reasoning matters.',
    [
      [
        'How does constrained decoding guarantee a valid format?',
        [
          'It sets the logits of format-breaking tokens to −∞ before sampling',
          'It retries generation until an output happens to parse correctly',
          'It fine-tunes the model on the schema briefly at request time',
        ],
        0,
        'Only valid continuations can be sampled, so every finished output satisfies the grammar.',
      ],
      [
        'Why is matching a character-level grammar to an LLM tricky?',
        [
          'Tokens can span several characters, so whole tokens must match the grammar',
          'LLMs cannot produce punctuation characters such as braces and quotes',
          'Grammar constraints work only with greedy decoding, never with sampling',
        ],
        0,
        'A single token may close a string and begin the next field; efficient libraries precompute which tokens are allowed from each grammar state.',
      ],
      [
        'What does constrained decoding not guarantee?',
        [
          'That the content of the output is correct',
          'That the output parses as valid JSON',
          'That the output follows the grammar',
        ],
        0,
        'The mask enforces structure. The values chosen inside that structure are only as good as the model’s probabilities.',
      ],
    ],
    [
      [
        'How would you get an LLM to reliably return JSON that matches a schema?',
        [
          'Describe the schema with examples in the prompt, and use the provider’s structured-output mode where available.',
          'Use constrained decoding: compile the schema into a grammar and mask invalid tokens at each step, which guarantees parseable output.',
          'Validate the parsed result against the schema and business rules anyway, and retry or repair on failure.',
          'Keep the schema simple and put reasoning fields before answer fields.',
        ],
        'Can constraints hurt quality?',
        'Yes. Forcing the model into an unnatural format, or masking the tokens it would naturally use to express an answer, can push it onto lower-probability paths. Field order matters too: if the answer must come before the reasoning, the model loses the benefit of reasoning first. Test the task with and without constraints.',
      ],
      [
        'What else is logit masking used for besides JSON?',
        [
          'Restricting answers to a fixed label set for classification.',
          'Banning tokens, such as a special token or unwanted words, or forcing a specific prefix.',
          'Tool calling, where arguments must match a function signature.',
          'Grammar-constrained code or SQL generation.',
        ],
        'How do you restrict output to a label set cheaply?',
        'Tokenize each allowed label, build a prefix tree of their token sequences and, at each step, allow only the tokens that continue some label. For single-token labels this is one mask at the first step, and comparing the label tokens’ logits directly gives class probabilities as well.',
      ],
    ],
  ),
  lesson(
    'prefill-decode',
    'Prefill and decode',
    'KV cache',
    ['holm:3.io', 'decoding-papers:inference', 'llama3:6'],
    [
      'The two phases of generation and what each costs',
      'Why decoding is limited by memory bandwidth',
      'Time to first token and time per output token',
    ],
    'Serving a request has two phases. In prefill, the model processes the whole prompt in one forward pass with every position in parallel, computing the keys and values for each prompt token and the logits for the first new token. This looks like a training forward pass: large matrix multiplications that keep the GPU’s arithmetic units busy, so prefill is compute-bound and its time grows with prompt length. Then comes decode: one new token per forward pass, each pass running the whole model for a single position per sequence.\n\nIn decode, each step must read every weight of the model, plus the cache of earlier keys and values, from GPU memory, yet does very little arithmetic per byte read, because it handles one token per sequence. Decoding is therefore limited by memory bandwidth, not compute. An 8B-parameter model in 16-bit precision reads about 16 GB per step, so a GPU with 3 TB/s of bandwidth cannot exceed roughly 190 steps per second for a single sequence, however fast its arithmetic. Batching many requests reuses each weight read for many sequences, which is why servers batch aggressively. The two phases map onto the two latencies users feel: time to first token, set mostly by queueing and prefill, and time per output token, set by decode. Pope et al. analyse these trade-offs for large-scale inference, and the Llama 3 paper tunes its serving separately for the prefill and decoding stages.',
    'Reading the prompt is like reading a page at a glance; writing the answer is like writing it one word at a time, fetching your whole memory for each word. The first is limited by how fast you think, the second by how fast you can fetch.',
    'For a 2,000-token prompt and a 500-token answer, prefill handles the 2,000 tokens in one parallel pass, while decode needs 500 sequential passes. Decode processes a quarter as many tokens but usually takes much longer, because each pass does very little useful arithmetic for all the memory it reads.',
    [
      'Prefill: run the prompt through the model in parallel, filling the KV cache and producing the first token.',
      'Decode: run one position per step, reading all the weights and the cache each time.',
      'Measure both: time to first token for prefill, time per output token for decode.',
    ],
    'Optimizing tokens per second for a single user and assuming that reflects serving cost. Throughput across a batch and latency for each user pull in different directions: bigger batches raise throughput but slow each stream.',
    [
      [
        'Why is the decode phase usually limited by memory bandwidth rather than compute?',
        [
          'Each step reads all weights and the cache to make one token per sequence',
          'Decode multiplies larger matrices than prefill, so it needs more compute',
          'Decode cannot use the GPU’s tensor cores, so it falls back to slow kernels',
        ],
        0,
        'The arithmetic per byte read is tiny for a single token, so the GPU spends most of each step waiting for memory.',
      ],
      [
        'Which latency does a long prompt mainly increase?',
        [
          'Time to first token',
          'Only the time per output token',
          'Neither, because prompts are processed for free',
        ],
        0,
        'The whole prompt must be prefilled before the first new token appears. A long prompt also makes each decode step slightly slower by enlarging the cache.',
      ],
      [
        'Why does batching many requests improve serving throughput?',
        [
          'Each weight read from memory is reused for every sequence in the batch',
          'Batching lets the server skip layers that the requests do not need',
          'Batching merges similar prompts so fewer tokens are processed',
        ],
        0,
        'Decode is bandwidth-bound, so serving many sequences per weight read raises useful arithmetic per byte, until compute or KV-cache memory runs out.',
      ],
    ],
    [
      [
        'Explain the difference between prefill and decode in LLM inference.',
        [
          'Prefill processes the prompt in parallel: compute-bound, it sets time to first token and fills the KV cache.',
          'Decode generates one token per step: bandwidth-bound, since all the weights and the cache are read for each token.',
          'Batching helps decode a great deal and prefill much less, so systems schedule them differently, sometimes on separate GPUs.',
          'Prompt length drives prefill cost; output length drives the number of decode steps.',
        ],
        'What is the theoretical ceiling on decode speed for one sequence?',
        'Roughly memory bandwidth divided by the bytes read per step, the weights plus the KV cache. For an 8B model in 16-bit precision, about 16 GB, on a GPU with about 3 TB/s, that is under 200 tokens per second for a single sequence. Quantizing the weights to 8 or 4 bits raises the ceiling almost proportionally, which is why quantization speeds up decoding.',
      ],
      [
        'How would you reduce time to first token for a chatbot with a long system prompt?',
        [
          'Prefix caching: compute the KV cache for the shared system prompt once and reuse it across requests.',
          'Shorten or compress the prompt, and move rarely needed instructions into retrieval.',
          'Use chunked prefill and scheduling so long prompts do not block other users, with enough prefill capacity.',
          'Stream tokens so users see output as soon as the first one is ready.',
        ],
        'Why is prefix caching safe?',
        'With a causal mask, the keys and values for a prefix depend only on the prefix tokens, not on anything after them. Any request beginning with exactly the same tokens would compute exactly the same cache entries, so reusing them gives identical results. If even one token differs the cache cannot be reused from that point on, so the shared part must come first and be identical.',
      ],
    ],
  ),
  lesson(
    'kv-cache',
    'The KV cache',
    'KV cache',
    ['raschka:kv-cache', 'holm:3.kv'],
    [
      'What is recomputed without a cache',
      'Why cached keys and values stay valid',
      'What the cache costs, and when it cannot be used',
    ],
    'To generate token t + 1, the new token’s query must attend to the keys and values of all t earlier tokens. A naive loop recomputes them at every step by running the model over the whole sequence again, so generating n tokens repeats almost all of the work n times. The KV cache stores every layer’s keys and values as they are computed. At each decode step the model computes the query, key and value for the new token only, appends the new key and value to the cache and attends from the new query over the cached entries. Hands-On LLMs times generation with and without the cache, and Raschka’s bonus notebook adds a cache to the book’s GPT model and measures the speed-up.\n\nThe cache is valid because of the causal mask: an earlier token never attends to later ones, so its keys and values never change once computed. That is also why bidirectional encoders cannot use a cache in the same way, and why training needs none, since it processes every position in parallel anyway. Raschka lists the costs: more complex code, more memory and no use during training. The memory grows linearly with the number of tokens and must be held for every active sequence, and for long contexts and large batches the cache can outgrow the model itself. With RoPE, keys are cached after rotation, so the code must track each new token’s position to rotate it correctly, and reset the cache between unrelated prompts.',
    'Without a cache, the model rereads the whole conversation before writing each new word. The KV cache keeps its notes on everything already read, so each new word only needs notes on itself.',
    'Generating 1,000 tokens after a 1,000-token prompt without a cache means forward passes over 1,001, 1,002 and so on up to 2,000 tokens, about 1.5 million token positions of work. With a cache the prompt is processed once and each new token costs one position, about 2,000 in total, although each step still attends over the growing cache.',
    [
      'During prefill, store every layer’s keys and values for the prompt.',
      'At each decode step, compute q, k and v for the new token only and append k and v to the cache.',
      'Attend from the new query over all cached keys and values, then repeat.',
    ],
    'Reusing a KV cache for a request whose prefix differs anywhere, or forgetting to reset it. Every entry depends on all the tokens before it, so a cache is valid only for exactly the token sequence that produced it.',
    [
      [
        'Why can the keys and values of earlier tokens be cached during generation?',
        [
          'Under causal attention, earlier tokens’ keys and values never change',
          'Keys and values depend only on each token’s ID, not on its context',
          'The cache is refreshed after every step, so stale entries are replaced',
        ],
        0,
        'Each position’s computation depends only on itself and earlier positions, so appending tokens leaves earlier keys and values untouched.',
      ],
      [
        'What does each decode step compute when a KV cache is used?',
        [
          'q, k and v for the new token only, attending over the cached entries',
          'Keys and values for every token again, reusing only the queries',
          'Only the output layer, since the blocks’ results are all cached',
        ],
        0,
        'The new token still passes through every layer, but only for its own position, reusing everything earlier from the cache.',
      ],
      [
        'Why is no KV cache needed during training?',
        [
          'Teacher forcing computes every position in one parallel pass',
          'Training uses bidirectional attention, which a cache cannot handle',
          'Training sequences are too short for caching to save any time',
        ],
        0,
        'The cache saves repeated work in sequential generation. Training computes every position at once, so there is nothing to reuse.',
      ],
    ],
    [
      [
        'What is the KV cache, and why does it speed up generation?',
        [
          'It stores each layer’s key and value vectors for every token processed so far.',
          'Each new token computes only its own q, k and v and attends over the cache, instead of rerunning the whole sequence.',
          'The work per generated token drops from the whole sequence through every layer to one position per layer, plus attention over the cache.',
          'It is valid because causal attention keeps earlier keys and values independent of later tokens.',
        ],
        'What is the downside of the KV cache?',
        'Memory. It grows linearly with sequence length and batch size, and every decode step must read all of it, so for long contexts it can exceed the weights in size and becomes the main limit on batch size and speed. That motivates grouped-query attention, multi-head latent attention, sliding windows, cache quantization and paged memory management.',
      ],
      [
        'Could you use a KV cache with a bidirectional encoder?',
        [
          'Not in the same way: in an encoder every token attends to every other, including later ones.',
          'Appending a token changes the keys and values of all earlier tokens in every layer above the first, so cached entries go stale.',
          'Encoders process a fixed input in one pass anyway, so they do not face the sequential generation problem.',
        ],
        'Where does an encoder–decoder model use caching?',
        'In the decoder. The encoder output is computed once, so the cross-attention keys and values derived from it can be cached for the whole generation, and the decoder’s causal self-attention uses an ordinary KV cache that grows by one entry per generated token.',
      ],
    ],
  ),
  lesson(
    'kv-memory',
    'KV-cache memory and grouped-query attention',
    'KV cache',
    [
      'raschka:gqa',
      'raschka:mla',
      'raschka:llama3',
      'decoding-papers:mqa',
      'decoding-papers:gqa',
      'llama3:3.2',
    ],
    [
      'Calculating the KV-cache size per token',
      'Multi-query and grouped-query attention',
      'Other ways to shrink the cache',
    ],
    'The cache holds one key vector and one value vector per layer, per key–value head, per token. Its size is 2 × layers × KV heads × head dimension × tokens × bytes per number. For Llama 3 8B — 32 layers, 8 KV heads of 128 dimensions, 16-bit numbers — that is 2 × 32 × 8 × 128 × 2 = 131,072 bytes, or 128 KiB per token: 1 GiB for an 8K context and 16 GiB for 128K. Had it given each of its 32 query heads its own keys and values, as standard multi-head attention does, the cache would be four times larger. Because every decode step reads the whole cache, its size limits both how many sequences fit on a GPU and how fast each step runs.\n\nMulti-query attention (Shazeer, 2019) shares a single key head and value head across all query heads, shrinking the cache by the number of heads at some cost in quality. Grouped-query attention (Ainslie et al., 2023) is the compromise: query heads are split into groups that each share one key–value head. Llama 3 uses 8 KV heads at every size, and its paper says this improves inference speed and reduces the cache during decoding; the GQA paper shows existing multi-head checkpoints can be converted with about 5% of their original pre-training compute. Other methods shrink other factors. Multi-head latent attention, used in DeepSeek’s models, caches a compressed latent vector instead of full keys and values; sliding-window layers cap how many tokens are cached; and quantizing the cache to 8 or 4 bits cuts the bytes per number. Raschka’s bonus notebooks compare the memory of GQA, MLA and sliding-window attention directly.',
    'The KV cache is the model’s working memory, and normally every attention head keeps its own notes. Grouped-query attention lets groups of heads share one set of notes, cutting memory with little loss.',
    'Serving Llama 3 70B, with 80 layers and 8 KV heads of 128 dimensions, at 32K tokens: 2 × 80 × 8 × 128 × 2 bytes is 320 KiB per token, so 10 GiB per sequence. Eight concurrent 32K conversations need 80 GiB of cache, more than an 80 GB GPU holds, on top of roughly 140 GB of weights.',
    [
      'Multiply 2 × layers × KV heads × head dimension × bytes per number to get the bytes per token.',
      'Multiply by the context length and the number of concurrent sequences.',
      'Shrink whichever factor you can: fewer KV heads (GQA, MQA), compressed keys and values (MLA), fewer cached tokens (sliding windows) or fewer bytes (quantization).',
    ],
    'Sizing GPU memory for the weights alone. At long contexts and realistic batch sizes, the KV cache can need as much memory as the weights or more, and running out of it is what limits concurrency.',
    [
      [
        'Llama 3 8B has 32 layers and 8 KV heads of dimension 128, stored as 16-bit numbers. How large is its KV cache per token?',
        ['128 KiB', '512 KiB', '16 KiB'],
        0,
        '2 (keys and values) × 32 × 8 × 128 × 2 bytes = 131,072 bytes = 128 KiB. With 32 KV heads it would be 512 KiB.',
      ],
      [
        'How does grouped-query attention reduce the KV cache?',
        [
          'Groups of query heads share one key–value head, so less is stored',
          'It caches only the queries and recomputes keys and values each step',
          'It stores keys and values for only every other layer of the model',
        ],
        0,
        'The number of query heads stays the same, but the cache scales with the number of KV heads, which GQA reduces.',
      ],
      [
        'What is multi-query attention?',
        [
          'One key–value head shared by every query head, the extreme case of GQA',
          'Each token issuing several queries per head to look in different places',
          'Attention computed across several different prompts in one batch',
        ],
        0,
        'MQA gives the smallest cache but loses more quality than an intermediate number of groups, which is why GQA became the standard.',
      ],
    ],
    [
      [
        'How do you estimate the KV-cache memory needed to serve a model, and how can you reduce it?',
        [
          'Bytes per token = 2 × layers × KV heads × head dimension × bytes per number; multiply by tokens and concurrent sequences.',
          'GQA or MQA reduce the number of KV heads; Llama 3 uses 8 at every size.',
          'MLA compresses keys and values into a latent vector; sliding-window attention limits how many tokens are cached.',
          'Quantize the cache to 8 or 4 bits, and manage it in pages to avoid waste.',
        ],
        'Why does GQA speed up decoding as well as saving memory?',
        'Decoding is limited by memory bandwidth, and every step reads the entire KV cache of every sequence. A cache several times smaller means several times fewer bytes read for attention per step, so long-context decoding gets faster, and more sequences fit in memory, raising batch size and throughput.',
      ],
      [
        'Why did models move from multi-head attention to grouped-query attention?',
        [
          'As contexts and batch sizes grew, the KV cache became the main memory and bandwidth cost of inference.',
          'MQA cut it drastically but cost quality and could make training less stable.',
          'GQA with a handful of KV heads keeps quality close to multi-head attention with most of MQA’s savings.',
          'It can be retrofitted to multi-head checkpoints with about 5% of the original pre-training compute.',
        ],
        'How does multi-head latent attention differ from GQA?',
        'GQA reduces the number of distinct key and value heads. MLA keeps per-head keys and values in effect but caches only a low-dimensional latent vector per token, projecting it back up when attention is computed. That adds a matrix multiplication but can shrink the cache further; DeepSeek introduced it in DeepSeek-V2 and kept it in later models.',
      ],
    ],
  ),
  lesson(
    'serving',
    'Serving at scale',
    'KV cache',
    ['decoding-papers:paged', 'decoding-papers:speculative', 'llama3:4', 'llama3:6'],
    [
      'Paged KV-cache memory and continuous batching',
      'Prefix sharing and quantization',
      'Speculative decoding: faster, without changing the output distribution',
    ],
    'A server handles many requests of unpredictable length at once. Reserving a contiguous block of cache memory for each request’s maximum length wastes most of it, because most responses are short and memory becomes fragmented. PagedAttention (Kwon et al., 2023), the basis of vLLM, borrows virtual memory from operating systems: the cache is split into small fixed-size blocks allocated on demand, and a block table maps each sequence’s positions to blocks. The paper reports near-zero waste and 2–4× higher throughput than earlier systems at the same latency. Blocks can also be shared, so requests with the same prompt prefix, or several samples from one prompt, reuse the same cache pages; Llama 3 used this when sampling many candidate responses per prompt during post-training. Continuous batching complements paging: instead of waiting for a whole batch to finish, the server adds and removes sequences at every decode step to keep the GPU full.\n\nTwo more techniques speed up decoding itself. Quantization stores weights, and sometimes the cache, in 8 or 4 bits, cutting the bytes read per step. Llama 3 405B is served with FP8 matrix multiplications, and its paper notes that standard benchmarks can miss quality effects that show up in the distribution of reward-model scores. Speculative decoding (Leviathan et al., 2023) uses a small draft model to propose several tokens, then runs the large model once over all of them in parallel to check them. An acceptance rule based on the two models’ probabilities keeps or replaces each proposal so that the output follows exactly the large model’s distribution. When the draft guesses well, several tokens come from one large-model step; the paper reports 2–3× speed-ups on T5-XXL with identical outputs.',
    'Serving is a packing problem. Paging stops memory being reserved for text that may never be written, continuous batching keeps the GPU busy, and speculative decoding lets a fast assistant draft text that the big model only has to check.',
    'With a draft model that usually agrees with the large model, the draft proposes four tokens. The large model scores all four in one pass, accepts the first three and replaces the fourth with its own sample. That yields four tokens from one large-model step instead of four, with exactly the distribution the large model alone would have produced.',
    [
      'Allocate the KV cache in small blocks on demand, and share blocks between requests with common prefixes.',
      'Batch continuously, adding and removing sequences at every step.',
      'Cut bytes per step with quantization, and large-model steps per token with speculative decoding.',
    ],
    'Assuming speculative decoding changes the model’s outputs or quality. With the correct acceptance rule it samples from exactly the target model’s distribution; only the speed depends on how often the draft guesses right.',
    [
      [
        'What problem does PagedAttention solve?',
        [
          'Memory wasted by reserving contiguous cache space for each request',
          'The quadratic cost of computing attention over long prompts',
          'Slow reads of model weights from disk at the start of serving',
        ],
        0,
        'Allocating small blocks on demand, like virtual-memory pages, nearly eliminates waste and lets requests share blocks.',
      ],
      [
        'How does speculative decoding keep the large model’s output distribution unchanged?',
        [
          'The large model checks the drafts in parallel and keeps or replaces each',
          'The draft model is a distilled copy, so its outputs are identical anyway',
          'It only works with greedy decoding, where both models agree exactly',
        ],
        0,
        'The rejection-sampling scheme guarantees the final tokens are distributed exactly as if sampled from the large model.',
      ],
      [
        'What does continuous batching do?',
        [
          'Adds and removes sequences at every step rather than per finished batch',
          'Pads every sequence in the batch to the length of the longest one',
          'Groups requests by prompt length before starting each batch',
        ],
        0,
        'Requests finish at different times, so scheduling at every step keeps the batch full and the GPU busy.',
      ],
    ],
    [
      [
        'What techniques make LLM serving efficient?',
        [
          'Continuous batching to keep GPUs full across requests of different lengths.',
          'Paged KV-cache memory, as in vLLM, and prefix caching to avoid waste and reuse shared prompts.',
          'Quantized weights and caches, and fused attention kernels such as FlashAttention.',
          'Speculative decoding, plus tensor or pipeline parallelism for models too large for one GPU.',
        ],
        'What is the trade-off between throughput and latency?',
        'Larger batches reuse each weight read across more sequences, raising total tokens per second, but each step takes longer and new requests may wait, so each user sees slower tokens and a later first token. Serving systems set batch limits and scheduling policies to meet latency targets while maximizing throughput.',
      ],
      [
        'Explain speculative decoding.',
        [
          'A cheap draft model proposes several tokens one after another.',
          'The target model processes the context plus all the proposals in one forward pass, getting its own probability for each.',
          'Each proposal is accepted with probability min(1, p_target / p_draft); at the first rejection, a replacement is sampled from a corrected distribution and the rest are discarded.',
          'The output distribution is exactly the target model’s; the speed-up depends on the acceptance rate.',
        ],
        'When does speculative decoding not help?',
        'When the draft rarely agrees with the target, so most proposals are rejected, or when the system is already compute-bound, for example at large batch sizes, where verifying extra tokens costs real compute. It shines for latency-sensitive decoding of predictable text, such as code or structured output.',
      ],
    ],
  ),
  lesson(
    'logprobs',
    'Log-probabilities',
    'Log-probs',
    ['raschka:5.1', 'holm:3.io'],
    [
      'Sequence probability as a sum of token log-probs',
      'Why logarithms and log-softmax are used',
      'Reading the log-probs a model or API returns',
    ],
    'A language model gives a probability for each next token, and by the chain rule the probability of a whole sequence is the product of its token probabilities. Products of many numbers below 1 quickly underflow floating point, so we work with logarithms: the log-probability of a sequence is the sum of its tokens’ log-probabilities. Every log-probability is at most 0. Zero means certainty, −0.1 is very likely (about 90%), and −5 is unlikely (under 1%). They are computed from the logits with log-softmax, log pᵢ = zᵢ − log Σⱼ exp zⱼ, subtracting the largest logit first (the log-sum-exp trick) so that even very unlikely tokens get accurate values. Raschka’s chapter 5 walks through exactly these quantities on the way to the loss: the probabilities of the target tokens, their logarithms, the average and its negative.\n\nLog-probs connect everything in this track. The training loss is the average negative log-probability of the true tokens, perplexity is its exponential, and sampling draws from the same distribution. Some APIs and most open-model inference servers can return the log-probability of each generated token and of the most likely alternatives at each position, and some can score a given text. Reading them shows where the model was confident, where it hesitated between options, and which token was a low-probability draw that may have sent the output astray. Hands-On LLMs shows the raw material: for every position, the model outputs a score for every token in its vocabulary.',
    'A log-prob is a probability on a scale where multiplying becomes adding. Zero means certain, small negative numbers mean likely and large negative numbers mean surprising.',
    'A three-token answer whose tokens have probabilities 0.9, 0.5 and 0.8 has log-probs of about −0.11, −0.69 and −0.22. Their sum, −1.02, is the log-probability of the whole answer, and e^−1.02 ≈ 0.36, which equals 0.9 × 0.5 × 0.8.',
    [
      'Get the logits at each position and apply log-softmax.',
      'Read off the log-probability of the token that actually comes next.',
      'Sum over tokens for the sequence log-probability, or average for a length-independent score.',
    ],
    'Computing the softmax and then taking its log. For unlikely tokens the probability rounds to zero and the log becomes −∞; log-softmax computed directly from the logits avoids this.',
    [
      [
        'How is the log-probability of a whole sequence computed from its token log-probabilities?',
        ['By summing them', 'By multiplying them', 'By taking the largest of them'],
        0,
        'The chain rule multiplies conditional probabilities, and the logarithm turns that product into a sum.',
      ],
      [
        'A token has a log-probability of −2.3. About how likely was it?',
        ['About 10%', 'About 23%', 'About 2.3%'],
        0,
        'e^−2.3 ≈ 0.10. Each drop of about 2.3 in log-probability is a factor of 10 in probability.',
      ],
      [
        'Why compute log-softmax directly from the logits rather than taking log(softmax(z))?',
        [
          'Tiny probabilities underflow to 0, and the log of 0 is −∞',
          'Log-softmax changes which token ends up the most likely',
          'Taking logs after the softmax doubles the cost of each step',
        ],
        0,
        'log pᵢ = zᵢ − logsumexp(z), computed after subtracting the largest logit, gives accurate values even for extremely unlikely tokens.',
      ],
    ],
    [
      [
        'What are log-probs, and why work with them instead of probabilities?',
        [
          'The logarithm of the probability the model assigns to a token given its prefix; always at most 0.',
          'Sequence probabilities are products of many small numbers that underflow; logarithms turn them into stable sums.',
          'Training minimizes the negative mean log-prob, the cross-entropy, so log-probs are the model’s native scale.',
          'They are computed with log-softmax using the log-sum-exp trick.',
        ],
        'What is the log-sum-exp trick?',
        'To compute log Σ exp zⱼ without overflow, subtract the largest logit m first: log Σ exp zⱼ = m + log Σ exp(zⱼ − m). Every exponent is then at most 0, so nothing overflows, and the largest term is exactly 1, so the sum never underflows to zero.',
      ],
      [
        'What can you learn from the token log-probs of a generated answer?',
        [
          'Where the model was confident, with log-probs near 0, and where it was uncertain.',
          'Which tokens were low-probability draws that may have derailed the answer.',
          'How close the alternatives were, from the top alternatives returned at each position.',
          'A rough signal for flagging answers to check, though token confidence is not the same as factual correctness.',
        ],
        'Why is a low log-prob not proof that an answer is wrong?',
        'Probability is spread across all the ways of saying something. A correct answer can have low token probabilities because there are many valid phrasings, synonyms or formats, while a confidently memorized error can have high ones. Token-level uncertainty mixes uncertainty about wording with uncertainty about the fact, which methods such as semantic entropy try to separate.',
      ],
    ],
  ),
  lesson(
    'scoring',
    'Scoring text with log-probs',
    'Log-probs',
    ['logprob-papers:surface-form', 'llama3:3.2.1', 'token-papers:gpt3'],
    [
      'Multiple-choice evaluation by comparing answer log-probs',
      'Length normalization and surface-form competition',
      'Using log-likelihood to predict downstream performance',
    ],
    'A model can be evaluated, or used, without generating anything: compute the log-probability it assigns to each candidate continuation and compare. Multiple-choice benchmarks are often scored this way for base models, as in the GPT-3 paper, by appending each answer to the question and choosing the one with the highest log-probability. Two problems appear at once. Longer answers accumulate more negative log-probability, so raw sums favour short options; dividing by the number of tokens or characters corrects for this. And probability is spread over every way of saying something: if “PC” and “computer” are both valid, neither gets all of it. Holtzman et al. call this surface-form competition, and they propose scoring each option by how much the question raises its probability compared with its probability in a neutral context, a form of pointwise mutual information.\n\nLog-likelihood is also a smoother measure of progress than accuracy. Accuracy on a question flips from wrong to right only when the correct answer overtakes the others, while the log-probability of the correct answer improves gradually long before that. Llama 3 used this to forecast its flagship model’s benchmark scores. First it related training compute to the negative log-likelihood of correct answers using small models, then related that log-likelihood to accuracy, and the two-step fit, extrapolated over four orders of magnitude, only slightly underestimated the 405B model’s performance on ARC Challenge. The same smoothness underlies the argument that some apparently sudden “emergent” abilities reflect sharp metrics rather than sudden changes in the model.',
    'Instead of asking the model to write an answer, show it each possible answer and see which one it finds most natural. The trick is to be fair to long answers and to answers that can be phrased in many ways.',
    'For “The capital of Australia is”, suppose the model gives “ Canberra” a log-probability of −0.4 and “ Sydney” −1.6, so scoring picks Canberra. If the right option were instead a longer phrasing spread over five tokens with a total of −4.0, raw sums would pick Sydney; averaging per token, −0.8 against −1.6, still picks the right answer.',
    [
      'Append each candidate to the same context and sum the log-probabilities of its tokens.',
      'Normalize for length and, where wording varies, compare against each option’s probability without the question.',
      'Pick the highest score, or use the scores as a smooth metric that tracks progress before accuracy moves.',
    ],
    'Splitting the context and the candidate at a different token boundary than the model would. If an option’s leading space ends up on the context side, its first token is unusual and its score drops for reasons that have nothing to do with the answer.',
    [
      [
        'Why are raw summed log-probabilities unfair when comparing answer options?',
        [
          'Each extra token adds a negative term, so short answers are favoured',
          'Summed log-probabilities ignore the question the options follow',
          'Longer options are split into more tokens, which raises their total',
        ],
        0,
        'Every extra token adds a negative term, so normalizing by length is common when options differ in size.',
      ],
      [
        'What is surface-form competition?',
        [
          'Valid phrasings of the same answer splitting the probability between them',
          'The same answer scoring differently depending on its letter label',
          'Common words crowding out rare words in the tokenizer’s vocabulary',
        ],
        0,
        'If many strings express the right answer, each listed option receives only part of the probability, which can make the right concept look unlikely.',
      ],
      [
        'How did Llama 3 use log-likelihood when planning its flagship model?',
        [
          'It forecast benchmark accuracy via the log-likelihood of correct answers',
          'It chose its vocabulary size by maximizing validation log-likelihood',
          'It set the RoPE base by comparing log-likelihood at different lengths',
        ],
        0,
        'A two-step fit, compute to log-likelihood and log-likelihood to accuracy, predicted ARC Challenge performance across four orders of magnitude of compute.',
      ],
    ],
    [
      [
        'How would you evaluate a base model on a multiple-choice benchmark without letting it generate?',
        [
          'Append each option to the question and sum the log-probabilities of its tokens.',
          'Choose the highest, normalizing for length when options differ in length.',
          'Take care with tokenization at the boundary and with formatting, both of which shift scores.',
          'Alternatively, list the options and score only the answer letter, which suits larger models that follow the format.',
        ],
        'Why might letter scoring and full-answer scoring give different results?',
        'Letter scoring requires the model to understand the listed format and map options to letters, which small models do poorly, so they score near chance; full-answer scoring works even for small models but suffers from length and surface-form effects. Large models usually do better with letters. Reported numbers therefore depend on the method, which is why evaluation details matter when comparing models.',
      ],
      [
        'Why is log-likelihood useful for tracking progress even when accuracy is flat?',
        [
          'Accuracy is a threshold: it changes only when the correct answer overtakes the alternatives.',
          'The log-probability of the correct answer improves smoothly as models get better, well before accuracy moves.',
          'Smooth metrics are easier to fit with scaling laws and to extrapolate, as Llama 3 did for its 405B model.',
        ],
        'What are the limits of likelihood-based evaluation?',
        'It needs access to log-probs, which many closed APIs do not expose; it measures preference among given options rather than the ability to produce a good answer unaided; and it suits base models better than chat models, whose post-training can distort probabilities. For chat models, evaluating generated answers with checks or judges is more representative.',
      ],
    ],
  ),
  lesson(
    'calibration',
    'Calibration and confidence',
    'Log-probs',
    [
      'logprob-papers:calibration',
      'logprob-papers:know',
      'logprob-papers:gpt4',
      'logprob-papers:semantic',
    ],
    [
      'What it means for probabilities to be calibrated',
      'How pre-training and post-training affect calibration',
      'Why token confidence differs from confidence in a claim',
    ],
    'A model is calibrated if its probabilities match how often it is right: of all the answers it gives 80% probability, about 80% should be correct. Calibration is checked with reliability diagrams, which bin predictions by confidence and plot the accuracy in each bin, and summarized as expected calibration error. Guo et al. (2017) found that modern deep classifiers are often overconfident, and that a single temperature fitted on validation data, dividing the logits by T before the softmax, fixes much of it without changing any prediction.\n\nLanguage models trained with cross-entropy have a built-in incentive to be calibrated, because the loss is a proper scoring rule, and Kadavath et al. found that large pre-trained models are well calibrated on multiple-choice and true/false questions presented in the right format. Post-training can undo this: the GPT-4 technical report describes a highly calibrated pre-trained model whose calibration was reduced after post-training. A further problem is that token probability is not the probability that a claim is true. A model can be unsure only about wording — “Paris”, “Paris, France” or “the city of Paris” — while being certain of the fact. Semantic entropy (Kuhn et al., 2023) addresses this by sampling several answers, grouping those with the same meaning and measuring uncertainty over meanings rather than strings, which predicted errors better than token-level measures in their experiments.',
    'Calibration asks whether the model’s “70% sure” really means right 70% of the time. Pre-trained models are surprisingly honest about this on multiple-choice questions; chat tuning and free-form answers make it harder to read.',
    'A model answers 1,000 questions, each with its probability for the chosen answer. Of the 200 answers it gave 0.9 or more, 150 are correct: 75% accuracy where it claimed over 90%, so it is overconfident in that bin. A temperature above 1 fitted on held-out data would pull those confidences towards 75% while keeping every answer the same.',
    [
      'Collect predictions with their probabilities on held-out data with known answers.',
      'Bin by confidence and compare each bin’s average confidence with its accuracy.',
      'If they disagree, recalibrate, for example with temperature scaling; for free-form answers, measure uncertainty over meanings rather than strings.',
    ],
    'Treating a chat model’s stated confidence (“I am 95% sure”) or one token’s probability as a calibrated probability that a long answer is correct. Neither is calibrated by default, so check against labelled data before relying on it.',
    [
      [
        'What does it mean for a model to be well calibrated?',
        [
          'Its predicted probabilities match how often it is actually correct',
          'It gives high probability only to answers that are correct',
          'Its probabilities stay the same when the prompt is reworded',
        ],
        0,
        'Calibration is about the honesty of confidence: predictions made with 70% confidence should be right about 70% of the time.',
      ],
      [
        'What does temperature scaling do for calibration?',
        [
          'Rescales logits by a fitted temperature, changing confidence, not answers',
          'Adds randomness when sampling so the model hedges between answers',
          'Retrains the final layer on newly labelled validation data',
        ],
        0,
        'A single fitted T rescales every confidence. The ranking of classes is preserved, so accuracy is unchanged.',
      ],
      [
        'What did the GPT-4 technical report find about calibration?',
        [
          'The base model was highly calibrated, and post-training reduced it',
          'Post-training improved calibration, fixing an overconfident base model',
          'Both versions were equally well calibrated across every benchmark',
        ],
        0,
        'The report shows calibration before and after post-training: the base model’s confidence matched its accuracy, the post-trained model’s less so.',
      ],
    ],
    [
      [
        'Are LLM probabilities calibrated, and how would you check?',
        [
          'Pre-trained models trained with cross-entropy tend to be well calibrated on constrained formats such as multiple choice, as Kadavath et al. found.',
          'Post-training such as RLHF often makes them overconfident, as the GPT-4 report shows.',
          'Check with a reliability diagram and expected calibration error on held-out labelled data.',
          'Fix it with temperature scaling or another post-hoc calibration fitted on validation data.',
        ],
        'How would you get a confidence score for a free-form answer?',
        'Options include sampling several answers and measuring agreement, grouping them by meaning as semantic entropy does; asking the model to judge its own answer and reading the probability it gives to “True”, as in Kadavath et al.; or training a small probe on the model’s hidden states. Each needs validating against labelled data, since none is calibrated by default.',
      ],
      [
        'Why is the probability of the generated tokens a poor measure of whether an answer is true?',
        [
          'Probability is spread across many phrasings of the same answer, so a correct answer can have low token probability.',
          'Long answers mix confident boilerplate with a few uncertain key tokens, and averages hide them.',
          'A model can be confidently wrong about misconceptions or facts it memorized incorrectly.',
          'Post-training can push probabilities towards overconfidence.',
        ],
        'What is semantic entropy?',
        'Sample several answers to the same question, cluster them by meaning, for example by checking whether pairs entail each other, and compute the entropy over the clusters rather than over the strings. If all samples say the same thing in different words, entropy is low; if they disagree in substance, it is high, which Kuhn et al. found predicts errors better than token-level uncertainty.',
      ],
    ],
  ),
  lesson(
    'logprob-uses',
    'Log-probs in practice',
    'Log-probs',
    ['token-papers:dpo', 'token-papers:instructgpt', 'decoding-papers:speculative'],
    [
      'Classification and routing with label probabilities',
      'Log-probability ratios in RLHF and DPO',
      'Practical limits: availability, tokenization and post-trained models',
    ],
    'Log-probs turn a generative model into a scorer. For classification, write a prompt that ends where the label should begin and compare the log-probabilities of the label tokens, such as “ positive” and “ negative”. The result is a probability for each class from a single forward pass, with no sampling and no parsing. The same numbers support routing: send low-confidence cases to a person, a larger model or a retrieval step, after checking on labelled data which threshold actually separates good answers from bad ones.\n\nLog-probs also sit inside post-training. RLHF, as in InstructGPT, adds a penalty on the KL divergence between the policy and the reference model, estimated from the difference of their log-probabilities on sampled text, so the policy does not drift into text that exploits the reward model. DPO’s loss is written entirely in log-probability ratios: it raises log p_policy − log p_reference for the preferred response relative to the same quantity for the rejected one. Speculative decoding’s acceptance test compares the draft and target models’ probabilities, and distillation trains a small model to match a large model’s full next-token distribution rather than only its sampled tokens. In practice, check what you can get: some APIs return only the top few alternatives at each position, some none at all, and a chat model’s log-probs reflect its post-training as well as its knowledge.',
    'Log-probs let you ask the model “how much do you believe each option?” instead of “say something”. That makes it a classifier and a confidence meter, and in training it is the quantity that keeps a tuned model close to where it started.',
    'For a sentiment prompt ending “Sentiment:”, the model gives “ positive” a log-probability of −0.2 and “ negative” −2.0. Converting to probabilities and renormalizing over the two labels gives about 0.86 and 0.14, a usable class probability that can then be calibrated on labelled examples.',
    [
      'Design the prompt so the label is the next token, and check how each label is tokenized.',
      'Read the label log-probabilities, renormalize over the labels and calibrate on held-out data.',
      'Use the scores to classify, rank or route, and monitor them when the model or prompt changes.',
    ],
    'Comparing label log-probs when the labels have different numbers of tokens or start differently, such as “positive” against “ Negative”. Make each label a single, consistently formatted token, or score whole label sequences fairly.',
    [
      [
        'How can an LLM classify text with log-probs instead of generating?',
        [
          'Compare label-token log-probs at the point where the label would start',
          'Generate a long explanation and then search it for a label word',
          'Use the hidden state of the first input token as the class score',
        ],
        0,
        'One forward pass gives a probability for each label token, which can be renormalized and calibrated.',
      ],
      [
        'What role do log-probabilities play in DPO?',
        [
          'Its loss compares policy-to-reference log-prob ratios for each pair',
          'It keeps only sampled responses whose log-prob exceeds a threshold',
          'It maximizes the reward model’s log-probability of the chosen response',
        ],
        0,
        'DPO raises the ratio for the preferred response relative to the rejected one, which implicitly defines a reward.',
      ],
      [
        'Why does RLHF penalize the KL divergence from the reference model?',
        [
          'To stop the policy drifting into text that games the reward model',
          'To keep the vocabulary distribution close to uniform while training',
          'To make sampling deterministic once training has finished',
        ],
        0,
        'The penalty, estimated from log-probability differences, keeps outputs close to the fluent supervised model while the reward pushes towards preferred behaviour.',
      ],
    ],
    [
      [
        'How would you build a cheap, calibrated classifier from an LLM?',
        [
          'Write a prompt that ends exactly where a single-token label begins, and check that each label is one consistently formatted token.',
          'Read the label log-probabilities in one forward pass and renormalize over the label set.',
          'Calibrate on labelled validation data, for example with temperature scaling, and choose a threshold for abstaining.',
          'Compare against a small fine-tuned encoder, which may be cheaper and better if you have enough labels.',
        ],
        'What if the API does not return log-probs?',
        'Sample several times and use the vote share as a confidence estimate, ask for a stated confidence and calibrate it on labelled data, or use a model that exposes log-probs for the scoring step. Each is costlier or noisier, so if log-probs matter, choose a provider or open model that returns them.',
      ],
      [
        'Where do log-probabilities appear in training and inference beyond the loss?',
        [
          'RLHF: the KL penalty between policy and reference is estimated from log-probability differences.',
          'DPO: the loss is a function of policy-to-reference log-probability ratios on preferred and rejected responses.',
          'Speculative decoding: acceptance compares target and draft probabilities.',
          'Distillation, evaluation and scaling laws: students match a teacher’s distribution, and benchmarks and forecasts use negative log-likelihood.',
        ],
        'Why distil on the teacher’s distribution rather than on its sampled text?',
        'The full distribution carries far more information per token: it says how plausible every alternative is, not just which one was chosen. Matching it, typically by minimizing KL divergence, gives the student a richer, lower-variance training signal, so it learns faster and generalizes better than from sampled text alone.',
      ],
    ],
  ),
];
