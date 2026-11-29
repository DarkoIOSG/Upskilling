import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('llm', true);

// Attention, the transformer block and positional encodings. Mapped to
// Raschka chapters 3 and 4 and the Llama notebooks, Hands-On LLMs chapters 1
// and 3, the Transformer paper and the Llama 3 report.
export const architectureLessons = [
  lesson(
    'attention-idea',
    'Why attention replaced recurrence',
    'Attention',
    ['raschka:3.1', 'raschka:3.2', 'holm:1', 'transformer:4', 'attention-papers:bahdanau'],
    [
      'The fixed-size bottleneck in recurrent encoder–decoders',
      'Attention as a learned, content-based lookup',
      'Why transformers train in parallel and connect distant tokens directly',
    ],
    'Before transformers, sequence models were mostly recurrent: an RNN reads tokens one at a time and squeezes everything it has seen into a hidden state of fixed size. In encoder–decoder translation, the decoder originally saw only the encoder’s final state, so the meaning of a long sentence had to pass through that single vector. Bahdanau, Cho and Bengio (2014) let the decoder look back at every encoder state at each step, weighting them by learned relevance scores. That is attention: instead of remembering everything, the model retrieves what it needs when it needs it. Raschka’s chapter 3 opens with exactly this problem, and Hands-On LLMs places it in the history of language AI.\n\nThe transformer (Vaswani et al., 2017) removed recurrence entirely and built the network from attention and position-wise feed-forward layers. Section 4 of the paper gives three reasons. A self-attention layer connects any two positions in a constant number of steps rather than a number proportional to their distance. All positions are computed in parallel rather than one after another. And the per-layer cost, O(n²·d), is lower than a recurrent layer’s O(n·d²) when the sequence length n is smaller than the width d. Parallel training on GPUs is what made it practical to scale these models to billions of parameters. The price is that attention compares every token with every other one, which becomes the main expense for long contexts.',
    'An RNN reads a sentence like someone allowed to keep notes on a single index card. Attention lets the model keep the whole page open and glance back at whichever words matter for the word it is working on now.',
    'Translating “The agreement on the European Economic Area was signed in August 1992”, the decoder producing the French word for “signed” can put most of its attention on the English “signed”, wherever it sits in the sentence, instead of relying on a summary vector that has passed through every intermediate word.',
    [
      'Notice the bottleneck: a recurrent model must carry everything in one fixed-size state.',
      'Replace it with a lookup: score every earlier representation for relevance and take a weighted average.',
      'Remove recurrence altogether, so every position is computed in parallel and any two positions are one step apart.',
    ],
    'Thinking attention made models cheaper in every way. It made training parallel and long-range paths short, but its cost grows with the square of the sequence length, which is why long contexts need FlashAttention, sliding windows and smaller KV caches.',
    [
      [
        'What problem did attention originally solve in encoder–decoder RNNs?',
        [
          'The decoder had to rely on one fixed-size summary of the whole input',
          'Recurrent networks could not learn word embeddings during training',
          'Training needed a human alignment label for every pair of words',
        ],
        0,
        'Squeezing a long input into the encoder’s final state lost information. Attention let the decoder draw on every encoder state, weighted by relevance, at every step.',
      ],
      [
        'According to the Transformer paper, what is the maximum path length between two positions in a self-attention layer?',
        [
          'Constant, O(1)',
          'Proportional to their distance, O(n)',
          'Logarithmic in the distance, O(log n)',
        ],
        0,
        'Every position attends to every other position directly, so information needs one step to travel between any pair. In a recurrent layer it needs a number of steps proportional to their distance.',
      ],
      [
        'Why did removing recurrence matter so much for scaling?',
        [
          'All positions of a sequence can be computed in parallel during training',
          'Attention layers need far fewer parameters than recurrent layers',
          'The cost of attention grows only linearly with the sequence length',
        ],
        0,
        'A recurrent layer must process tokens one after another. Self-attention computes all positions at once, which suits GPUs and made very large training runs practical.',
      ],
    ],
    [
      [
        'Why did transformers replace RNNs for language modelling?',
        [
          'RNNs process tokens sequentially, so training cannot be parallelized across the sequence; transformers compute every position at once.',
          'Self-attention connects any two positions in one step, while an RNN must carry information through every intermediate state, which makes long-range dependencies hard to learn.',
          'Removing the fixed-size bottleneck lets every token draw directly on every earlier token.',
          'The trade-off is attention cost that grows quadratically with sequence length, against linear cost for an RNN.',
        ],
        'Is there anything RNNs do better?',
        'Memory at inference. An RNN carries a fixed-size state, so each new token costs the same time and memory however long the context is. A transformer keeps keys and values for every earlier token, so its KV cache grows with the context. State-space models and linear attention try to combine transformer-quality training with an RNN-like fixed state at inference.',
      ],
      [
        'Explain attention as a lookup, without equations.',
        [
          'Each token produces a query describing what it is looking for; every token offers a key describing what it contains and a value carrying its information.',
          'Queries are compared with keys to get relevance scores, which a softmax turns into weights that sum to 1.',
          'The output is a weighted average of the values: a soft, differentiable version of looking something up in a dictionary.',
          'Because the weights depend on content, the same layer routes information differently for every input.',
        ],
        'Why a soft lookup instead of picking the single best match?',
        'A hard choice such as an argmax has no useful gradient, so it cannot be trained with backpropagation. Softmax weights are differentiable, let the model blend several sources, and can still become almost one-hot when one key clearly matches best.',
      ],
    ],
  ),
  lesson(
    'scaled-dot',
    'Scaled dot-product attention',
    'Attention',
    ['raschka:3.3', 'raschka:3.4', 'transformer:3.2.1', 'holm:3'],
    [
      'Queries, keys and values as learned projections',
      'Computing softmax(QKᵀ/√d_k)V',
      'Why the scores are divided by √d_k',
    ],
    'Each token’s vector x is multiplied by three learned matrices to give a query q = xW_Q, a key k = xW_K and a value v = xW_V. The score between token i and token j is the dot product qᵢ · kⱼ, which is large when the two vectors point the same way. A softmax over j turns token i’s scores into weights that are positive and sum to 1, and token i’s output is the weighted sum of the value vectors. Packed into matrices for every token at once, this is Attention(Q, K, V) = softmax(QKᵀ / √d_k)V, equation 1 of the Transformer paper. Raschka’s chapter 3 builds it in that order: first without trainable weights, using the raw embeddings as queries, keys and values, then with the three learned projections.\n\nThe division by √d_k matters more than it looks. If the components of q and k are independent with mean 0 and variance 1, their dot product has mean 0 and variance d_k, so with d_k = 64 typical scores have a standard deviation of 8. A softmax over numbers that far apart is nearly one-hot: almost all the weight goes to one token and the gradients for the rest are close to zero, which slows learning. Dividing by √d_k brings the variance back to about 1. Separate projections matter too. Because W_Q and W_K differ, the score from i to j need not equal the score from j to i, and the value a token passes on can differ from the key that decides whether it is chosen.',
    'Every token asks a question (its query), advertises what it holds (its key) and carries a payload (its value). Matching questions to advertisements decides how much of each payload to collect.',
    'With d_k = 2, suppose a query’s raw scores against three keys are 2, 0 and 0. Dividing by √2 gives 1.41, 0 and 0, and the softmax gives weights of about 0.67, 0.16 and 0.16, so the output is 0.67 of the first value plus 0.16 of each of the others. Without the scaling the weights would be about 0.79, 0.11 and 0.11, already more peaked, and the gap grows quickly with larger d_k.',
    [
      'Project each token into a query, a key and a value with three learned matrices.',
      'Score every query against every key with a dot product and divide by √d_k.',
      'Apply a softmax across each row and use the weights to average the value vectors.',
    ],
    'Reading attention weights as an explanation of the model’s reasoning. They show where one head in one layer read information from, but the values, the other heads and every later layer change what that information becomes.',
    [
      [
        'In softmax(QKᵀ/√d_k)V, what does each row of the softmax output contain?',
        [
          'One token’s weights over the tokens it attends to, summing to 1',
          'The value vector that one token passes on to every other token',
          'The similarities between one key and every query in the sequence',
        ],
        0,
        'Row i holds token i’s attention weights. Multiplying by V turns them into a weighted average of the value vectors.',
      ],
      [
        'Why does the Transformer divide attention scores by √d_k?',
        [
          'Large dot products saturate the softmax, leaving tiny gradients',
          'It makes the matrix symmetric, so the score from i to j equals j to i',
          'It rescales every value vector to unit length before averaging',
        ],
        0,
        'With unit-variance components, q · k has variance d_k. Dividing by √d_k restores unit variance, so the softmax stays soft enough to learn from.',
      ],
      [
        'Why use separate learned query and key projections instead of comparing raw embeddings?',
        [
          'What a token looks for can differ from what it offers to others',
          'Raw embeddings are too large to multiply together on a GPU',
          'Separate projections let the model skip the softmax step',
        ],
        0,
        'With W_Q and W_K the model learns separately what to look for and what to advertise, so a verb can attend strongly to its subject without the subject attending back as strongly.',
      ],
    ],
    [
      [
        'Walk me through scaled dot-product attention.',
        [
          'Project the inputs into queries, keys and values with three learned weight matrices.',
          'Compute the scores QKᵀ, divide by √d_k, add the mask if there is one and apply a softmax over the keys.',
          'Multiply the weights by V, so each output is a weighted average of value vectors.',
          'The cost is O(n²·d) time and, if the score matrix is stored, O(n²) memory for sequence length n.',
        ],
        'What goes wrong if you drop the √d_k scaling?',
        'The scores have variance proportional to d_k, so for typical head sizes the softmax saturates: one weight is close to 1 and the rest close to 0. Gradients through a saturated softmax are tiny, so training becomes slower and less stable, which is the reason the paper gives for the scaling.',
      ],
      [
        'Why is attention called a soft dictionary lookup, and how does it differ from a real one?',
        [
          'A dictionary matches a query to one exact key and returns that key’s value.',
          'Attention compares the query with every key, turns the similarities into weights with a softmax and returns a weighted blend of all the values.',
          'Everything is differentiable, so the projections that define queries, keys and values are learned by gradient descent.',
        ],
        'Could you replace the softmax with something else?',
        'Yes, and people have tried sigmoid attention, linear attention with kernel feature maps and sparse variants. Softmax is popular because it gives positive weights that sum to 1 and can sharpen towards a single choice. Linear attention avoids the n × n matrix but usually loses some quality on language modelling.',
      ],
    ],
  ),
  lesson(
    'causal',
    'Self-attention and the causal mask',
    'Attention',
    ['raschka:3.5', 'transformer:3.2.3', 'holm:3.io', 'llama3:3.2'],
    [
      'Self-attention, cross-attention and causal self-attention',
      'How the causal mask stops tokens seeing the future',
      'Why masking lets one sequence train every position at once',
    ],
    'In self-attention the queries, keys and values all come from the same sequence, so every token gathers information from the others. A GPT-style model is trained to predict each next token, so position t must not see the tokens after it, or it could simply copy the answer. The causal mask enforces this by setting every score above the diagonal of the n × n score matrix to −∞ before the softmax. Those weights become exactly 0, and each row’s remaining weights still sum to 1. Raschka first shows the alternative of zeroing weights after the softmax and renormalizing; adding −∞ before the softmax gets the same result in one step. Section 3.2.3 of the Transformer paper describes the same masking in its decoder.\n\nThe mask is what makes decoder training efficient. One sequence of n tokens yields n prediction problems at once — predict token 2 from token 1, token 3 from tokens 1 and 2, and so on — in a single forward pass, because each position sees exactly the prefix it would see during generation. The same property makes the KV cache possible: earlier positions never depend on later ones, so their keys and values never change as text is generated. Encoder models such as BERT use no causal mask, so every token sees the whole input, which suits understanding a fixed text but not generating left to right. The original Transformer used all three kinds: a bidirectional encoder, a masked decoder and cross-attention, in which decoder queries attend to the encoder’s keys and values.',
    'The causal mask is a rule that each word may look only at itself and the words to its left. That one rule turns a sentence into many practice questions at once, each asking what comes next.',
    'For “the cat sat”, the mask lets “the” attend only to itself, “cat” to “the” and “cat”, and “sat” to all three. One forward pass therefore trains three predictions: “cat” after “the”, “sat” after “the cat”, and whatever token follows “the cat sat”.',
    [
      'Compute the full n × n score matrix as usual.',
      'Set every score where the key comes after the query to −∞.',
      'Apply the softmax: masked entries get weight 0 and each row still sums to 1.',
    ],
    'Masking after the softmax by zeroing entries and forgetting to renormalize. The rows then no longer sum to 1, outputs shrink for early positions, and the model trains on a different function from the one it runs at inference.',
    [
      [
        'How does the causal mask stop a token from attending to later tokens?',
        [
          'Scores for later positions are set to −∞ before the softmax',
          'Later tokens are removed from the input before each layer runs',
          'Weights for later positions are zeroed after the softmax, without renormalizing',
        ],
        0,
        'Adding −∞ makes exp(score) zero, so those positions get no weight while the remaining weights still sum to 1.',
      ],
      [
        'A causal language model is trained on a 1,024-token window. Roughly how many next-token predictions does one forward pass train?',
        [
          'About 1,024, one per position',
          'One, for the final token only',
          'About 1,024², one per pair of tokens',
        ],
        0,
        'Each position predicts the token after it from its own prefix. The mask makes all of those predictions valid at once, so a window gives about one training example per token.',
      ],
      [
        'Why can a BERT-style encoder not generate text left to right the way GPT does?',
        [
          'It is trained with context on both sides, never on a left prefix alone',
          'It has no attention layers, only stacked feed-forward layers',
          'Its vocabulary has no end-of-text token, so it could never stop',
        ],
        0,
        'An encoder sees the whole input at every position and is trained to fill in masked tokens using both sides, not to continue a prefix.',
      ],
    ],
    [
      [
        'What is the causal mask, and why do decoder-only models need it?',
        [
          'It sets the attention scores from each position to all later positions to −∞ before the softmax, an upper-triangular mask.',
          'Without it a position could see the token it must predict, so training would reduce to copying and the model could not generate.',
          'It lets one sequence train every position in parallel with teacher forcing, each seeing exactly its prefix.',
          'It also guarantees that earlier tokens’ keys and values never change, which is what makes the KV cache valid.',
        ],
        'How would you pack several short documents into one training sequence?',
        'Concatenate them with an end-of-text separator so no space is wasted on padding. By default tokens can then attend across document boundaries. Llama 3 adds a mask that blocks attention between different documents in the same sequence; its paper reports little effect in standard pre-training but finds it important when continuing pre-training on very long sequences.',
      ],
      [
        'Compare self-attention, cross-attention and causal self-attention.',
        [
          'Self-attention: queries, keys and values all come from one sequence.',
          'Cross-attention: queries come from one sequence, such as the decoder, and keys and values from another, such as the encoder output.',
          'Causal self-attention: self-attention with a mask so each position sees only itself and earlier positions.',
          'Decoder-only LLMs use only causal self-attention; the original Transformer used all three.',
        ],
        'Where does cross-attention still appear in modern systems?',
        'In encoder–decoder models such as T5 and Whisper, where the decoder attends to the encoded input text or audio, and in some multimodal designs: Llama 3’s vision adapter feeds image-encoder outputs into the language model through cross-attention layers. Many other multimodal models instead put image tokens in the same sequence and use causal self-attention throughout.',
      ],
    ],
  ),
  lesson(
    'multi-head',
    'Multi-head attention',
    'Attention',
    [
      'raschka:3.6',
      'raschka:mha',
      'transformer:3.2.2',
      'attention-papers:induction',
      'attention-papers:sixteen-heads',
    ],
    [
      'Splitting the model width across several heads',
      'Why several heads beat one wide head',
      'What heads learn, from previous-token heads to induction heads',
    ],
    'A single attention head produces one set of weights per token, so it can follow only one kind of relationship at a time. Multi-head attention runs h heads in parallel, each with its own query, key and value projections into a smaller space of size d_k = d_model / h, then concatenates their outputs and mixes them with an output projection W_O. The base Transformer used h = 8 heads of size 64 for d_model = 512, so the total cost is about the same as one full-width head. In practice the heads are computed together: one large projection produces every head’s queries, the result is reshaped to add a head dimension, and one batched matrix multiplication computes attention for all heads, which is how Raschka’s compact class splits the weights. His bonus notebook compares this with PyTorch’s fused implementations.\n\nHeads specialize. In trained models some attend to the previous token, some to a matching bracket or the subject of a verb, and some, called induction heads, find an earlier occurrence of the current token and copy what came after it, a pattern Olsson and colleagues linked to in-context learning. The Transformer paper’s ablations found a single head 0.9 BLEU worse than the best setting, and quality also dropped with too many heads. Not every head is needed: Michel and colleagues pruned many heads from trained models with little loss. Grouped-query attention, covered with the KV cache, keeps all the query heads but shares keys and values between them to save memory at inference.',
    'One head can follow one thread of the conversation at a time. Several heads let the model track grammar, meaning and position side by side, then combine what each one found.',
    'In “The keys to the cabinet are on the table”, one head can link “are” back to its subject “keys”, skipping “cabinet”, while another links “table” to “on” and a third simply looks at the previous word. The output projection merges the three views into one vector for each token.',
    [
      'Split d_model into h heads of size d_k = d_model / h, each with its own projections.',
      'Run scaled dot-product attention in every head in parallel.',
      'Concatenate the head outputs and apply the output projection W_O.',
    ],
    'Assuming more heads always help, or that each head has one clean job. The total width is fixed, so more heads means smaller heads, and real heads are often messy, overlapping or redundant.',
    [
      [
        'The base Transformer has d_model = 512 and 8 heads. What is the dimension of each head’s queries and keys?',
        ['64', '512', '4,096'],
        0,
        'Each head works in d_model / h = 512 / 8 = 64 dimensions, so all eight heads together cost about the same as one full-width head.',
      ],
      [
        'What is the main benefit of several heads over one head of the same total width?',
        [
          'Each head can attend according to a different pattern at once',
          'Several heads together remove the quadratic cost of attention',
          'Several heads let the model do without positional information',
        ],
        0,
        'One head gives one weighted average per token. Several heads give several independent averages, for example one following syntax and another the previous token.',
      ],
      [
        'What does an induction head do?',
        [
          'Finds an earlier copy of the current token and boosts what followed it',
          'Attends only to the first token, which acts as a sink for spare attention',
          'Normalizes the outputs of the other heads in the same layer',
        ],
        0,
        'After “A B … A”, an induction head attends to the earlier “B” and raises its probability. Olsson et al. linked the formation of these heads to a jump in in-context learning.',
      ],
    ],
    [
      [
        'Why use multi-head attention rather than a single head?',
        [
          'A single head computes one weighted average per position, so it represents one relationship at a time.',
          'Several smaller heads attend in parallel to different patterns, such as syntax, coreference and position, and W_O combines them.',
          'With d_k = d_model / h, the cost is about the same as one full-width head.',
          'The Transformer’s ablations found one head clearly worse, and too many heads also worse.',
        ],
        'How is multi-head attention implemented efficiently?',
        'One projection each for Q, K and V produces all heads at once. The result is reshaped from (batch, tokens, d_model) to (batch, heads, tokens, d_k), and one batched matrix multiplication computes every head. Fused kernels such as PyTorch’s scaled_dot_product_attention or FlashAttention then do the masking, softmax and weighting without storing the full score matrix.',
      ],
      [
        'Do attention heads have interpretable roles?',
        [
          'Some do: previous-token heads, heads that track syntax or coreference, and induction heads that copy continuations from earlier in the context.',
          'Many are redundant, and a sizeable fraction can be pruned after training with little loss.',
          'Attention weights show where information is read from, not what is done with it, so on their own they are a weak explanation.',
        ],
        'Why are induction heads considered important?',
        'They are a concrete mechanism for in-context learning: they let a model continue a pattern it has seen only once in the prompt. Olsson et al. found they form in a sudden phase of training that coincides with a sharp improvement in in-context learning, and that they need two layers working together: one head copies information from the previous token, and a later head uses it to find matches.',
      ],
    ],
  ),
  lesson(
    'block',
    'Inside a transformer block',
    'Attention',
    [
      'raschka:4.1',
      'raschka:4.2',
      'raschka:4.3',
      'raschka:4.4',
      'raschka:4.5',
      'raschka:4.6',
      'raschka:llama',
      'transformer:3.3',
      'attention-papers:glu',
    ],
    [
      'The residual stream and pre-norm blocks',
      'The feed-forward network and SwiGLU',
      'How GPT-2 and Llama-style blocks differ',
    ],
    'A decoder-only transformer is an embedding layer, a stack of identical blocks and an output projection back to the vocabulary. Each block has two sublayers, causal multi-head attention and a position-wise feed-forward network, and each adds its output to its input through a residual connection: x ← x + Attention(Norm(x)), then x ← x + FFN(Norm(x)). It helps to picture a residual stream, one vector per token running through the whole network, which every sublayer reads from and writes back into. Attention is the only part that moves information between positions; the feed-forward network works on each position separately and is thought to store much of the model’s factual knowledge. GPT-2 and Llama put the normalization before each sublayer (pre-norm), unlike the original Transformer’s post-norm, which keeps the residual path clean and makes deep stacks easier to train. Raschka’s chapter 4 assembles exactly this block.\n\nThe feed-forward network widens each token’s vector and projects it back. The original Transformer used ReLU with a fourfold expansion, from 512 to 2,048, and GPT-2 used GELU. Llama uses SwiGLU, a gated unit from Shazeer (2020): FFN(x) = W₂(SiLU(W₁x) ⊙ W₃x), where a third matrix produces a gate that multiplies the activation elementwise. Because SwiGLU has three matrices rather than two, models usually shrink its hidden size to keep the parameter count comparable; Llama 3 8B expands a width of 4,096 to 14,336. Llama-style blocks also replace LayerNorm with RMSNorm and learned absolute positions with RoPE, and Raschka’s bonus notebook converts his GPT-2 model to Llama 2 in exactly those steps.',
    'Picture each token carrying a notebook through the network. At every block, attention lets it copy notes from earlier tokens and the feed-forward layer lets it think about what it has, and both write their results back into the same notebook.',
    'In GPT-2 small, each of the 12 blocks reads the 768-wide residual stream, normalizes it, attends with 12 heads and adds the result back, then normalizes again, expands to 3,072 hidden units with GELU, projects back to 768 and adds that back too. A final normalization and the output projection turn each token’s vector into 50,257 logits.',
    [
      'Normalize the residual stream, apply causal multi-head attention and add the result back.',
      'Normalize again, apply the feed-forward network to each position and add that back.',
      'After the last block, normalize once more and project to vocabulary logits.',
    ],
    'Getting the norm placement or the final norm wrong when loading pre-trained weights. All the shapes still match, so nothing crashes, but the outputs are nonsense.',
    [
      [
        'In a pre-norm transformer block, where is the normalization applied?',
        [
          'On each sublayer’s input, before attention and the feed-forward network',
          'After each residual addition, on the sum of input and sublayer output',
          'Only once, on the final hidden state just before the output layer',
        ],
        0,
        'Pre-norm computes x + Sublayer(Norm(x)), so the residual path itself is never normalized, which keeps gradients flowing through deep stacks.',
      ],
      [
        'How is the work divided between attention and the feed-forward network in a block?',
        [
          'Attention moves information between positions; the feed-forward network transforms each one',
          'Attention stores the model’s facts; the feed-forward network handles word order',
          'Both mix information across positions, attention locally and the feed-forward network globally',
        ],
        0,
        'Attention is the only sublayer that looks across tokens. The feed-forward network applies the same function to each position on its own.',
      ],
      [
        'What makes SwiGLU different from the original Transformer’s feed-forward network?',
        [
          'A second projection gates the activation, giving three matrices instead of two',
          'It replaces the residual connection around the feed-forward sublayer with a gate',
          'It removes the hidden layer and maps each token straight back to the output',
        ],
        0,
        'SwiGLU computes W₂(SiLU(W₁x) ⊙ W₃x). The gate lets the network scale each hidden unit by an input-dependent amount, and it consistently improved quality in Shazeer’s experiments.',
      ],
    ],
    [
      [
        'Describe a transformer decoder block and the role of each part.',
        [
          'Two sublayers, causal multi-head attention and a position-wise feed-forward network, each wrapped in a residual connection.',
          'Pre-norm placement, with LayerNorm or RMSNorm before each sublayer, for stable training of deep stacks.',
          'Attention mixes information across positions; the feed-forward network, which holds most of the block’s parameters, transforms each position.',
          'Common modern choices: RMSNorm, SwiGLU, RoPE, grouped-query attention and no bias terms.',
        ],
        'Why do modern LLMs use pre-norm instead of post-norm?',
        'In post-norm every residual addition is followed by a normalization, so gradients reaching early layers pass through many norms, and training needs careful learning-rate warm-up. Pre-norm leaves an identity path from the output back to every layer, so deep models train stably with less tuning. The residual stream grows a little with depth, which the final normalization handles.',
      ],
      [
        'How does a Llama-style block differ from a GPT-2 block?',
        [
          'RMSNorm instead of LayerNorm: it rescales by the root mean square without subtracting the mean, and has no bias.',
          'A SwiGLU feed-forward network with a gating matrix instead of GELU.',
          'Rotary position embeddings applied to queries and keys instead of learned absolute position embeddings added to the input.',
          'Grouped-query attention, used at every Llama 3 size, to shrink the KV cache.',
        ],
        'Do these changes matter much?',
        'Each brings a modest, fairly consistent gain in quality or efficiency, and together they are now standard. But the Llama 3 paper says its architecture barely differs from Llama 2 and attributes its gains mainly to better data and more training. Architecture details matter less than data, scale and the training recipe.',
      ],
    ],
  ),
  lesson(
    'attention-cost',
    'The cost of attention',
    'Attention',
    [
      'transformer:4',
      'attention-papers:flash',
      'attention-papers:longformer',
      'attention-papers:kaplan',
      'raschka:swa',
      'llama3:3.4',
    ],
    [
      'Where the quadratic cost in sequence length comes from',
      'How FlashAttention speeds attention up without approximating it',
      'Local and sliding-window attention as a trade-off',
    ],
    'Self-attention compares every query with every key, so a sequence of n tokens produces an n × n score matrix in every head of every layer. Time grows as O(n²·d) and, if the matrix is stored, memory as O(n²). For short sequences the projections and feed-forward layers dominate the compute, since their cost grows only linearly with n; Kaplan et al. estimate that the context-dependent part stays a small fraction while the context is shorter than about 12 times the model width. Beyond that, attention takes over. This is why Llama 3 was pre-trained mostly at 8K tokens and extended to 128K only at the end: its paper says it did not train on long sequences earlier because self-attention’s compute grows quadratically with sequence length.\n\nFlashAttention (Dao et al., 2022) showed that much of attention’s cost was memory traffic, not arithmetic. A naive implementation writes the full score matrix to GPU memory and reads it back for the softmax and again for the multiplication with V. FlashAttention processes queries and keys in tiles that fit in fast on-chip memory, keeps a running softmax so that tiles can be combined exactly, and never stores the n × n matrix. The result is exact attention, identical up to floating-point rounding, using memory linear in n and running up to about three times faster end to end on GPT-2 in the paper. It does not change the O(n²) arithmetic. Methods that do change it restrict attention: sliding-window attention, used in Longformer and later in models such as Gemma, lets each token see only a recent window of w tokens, costing O(n·w), and interleaving occasional global layers lets information still travel across the whole context.',
    'Attention is like everyone at a party shaking hands with everyone else: double the guests and the handshakes quadruple. FlashAttention does not skip any handshakes; it organizes them so nobody keeps walking back to the coat room.',
    'Going from a 4K to a 32K context multiplies the number of query–key pairs in each head by 64. Storing one 32K × 32K score matrix in 16-bit numbers would take 2 GiB for a single head in a single layer, which is why FlashAttention never stores it.',
    [
      'Count the work: n queries times n keys per head per layer, so cost grows with n².',
      'Avoid storing the score matrix: compute it in tiles with a running softmax, as FlashAttention does.',
      'If n² is still too much, restrict who attends to whom, for example with sliding windows, and accept the trade-off.',
    ],
    'Calling FlashAttention an approximation, or saying it makes attention linear. It computes exact attention with the same quadratic arithmetic; the savings come from memory traffic and memory footprint.',
    [
      [
        'Doubling the context length multiplies the attention score computation by about how much?',
        ['4', '2', '8'],
        0,
        'The score matrix has n × n entries, so doubling n quadruples it. The projections and feed-forward layers only double.',
      ],
      [
        'How does FlashAttention speed attention up?',
        [
          'It computes exact attention in tiles and never stores the full score matrix',
          'It skips the lowest-scoring keys, approximating the softmax very closely',
          'It reorders the arithmetic so that attention cost grows linearly with length',
        ],
        0,
        'FlashAttention is IO-aware: it cuts reads and writes to GPU high-bandwidth memory. Its output matches standard attention up to rounding, and its arithmetic is still quadratic.',
      ],
      [
        'What is the trade-off in sliding-window attention?',
        [
          'Cost drops, but distant tokens are reached only indirectly or not at all',
          'It computes exact full attention, but needs more memory to do so',
          'It drops the causal mask inside each window, so tokens can see ahead',
        ],
        0,
        'Limiting attention to the last w tokens makes cost O(n·w). Information from further back must pass through several layers, or through interleaved global layers.',
      ],
    ],
    [
      [
        'What is the computational complexity of self-attention, and what dominates a transformer’s cost in practice?',
        [
          'Attention is O(n²·d) per layer, with an n × n score matrix in every head.',
          'The projections and feed-forward network are O(n·d²), linear in sequence length.',
          'For contexts shorter than roughly 12 times the model width, the linear parts dominate; for longer ones attention does.',
          'Fused kernels such as FlashAttention remove the O(n²) memory but not the O(n²) compute.',
        ],
        'What does that imply for making long-context models cheaper?',
        'Below the crossover, the projections and feed-forward layers dominate, so quantization, sparsity and mixture-of-experts layers matter more than attention tricks. Above it, attention and the KV cache dominate, which is where FlashAttention, sliding-window or sparse attention, grouped-query attention and cache compression pay off.',
      ],
      [
        'How does FlashAttention work, and why is it faster if it does the same arithmetic?',
        [
          'GPU arithmetic is far faster than reading and writing high-bandwidth memory, so standard attention is limited by traffic for the n × n matrix.',
          'FlashAttention splits Q, K and V into tiles that fit in on-chip SRAM and computes attention block by block.',
          'An online softmax keeps a running maximum and sum, so blocks combine exactly without ever holding a full row.',
          'In the backward pass it recomputes scores instead of storing them, trading cheap compute for expensive memory.',
        ],
        'Does FlashAttention change the model’s outputs?',
        'Not meaningfully. It computes the same mathematical function, and differences come only from floating-point rounding in a different order of operations, like the differences from changing batch size or kernel. Models trained with standard attention can switch to FlashAttention at inference without retraining.',
      ],
    ],
  ),
  lesson(
    'why-position',
    'Why attention needs position information',
    'Positional encodings',
    ['raschka:2.8', 'transformer:3.5', 'holm:3', 'position-papers:alibi'],
    [
      'Why self-attention by itself ignores word order',
      'Absolute position embeddings: learned and sinusoidal',
      'Why absolute positions extrapolate poorly',
    ],
    'Self-attention treats its input as a set. Shuffle the tokens of a bidirectional layer and every token gets exactly the same output as before, just in the shuffled order, because the scores depend only on the contents of the query and key vectors. A causal mask breaks the symmetry slightly, since each token can tell how many tokens come before it, but that is a weak, indirect signal. Without more, “dog bites man” and “man bites dog” would look alike. So transformers inject position explicitly. The original Transformer added a fixed sinusoidal vector to each token embedding, each pair of dimensions oscillating at a different frequency, with wavelengths from 2π to 10,000·2π. GPT-2 instead learned one position vector per slot up to its maximum of 1,024, which is what Raschka builds in section 2.8.\n\nBoth schemes are absolute: they label each slot with its index, and the model must learn how indices relate to each other. The Transformer authors found learned and sinusoidal versions gave nearly identical results and chose sinusoids hoping they would extrapolate to longer sequences. Learned embeddings cannot extrapolate at all, since there is no vector for position 1,025, and sinusoidal models also degrade beyond their training length, as Press and colleagues showed when introducing ALiBi. What language mostly needs is relative position, how far apart two tokens are, and later methods build that in directly: relative-position biases, ALiBi’s penalty on distance, and RoPE, which rotates queries and keys so that their dot product depends only on the offset between them.',
    'Attention on its own sees a bag of words. Position encodings stamp each word with where it sits, so that order can change the meaning.',
    'Without positions, “the dog chased the cat” and “the cat chased the dog” give every word the same set of neighbours, so a bidirectional encoder would build identical word vectors for both and could not tell who chased whom. Position vectors make “dog in slot 2” different from “dog in slot 5”.',
    [
      'Notice that attention scores depend only on vector contents, so shuffling the input shuffles the output identically.',
      'Add a position signal, learned or sinusoidal, to each token embedding.',
      'Ask what the model really needs, usually relative distance, and prefer schemes that encode it directly.',
    ],
    'Assuming a model handles any length its position scheme can represent. Sinusoidal encodings are defined for every position, yet models using them still break down past the lengths seen in training.',
    [
      [
        'With no position information, what happens to a bidirectional self-attention layer’s outputs if its input tokens are shuffled?',
        [
          'They are shuffled the same way but otherwise unchanged',
          'They change completely, because every score depends on order',
          'They stay in the original order, ignoring the shuffle',
        ],
        0,
        'Attention is permutation equivariant: scores depend only on contents, so each token gets the same output wherever it sits.',
      ],
      [
        'Why can a model with learned absolute position embeddings for 1,024 positions not process position 1,025?',
        [
          'There is no learned vector for that position',
          'The softmax in each head accepts at most 1,024 inputs',
          'Its vocabulary has only 1,024 tokens, one per position',
        ],
        0,
        'Learned position embeddings are a lookup table with one row per position, and the table ends at the maximum training length.',
      ],
      [
        'What did the Transformer paper find when comparing learned and sinusoidal positional encodings?',
        [
          'Nearly identical results; sinusoids were kept in the hope of extrapolating',
          'Learned embeddings were clearly better, but too slow to train at scale',
          'Sinusoids were clearly better, because they encode relative position exactly',
        ],
        0,
        'Row (E) of the paper’s Table 3 shows almost no difference. The authors preferred sinusoids because they might extrapolate beyond the training length.',
      ],
    ],
    [
      [
        'Why do transformers need positional encodings when RNNs do not?',
        [
          'An RNN reads tokens in order, so position is built into its computation.',
          'Self-attention is permutation equivariant: without position information it treats the input as an unordered set.',
          'Position can be added to the embeddings (absolute) or injected into the attention scores (relative biases, ALiBi, RoPE).',
          'A causal mask leaks a little positional information, but explicit encodings work far better.',
        ],
        'What are the main families of positional encoding?',
        'Absolute encodings, learned or sinusoidal, added to the input embeddings, as in the original Transformer and GPT-2. Relative encodings that add a learned bias depending on the distance between query and key, as in T5. ALiBi, a fixed linear penalty on distance. And RoPE, which rotates queries and keys by position-dependent angles and is used by Llama and most current open models.',
      ],
      [
        'What is wrong with learned absolute position embeddings for long contexts?',
        [
          'They cannot represent positions beyond the trained maximum: the table has no row for them.',
          'Each position is learned separately, so rarely filled late positions get less training signal.',
          'They label absolute slots, while language mostly depends on relative distance, which the model must work out from two absolute labels.',
        ],
        'Why did sinusoidal encodings not solve extrapolation either?',
        'Sinusoids are defined for any position, but combinations of position vectors the model never saw in training produce attention patterns it never learned to handle, so quality drops past the training length. Press et al. measured this when introducing ALiBi, which extrapolates better because it only adds a penalty proportional to distance.',
      ],
    ],
  ),
  lesson(
    'rope',
    'Rotary position embeddings (RoPE)',
    'Positional encodings',
    ['position-papers:rope', 'raschka:llama', 'raschka:llama3', 'holm:3', 'llama3:3.2'],
    [
      'Rotating pairs of query and key dimensions by position-dependent angles',
      'Why the attention score depends only on relative position',
      'Frequencies, the base and implementation conventions',
    ],
    'RoPE (Su et al., 2021) encodes position by rotation. Split a query or key vector of size d into d/2 pairs of coordinates and treat each pair as a point in a plane. At position m, rotate pair i (counting from 0) by the angle m·θᵢ, where θᵢ = base^(−2i/d) and the original base is 10,000. The first pairs rotate quickly and the last ones very slowly, like the hands of a clock running at many different speeds. RoPE is applied to queries and keys inside every attention layer, after their projections, rather than added once to the input embeddings, and values are not rotated.\n\nThe useful property comes from how rotations combine. The dot product of two vectors rotated by angles α and β equals the dot product of the originals with one of them rotated by α − β. So the score between a query at position m and a key at position n depends on their contents and on the offset m − n, never on m or n alone: relative position is built into attention with no extra parameters. Because pairs rotate at different speeds, fast pairs distinguish neighbouring positions while slow pairs change gradually over long distances. The base sets how slow the slowest pairs are, and Llama 3 raised it from 10,000 to 500,000 to support longer contexts. Raschka’s Llama notebooks implement RoPE and then Llama 3’s modified version. Many libraries rotate the first half of each vector against the second half instead of adjacent pairs; that is a fixed reordering of dimensions and works equally well, as long as the weights were trained with the same convention.',
    'RoPE turns each position into an angle. Two tokens’ attention score depends on the difference between their angles, so the model sees how far apart they are rather than where each one sits.',
    'Take one pair of query coordinates (1, 0) and one pair of key coordinates (1, 0), with θ = 0.5 radians per position. At positions 3 and 1 they are rotated by 1.5 and 0.5 radians, and their dot product is cos(1.0) ≈ 0.54. Move them to positions 10 and 8 and they are rotated by 5.0 and 4.0 radians, yet the dot product is still cos(1.0) ≈ 0.54, because the offset is still 2.',
    [
      'Split each query and key into pairs of coordinates, each pair with its own frequency θᵢ.',
      'In every attention layer, rotate each pair by its position times θᵢ before computing scores.',
      'Compute the scores as usual: the rotations cancel except for the relative offset.',
    ],
    'Mixing RoPE conventions when loading weights, such as interleaved pairs versus rotated halves, or using the wrong base. The shapes still match, so the model runs, but its attention patterns are wrong and the output degrades badly.',
    [
      [
        'Where is RoPE applied?',
        [
          'To the queries and keys in every attention layer',
          'Once, added to the token embeddings before the first layer',
          'To the value vectors only, after attention',
        ],
        0,
        'RoPE rotates queries and keys after projection, in each layer. Values are not rotated, and nothing is added to the embeddings.',
      ],
      [
        'Why does a RoPE attention score depend only on the distance between two tokens?',
        [
          'A dot product of rotated vectors depends only on their angle difference',
          'RoPE subtracts the key’s position from the query’s before each dot product',
          'The softmax cancels the absolute positions that RoPE added to the scores',
        ],
        0,
        'Rotating by α and β leaves a dot product that depends on α − β. With angles proportional to position, that difference is proportional to the offset m − n.',
      ],
      [
        'Llama 3 raised the RoPE base from 10,000 to 500,000. What does that change?',
        [
          'The slowest pairs turn even more slowly, staying distinct over longer distances',
          'Every pair rotates faster, so neighbouring tokens are easier to tell apart',
          'The model learns a separate rotation angle for every position it sees',
        ],
        0,
        'A larger base lowers the frequencies, so low-frequency pairs complete far less than a full turn even over very long contexts. The Llama 3 paper says this better supports longer contexts.',
      ],
    ],
    [
      [
        'Explain RoPE and why it is the standard choice in current LLMs.',
        [
          'Pairs of query and key dimensions are rotated by an angle proportional to position, with a different frequency for each pair.',
          'The dot product then depends only on content and relative offset, giving attention relative position with no extra parameters.',
          'It is applied in every layer and works with the KV cache: keys are cached already rotated.',
          'Its frequencies can be rescaled to extend the context window after training.',
        ],
        'How do you apply the rotation in practice without building rotation matrices?',
        'For each pair (x₁, x₂) at angle φ, compute (x₁ cos φ − x₂ sin φ, x₁ sin φ + x₂ cos φ). Implementations precompute cos and sin tables for every position and frequency once, then apply them with elementwise multiplications and a swap of the paired dimensions, which costs almost nothing next to the matrix multiplications.',
      ],
      [
        'What role do the different RoPE frequencies play?',
        [
          'High-frequency pairs rotate quickly and resolve small offsets, such as the previous token.',
          'Low-frequency pairs rotate slowly and barely change over long distances, carrying coarse position or acting almost like position-free channels for content.',
          'The base sets the slowest frequency; raising it, as Llama 3 did to 500,000, helps longer contexts.',
        ],
        'What happens if you run a RoPE model past its training length?',
        'The low-frequency pairs reach angles they never saw in training, attention scores become erratic and quality collapses. Context-extension methods fix this by rescaling positions or frequencies, as in position interpolation, NTK-aware scaling or YaRN, usually followed by a short fine-tune on long sequences.',
      ],
    ],
  ),
  lesson(
    'context-extension',
    'Extending the context window',
    'Positional encodings',
    [
      'position-papers:interpolation',
      'position-papers:yarn',
      'position-papers:alibi',
      'position-papers:lost-middle',
      'llama3:3.4',
    ],
    [
      'Why models fail beyond their training length',
      'Position interpolation, frequency scaling and long-context training',
      'Why a long window is not the same as using it well',
    ],
    'A model trained on 8K-token sequences has never seen the attention patterns that appear at 100K, so it does not simply keep working: quality collapses once positions pass the training length. Pre-training on very long sequences from the start is too expensive, because attention cost grows quadratically, so context is usually extended near the end. Position interpolation (Chen et al., 2023) divides the position indices by a factor, squeezing a long input into the range of angles the model already knows, then fine-tunes briefly; the paper extends LLaMA models to 32,768 tokens within 1,000 steps. NTK-aware scaling and YaRN rescale the frequencies unevenly instead, leaving the fast pairs that encode local order almost untouched and stretching the slow ones, so short-range precision is kept; YaRN reports needing ten times fewer tokens than earlier methods.\n\nLlama 3 extended its context in stages. Pre-training mostly used 8K tokens; then the context grew to 128K in six steps using about 800B tokens, each step continuing until short-context performance had recovered and the model solved “needle in a haystack” retrieval at that length. ALiBi takes a different route, replacing position embeddings with a penalty proportional to distance, and its paper shows a model trained on 1,024 tokens working at 2,048. A long window does not mean the model uses all of it well. Liu et al. found that accuracy is often highest when the relevant information sits at the start or end of the context and drops when it sits in the middle, and finding one planted fact is much easier than reasoning over a whole long document.',
    'A model trained on short texts has never seen positions far down the page. Context extension either relabels those positions so they look familiar, gives the model practice on long texts, or both.',
    'LLaMA was trained with a 2,048-token context. Position interpolation by a factor of 16 maps position 32,000 to 2,000, which the model has seen, at the cost of packing neighbouring positions 16 times closer together; a short fine-tune on long documents teaches it to tell them apart again.',
    [
      'Recognize the problem: positions beyond the training length produce attention patterns the model never learned.',
      'Rescale positions or RoPE frequencies so long inputs map into familiar ranges.',
      'Continue training on long sequences, and check both long-context retrieval and short-context quality.',
    ],
    'Judging a long-context model only by a needle-in-a-haystack score. Retrieving one planted sentence is far easier than combining facts spread across a long document, and short-context quality can quietly drop after extension.',
    [
      [
        'What does position interpolation do?',
        [
          'Scales position indices down so long inputs fit the trained range',
          'Adds newly learned position vectors for the positions beyond training',
          'Raises the RoPE base so that positions beyond training are skipped',
        ],
        0,
        'Rather than extrapolating to unseen angles, it compresses positions into the trained range, then fine-tunes briefly so the model adapts to the finer spacing.',
      ],
      [
        'Why do models usually reach their longest context only at the end of pre-training?',
        [
          'Attention cost grows quadratically, so long training sequences are expensive',
          'Long documents only become available after the main data has been used',
          'RoPE has to be switched off before a model can see long sequences',
        ],
        0,
        'The Llama 3 paper gives this reason directly: it trained mostly at 8K tokens and extended to 128K in a final long-context stage of about 800B tokens.',
      ],
      [
        'What did “Lost in the Middle” find?',
        [
          'Information in the middle of a long context is used worse than at the ends',
          'Models ignore the first few hundred tokens of every long prompt',
          'Accuracy keeps improving as more context is added to the prompt',
        ],
        0,
        'Performance followed a U shape over the position of the relevant document, even for models built for long contexts.',
      ],
    ],
    [
      [
        'How would you extend a pre-trained RoPE model from 8K to 64K tokens of context?',
        [
          'Rescale positions or frequencies with position interpolation, NTK-aware scaling or YaRN, which keeps high frequencies and stretches low ones.',
          'Continue training on long documents, mixing in short data so short-context quality does not regress.',
          'Handle the systems side: memory-efficient attention, sequence parallelism in training and a large KV cache at inference.',
          'Evaluate with retrieval tests and real long-document tasks, and recheck the short-context benchmarks.',
        ],
        'Why not simply pre-train at 64K from the start?',
        'Cost and data. Attention cost grows with the square of sequence length, and most documents are short, so long training sequences would mostly be unrelated documents packed together. Training mostly at a short length and extending at the end, as Llama 3 did, gets most of the benefit for a fraction of the cost.',
      ],
      [
        'A model advertises a 128K context window. What would you check before relying on it?',
        [
          'How it was trained and evaluated at that length: retrieval only, or multi-document reasoning and summarization?',
          'Whether accuracy depends on where information sits in the context, the lost-in-the-middle effect.',
          'The latency and memory cost: the KV cache for 128K tokens is large and prefill is slow.',
          'Whether retrieving the relevant passages into a shorter prompt would work better and cost less.',
        ],
        'How large is the KV cache for a 128K-token context in Llama 3 8B?',
        'Each token stores keys and values for 32 layers and 8 KV heads of 128 dimensions in 16-bit numbers: 2 × 32 × 8 × 128 × 2 bytes = 128 KiB. At 131,072 tokens that is 16 GiB for a single sequence, about as much as the model’s own weights, which is why long-context serving relies on grouped-query attention, cache quantization and paged memory.',
      ],
    ],
  ),
];
