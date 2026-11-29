import type { TheoryBook, TheoryReading } from '../lib/theory-types';

// Every URL was checked when this track was written (November 2026).
// The Ultra-Scale Playbook is one long page without section anchors, so its
// units are mapped by section title and all open the same page. The key papers
// link straight to the page in the arXiv PDF. AI Engineering chapter 9 is mapped
// by printed page from the author’s public table of contents.
export const PLAYBOOK = 'https://huggingface.co/spaces/nanotron/ultrascale-playbook';
const AIE_TOC = 'https://github.com/chiphuyen/aie-book/blob/main/ToC.md';
const pdfPage = (id: string, page: number) => `https://arxiv.org/pdf/${id}#page=${page}`;
const ARXIV_LICENCES = 'https://info.arxiv.org/help/license/index.html';

const keyNames: Record<string, string> = {
  zero: 'ZeRO',
  fsdp: 'PyTorch FSDP',
  mixed: 'Mixed Precision Training',
  megatron: 'Megatron-LM scaling',
  vllm: 'PagedAttention',
  sarathi: 'Sarathi-Serve',
  distserve: 'DistServe',
};
const keyPaper = (
  id: string,
  title: string,
  authors: string,
  arxiv: string,
  description: string,
): TheoryBook => ({
  id,
  kind: 'reference',
  eyebrow: 'KEY PAPER · FREE ON ARXIV',
  title,
  authors,
  url: `https://arxiv.org/abs/${arxiv}`,
  description,
  license: 'Free to read on arXiv. Copyright stays with the authors.',
  licenseUrl: ARXIV_LICENCES,
  licenseLabel: 'arXiv licences',
  short: keyNames[id],
  linkLabel: 'Read the paper',
});

export const systemsBooks: TheoryBook[] = [
  {
    id: 'playbook',
    kind: 'book',
    eyebrow: 'CORE TEXT · FREE ONLINE',
    title: 'The Ultra-Scale Playbook: Training LLMs on GPU Clusters',
    authors: 'Nouamane Tazi, Ferdinand Mom, Haojun Zhao and others · Hugging Face · 2025',
    url: PLAYBOOK,
    description:
      'The main text for this track: memory, data parallelism and ZeRO, tensor, sequence, context and pipeline parallelism, choosing a configuration, and mixed precision, with benchmarks run on up to 512 GPUs. The playbook is one page, so units name the section to look for.',
    license:
      'Free to read online. The app links to it and uses original explanations and questions.',
    licenseUrl: PLAYBOOK,
    licenseLabel: 'Read it free online',
    short: 'Playbook',
    linkLabel: 'Open the playbook',
  },
  {
    id: 'huyen-inference',
    kind: 'book',
    eyebrow: 'PAID BOOK · CHAPTER 9',
    title: 'AI Engineering: Inference Optimization',
    authors: 'Chip Huyen · O’Reilly · 2025',
    url: 'https://huyenchip.com/books/',
    description:
      'Chapter 9 covers the metrics of inference, accelerators, model optimization and service optimization. Sections are mapped by printed page from the author’s public table of contents; the author also publishes a free chapter summary.',
    license:
      'A paid, copyrighted book. The table of contents and chapter summaries are public on the author’s GitHub.',
    licenseUrl: 'https://github.com/chiphuyen/aie-book',
    licenseLabel: 'Book resources on GitHub',
    short: 'Huyen',
    linkLabel: 'About the book',
  },
  {
    id: 'vllm-docs',
    kind: 'guide',
    title: 'vLLM documentation',
    authors: 'The vLLM project',
    url: 'https://docs.vllm.ai/en/latest/',
    description:
      'The official documentation of the serving engine: preemption, chunked prefill, tuning settings and prefix caching. It changes between releases, so check the version you run.',
    license: 'Free to read online. Open-source project under the Apache 2.0 licence.',
    licenseUrl: 'https://github.com/vllm-project/vllm',
    licenseLabel: 'vLLM on GitHub',
    short: 'vLLM docs',
    linkLabel: 'Open the documentation',
  },
  keyPaper(
    'zero',
    'ZeRO: Memory Optimizations Toward Training Trillion Parameter Models',
    'Samyam Rajbhandari, Jeff Rasley, Olatunji Ruwase and Yuxiong He · Microsoft · 2019',
    '1910.02054',
    'Remove the redundant copies in data parallelism by partitioning optimizer states, then gradients, then parameters, and the memory and communication analysis of each stage.',
  ),
  keyPaper(
    'fsdp',
    'PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel',
    'Yanli Zhao, Andrew Gu, Rohan Varma and others · Meta · 2023',
    '2304.11277',
    'The design of fully sharded data parallelism in PyTorch: sharding strategies, overlapping communication with computation, native mixed precision and known limitations.',
  ),
  keyPaper(
    'mixed',
    'Mixed Precision Training',
    'Paulius Micikevicius, Sharan Narang, Jonah Alben and others · 2017',
    '1710.03740',
    'Train in half precision with two tricks, a single-precision master copy of the weights and loss scaling, for nearly half the memory without losing accuracy.',
  ),
  keyPaper(
    'megatron',
    'Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM',
    'Deepak Narayanan, Mohammad Shoeybi, Jared Casper and others · NVIDIA · 2021',
    '2104.04473',
    'How tensor, pipeline and data parallelism compose to thousands of GPUs, with a pipeline schedule that shrinks the bubble and rules for choosing a configuration.',
  ),
  keyPaper(
    'vllm',
    'Efficient Memory Management for Large Language Model Serving with PagedAttention',
    'Woosuk Kwon, Zhuohan Li, Siyuan Zhuang and others · 2023',
    '2309.06180',
    'vLLM: a paged KV cache that nearly eliminates waste and shares memory between requests, with 2 to 4 times the throughput of earlier systems at the same latency.',
  ),
  keyPaper(
    'sarathi',
    'Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve',
    'Amey Agrawal, Nitin Kedia, Ashish Panwar and others · 2024',
    '2403.02310',
    'Chunked prefills and stall-free batching keep decoding going while new prompts are processed, improving capacity under tail-latency limits.',
  ),
  keyPaper(
    'distserve',
    'DistServe: Disaggregating Prefill and Decoding for Goodput-optimized LLM Serving',
    'Yinmin Zhong, Shengyu Liu, Junda Chen and others · 2024',
    '2401.09670',
    'Separate prefill and decode onto different GPUs so that they stop interfering, and measure serving by goodput under latency targets.',
  ),
  {
    id: 'systems-papers',
    kind: 'reference',
    title: 'Papers: parallelism, serving and compression',
    authors: 'Shoeybi · Huang · Korthikanti · Yu · Zheng · Frantar · Xiao · Leviathan · DeepSeek',
    url: 'https://arxiv.org/abs/1909.08053',
    description:
      'Tensor parallelism in Megatron-LM, GPipe, selective recomputation and sequence parallelism, continuous batching in Orca, prefix reuse in SGLang, quantization with GPTQ and SmoothQuant, speculative decoding, and FP8 training in DeepSeek-V3.',
    license: 'Free on arXiv; Orca links to its USENIX page. Copyright stays with the authors.',
    licenseUrl: ARXIV_LICENCES,
    licenseLabel: 'arXiv licences',
    short: 'Paper',
    linkLabel: 'Read “Megatron-LM”',
  },
];

// [id, playbook section]
const playbookUnits: [string, string][] = [
  ['overview', 'High-Level Overview'],
  ['memory', 'Memory usage in transformers'],
  ['recomputation', 'Activation recomputation'],
  ['accumulation', 'Gradient accumulation'],
  ['data-parallel', 'Data Parallelism'],
  ['bucketing', 'Second optimization: Bucketing gradients'],
  ['global-batch', 'Revisiting global batch size'],
  ['zero', 'Zero Redundancy Optimizer (ZeRO)'],
  ['zero3', 'ZeRO-3: Adding parameter partitioning (FSDP)'],
  ['tensor', 'Tensor Parallelism'],
  ['sequence', 'Sequence parallelism'],
  ['context', 'Context Parallelism'],
  ['pipeline', 'Pipeline Parallelism'],
  ['1f1b', 'One forward, one backward and Llama 3.1 schemes'],
  ['interleave', 'Interleaving stages'],
  ['expert', 'Expert Parallelism'],
  ['nutshell', 'Summarizing it all'],
  ['config', 'Finding the Best Training Configuration'],
  ['mixed', 'Mixed precision training'],
  ['fp16-bf16', 'FP16 and BF16 training'],
  ['fp8', 'FP8 pretraining'],
  ['collectives', 'A0: Parallel Programming Crash Course'],
];

// [id, section, printed page]
const huyenUnits: [string, string, number][] = [
  ['overview', 'Inference Overview', 406],
  ['metrics', 'Inference Performance Metrics', 412],
  ['model-opt', 'Model Optimization', 426],
  ['service-opt', 'Inference Service Optimization', 440],
];

export const systemsArxivIds: Record<string, string> = {
  zero: '1910.02054',
  fsdp: '2304.11277',
  mixed: '1710.03740',
  megatron: '2104.04473',
  vllm: '2309.06180',
  sarathi: '2403.02310',
  distserve: '2401.09670',
};

// [paper, section, title, PDF page]
const keySections: [string, string, string, number][] = [
  ['zero', '3.1', 'Model states: optimizer states, gradients and parameters', 7],
  ['zero', '5.1', 'Optimizer state partitioning', 10],
  ['zero', '5.2', 'Gradient partitioning', 10],
  ['zero', '5.3', 'Parameter partitioning', 11],
  ['zero', '7', 'Communication analysis of ZeRO-DP', 13],
  ['fsdp', '3.1', 'Model initialization', 4],
  ['fsdp', '3.2', 'Sharding strategies', 4],
  ['fsdp', '3.3', 'Communication optimizations', 6],
  ['fsdp', '4.4', 'Native mixed precision', 9],
  ['fsdp', '7.2', 'Limitations', 12],
  ['mixed', '3.1', 'FP32 master copy of weights', 2],
  ['mixed', '3.2', 'Loss scaling', 3],
  ['mixed', '3.3', 'Arithmetic precision', 5],
  ['megatron', '2.2', 'Pipeline model parallelism', 2],
  ['megatron', '2.3', 'Tensor model parallelism', 4],
  ['megatron', '3.2', 'Tensor and pipeline model parallelism', 5],
  ['vllm', '3.1', 'Memory management in existing systems', 4],
  ['vllm', '4.1', 'PagedAttention', 5],
  ['vllm', '4.3', 'Decoding with PagedAttention and vLLM', 6],
  ['vllm', '4.4', 'Application to other decoding scenarios', 6],
  ['vllm', '4.5', 'Scheduling and preemption', 8],
  ['vllm', '7.2', 'Impact of block size', 12],
  ['sarathi', '2.4', 'Performance metrics', 4],
  ['sarathi', '3.1', 'Cost analysis of prefill and decode', 5],
  ['sarathi', '3.2', 'Throughput–latency trade-off', 6],
  ['sarathi', '4.1', 'Chunked prefills', 7],
  ['sarathi', '4.2', 'Stall-free batching', 8],
  ['sarathi', '4.3', 'Determining the token budget', 9],
  ['distserve', '2.1', 'LLM inference', 3],
  ['distserve', '2.3', 'Problems and opportunities', 3],
  ['distserve', '4', 'Method', 6],
  ['distserve', '7', 'Discussion', 12],
];

// [id, label, url]
const papers: [string, string, string][] = [
  [
    'megatron-lm',
    'Shoeybi et al. 2019 · Megatron-LM: training multi-billion parameter models',
    'https://arxiv.org/abs/1909.08053',
  ],
  ['gpipe', 'Huang et al. 2018 · GPipe: pipeline parallelism', 'https://arxiv.org/abs/1811.06965'],
  [
    'recompute',
    'Korthikanti et al. 2022 · Reducing activation recomputation in large transformers',
    'https://arxiv.org/abs/2205.05198',
  ],
  [
    'orca',
    'Yu et al. 2022 · Orca: a distributed serving system for transformers',
    'https://www.usenix.org/conference/osdi22/presentation/yu',
  ],
  ['sglang', 'Zheng et al. 2023 · SGLang and RadixAttention', 'https://arxiv.org/abs/2312.07104'],
  [
    'gptq',
    'Frantar et al. 2022 · GPTQ: post-training quantization',
    'https://arxiv.org/abs/2210.17323',
  ],
  [
    'smoothquant',
    'Xiao et al. 2022 · SmoothQuant: accurate post-training quantization',
    'https://arxiv.org/abs/2211.10438',
  ],
  [
    'speculative',
    'Leviathan et al. 2022 · Fast inference via speculative decoding',
    'https://arxiv.org/abs/2211.17192',
  ],
  [
    'deepseek-v3',
    'DeepSeek-AI 2024 · DeepSeek-V3 technical report',
    'https://arxiv.org/abs/2412.19437',
  ],
];

export const systemsReadings: TheoryReading[] = [
  ...playbookUnits.map(([id, section]): TheoryReading => ({
    id: `playbook:${id}`,
    book: 'playbook',
    label: `Section · ${section}`,
    url: PLAYBOOK,
  })),
  ...huyenUnits.map(([id, section, page]): TheoryReading => ({
    id: `huyen-inference:${id}`,
    book: 'huyen-inference',
    label: `Inference Optimization · ${section} · p. ${page}`,
    url: AIE_TOC,
  })),
  ...keySections.map(([book, section, title, page]): TheoryReading => ({
    id: `${book}:${section}`,
    book,
    label: `${section} · ${title} · p. ${page}`,
    url: pdfPage(systemsArxivIds[book], page),
  })),
  {
    id: 'vllm-docs:optimization',
    book: 'vllm-docs',
    label: 'Optimization and tuning · preemption and chunked prefill',
    url: 'https://docs.vllm.ai/en/latest/configuration/optimization.html',
  },
  {
    id: 'vllm-docs:prefix-caching',
    book: 'vllm-docs',
    label: 'Design · Automatic prefix caching',
    url: 'https://docs.vllm.ai/en/latest/design/prefix_caching.html',
  },
  ...papers.map(([id, label, url]): TheoryReading => ({
    id: `systems-papers:${id}`,
    book: 'systems-papers',
    label,
    url,
  })),
];

export const systemsFurtherReading = [
  {
    title: 'How to Scale Your Model',
    authors: 'Jacob Austin, Sholto Douglas, Roy Frostig and others · Google DeepMind',
    url: 'https://jax-ml.github.io/scaling-book/',
    why: 'A free book on reasoning about hardware and parallelism from first principles, written for TPUs but widely applicable.',
  },
  {
    title: 'Machine Learning Engineering Open Book',
    authors: 'Stas Bekman',
    url: 'https://github.com/stas00/ml-engineering',
    why: 'Practical notes on debugging, networking and training large models on clusters.',
  },
  {
    title: 'Picotron',
    authors: 'Hugging Face',
    url: 'https://github.com/huggingface/picotron',
    why: 'A minimal implementation of the playbook’s parallelism strategies, readable when you want to see how they work in code.',
  },
  {
    title: 'PyTorch FSDP documentation',
    authors: 'PyTorch',
    url: 'https://docs.pytorch.org/docs/stable/fsdp.html',
    why: 'The current API for fully sharded training, with options that have changed since the paper.',
  },
];
