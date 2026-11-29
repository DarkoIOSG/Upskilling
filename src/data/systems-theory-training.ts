import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('systems', true);

// Training memory, ZeRO and FSDP, model parallelism and mixed precision. Mapped
// to the Ultra-Scale Playbook, ZeRO, PyTorch FSDP, Mixed Precision Training,
// Megatron-LM and supporting papers.
export const trainingLessons = [
  lesson(
    'training-memory',
    'Where training memory goes',
    'Training memory',
    ['playbook:overview', 'playbook:memory', 'zero:3.1'],
    [
      'The four consumers of GPU memory',
      'Bytes per parameter in FP32 and mixed precision',
      'Why activations depend on the batch and the sequence',
    ],
    'Training a model needs memory for its weights, gradients, optimizer states and activations, plus a little for the framework, about 1 to 2 GB for CUDA kernels. The first three depend only on the number of parameters N. In full precision each weight and each gradient takes 4 bytes, and Adam keeps a momentum and a variance of 4 bytes each, so 16 bytes per parameter: a 7-billion-parameter model needs 112 GB before a single activation is stored. Mixed precision stores half-precision weights and gradients (2 + 2 bytes) next to a full-precision master copy (4) and the optimizer states (8), again about 16; some libraries also accumulate gradients in FP32, which makes it 20. The Ultra-Scale Playbook notes that mixed precision does not save model-state memory, it distributes it differently.\n\nActivations are different in kind. They are kept between the forward and the backward pass, and their size grows linearly with the batch size and with the sequence length, with a constant that depends on depth, hidden size and the number of heads. So model states set a floor, and activations decide the ceiling. ZeRO’s authors make the same distinction between model states and residual states. This is why a model that fits for a short sequence fails on a long one, and why techniques are sorted by which part they reduce: activation recomputation for the activations, ZeRO and FSDP for the model states, tensor parallelism for both, and pipeline parallelism for parameters. The right first question is which term is the bottleneck.',
    'Packing for a trip: the weight of the suitcase itself is fixed, and the clothes grow with the number of days. A bigger suitcase does not help if you pack more each day.',
    'A 7B model in mixed precision: weights 14 GB, gradients 14, FP32 master copy 28, Adam 56. Total 112 GB, before activations. An 80 GB GPU cannot hold even the model states; eight of them can, if each holds a share.',
    [
      'Multiply the parameter count by bytes per parameter for weights, gradients and optimizer.',
      'Estimate activations from batch, sequence length, depth and width.',
      'Find the largest term and choose the technique that reduces that term.',
    ],
    'Estimating only the weights, for example “7B in FP16 is 14 GB so it fits”. Training needs about eight times that for model states, and activations come on top.',
    [
      [
        'How many bytes per parameter does full-precision Adam training need for model states?',
        ['16 bytes', '32 bytes', '12 bytes'],
        0,
        '4 for the weight, 4 for the gradient, 4 for momentum and 4 for variance.',
      ],
      [
        'Which memory term grows with the sequence length?',
        ['Activations', 'Optimizer states', 'Model weights'],
        0,
        'Activations scale with batch size and sequence length, while model states depend only on parameters.',
      ],
      [
        'What does the playbook say about mixed precision and memory?',
        [
          'It does not save model-state memory, only redistributes it',
          'It halves the memory for weights, gradients and Adam states',
          'It removes the gradients, so activations take the whole GPU',
        ],
        0,
        'The half-precision copies are offset by a full-precision master copy and optimizer states.',
      ],
    ],
    [
      [
        'Estimate the GPU memory needed to train a 7B model with Adam.',
        [
          'Model states: about 16 bytes per parameter, so about 112 GB.',
          'Activations: depend on batch, sequence length, layers and hidden size, and often dominate at long context.',
          'Framework and fragmentation: a couple of gigabytes plus slack.',
          'Conclusion: a single GPU is not enough, so shard, offload or use less precision.',
        ],
        'How would using LoRA change the estimate?',
        'The base weights stay frozen, so they need no gradients or optimizer states, only their own bytes (and fewer if quantized). Only the small adapters have gradients and Adam states, and activations still count, so the total drops to little more than the size of the base model.',
      ],
      [
        'Your run dies with out-of-memory after increasing the sequence length. What do you check?',
        [
          'Whether activations dominate: they scale with sequence length and batch size.',
          'Options in order: smaller batch with accumulation, activation recomputation, tensor or context parallelism.',
          'Whether the error comes from a spike, such as logits over the vocabulary or fragmentation.',
        ],
        'Why would reducing the batch from 2 to 1 not always help enough?',
        'Model states are unaffected, and activations halve at best. If attention itself is the problem, for example a naive quadratic memory pattern, or if the peak is in the loss over a huge vocabulary, you need a different fix such as a memory-efficient kernel or chunked logits.',
      ],
    ],
  ),
  lesson(
    'recomputation',
    'Activation recomputation and gradient accumulation',
    'Training memory',
    ['playbook:recomputation', 'playbook:accumulation', 'systems-papers:recompute'],
    [
      'Trading compute for activation memory',
      'Full versus selective recomputation',
      'Gradient accumulation and what it costs',
    ],
    'Backpropagation needs the activations of the forward pass, so they are kept. Activation recomputation, also called gradient checkpointing, throws some away and recomputes them when needed. The full strategy checkpoints only at the boundaries between layers, so each layer’s forward pass is run again during the backward pass: memory falls sharply and compute rises by about a full forward pass, typically 30 to 40 percent of the time. Selective recomputation is smarter: Korthikanti and colleagues, followed by the playbook, look for activations that are large but cheap to recompute, which turns out to be in the attention computation. Together with sequence parallelism, their method reduced activation memory by 5 times and cut recomputation overhead by over 90 percent.\n\nGradient accumulation attacks the same limit from a different angle. Run the forward and backward pass on several micro-batches, adding gradients, and update the weights once. The effective batch is the micro-batch times the accumulation steps, with the memory of one micro-batch. The cost is time, since micro-batches run one after another, and the optimizer gains nothing from them that a larger batch would not give. Beware of averaging: the accumulated gradients must be divided by the number of steps to be a mean, or the learning rate changes. Both techniques leave the model’s final gradient mathematically the same, up to numerical noise, unlike reducing precision.',
    'You cannot keep every draft on your desk, so you keep the chapter titles and rewrite the pages when you need them. Or you read the book in pieces, take notes, and combine them at the end.',
    'Say activations take 60 GB of an 80 GB GPU. Full recomputation brings them to about 10 GB and costs roughly a third more time per step. Alternatively, accumulating over four micro-batches of a quarter the size brings the same 60 GB down to 15 GB without any extra forward pass.',
    [
      'Try a smaller micro-batch with accumulation first, since it costs no extra compute.',
      'If activations still dominate, use selective recomputation, and full only as a last resort.',
      'Divide the accumulated gradient by the number of steps and measure the time per step.',
    ],
    'Enabling full checkpointing by default. If activations are not the bottleneck you pay 30 to 40 percent more time for nothing.',
    [
      [
        'What does activation recomputation trade?',
        [
          'More compute for less activation memory',
          'More communication for fewer parameters',
          'More optimizer memory for faster updates',
        ],
        0,
        'Discarded activations are computed again in the backward pass.',
      ],
      [
        'What does selective recomputation recompute?',
        [
          'Activations that are large but cheap to compute again',
          'Activations that belong to the first and the last layer',
          'Activations that have the smallest absolute magnitude',
        ],
        0,
        'Attention activations are big to store but relatively cheap to recompute.',
      ],
      [
        'With accumulation of 8 micro-batches of size 4, what is the effective batch?',
        ['32', '12', '64'],
        0,
        '8 × 4 = 32, with the memory of a micro-batch of 4.',
      ],
    ],
    [
      [
        'Explain gradient checkpointing and when you would not use it.',
        [
          'It stores activations at selected points and recomputes the rest during backward.',
          'Full recomputation costs about 30 to 40 percent more compute time; selective much less.',
          'Do not use it when activations are not the bottleneck, or when the extra time costs more than the memory it frees.',
        ],
        'Does recomputation change the gradients?',
        'In exact arithmetic no, because the same function is evaluated again. In practice random operations such as dropout must reuse the same random state, otherwise the recomputed forward pass would differ from the first and the gradients would be wrong.',
      ],
      [
        'Accumulation or a bigger data-parallel group: which first?',
        [
          'Data parallelism runs the micro-batches at once, so it is faster when GPUs are available.',
          'Accumulation has the same effective batch at the cost of sequential time.',
          'Communication and the maximum useful batch limit the first, time limits the second.',
        ],
        'Can accumulating more always replace more GPUs?',
        'For the gradient’s statistics yes, for the wall-clock time no. And there is an upper limit to the useful batch size: past it, larger batches give little faster convergence per sample, so adding GPUs beyond that point stops paying off as well.',
      ],
    ],
  ),
  lesson(
    'data-parallel',
    'Data parallelism',
    'Training memory',
    [
      'playbook:data-parallel',
      'playbook:bucketing',
      'playbook:global-batch',
      'playbook:collectives',
    ],
    [
      'How replicated training stays in sync',
      'All-reduce, bucketing and overlap',
      'The global batch size and its limits',
    ],
    'Data parallelism gives each GPU a full copy of the model and a different part of the batch. Each computes gradients on its part, an all-reduce averages them over all GPUs, and every copy takes the same optimizer step, so the copies stay identical. Its appeal is simplicity and near-linear scaling; its weakness is memory, since every GPU holds all the model states and the method helps only with the activations, by making the local batch smaller.\n\nCommunication is the hidden cost. The playbook lists the standard tricks: launch the gradient synchronization of a layer as soon as it is ready, so that it overlaps with the backward pass of the others; group gradients into buckets, so that a few large all-reduces replace many small ones; and when accumulating, synchronize only once, after the last micro-batch, by using the no-sync context. The global batch is micro-batch × accumulation steps × number of data-parallel replicas, and in practice people maximize the replicas before accumulation, because replicas run in parallel and accumulation does not. The limit is statistical: very large batches give diminishing improvements, so the number of replicas is limited by the batch size at which the optimizer still benefits. Beyond that point, spread the model itself over more GPUs rather than the batch.',
    'Eight copies of the same textbook, eight students, each solves different problems. At the end of each round they average their notes so everyone has the same understanding. The average needs a meeting; hold fewer, bigger meetings.',
    'Micro-batch 4, accumulation 2, 16 replicas: global batch 4 × 2 × 16 = 128. Doubling the replicas to 32 and dropping accumulation to 1 gives the same 128 with half the time per step.',
    [
      'Choose the global batch from convergence requirements, not from memory.',
      'Fill it with replicas first, then add accumulation.',
      'Bucket and overlap the all-reduce, and synchronize once per update.',
    ],
    'Synchronizing on every micro-batch while accumulating. The reductions before the last are wasted work, and the cost grows with the accumulation steps.',
    [
      [
        'What keeps the copies identical in data parallelism?',
        [
          'Averaging the gradients by an all-reduce before each step',
          'Sending the weights of the first GPU to the others each step',
          'Giving all the GPUs the same random seed and the same batch',
        ],
        0,
        'Every copy starts equal and applies the same averaged gradient.',
      ],
      [
        'Micro-batch 8, accumulation 4 and 16 replicas give which global batch?',
        ['512', '128', '2048'],
        0,
        'Micro-batch × accumulation × replicas = 8 × 4 × 16 = 512.',
      ],
      [
        'Why bucket the gradients before an all-reduce?',
        [
          'A few large messages cost less than many small ones',
          'A few large messages need less precision than small ones',
          'A few large messages avoid having to average anything',
        ],
        0,
        'Every communication has a fixed start cost, so fewer and larger transfers are more efficient.',
      ],
    ],
    [
      [
        'Describe what happens in one step of data-parallel training.',
        [
          'Each GPU runs forward and backward on its own micro-batch.',
          'Gradients are averaged by all-reduce, overlapped and bucketed.',
          'Each applies the same optimizer step, so replicas remain equal.',
        ],
        'What breaks if one GPU skips a batch?',
        'The all-reduce would wait for it or average unequal gradients. Data loaders must give every rank the same number of batches, and in tail cases drop or pad the last ones, otherwise the job hangs or the gradient weighting becomes wrong.',
      ],
      [
        'What limits the useful number of data-parallel replicas?',
        [
          'The batch size beyond which training gains little more from additional samples.',
          'The communication time of the all-reduce compared with the compute time.',
          'Memory, because every replica needs the whole model unless it is sharded.',
        ],
        'How would you find the limit for your model?',
        'Measure loss against number of samples for several batch sizes and see where a larger batch stops reducing the number of steps, then measure the step time against replicas to see where communication starts to dominate. The efficient region is below both bounds.',
      ],
    ],
  ),
  lesson(
    'zero',
    'ZeRO: removing redundant copies',
    'ZeRO and FSDP',
    ['playbook:zero', 'zero:5.1', 'zero:5.2', 'zero:5.3', 'zero:7'],
    [
      'The redundancy in data parallelism',
      'The three stages and their memory',
      'What they cost in communication',
    ],
    'In data parallelism each of the N_d GPUs holds its own weights, gradients and optimizer states and performs the same update: redundant memory. ZeRO (Zero Redundancy Optimizer) keeps one copy in total, split over the GPUs. Stage 1 partitions the optimizer states, so each GPU updates its share of the parameters and an all-gather gives everyone the new weights. Stage 2 partitions the gradients too: each gradient is reduced only on the GPU that owns that part, a reduce-scatter instead of an all-reduce. Stage 3 partitions the parameters as well, gathering a layer’s parameters when it is needed and dropping them again. With 16 bytes of model states per parameter (mixed precision), 4Ψ + 12Ψ/N_d remains after stage 1, 2Ψ + 14Ψ/N_d after stage 2 and 16Ψ/N_d after stage 3.\n\nThe ZeRO paper works out a 7.5B model with 64 GPUs: 120 GB of model states in plain data parallelism, 31.4 GB in stage 1 and 1.9 GB in stage 3, so memory falls in proportion to the number of GPUs. The communication cost is moderate. Stages 1 and 2 add no extra volume, because an all-reduce is already a reduce-scatter followed by an all-gather and ZeRO just uses its two halves; stage 3 raises it to 1.5 times that of plain data parallelism, since parameters are gathered in the forward and the backward pass. The paper shows that ZeRO-DP with stages 1 and 2 reduces memory by up to 8 times with no extra communication, while the playbook adds that memory for activations is untouched, so recomputation and accumulation remain useful.',
    'Every student bought the same three heavy books. ZeRO lets each keep one book and pass pages when needed. The library shrinks by as many times as there are students, and pages travel a little more.',
    'Ψ = 7.5B, N_d = 64. Stage 1: 4 × 7.5 + 12 × 7.5/64 = 30 + 1.4 = 31.4 GB. Stage 2: 2 × 7.5 + 14 × 7.5/64 = 15 + 1.6 = 16.6 GB. Stage 3: 16 × 7.5/64 = 1.9 GB.',
    [
      'Compute model states per GPU at each stage for your parameter count and group size.',
      'Use the lowest stage that fits, since stage 3 communicates more.',
      'Handle activations separately, by recomputation or accumulation.',
    ],
    'Using stage 3 because it saves the most. When stage 1 or 2 fits it avoids the extra parameter gathers and is often faster.',
    [
      [
        'Which memory does ZeRO stage 1 partition?',
        ['The optimizer states', 'The layer activations', 'The model parameters'],
        0,
        'Stage 1 shards optimizer states, stage 2 also gradients, and stage 3 also parameters.',
      ],
      [
        'What extra communication do stages 1 and 2 add over data parallelism?',
        [
          'None: they split the all-reduce into its two halves',
          'Half as much again: they gather parameters each pass',
          'Twice as much: they send both optimizer states every step',
        ],
        0,
        'Reduce-scatter plus all-gather is what an all-reduce already does.',
      ],
      [
        'For 7.5B parameters and 64 GPUs, what is the model-state memory per GPU in stage 3?',
        ['1.9 GB', '31.4 GB', '16.6 GB'],
        0,
        'Stage 3 shards all the model states: 16 bytes × 7.5B / 64 = 1.9 GB.',
      ],
    ],
    [
      [
        'Walk through ZeRO’s three stages.',
        [
          'Stage 1 shards optimizer states; each GPU updates its part and an all-gather spreads the weights.',
          'Stage 2 shards gradients with a reduce-scatter.',
          'Stage 3 shards parameters and gathers them layer by layer.',
          'Memory falls by up to N_d; communication rises only for stage 3, by 1.5 times.',
        ],
        'Why does stage 3 cost more?',
        'Parameters must be gathered for the forward pass and again for the backward pass, while the gradients still need a reduce-scatter. Compared with the two halves of an all-reduce, this makes three transfers instead of two, hence 1.5 times the volume.',
      ],
      [
        'ZeRO does not help with my out-of-memory error. Why might that be?',
        [
          'The memory may be in activations, which ZeRO does not shard.',
          'The batch or sequence is large, so recomputation, accumulation or tensor parallelism is needed.',
          'It may come from temporary buffers, logits or fragmentation rather than from model states.',
        ],
        'How would you verify it?',
        'Use the memory profiler of the framework to break the peak into weights, gradients, optimizer states, activations and other buffers at the time of the failure. If the sum of the first three is well below capacity, ZeRO was never the remedy.',
      ],
    ],
  ),
  lesson(
    'fsdp',
    'Fully Sharded Data Parallel in practice',
    'ZeRO and FSDP',
    ['playbook:zero3', 'fsdp:3.1', 'fsdp:3.2', 'fsdp:3.3', 'fsdp:4.4', 'fsdp:7.2'],
    [
      'How FSDP gathers, computes and frees',
      'Overlap, prefetching and hybrid sharding',
      'Limits and surprises',
    ],
    'FSDP is PyTorch’s implementation of stage 3. Parameters are flattened and divided between GPUs; in the forward pass, an all-gather brings the parameters of the current module into memory just before they are needed, the forward runs, and the full copy is discarded. The backward pass gathers again, computes gradients and reduce-scatters them so each GPU keeps only its part. The model is initialized on a fake device and materialized unit by unit, because the full model may not fit on any GPU. FSDP has a sharding factor F: F = 1 is ordinary replication and F = W, the number of GPUs, is full sharding, which the paper gives 1.5 times the communication of DDP. Hybrid sharding lies between: shard inside a group, such as a node with fast links, and replicate between groups with all-reduce of the sharded gradients.\n\nThe communication would be slow if it ran on its own, so FSDP overlaps it. While a layer is being computed the next layer’s parameters are prefetched, as the playbook explains, and the rule of thumb there is that data-parallel size shouldn’t exceed about 512, since gathering from too many GPUs no longer fits inside the compute time. Native mixed precision helps too: FSDP keeps the sharded weights in full precision and gathers a low-precision copy only for the layer in use. The paper is open about limitations: because shards ignore parameter boundaries, optimizers that need the whole parameter, such as those using vector norms, may not compute exactly what they would on one GPU. Check gradient clipping and second-order optimizers before trusting them.',
    'Instead of photocopying the entire manual for each worker, give each worker some chapters. Whoever needs a chapter collects it for a moment, uses it and returns it, and an assistant fetches the next chapter while they work.',
    '16 GPUs in two nodes of 8, 7B model, FP32 master weights 28 GB. Fully sharded: 28/16 = 1.75 GB of weights per GPU, but each gather crosses nodes. Hybrid with F = 8: 3.5 GB per GPU, gathers stay inside the fast node and gradients are all-reduced between nodes.',
    [
      'Choose full sharding for minimum memory and hybrid when inter-node links are slow.',
      'Prefetch so that gathers overlap with compute, and profile the step time.',
      'Test optimizers and gradient clipping that use whole-parameter norms.',
    ],
    'Assuming that FSDP computes exactly the same as a single GPU. The paper documents cases, such as optimizers that use vector norms or structure, where sharding changes the result.',
    [
      [
        'What does FSDP do to a module’s parameters in the forward pass?',
        [
          'Gathers them before use and discards the full copy afterwards',
          'Keeps the full copy on every GPU and updates it once per step',
          'Sends them to the CPU and reads them back once per update',
        ],
        0,
        'Sharded parameters are materialized on demand, used, then freed.',
      ],
      [
        'What is hybrid sharding?',
        [
          'Shard within a group of GPUs and replicate across groups',
          'Shard the weights on GPU and the optimizer on the CPU',
          'Shard the activations and replicate the parameters',
        ],
        0,
        'It sits between replication and full sharding and exploits fast intra-node links.',
      ],
      [
        'Why does FSDP prefetch parameters?',
        [
          'So communication overlaps with computing the current layer',
          'So the optimizer can update the parameters before they are used',
          'So the parameters can be compressed before the all-gather',
        ],
        0,
        'The next layer’s parameters arrive while this one is computed, hiding the latency.',
      ],
    ],
    [
      [
        'How does FSDP train a model that does not fit on one GPU?',
        [
          'Parameters, gradients and optimizer states are sharded over GPUs.',
          'Modules are gathered for the forward and the backward and freed after use.',
          'Prefetching and overlap hide the communication, and deferred initialization avoids ever holding the whole model.',
        ],
        'What determines whether the communication hides well?',
        'The compute time per layer relative to the gather time: large layers and batches give long computations and fast links shorten the gathers. At too many GPUs, or with tiny layers, the gathers cannot overlap any more, and the step becomes communication-bound.',
      ],
      [
        'FSDP or DDP for a 3B model on 8 GPUs of 80 GB? Why?',
        [
          'If the model states and activations fit with DDP, use DDP, for the least overhead.',
          'If not, use stage 1 or 2 sharding or FSDP, which trades communication for memory.',
          'Consider gradient accumulation and activation recomputation before full sharding.',
        ],
        'What would change at 30B?',
        'Model states at about 16 bytes per parameter are 480 GB, so a full copy does not fit. FSDP over 8 GPUs holds 60 GB each, still tight with activations, so add recomputation, more GPUs, or combine tensor parallelism with sharded data parallelism.',
      ],
    ],
  ),
  lesson(
    'tensor-parallel',
    'Tensor parallelism',
    'Model parallelism',
    [
      'playbook:tensor',
      'playbook:sequence',
      'playbook:context',
      'megatron:2.3',
      'systems-papers:megatron-lm',
    ],
    [
      'Splitting matrix multiplications',
      'Column and row parallel layers and attention heads',
      'Sequence and context parallelism, and the bandwidth requirement',
    ],
    'Tensor parallelism splits the matrices themselves, so each GPU holds and computes a slice of every layer. In the feed-forward block, the playbook describes a column-parallel layer followed by a row-parallel one: the first splits the outputs, the second adds partial results with one all-reduce, skipping an all-reduce in between. For attention, the query, key and value projections split by columns have a natural reading: each GPU computes a subset of the attention heads, and the output projection is row-parallel. It reduces parameters, gradients, optimizer states and part of the activations on each GPU, and it also cuts latency, because the work per layer is shared.\n\nThe price is frequent, synchronous communication: two all-reduces per layer in the forward pass, on the critical path, so it needs the fast interconnect within a node. The rule of thumb, from both the playbook and Megatron-LM, is to use tensor parallelism up to the size of a node (typically 4 to 8 GPUs) and no further. Some operations, such as layer norm and dropout, do not divide along the hidden dimension; sequence parallelism splits them along the sequence instead, at the cost of extra all-gathers, and saves activation memory without changing compute. For very long sequences, context parallelism splits the sequence itself between GPUs; Ring Attention is an example, in which each GPU holds a piece of the sequence and passes keys and values in a ring. Neither is needed at ordinary lengths.',
    'One very large multiplication table is shared between friends: each does some columns, then they add the parts. Everyone has to wait for the slowest sum in each round, so sit at the same table.',
    'A feed-forward block of width 4,096 and hidden 16,384 on 8 GPUs: each holds 16,384/8 = 2,048 columns of the first matrix and the matching rows of the second. Memory per GPU is one eighth, and each layer needs one all-reduce of 4,096 numbers per token at the end.',
    [
      'Apply tensor parallelism within a node, where links are fast.',
      'Split feed-forward as column then row, and attention by heads.',
      'Add sequence parallelism for layer norm and dropout if activations are large.',
    ],
    'Extending tensor parallelism across nodes because memory is short. The all-reduces on the critical path are then slow, and the GPUs spend their time waiting.',
    [
      [
        'How is multi-head attention usually divided by tensor parallelism?',
        [
          'Each GPU computes a subset of the attention heads',
          'Each GPU computes a subset of the input tokens',
          'Each GPU computes a subset of the model’s layers',
        ],
        0,
        'Column-parallel Q, K and V projections give each GPU its own heads.',
      ],
      [
        'Why keep tensor parallelism within a node?',
        [
          'Every layer needs synchronous all-reduces on fast links',
          'Every layer must be stored in one CPU before it is split',
          'Every layer has a batch that only one node can divide',
        ],
        0,
        'Communication is on the critical path, so slow links cost time in each layer.',
      ],
      [
        'What does sequence parallelism (with tensor parallelism) shard?',
        [
          'Activations of layer norm and dropout along the sequence',
          'Parameters of the attention block along the number of heads',
          'Gradients of the whole model along the layers of the model',
        ],
        0,
        'Those operations cannot be split along the hidden dimension, so they are split along the sequence.',
      ],
    ],
    [
      [
        'Explain how tensor parallelism splits a transformer layer.',
        [
          'Feed-forward: column-parallel then row-parallel, so one all-reduce at the end.',
          'Attention: heads divided among GPUs with a row-parallel output projection.',
          'Communication: two all-reduces per layer in the forward pass, so fast links are needed.',
        ],
        'Why is the column-then-row order better than row-then-column?',
        'With a row-parallel first layer the partial sums must be combined before the non-linearity, which costs an all-reduce. With column first, the non-linearity applies to each slice independently and feeds the matching row-parallel layer on the same GPU, so a single all-reduce at the end is enough.',
      ],
      [
        'When would you use context parallelism such as Ring Attention?',
        [
          'When sequences are so long that a single GPU cannot hold or attend over all of them.',
          'It shards the sequence and exchanges keys and values between neighbours.',
          'It adds communication inside attention, so it is not worthwhile at ordinary lengths.',
        ],
        'How is it different from the sequence parallelism of Megatron?',
        'Megatron’s version splits along the sequence only the operations that tensor parallelism leaves whole, such as layer norm and dropout, and gathers before attention. Context parallelism keeps the sequence split through attention itself, which is what allows very long contexts.',
      ],
    ],
  ),
  lesson(
    'pipeline-parallel',
    'Pipeline and expert parallelism',
    'Model parallelism',
    [
      'playbook:pipeline',
      'playbook:1f1b',
      'playbook:interleave',
      'playbook:expert',
      'megatron:2.2',
      'systems-papers:gpipe',
    ],
    [
      'Splitting layers and the bubble',
      'Schedules: all-forward, 1F1B, interleaved',
      'Splitting experts in a mixture of experts',
    ],
    'Pipeline parallelism gives each GPU some consecutive layers. A micro-batch passes through the stages like a car through an assembly line, and the interconnect need only carry activations between stages, at a handful of places, so it works with slow links. The problem is sequential dependence: at the start later stages wait, at the end earlier ones do. The idle fraction is the bubble. With p stages and m micro-batches its size is (p − 1)/m relative to the ideal time, so more micro-batches reduce it: p = 4 and m = 8 gives 37.5 percent, m = 32 gives 9.4 percent.\n\nSchedules differ in memory. Run all forward passes then all backward passes and every micro-batch’s activations must be held: m of them. One-forward-one-backward (1F1B) starts the backward pass of a micro-batch as soon as it has finished forward. The bubble is the same, but a stage holds activations for at most p micro-batches, so memory no longer limits the number of micro-batches and the bubble can be shrunk. Interleaving gives each GPU several smaller chunks of layers; Megatron-LM reports improvements of over 10 percent from its interleaved schedule, at the price of more communication. Zero-bubble variants go further. The playbook’s summary lists idle bubbles and complex schedules as the disadvantage of pipelines. Expert parallelism is a different axis: in mixture-of-experts models each GPU can own some of the experts, and tokens are routed to them, which adds communication and needs an MoE model in the first place.',
    'An assembly line is fast once it is full. While it fills and while it empties, workers wait. Longer runs reduce the waste per car; small stations improve the flow further.',
    'p = 8 stages, bubble (p − 1)/m: m = 8 wastes 87.5 percent of the ideal time, m = 32 wastes 21.9 percent, m = 128 wastes 5.5 percent. With 1F1B each stage stores activations for 8 micro-batches rather than 128.',
    [
      'Choose the number of stages from memory, then the micro-batches from the bubble.',
      'Use 1F1B to bound activation memory, and interleaving if the bubble still hurts.',
      'Combine with tensor parallelism within stages and data parallelism outside.',
    ],
    'Adding stages to reduce memory without adding micro-batches. The bubble grows with p − 1, so utilization falls although each GPU holds less.',
    [
      [
        'What is the bubble for p = 4 stages and m = 8 micro-batches?',
        ['37.5%', '12.5%', '50.0%'],
        0,
        '(4 − 1)/8 = 0.375 of the ideal time is idle.',
      ],
      [
        'What does 1F1B change compared with all-forward-then-all-backward?',
        [
          'Activations are kept for at most p micro-batches instead of m',
          'The bubble is removed, since backward passes run all at once',
          'The weights are kept on the CPU while a stage is waiting idle',
        ],
        0,
        'The bubble size is the same, but less activation memory allows more micro-batches.',
      ],
      [
        'Why can pipeline parallelism cross slow links?',
        [
          'Only activations at stage boundaries travel between GPUs',
          'The gradients of all the layers are compressed by a pipeline',
          'Each GPU holds a full copy of every layer of the model',
        ],
        0,
        'Communication occurs at a handful of places, unlike tensor parallelism’s per-layer all-reduces.',
      ],
    ],
    [
      [
        'What is the pipeline bubble and how do you reduce it?',
        [
          'Idle time while stages fill and drain, of relative size (p − 1)/m.',
          'Use more micro-batches, interleaved stages or zero-bubble schedules.',
          '1F1B lowers activation memory so that more micro-batches fit.',
        ],
        'What stops you from using hundreds of micro-batches?',
        'Each micro-batch must be large enough to use the GPU efficiently and the total global batch is bounded by convergence. Very small micro-batches reduce the utilization of each kernel, and smaller messages increase overhead.',
      ],
      [
        'Compare tensor, pipeline and data parallelism.',
        [
          'Data parallelism splits the batch; memory for the model is not reduced.',
          'Tensor parallelism splits layers; it needs fast links and lowers latency.',
          'Pipeline parallelism splits the depth; it tolerates slow links but has bubbles.',
        ],
        'Which goes where in a cluster with fast nodes and slower links between them?',
        'Tensor parallelism inside a node, pipeline parallelism between nodes, and data parallelism over groups of these for scaling the batch, as Megatron-LM’s first takeaway recommends. With ZeRO the data-parallel dimension can also shard states.',
      ],
    ],
  ),
  lesson(
    'choosing-configuration',
    'Choosing a training configuration',
    'Model parallelism',
    ['playbook:nutshell', 'playbook:config', 'megatron:3.2', 'playbook:accumulation'],
    [
      'How the techniques combine',
      'The playbook’s three steps and its rules of thumb',
      'Reasoning from memory, batch and communication',
    ],
    'The techniques are axes of one space: data (DP with ZeRO), tensor (with sequence), pipeline, context and expert parallelism, plus recomputation, accumulation and precision. The playbook’s procedure has three steps. First fit a training step in memory. Below 10B parameters a single technique on 8 GPUs is usually enough, such as tensor parallelism or ZeRO-3 with full recomputation. From 10B to 100B combine tensor parallelism of 8 with pipeline parallelism or with ZeRO-3, or use ZeRO-3 alone. At 512 or more GPUs pure ZeRO-3 becomes inefficient and at 1,024 or more the recommended setup is tensor parallelism 8 with ZeRO-2 data parallelism and pipeline parallelism. Second, hit the target global batch size by scaling data parallelism or accumulation, or by reducing them. Third, optimize throughput: use fast intra-node links for tensor parallelism, then data parallelism, then pipeline when communication becomes the bottleneck, and tune the micro-batch.\n\nThe summary table in the playbook is worth memorizing by its weak points. Data parallelism is limited by the maximum batch size; pipeline by idle bubbles and complex schedules; tensor parallelism with sequence parallelism by its demand for high-bandwidth links; context parallelism by communication inside attention; expert parallelism by needing an MoE; ZeRO by the communication of parameters. None is free, and the best configuration for one cluster and model may be poor on another, so estimate on paper and then run a short benchmark of a few configurations before the long job. Megatron-LM’s recommendation for tensor parallelism up to the node size, then pipeline parallelism, agrees.',
    'Choose transport for a move. A van carries a flat, a truck carries a house and a convoy moves a village. You choose by weight first, by the road you have next, and adjust the load to fill it.',
    'A 70B model on 64 GPUs in 8 nodes: TP = 8 inside a node, then PP or DP = 8 across nodes. Model states at 16 bytes per parameter are 1,120 GB, so about 17.5 GB per GPU if everything is sharded, leaving room for activations with selective recomputation.',
    [
      'Compute model states and activations and choose the fewest GPUs that fit a step.',
      'Set the global batch from convergence, then fill it with DP or accumulation.',
      'Benchmark two or three candidate layouts for minutes, and pick by tokens per second per GPU.',
    ],
    'Copying the configuration from a paper about a different cluster. The balance of memory, bandwidth and batch differs, and so does the best layout.',
    [
      [
        'What is the playbook’s usual choice for a model under 10B on 8 GPUs?',
        [
          'A single technique, such as tensor parallelism or ZeRO-3',
          'Every available technique, so that each covers the others',
          'Pipeline parallelism with a different model on each node',
        ],
        0,
        'One technique is sufficient; complexity is not worth it at that scale.',
      ],
      [
        'What becomes inefficient for pure ZeRO-3 at 512 or more GPUs?',
        ['Communication of parameters', 'Storage of the optimizer', 'Calculation of the losses'],
        0,
        'Gathering parameters across many GPUs no longer hides behind compute.',
      ],
      [
        'What is the first step in finding a configuration?',
        [
          'Fit a training step in memory',
          'Choose the learning rate schedule',
          'Maximize the number of pipeline stages',
        ],
        0,
        'The playbook fits first, then sets the global batch, then optimizes throughput.',
      ],
    ],
    [
      [
        'You have 256 GPUs and must train a 70B model. How do you choose the layout?',
        [
          'Compute memory per GPU for model states and activations.',
          'Use tensor parallelism up to the node size, then pipeline or ZeRO across nodes.',
          'Set the global batch from convergence and fill it with data parallelism.',
          'Benchmark two or three layouts for tokens per second and pick the best.',
        ],
        'What measurement would show that you picked badly?',
        'Low GPU utilization or a step time dominated by waiting for communication, gathers or bubbles. A profile that breaks the step into compute, communication and idle time shows which one, and the fix is then to change that axis.',
      ],
      [
        'How do you explain to a non-specialist why training needs so many techniques?',
        [
          'The model, its gradients and optimizer do not fit on one GPU.',
          'More GPUs help only if they spend time computing rather than talking or waiting.',
          'Each technique solves one limit and creates another, so they are combined.',
        ],
        'What is the cost of getting it wrong?',
        'A training run costs days or weeks of many GPUs, so a layout that is 20 percent slower costs that share of the bill. Worse, a run that fails midway from memory spikes or divergence wastes the time and forces a restart from a checkpoint.',
      ],
    ],
  ),
  lesson(
    'mixed-precision',
    'Mixed precision training with FP16',
    'Mixed precision',
    ['playbook:mixed', 'playbook:fp16-bf16', 'mixed:3.1', 'mixed:3.2', 'mixed:3.3'],
    [
      'Floating-point formats and their ranges',
      'Why naive FP16 fails',
      'Master weights, loss scaling and FP32 accumulation',
    ],
    'Half precision is tempting: less memory, faster arithmetic. FP16 has 5 exponent and 10 mantissa bits; its largest value is 65,504, the smallest normal number about 6 × 10⁻⁵, and 11 significant bits (one implicit). The playbook notes that naively switching all tensors to float16 usually makes the loss diverge. Two things go wrong. Gradients are often much smaller than the smallest representable number, so they become zero (underflow). And small weight updates vanish when added to a large weight, because the result rounds back to the old value: in FP16, adding 0.0003 to 1.0 gives 1.0.\n\nMicikevicius and colleagues proposed the standard fixes. Keep a full-precision master copy of the weights: compute in FP16, apply the updates to the FP32 copy, then round it for the next pass. Scale the loss before the backward pass by a factor S, which multiplies all gradients and lifts them into range, then divide by S before the update. The factor can be constant, ranging from 8 to 32,000 in the paper’s networks, or dynamic. Their example network diverged without scaling, and a factor of 8 was enough. If the scaled gradients overflow to infinity, skip that update and lower the factor. Third, accumulate dot products and large reductions, such as the sums inside softmax and normalization layers, in FP32. With these the paper nearly halves memory while matching full-precision accuracy, and the playbook presents the same three tricks.',
    'A ruler with millimetres can measure a table, but not a hair. If you magnify the hair a thousand times, measure, and then divide, you can; if you magnify a table you run off the ruler.',
    'A gradient of 2 × 10⁻⁸ is zero in FP16 (the smallest positive value is 6 × 10⁻⁸). Multiply the loss by 1,024: the gradient is 2.05 × 10⁻⁵, representable. Divide by 1,024 in FP32 before the update and the right value survives.',
    [
      'Keep FP32 master weights and optimizer states.',
      'Scale the loss, detect infinities and skip the update when one appears.',
      'Run reductions, norms and softmax-like sums in FP32.',
    ],
    'Clipping gradients before unscaling them. The norm is computed on the scaled values, so the threshold is wrong by the factor S; unscale first.',
    [
      [
        'What problem does loss scaling solve?',
        [
          'Small gradients underflowing to zero in FP16',
          'Large learning rates making the loss diverge',
          'Large weights overflowing in the FP32 copy',
        ],
        0,
        'Scaling raises gradients into the representable range; they are unscaled before the update.',
      ],
      [
        'Why keep an FP32 master copy of the weights?',
        [
          'Small updates would be rounded away when added to FP16 weights',
          'FP16 weights would otherwise need twice as much memory on disk',
          'FP16 weights cannot be used at all by the matrix multiplications',
        ],
        0,
        'FP16 has 11 significant bits, so an update smaller than about a 2,000th of a weight is lost.',
      ],
      [
        'What should happen when the scaled gradients contain infinities?',
        [
          'Skip the update and lower the scale factor',
          'Apply the update and raise the scale factor',
          'Replace infinities with zeros and continue on',
        ],
        0,
        'Overflow means the scale is too large; updating would damage the weights.',
      ],
    ],
    [
      [
        'Explain why training purely in FP16 fails and how mixed precision fixes it.',
        [
          'FP16’s range and precision are limited: gradients underflow and updates are rounded away.',
          'Master FP32 weights keep small updates; loss scaling keeps gradients in range; FP32 accumulation keeps sums accurate.',
          'The compute-heavy operations still run in half precision for speed and memory.',
        ],
        'How is the scale factor chosen in practice?',
        'Dynamically: start large, and if an overflow appears skip the step and halve the factor, then raise it again after a number of successful steps. This keeps gradients as high in the range as possible without overflow and needs no manual tuning.',
      ],
      [
        'Where would you look first if a mixed-precision run shows NaNs?',
        [
          'Whether the scale grew too large or the loss overflowed, and whether steps are being skipped.',
          'Whether a reduction, a norm or a softmax runs in half precision.',
          'Whether the learning rate or data contains bad values, independent of precision.',
        ],
        'How would you isolate the cause?',
        'Run the same batch in full precision and compare the values layer by layer; log the first module that produces infinities. If full precision diverges too, precision is innocent and the optimizer or data is at fault. If not, keep that module in FP32.',
      ],
    ],
  ),
  lesson(
    'bf16-fp8',
    'BF16, FP8 and stability',
    'Mixed precision',
    ['playbook:fp16-bf16', 'playbook:fp8', 'systems-papers:deepseek-v3', 'mixed:3.3'],
    [
      'Why BF16 usually needs no loss scaling',
      'What FP8 gains and why it is fragile',
      'How DeepSeek-V3 trained in FP8',
    ],
    'BF16 keeps FP32’s 8 exponent bits and drops mantissa bits, leaving 7. Its range is therefore almost that of FP32, so gradients rarely underflow and loss scaling is usually unnecessary; the price is coarser precision, about 2 to 3 decimal digits. The playbook describes BF16 for most computation as the default nowadays, with an FP32 copy of the weights, because the rounding problem of small updates remains. Choose FP16 only on hardware without good BF16 support.\n\nThe next step down is FP8. On an H100, FP8 matrix multiplications have twice the theoretical FLOPs of BF16. The obstacle is stability: at low precision numerical errors make the loss diverge easily, more so at high learning rates. DeepSeek-V3 reported the first successful training at very large scale with FP8 mixed precision. Its trick is scaling on a fine grid: the ranges of activations are normalized per tile, 1 × 128 for inputs and 128 × 128 for weights, so an outlier in one place does not spoil the precision of the rest. As with BF16, aggregations and master weights stay in higher precision while the individual operations run in FP8. A cautious reading: FP8 is a research-grade tool; check loss curves against BF16 on a small model before committing, and expect extra engineering.',
    'BF16 is a ruler with few marks but great length; FP16 is a shorter, finer one. FP8 is a very coarse ruler, so you slide it along each object to place it well.',
    'The range of FP16 is about 6 × 10⁻⁵ to 65,504 for normal numbers, of BF16 about 10⁻³⁸ to 3 × 10³⁸. A gradient of 10⁻⁹ vanishes in FP16 but is represented in BF16 with 8 significant bits.',
    [
      'Use BF16 by default with FP32 master weights, without loss scaling.',
      'Consider FP8 only for throughput-bound matrix multiplications and after testing.',
      'Compare loss curves against a higher precision baseline before scaling up.',
    ],
    'Assuming BF16 is as precise as FP32 because its range is similar. Its few mantissa bits mean small updates are lost; the master copy is still needed.',
    [
      [
        'Why does BF16 usually need no loss scaling?',
        [
          'Its exponent range is close to that of FP32, so underflow is rare',
          'Its mantissa has more bits than FP16, so the updates are never lost',
          'Its gradients are stored twice, so that one copy stays accurate',
        ],
        0,
        'BF16 shares FP32’s 8 exponent bits, so small gradients stay representable.',
      ],
      [
        'What is the main advantage of FP8 multiplication on an H100?',
        [
          'Twice the theoretical FLOPs of BF16',
          'Twice the numerical range of BF16',
          'Twice the mantissa bits of BF16',
        ],
        0,
        'FP8 offers speed, with less range and precision than BF16.',
      ],
      [
        'How did DeepSeek-V3 keep FP8 training stable?',
        [
          'By normalizing ranges per small tile and keeping sums in higher precision',
          'By training the network for only a few layers, then in full precision',
          'By increasing the learning rate until the loss curve becomes stable',
        ],
        0,
        'Tiles of 1 × 128 and 128 × 128 limit the effect of outliers; aggregates stay high precision.',
      ],
    ],
    [
      [
        'BF16, FP16 or FP8: which would you choose and why?',
        [
          'BF16 by default: range like FP32, no loss scaling, coarser precision.',
          'FP16 where BF16 is slow or unsupported, with loss scaling.',
          'FP8 for extra throughput if you can tune and verify stability.',
        ],
        'How would you validate the choice?',
        'Run short training with the same seed and data in FP32 or BF16 and in the candidate, compare loss curves, gradient norms and final evaluation, and test at the target learning rate. If they diverge at high rates only, the format is fragile for your setup.',
      ],
      [
        'Why is the mantissa width the limit for weight updates in BF16?',
        [
          'Significant bits decide the smallest relative change that changes a weight.',
          'BF16 has 8 significant bits, so updates below about 1/256 of the weight vanish.',
          'FP32 master weights and higher-precision optimizer states avoid it.',
        ],
        'What does this mean for the learning rate schedule?',
        'Late in training with tiny learning rates the updates are small relative to the weights, so without a master copy they would be lost and training would appear to stop. This is a precision effect and not convergence, and the fix is the copy, not the schedule.',
      ],
    ],
  ),
];
