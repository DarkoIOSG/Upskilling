import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('systems', true);

// vLLM serving and the throughput–latency trade-off. Mapped to the vLLM paper
// and documentation, Sarathi-Serve, DistServe, AI Engineering chapter 9 and
// supporting papers.
export const servingLessons = [
  lesson(
    'paged-attention',
    'PagedAttention: the KV cache as virtual memory',
    'vLLM serving',
    ['vllm:3.1', 'vllm:4.1', 'vllm:4.3', 'vllm:4.4', 'vllm:7.2'],
    [
      'Why KV-cache memory limits serving throughput',
      'Fragmentation and the paging idea',
      'Sharing memory with copy-on-write',
    ],
    'Generation needs the keys and values of every earlier token, the KV cache, and that cache limits how many requests fit in a batch. Kwon and colleagues give the numbers for the 13B OPT model: 800 KB per token, so up to 1.6 GB for a request of 2,048 tokens, when a GPU has tens of gigabytes to share. Earlier systems reserved one contiguous block per request for the longest possible output, because the length is unknown in advance. The reserved memory is mostly idle, blocks of different sizes leave gaps, and the same prompt cached twice is stored twice. In their measurements only 20.4 to 38.2 percent of the cache memory held actual token states in the compared systems.\n\nPagedAttention copies an idea from operating systems. The cache is divided into blocks of a fixed number of tokens, which may lie anywhere in memory, and a table maps each request’s logical blocks to physical ones. Blocks are allocated when needed, so the waste is at most one partly filled block per sequence, and vLLM reached 96.3 percent useful memory. Because blocks are addressed through a table they can be shared: several samples of one prompt reuse the prompt’s blocks and copy a block only when one of them writes to it (copy-on-write), and beam search can share still more. The block size is a compromise. Small blocks use the GPU’s parallelism poorly and large ones waste memory and share less; the paper found 16 to 128 tokens best on one workload and 16 or 32 on another. The result was 2 to 4 times the throughput at the same latency.',
    'Reserving a whole table for a guest who may bring ten friends leaves the restaurant half empty. Seat guests in single chairs as they arrive, and keep a list of who sits where.',
    'OPT-13B: 2 vectors × 5,120 dimensions × 40 layers × 2 bytes = 819 KB per token. Reserving 2,048 tokens takes 1.6 GB per request. If a request really uses 300 tokens, 85 percent of the reservation is waste; paging needs about 19 blocks of 16.',
    [
      'Compute the cache per token and the maximum concurrent requests.',
      'Allocate fixed-size blocks on demand through a table, not contiguous maxima.',
      'Share blocks between samples with copy-on-write and tune the block size.',
    ],
    'Thinking the model’s weights limit the batch. For most serving the KV cache does, so adding capacity there, through paging, quantization or grouped-query attention, raises throughput.',
    [
      [
        'What did earlier systems do that wasted KV-cache memory?',
        [
          'Reserve a contiguous block for the longest possible output',
          'Store the cache on the CPU and copy it for every token',
          'Discard the cache after each generated token was sampled',
        ],
        0,
        'The length is unknown in advance, so maxima were reserved and mostly idle.',
      ],
      [
        'How large is the KV cache of one 2,048-token request in OPT-13B?',
        ['About 1.6 GB', 'About 0.2 GB', 'About 16 GB'],
        0,
        'The paper gives about 800 KB per token, and 800 KB × 2,048 tokens ≈ 1.6 GB.',
      ],
      [
        'What is copy-on-write in vLLM?',
        [
          'A shared block is copied only when a sequence writes to it',
          'A block is copied to the CPU when the GPU runs low on memory',
          'A block is copied to all the GPUs for every newly sampled token',
        ],
        0,
        'Sequences share the prompt’s blocks until they diverge.',
      ],
    ],
    [
      [
        'Explain PagedAttention to someone who knows operating systems.',
        [
          'The KV cache is split into fixed-size blocks, like pages.',
          'A block table maps logical to physical blocks, so memory need not be contiguous.',
          'Blocks are allocated on demand and shared, with copy-on-write for divergence.',
        ],
        'What new costs does it bring?',
        'An extra indirection in the attention kernel, which must handle non-contiguous blocks, plus block-table management and smaller blocks that reduce parallelism. The memory and batch-size gains exceed this cost in the paper’s measurements.',
      ],
      [
        'Estimate how many concurrent requests a GPU can hold.',
        [
          'Memory left after weights divided by KV bytes per token times typical length.',
          'KV bytes per token = 2 × layers × KV heads × head dimension × bytes per value.',
          'Allow for prompt plus output, and for headroom before preemption.',
        ],
        'How would you raise the number?',
        'Use grouped-query or multi-query attention models, quantize the cache, shorten contexts, share prefixes, shard the model across GPUs so that each has more cache space, and reduce batch limits that cause preemption. Each changes either bytes per token or the memory available.',
      ],
    ],
  ),
  lesson(
    'continuous-batching',
    'Continuous batching and scheduling',
    'vLLM serving',
    ['systems-papers:orca', 'vllm:4.5', 'vllm-docs:optimization', 'huyen-inference:service-opt'],
    [
      'Why static batches waste the GPU',
      'Iteration-level scheduling',
      'Preemption: recompute or swap',
    ],
    'A request needs one forward pass per generated token, and requests arrive at different times and end at different lengths. If a server runs a batch to completion, requests that finish early hold their slots and newly arrived requests wait for the slowest one. Orca introduced iteration-level scheduling: the scheduler decides after every iteration which requests are in the batch, so finished ones leave immediately and new ones join. Combined with selective batching, which batches only the operations that can be batched for varying lengths, Orca reported 36.9 times the throughput of NVIDIA FasterTransformer at the same latency level on GPT-3 175B. This is what people call continuous batching.\n\nMemory decides who runs. As the batch grows, the KV cache grows with every token, and at some point a step does not fit. vLLM then preempts: it stops some requests, frees their blocks, and later either recomputes their cache from the prompt plus the tokens already generated or swaps it back from CPU memory. The paper uses first-come-first-served scheduling and evicts all the blocks of a sequence or none. The documentation says that in the current engine the default preemption mode is recompute, because it has lower overhead there, and that frequent preemption hurts end-to-end latency. Its advice is to give the cache more memory (increase gpu_memory_utilization), reduce concurrency (lower max_num_seqs or max_num_batched_tokens), or spread the model across more GPUs (tensor or pipeline parallelism). Names and defaults vary by version, so check the one you run.',
    'A bus that waits for every passenger to leave before taking new ones runs nearly empty. A tram lets people off and on at each stop. If it is overfull, some passengers must get off and come back.',
    'Four requests need 100, 10, 10 and 10 tokens. A static batch runs 100 iterations and the three short ones sit idle for 90. With continuous batching each slot frees after 10 iterations, and new requests use it: 3 × 90 = 270 slot-iterations recovered.',
    [
      'Schedule after every iteration and admit requests as slots and memory allow.',
      'Monitor preemption counts and tail latency, not only average throughput.',
      'Trade concurrency against memory: fewer running requests, or more GPUs for the cache.',
    ],
    'Pushing the batch to the maximum to raise throughput. When memory runs out, preemption recomputes work and tail latency jumps, so the effective throughput can fall.',
    [
      [
        'What is iteration-level scheduling?',
        [
          'Requests can join or leave the batch after every step',
          'Requests wait until the whole batch has been finished',
          'Requests are sorted by length before a batch begins',
        ],
        0,
        'Finished requests leave at once and new ones are admitted between iterations.',
      ],
      [
        'What happens when the KV cache is full in vLLM?',
        [
          'Some requests are preempted and later recomputed or swapped',
          'All the requests are dropped and the clients must try again',
          'The oldest tokens of each request are deleted from the cache',
        ],
        0,
        'The documentation says recompute is the default mode in the current engine.',
      ],
      [
        'Which change reduces preemption by lowering concurrency?',
        [
          'Lowering max_num_seqs or max_num_batched_tokens',
          'Raising the temperature and the top-p of sampling',
          'Increasing the length of the prompts it has to serve',
        ],
        0,
        'Fewer running requests need less cache; alternatives are more memory or more GPUs.',
      ],
    ],
    [
      [
        'What is continuous batching and why does it raise throughput?',
        [
          'Scheduling at each iteration lets requests join and leave as they finish.',
          'It avoids idle slots from requests of different lengths.',
          'It needs a KV cache that can grow and shrink, such as a paged one.',
        ],
        'What does it do to latency?',
        'Average latency falls since requests do not wait for a batch to start, but admitting new prompts can slow decoding of the running ones, because prefill steps are long. That is the interference that chunked prefill and disaggregation address.',
      ],
      [
        'Your service shows spikes in latency at peak load. How do you investigate?',
        [
          'Check preemption counts, queue length, running requests and cache usage.',
          'Compare time to first token with time per output token to see which phase suffers.',
          'Look for long prompts entering during decoding.',
        ],
        'What would you change first if preemptions are frequent?',
        'Lower the maximum number of concurrent sequences so that requests complete without being evicted, then add cache memory, either by using more of the GPU, a smaller model or precision, or more GPUs. Measure goodput under the target, because lower concurrency with fewer preemptions may serve more useful tokens.',
      ],
    ],
  ),
  lesson(
    'prefix-caching',
    'Prefix caching',
    'vLLM serving',
    ['vllm-docs:prefix-caching', 'systems-papers:sglang', 'huyen-inference:service-opt'],
    [
      'Reusing the KV cache of a shared prefix',
      'Block hashing and RadixAttention',
      'What it helps, and isolation',
    ],
    'Requests often begin with the same text: a system prompt, few-shot examples, a document that many users ask about, or the history of a chat. Recomputing the cache for this prefix is wasted prefill. Prefix caching keeps the cached blocks and reuses them when a new request starts with the same tokens. The vLLM documentation calls it almost a free lunch, since it does not change the output. vLLM identifies blocks by a hash of the previous block’s hash, the tokens of the block, and extra values such as LoRA ids or multimodal inputs, so a block matches only if everything before it matches too. Only full blocks are cached. SGLang’s RadixAttention keeps a radix tree of prefixes instead, and the paper reports up to 6.4 times higher throughput on tasks such as agents, few-shot prompts and multi-turn chat.\n\nIt helps prefill only: time to first token falls and throughput rises where prefixes repeat, and decoding is unchanged. Two rules follow for prompt design. Put stable content first and variable content, such as the user’s question or the date, last, since any difference ends the match. And keep formatting identical, because a single space changes the tokens. Two risks follow for operations. Cached blocks occupy memory until evicted, competing with running requests. And in a multi-tenant service, sharing across users could reveal, through timing, that another user sent the same prefix; the vLLM documentation offers cache salts to isolate caches and warns about weak hashes, which could in theory lead to collisions with private information.',
    'If many people ask about the same book, you read it once and keep your notes. A new reader who starts with the same book gets your notes, but someone who starts with a different first page does not.',
    'A 3,000-token system prompt with 100 users. Without caching, 300,000 tokens of prefill; with it about 3,000 plus each user’s own text. Moving the date from the top of the prompt to the end keeps the shared prefix intact for all of them.',
    [
      'Place shared, stable text first and variable text last.',
      'Measure the hit rate and time to first token before and after.',
      'Isolate tenants with salts if timing or sharing is a concern.',
    ],
    'Inserting a timestamp or a user name at the top of a long system prompt. Everything after it changes for each request, and the cache never hits.',
    [
      [
        'Which phase does prefix caching speed up?',
        ['Prefill of the prompt', 'Decoding of tokens', 'Sampling of outputs'],
        0,
        'The cached keys and values replace recomputing the shared prompt tokens.',
      ],
      [
        'What must match for a block to be reused in vLLM?',
        [
          'The block’s tokens and everything that comes before it',
          'The block’s tokens, at any position within the prompt',
          'The topic of the text, according to an embedding model',
        ],
        0,
        'The hash chains the parent hash with the tokens, so earlier differences break the match.',
      ],
      [
        'Why might a multi-tenant service add cache salts?',
        [
          'To isolate caches so one tenant cannot learn about another',
          'To speed up decoding so that all tenants finish earlier',
          'To reduce the memory of each block that is kept in the cache',
        ],
        0,
        'A timing difference could reveal that a prefix was already cached.',
      ],
    ],
    [
      [
        'How would you redesign prompts to benefit from prefix caching?',
        [
          'Put system text, tools and examples first, in a fixed order and format.',
          'Put user-specific and time-varying text at the end.',
          'Keep documents that many users share before the question.',
        ],
        'How would you measure the gain?',
        'Compare time to first token and prefill throughput with caching on and off at the same load, along with the hit rate in tokens. If the hit rate is low, look at the first position at which prompts differ, since that limits everything after it.',
      ],
      [
        'What are the risks of caching across users?',
        [
          'Timing can leak whether a prefix was used by others.',
          'Cached blocks take memory that running requests need.',
          'A weak hash could, in theory, return the wrong cached block.',
        ],
        'When would you turn it off?',
        'When prefixes rarely repeat, so it just adds bookkeeping; when strict isolation is required and salting is insufficient; or when memory pressure from cached blocks causes preemption of running requests, until the eviction policy can be tuned.',
      ],
    ],
  ),
  lesson(
    'latency-metrics',
    'TTFT, TPOT, throughput and goodput',
    'Throughput and latency',
    ['huyen-inference:overview', 'huyen-inference:metrics', 'sarathi:2.4', 'distserve:2.1'],
    [
      'The metrics and what users feel',
      'Why throughput and latency trade off',
      'Goodput and percentiles',
    ],
    'Latency of a streamed answer has two parts. Time to first token (TTFT) includes queuing and prefill and determines how responsive the system feels. Time per output token (TPOT, also called inter-token latency or time between tokens) determines how fluent the stream is. DistServe writes total latency as TTFT plus TPOT times the number of tokens generated. The chapter 9 summary in AI Engineering says that latency for language models can be broken into TTFT, influenced by prefill, and TPOT, influenced by decode, that throughput metrics are directly related to cost, and that there is a trade-off: you can potentially cut cost if you accept more latency, and cutting latency often raises cost.\n\nThe trade-off comes from batching. A larger batch makes each GPU cycle serve more tokens, so total throughput (tokens per second, and tokens per dollar) rises, but each request shares the GPU with more others and each step is longer. Total throughput, however, does not say whether users are content. Goodput counts requests that meet both latency targets, so a system that produces many slow tokens has high throughput and low goodput. Sarathi-Serve uses capacity for the same idea: the highest load that can be sustained while meeting latency targets. Use percentiles rather than averages: the p99 is what a heavy user meets often. And relate concurrency to load by Little’s law: the average number in the system equals arrival rate times average time in the system.',
    'A restaurant can serve more meals per hour by taking bigger orders to the kitchen, but each guest waits longer. What counts is how many guests left satisfied, not how many plates were cooked.',
    'TTFT 0.4 s, TPOT 30 ms, 300 output tokens: total 0.4 + 0.03 × 300 = 9.4 s. At 8 requests per second and 9.4 s each, Little’s law gives about 75 requests in the system at once, so the server needs cache for about 75 sequences.',
    [
      'Set targets for TTFT and TPOT from the user experience.',
      'Report p50, p95 and p99, and goodput under the targets.',
      'Use Little’s law to size concurrency and memory.',
    ],
    'Reporting tokens per second as the goal. Throughput can be raised by making every user wait, so name the latency targets alongside it.',
    [
      [
        'Total latency is TTFT 0.5 s plus 200 tokens at 20 ms each. What is it?',
        ['4.5 s', '2.5 s', '9.0 s'],
        0,
        'TTFT plus TPOT times the tokens: 0.5 + 200 × 0.02 = 4.5 seconds.',
      ],
      [
        'What is goodput?',
        [
          'Requests served per second within the latency targets',
          'Tokens generated per second without counting latency',
          'Prompts processed per second on an idle machine only',
        ],
        0,
        'It counts only requests that satisfy the targets, such as TTFT and TPOT limits.',
      ],
      [
        'By Little’s law, how many requests are in the system at 5 per second and 6 s each?',
        ['30', '11', '60'],
        0,
        'Concurrency = arrival rate × average time = 5 × 6 = 30.',
      ],
    ],
    [
      [
        'How do you explain the throughput–latency trade-off?',
        [
          'Batching makes each step serve more requests, raising throughput.',
          'Each request then waits for longer steps and shares compute, raising latency.',
          'The right point depends on targets, so measure goodput at several loads.',
        ],
        'Why are percentiles better than the mean?',
        'Latency distributions have long tails, and one slow request can delay a user’s entire workflow. The mean hides it. Users make many requests, so the probability of meeting the p99 at least once is high, which makes it part of normal experience.',
      ],
      [
        'How would you size a deployment for 20 requests per second with an SLO?',
        [
          'Set TTFT and TPOT targets and measure the per-GPU goodput at that load shape.',
          'Compute concurrency by Little’s law and check KV memory.',
          'Add replicas with headroom for peaks and failures, not only the average load.',
        ],
        'What would change if prompts were ten times longer?',
        'Prefill compute and TTFT rise about proportionally, the KV cache grows, and interference with decoding worsens. I would test prefix caching, chunked prefill or separate prefill servers, and recompute the required number of GPUs from measured goodput.',
      ],
    ],
  ),
  lesson(
    'prefill-decode',
    'Prefill, decode and interference',
    'Throughput and latency',
    [
      'sarathi:3.1',
      'sarathi:3.2',
      'sarathi:4.1',
      'sarathi:4.2',
      'sarathi:4.3',
      'distserve:2.1',
      'vllm-docs:optimization',
    ],
    [
      'Compute-bound prefill and memory-bound decode',
      'Generation stalls and stall-free batching',
      'Choosing the token budget',
    ],
    'Serving has two kinds of work. Prefill processes the prompt in parallel, and for reasonably long prompts it is limited by compute: DistServe notes that for a 13B model a 512-token prefill already makes an A100 near compute-bound. Decode generates one token per request per step and is limited by memory, reading the model and the cache for little arithmetic. Sarathi-Serve’s first takeaway is that batching raises decode throughput immensely but has little effect on prefill. So servers batch many decodes, and that brings the conflict: a prefill step takes far longer than a decode step, and when new prompts are admitted in the same batch the running requests wait. Policies that prioritize prefill, as in Orca and vLLM at the time, caused generation stalls, sometimes lasting seconds; policies that prioritize decode leave new requests waiting.\n\nSarathi-Serve’s answer is chunked prefill. A long prompt is cut into pieces, and each iteration combines all running decodes with a chunk that fits into the remaining token budget. Decodes are never paused, hence stall-free batching; the GPU is used for compute while decodes use its memory bandwidth. The vLLM documentation describes the same policy as the default: decodes first, then pending prefills up to max_num_batched_tokens, splitting a prompt that does not fit. The budget is a compromise. A small budget gives shorter iterations and better TPOT but more chunks, each of which must read the earlier cache again; a large one favours throughput. With this, under tail-latency limits the paper reports 2.6 times higher serving capacity for Mistral-7B on one A100 and up to 3.7 for Yi-34B on two, compared with vLLM.',
    'A cashier serves a line where each customer buys one item (decode). If a customer arrives with a full trolley (prefill) everyone waits, so the trolley is unpacked a few items at a time, between the single-item customers.',
    'Budget of 512 tokens, 60 requests decoding: the decode part takes 60 tokens, leaving 452 for prefill. A 3,000-token prompt is processed in 7 chunks over 7 iterations, while the 60 others keep getting a token each time.',
    [
      'Batch decodes generously, since they are memory-bound, and chunk prefills.',
      'Set the token budget from the TPOT target and test the trade-off.',
      'Watch p99 TPOT when long prompts arrive, not only averages.',
    ],
    'Maximizing the prefill batch to raise throughput. Prefill is already compute-bound, so a larger batch gains little and stalls running requests.',
    [
      [
        'Which phase gains most from batching, according to Sarathi-Serve?',
        ['Decode', 'Prefill', 'Sampling'],
        0,
        'Batching boosts decode throughput immensely but has little effect on prefill.',
      ],
      [
        'What is a generation stall?',
        [
          'Running requests pause while a long prefill is processed',
          'A request stops because it has reached its final token',
          'A request waits in a queue because the cache is cold',
        ],
        0,
        'A prefill takes much longer than a decode step and delays the others in the batch.',
      ],
      [
        'What does a smaller token budget per iteration improve?',
        [
          'Time per output token, at the price of more chunks',
          'Time to first token, at the price of fewer chunks',
          'Memory use of the KV cache, which then gets smaller',
        ],
        0,
        'Shorter iterations keep decoding smooth, but each prompt is cut into more pieces.',
      ],
    ],
    [
      [
        'Why do prefill and decode interfere, and what can you do?',
        [
          'Prefill is compute-bound and long, decode is memory-bound and short.',
          'Mixed in a batch, a prefill delays all the decodes.',
          'Chunk prefills under a token budget, or separate the phases onto different GPUs.',
        ],
        'What tells you that chunking is tuned badly?',
        'If p99 TPOT exceeds its target when long prompts arrive, the budget is too large. If TTFT is poor and the GPU has idle compute, the budget is too small or too many decodes are admitted. The answer is to sweep the budget under realistic load.',
      ],
      [
        'Why are decode steps memory-bound?',
        [
          'Each step computes little per token but reads all the weights and the cache.',
          'The arithmetic intensity is low, so the memory bandwidth is the limit.',
          'Batching shares the weight reads among more tokens, raising throughput.',
        ],
        'How does this guide hardware choices?',
        'For decode-heavy loads memory bandwidth and capacity matter more than peak FLOPs, so GPUs with higher bandwidth or more memory pay off. For prefill-heavy loads with long prompts, compute throughput matters, which is another reason to consider separate hardware for each.',
      ],
    ],
  ),
  lesson(
    'disaggregation',
    'Disaggregated serving',
    'Throughput and latency',
    ['distserve:2.3', 'distserve:4', 'distserve:7'],
    [
      'What DistServe separates and why',
      'Moving the KV cache between GPUs',
      'When colocating is better',
    ],
    'DistServe places prefill and decode on different GPUs. Colocating them creates interference and couples the allocation: one set of GPUs must satisfy two targets with different resource needs. The paper motivates this with a 13B model on one A100 with latency limits and 90 percent of requests in the target: the colocated system reached 1.6 requests per second. Serving each phase alone, it reached 5.6 for prefill and 10 for decode. Two prefill GPUs for one decode GPU would give 10 requests per second on 3 GPUs, 3.3 per GPU, which is 2.1 times the original. The paper reports up to 7.4 times more requests, or 12.6 times tighter latency targets, than its baselines.\n\nThe price is moving the cache. After prefill, the KV cache travels to the decode GPU, which needs fast links: in clusters with high bandwidth the cost is negligible, and where it is not the placement algorithm puts both phases in a node. It also introduces a new balance: the number of prefill to decode GPUs must match the workload, and it changes if prompts or outputs grow. Finally, the discussion section says that disaggregation targets goodput under latency limits. For offline work without latency limits, where throughput matters most, it may lose to colocating with chunked prefill, and small deployments may not have the GPUs to split. So: use chunked prefill first, disaggregate when the measured goodput under targets justifies the extra complexity.',
    'In a kitchen where one cook both chops and fries, long chopping jobs delay frying. Use a chopping station and a frying station, with trays carried between, provided the carrying is fast.',
    'A 13B model: prefill alone 5.6 requests/s/GPU, decode alone 10. Two prefill GPUs and one decode GPU: the limit is 2 × 5.6 = 11.2 and 10, so 10 in total, or 3.3 per GPU against 1.6 colocated.',
    [
      'Measure goodput under targets with colocated, chunked and split configurations.',
      'Size prefill and decode pools from the measured per-phase rates.',
      'Check the KV-transfer time against the targets and the network.',
    ],
    'Separating the phases because it is modern. If the targets are loose or the load is small, a colocated server with chunked prefill is simpler and can be cheaper.',
    [
      [
        'What does DistServe assign to different GPUs?',
        ['Prefill and decoding', 'Weights and gradients', 'Training and inference'],
        0,
        'Separating them removes interference and lets each use its own parallelism and allocation.',
      ],
      [
        'What is the main new cost of disaggregation?',
        [
          'Transferring the KV cache between the GPU pools',
          'Retraining the model for each of the two phases',
          'Doubling the tokens that every request has to read',
        ],
        0,
        'After prefill, the cache must reach the decode GPU, so bandwidth and placement matter.',
      ],
      [
        'When might colocated serving be better?',
        [
          'Offline throughput without latency limits',
          'Strict limits on first token and on fluency',
          'Very long prompts with a need for fast replies',
        ],
        0,
        'DistServe notes it targets goodput; for throughput-only work colocating may be preferable.',
      ],
    ],
    [
      [
        'What problem does disaggregating prefill and decode solve?',
        [
          'Interference between long prefills and short decodes.',
          'Coupled resource allocation, when the phases prefer different parallelism.',
          'It allows tuning of each pool to its latency target and load.',
        ],
        'How do you choose the ratio of prefill to decode GPUs?',
        'From measured per-phase goodput at the target latency and the mix of prompt and output lengths. If a prefill GPU serves 5.6 requests per second and a decode GPU 10, about two prefill for each decode balances them, and the ratio should be revisited as traffic changes.',
      ],
      [
        'Would you recommend disaggregation to a team with two GPUs? Why?',
        [
          'Splitting two GPUs into pools leaves little flexibility to balance load.',
          'The transfer overhead and the complexity outweigh gains at that scale.',
          'Chunked prefill on both, with separate priorities if needed, is the first step.',
        ],
        'At what scale would you reconsider?',
        'When there is enough load to keep each pool busy, strict latency targets that chunking cannot meet, and a fast interconnect. At that point the ratio of pools can be tuned, and the gain in goodput per GPU pays for the extra components.',
      ],
    ],
  ),
  lesson(
    'inference-optimization',
    'Making inference cheaper: quantization, speculation and replicas',
    'Throughput and latency',
    [
      'huyen-inference:model-opt',
      'huyen-inference:service-opt',
      'systems-papers:gptq',
      'systems-papers:smoothquant',
      'systems-papers:speculative',
    ],
    [
      'Model-level techniques: quantization and speculative decoding',
      'Service-level techniques: replicas, tensor parallelism and caching',
      'How to choose, and what to measure',
    ],
    'Inference techniques divide into those that change the model and those that change the service. The chapter 9 summary in AI Engineering names the most impactful as quantization, tensor parallelism, replica parallelism and attention optimization, with KV-cache techniques mattering for long contexts and prompt caching for overlapping prompts. Quantization stores weights, and sometimes activations, in fewer bits. GPTQ quantizes weights after training to 3 or 4 bits with negligible accuracy loss, so a model with 175 billion parameters fits on a single GPU for generation, at about 4 GPU hours of work. SmoothQuant moves the difficulty from activations to weights by rescaling, and makes 8-bit weights and activations practical. Fewer bits mean less memory and, where bandwidth limits decoding, faster tokens.\n\nSpeculative decoding uses a small draft model to propose several tokens that the large model verifies in one pass, keeping those it agrees with under a rule that leaves the output distribution unchanged. If each proposed token is accepted with probability α and the draft proposes γ, the expected number of tokens per verification is (1 − α^(γ+1))/(1 − α): for α = 0.8 and γ = 4 it is 3.36. It helps when the target model’s memory-bound decode has spare compute, and hurts when the batch is already large or the acceptance is low. At the service level, replicas raise throughput by running copies behind a load balancer (and, as the summary notes, improve response time under load, since each machine handles fewer requests), tensor parallelism cuts the latency of one copy and allows larger models, and prefix caching avoids repeated prefill. Choose by bottleneck: latency of a single request, throughput under load, memory or cost. Then measure goodput and quality together, since quantization and fast modes can cost accuracy.',
    'You can make the model lighter, guess ahead and check, or hire more workers. Which one helps depends on whether the delay is in lifting, in waiting or in the queue.',
    'Draft acceptance 0.8 with 4 proposals: expected tokens per step (1 − 0.8⁵)/(1 − 0.8) = (1 − 0.328)/0.2 = 3.36. A verification pass of the large model thus yields 3.36 tokens instead of 1, minus the cost of drafting four.',
    [
      'Find the bottleneck: memory, prefill compute, decode bandwidth or queuing.',
      'Apply the technique for that bottleneck and recheck quality on your own eval.',
      'Compare cost per successful request, not only tokens per second.',
    ],
    'Enabling speculative decoding for a fully loaded server. The spare compute it uses is not there, so it may reduce throughput while lowering single-request latency.',
    [
      [
        'How many tokens per verification are expected with α = 0.8 and γ = 4?',
        ['3.36', '4.00', '0.80'],
        0,
        '(1 − 0.8⁵)/(1 − 0.8) = 0.672/0.2 = 3.36 tokens per verification pass.',
      ],
      [
        'What does GPTQ achieve, according to its abstract?',
        [
          '3 or 4 bits per weight with negligible accuracy loss',
          '1 bit per weight with a substantial gain in accuracy',
          '8 bits per activation with no effect on the memory',
        ],
        0,
        'It quantizes GPT models after training, letting a 175B model run on one GPU.',
      ],
      [
        'Which technique makes a single request faster on an otherwise idle server?',
        [
          'Tensor parallelism across a few GPUs',
          'More replicas behind a load balancer',
          'Larger batches in the same server',
        ],
        0,
        'Splitting one copy’s work shortens each step; replicas help only when requests are competing.',
      ],
    ],
    [
      [
        'A model is too slow and too expensive in production. What do you try?',
        [
          'Find whether prefill, decode, memory or queuing dominates.',
          'Prefix caching and chunked prefill for prompt cost; quantization for memory and bandwidth.',
          'Tensor parallelism or speculation for single-request speed, replicas for load.',
          'Validate quality and cost per successful request after each change.',
        ],
        'Which would you try first and why?',
        'Prefix caching and continuous batching if they are not in use, since they are free in quality, then quantization with a check on your own eval. Speculative decoding follows when single-request latency is the problem and the server has spare capacity.',
      ],
      [
        'How does speculative decoding preserve the output distribution?',
        [
          'The target model scores the proposed tokens in one pass.',
          'Tokens are accepted with a probability based on the ratio of target to draft probabilities.',
          'On rejection, the next token is resampled from an adjusted target distribution.',
        ],
        'When would it fail to help?',
        'When the draft is poor, so few tokens are accepted; when the batch is so large that the GPU has no spare compute; or when the draft model’s own cost eats the saving. Measure tokens per second at the real batch size and compare them with the baseline.',
      ],
    ],
  ),
];
