import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('dl', true);

// Normalization and regularization: Understanding Deep Learning chapters 9,
// 11 and 12, Bishop chapters 7, 9 and 12, Goodfellow chapter 7 and the papers.
export const regularizationLessons = [
  lesson(
    'batchnorm',
    'Batch normalization',
    'Normalization',
    ['udl:11.4', 'norm-papers:batchnorm'],
    [
      'Normalizing with batch statistics',
      'The learnable scale and shift',
      'Running statistics at inference',
    ],
    'Batch normalization standardizes each feature or channel using the statistics of the current minibatch: subtract the batch mean, divide by the batch standard deviation plus a small ε, then apply a learnable scale γ and shift β. The scale and shift let the layer represent any mean and variance it needs, even undoing the normalization, so nothing is lost in what the network can express. In convolutional layers the statistics are pooled over the batch and both spatial dimensions, giving one mean and variance per channel. UDL introduces batch norm in its chapter on residual networks, where it keeps the variance of the residual stream from growing with depth.\n\nIoffe and Szegedy reported that batch norm allowed much higher learning rates, reduced sensitivity to initialization, and matched their baseline’s ImageNet accuracy in 14 times fewer training steps; they also found it regularizes, reducing the need for dropout. Because each example’s output depends on the other examples in its batch, the statistics must be fixed for inference. During training the layer keeps running averages of the mean and variance, and in evaluation mode it uses those, so a single example gets a deterministic output. That difference between training and inference is behind many practical bugs.',
    'Batch norm rescales each feature so that, across the current batch, it has mean 0 and variance 1, then lets the network choose its own mean and scale. At test time it uses averages remembered from training.',
    'A feature has batch values [2, 4, 6, 8]: mean 5 and variance 5. Normalized, they become about [−1.34, −0.45, 0.45, 1.34]. With a learned γ = 2 and β = 1, the layer outputs about [−1.68, 0.11, 1.89, 3.68]. At inference, a single value of 6 is normalized with the running mean and variance instead of a batch’s.',
    [
      'During training, compute each channel’s mean and variance over the batch, and over spatial positions for convolutions.',
      'Normalize, then apply the learned scale γ and shift β.',
      'Keep running averages of the statistics, and switch to them in evaluation mode.',
    ],
    'Evaluating a model in training mode. The layer then normalizes with the test batch’s own statistics, so predictions change with the batch’s contents and are meaningless for a batch of one.',
    [
      [
        'Why does batch normalization include a learnable scale γ and shift β?',
        [
          'So the layer can still represent any mean and variance, even undoing the normalization',
          'So the batch statistics become exact rather than estimates from the batch',
          'So the next layer’s weights can be removed, since γ and β replace them',
        ],
        0,
        'Forcing every feature to zero mean and unit variance would limit what the network can express; γ and β restore that freedom while keeping the benefits.',
      ],
      [
        'What does a batch norm layer use at inference time?',
        [
          'Running averages of the mean and variance collected during training',
          'The mean and variance of whatever batch of test inputs it is given',
          'No normalization, because the learned γ and β already absorb it',
        ],
        0,
        'Fixed statistics make each prediction deterministic and independent of the other examples in the batch.',
      ],
      [
        'Over which dimensions does batch norm compute its statistics in a convolutional layer?',
        [
          'The batch and both spatial dimensions, once per channel',
          'The batch dimension only, once per channel and pixel position',
          'All channels and spatial positions, once per example',
        ],
        0,
        'Every position in a feature map shares the same filter, so the statistics, γ and β are shared within each channel.',
      ],
    ],
    [
      [
        'Explain how batch normalization works during training and at inference.',
        [
          'Training: for each channel, normalize with the minibatch mean and variance, then scale by γ and shift by β.',
          'It keeps exponential running averages of the mean and variance.',
          'Inference: use the running statistics, so outputs are deterministic and independent of the batch.',
          'Benefits: higher learning rates, less sensitivity to initialization, some regularization.',
        ],
        'What goes wrong if the running statistics do not match the test data?',
        'Predictions degrade because features are normalized with the wrong mean and variance, for example after a shift in the data distribution, or when the statistics were collected on augmented inputs unlike the test inputs. Recomputing the statistics on representative data, or using a batch-independent normalization, fixes it.',
      ],
      [
        'Why can batch normalization act as a regularizer?',
        [
          'Each example is normalized with the statistics of a random batch, so its representation gets noise that depends on its batch-mates.',
          'That noise acts a little like dropout and discourages reliance on precise activation values.',
          'The effect shrinks as batches get larger.',
          'Ioffe and Szegedy found it reduced the need for dropout.',
        ],
        'Would you combine batch norm and dropout?',
        'Carefully. Dropout changes the variance of activations between training and inference, which conflicts with the variance batch norm records, so dropout placed before batch norm can hurt. A common choice is to put dropout only after the last batch norm, or to rely on batch norm and other regularizers.',
      ],
    ],
  ),
  lesson(
    'batchnorm-practice',
    'Batch norm in practice: small batches, fine-tuning and bugs',
    'Normalization',
    ['norm-papers:batchnorm', 'udl:11.4'],
    [
      'Small and unrepresentative batches',
      'Evaluation mode, frozen statistics and fine-tuning',
      'Leakage between examples and distributed training',
    ],
    'Batch norm’s statistics are only as good as the batch they come from. With small batches, common in detection, segmentation and large-model training, the mean and variance are noisy, training becomes less stable, and the running averages stop matching what the network saw during training. Options include synchronizing the statistics across devices so the effective batch is larger, or switching to a batch-independent method such as group or layer normalization. Batches that are not representative, for example sorted by class or mixing very different domains, distort the statistics in the same way.\n\nThe switch between training and inference causes most bugs. Forgetting to switch to evaluation mode makes predictions depend on the test batch, and fine-tuning on a small dataset with batch norm in training mode can overwrite running statistics learned on a large one, so they are often frozen. Because each example’s normalized value depends on its batch-mates, information can also leak between examples. That matters when a model should not be able to compare examples within a batch, as in some contrastive methods, which shuffle batch norm across devices for this reason. These trade-offs are part of why sequence models and transformers prefer layer normalization.',
    'Batch norm needs a decent batch to estimate its averages. When batches are tiny, odd or leaky, synchronize the statistics or use a normalization that looks at one example at a time.',
    'A segmentation model fits only 2 images per GPU. With per-GPU batch norm, each mean comes from 2 images, and validation accuracy swings from run to run. Synchronized batch norm across 8 GPUs computes statistics over 16 images, and group normalization ignores the batch entirely; either one stabilizes training.',
    [
      'Check the per-device batch size: with only a handful of examples, batch statistics get noisy.',
      'Choose a fix: synchronize the statistics across devices, or switch to group or layer normalization.',
      'When fine-tuning, decide deliberately whether to freeze the running statistics, and always evaluate in evaluation mode.',
    ],
    'Fine-tuning a pretrained model on a few hundred examples with batch norm in training mode. The running statistics are overwritten by noisy estimates from a tiny dataset, and accuracy drops even though the weights barely changed.',
    [
      [
        'Why does batch normalization struggle with very small batches?',
        [
          'Batch statistics become noisy estimates, destabilizing training and running averages',
          'It needs at least one example of every class in each batch to normalize',
          'Small batches leave too few gradient steps for γ and β to converge',
        ],
        0,
        'Statistics from two or four examples vary a lot from batch to batch, so the normalization itself becomes a large source of noise.',
      ],
      [
        'Which normalization does not depend on the batch at all?',
        [
          'Group or layer normalization',
          'Batch normalization in training mode',
          'Synchronized batch normalization',
        ],
        0,
        'Group and layer normalization compute their statistics within each example, so they behave the same for any batch size and at inference.',
      ],
      [
        'Why can batch norm leak information between examples?',
        [
          'Each example’s output depends on the statistics of the others in its batch',
          'Its running averages store copies of recent training examples',
          'Its γ and β are updated from the labels of the whole batch at once',
        ],
        0,
        'Batch-mates influence each normalized value, which methods that compare examples within a batch must account for, for example by shuffling batch norm across devices.',
      ],
    ],
    [
      [
        'Your model works in training but behaves erratically at inference, especially with a batch of one. What is likely wrong?',
        [
          'Batch norm, or dropout, is still in training mode at inference.',
          'In training mode, a batch of one normalizes each feature by its own statistics, giving zeros or meaningless outputs.',
          'Switch to evaluation mode so the running statistics are used.',
          'If it is already in evaluation mode, check that the running statistics were collected on data like the test data.',
        ],
        'What if you must fine-tune with tiny batches?',
        'Freeze the batch norm layers, keeping their running statistics and often their γ and β, or replace them with group or layer normalization. Gradient accumulation helps the weights but does not help batch statistics, which still see each small batch.',
      ],
      [
        'Why do transformers use layer normalization rather than batch normalization?',
        [
          'Sequences have variable lengths and padding, which make statistics over the batch messy.',
          'Layer norm normalizes each token’s features on their own, so it is identical in training and inference and independent of batch size.',
          'Large language models often train with small per-device batches, where batch statistics would be noisy.',
          'Batch norm couples the examples in a batch, which is awkward for autoregressive generation and distributed training.',
        ],
        'Are there settings where batch norm is still preferred?',
        'Yes. Convolutional networks for vision trained with reasonably large batches often still use batch norm, where it works very well, and at inference its fixed statistics can be folded into the preceding convolution at no cost.',
      ],
    ],
  ),
  lesson(
    'why-norm',
    'Why normalization helps',
    'Normalization',
    ['norm-papers:santurkar', 'udl:20.2'],
    [
      'The internal covariate shift hypothesis',
      'Smoother loss landscapes',
      'Scale invariance and the effective learning rate',
    ],
    'Ioffe and Szegedy motivated batch norm by internal covariate shift: as earlier layers change, the distribution of each layer’s inputs keeps shifting, and normalization was meant to stabilize it. Santurkar and colleagues tested this directly. They injected random noise after batch norm layers, deliberately creating covariate shift, and the networks still trained almost as well as with plain batch norm; they also found that batch norm did not necessarily reduce a measure of covariate shift. Their evidence pointed elsewhere: batch norm makes the loss landscape smoother, with gradients that change more predictably, so larger steps can be taken safely.\n\nA second explanation is scale invariance. After normalization, multiplying the weights feeding into the layer by any positive constant leaves the output unchanged, so the loss depends only on the weights’ direction. The gradient is then orthogonal to the weights and shrinks as they grow, so the weight norm acts as an automatic learning-rate controller, and weight decay, by shrinking the norm, effectively raises the learning rate. UDL’s discussion of what makes fitting succeed lists normalization alongside initialization, residual connections and overparameterization. The explanations are complementary, and the debate is a good example of an influential intuition being revised by experiment.',
    'The original story was that normalization stops each layer’s inputs from drifting. Experiments suggest the bigger effect is that it smooths the loss surface, so training can take bigger, safer steps.',
    'A weight vector w feeds a batch-normalized unit. Doubling w doubles the pre-activations, but normalization divides by their doubled standard deviation, so the output and the loss are unchanged. The gradient with respect to w halves and w is twice as long, so the same learning rate now turns w’s direction only a quarter as much: the larger the weights, the smaller the effective learning rate.',
    [
      'State the original hypothesis, internal covariate shift, and the experiment that challenged it.',
      'Explain the smoothness view: gradients become more predictable, so larger learning rates are stable.',
      'Add scale invariance: the weight norm sets the effective learning rate, and weight decay interacts with it.',
    ],
    'Repeating internal covariate shift as the established reason batch norm works. It was the original motivation, but later experiments found it neither necessary nor sufficient to explain the benefit.',
    [
      [
        'What did Santurkar and colleagues find when they injected noise after batch norm layers?',
        [
          'Networks still trained nearly as well, so covariate shift is not the key',
          'Training failed, confirming that covariate shift is the key problem',
          'Batch norm stopped helping, but only in convolutional networks',
        ],
        0,
        'Deliberately increasing the distribution shift barely hurt, which undermined internal covariate shift as the main explanation.',
      ],
      [
        'Which explanation for batch norm’s benefit did that work support?',
        [
          'It makes the loss landscape and its gradients smoother',
          'It keeps each layer’s input distribution fixed during training',
          'It acts mainly as a regularizer by adding noise to activations',
        ],
        0,
        'A smoother loss with more predictable gradients allows larger, safer steps, which matches the higher learning rates batch norm enables.',
      ],
      [
        'A layer’s output does not change when its incoming weights are scaled. How does weight decay interact with it?',
        [
          'Shrinking the weights raises the effective learning rate',
          'Weight decay has no effect, since the output ignores the scale',
          'Shrinking the weights lowers the effective learning rate',
        ],
        0,
        'With scale invariance the gradient shrinks as the weights grow, so smaller weights mean larger relative updates.',
      ],
    ],
    [
      [
        'Why does batch normalization help training? Is internal covariate shift the right explanation?',
        [
          'The original paper attributed it to reducing internal covariate shift.',
          'Santurkar and colleagues showed that injecting shift after batch norm barely hurts, and that batch norm smooths the loss landscape and gradients.',
          'Scale invariance makes the weight norm act like an adaptive learning rate.',
          'In practice it allows higher learning rates and reduces sensitivity to initialization.',
        ],
        'Why does a smoother loss allow a higher learning rate?',
        'If the gradient changes slowly along the step, a large step still goes downhill as the gradient predicted. On a rough surface, the gradient at the start of a step stops describing the terrain a short distance away, so large steps overshoot.',
      ],
      [
        'What does it mean that a normalized layer is scale invariant, and what does that do to training?',
        [
          'Scaling the incoming weights by a positive constant leaves the layer’s output, and the loss, unchanged.',
          'The gradient is orthogonal to the weights and scales as one over their norm.',
          'So the effective learning rate on the weights’ direction depends on the weight norm.',
          'Weight decay shrinks the norm and so raises the effective learning rate, which changes what weight decay means for these layers.',
        ],
        'Does that mean weight decay is useless for normalized layers?',
        'It does not regularize the function directly, since the function ignores the scale. Its effect is on optimization: it stops the effective learning rate from decaying as the weights grow. Many recipes still exclude normalization parameters and biases from weight decay.',
      ],
    ],
  ),
  lesson(
    'layernorm',
    'Layer norm, RMSNorm and group norm',
    'Normalization',
    ['udl:12.4', 'norm-papers:layernorm', 'norm-papers:rmsnorm'],
    ['Normalizing within each example', 'RMSNorm’s simplification', 'Choosing a normalization'],
    'Layer normalization, introduced by Ba, Kiros and Hinton, computes the mean and variance over the features of each example, or each token, rather than over the batch. It behaves identically in training and inference, works for any batch size, and handles sequences of different lengths, which is why it suits recurrent networks and transformers. UDL’s description of the transformer layer places a layer normalization with each residual sublayer, the one around self-attention and the one around the feed-forward network.\n\nZhang and Sennrich argued that the re-centering step, subtracting the mean, is not essential. RMSNorm divides each vector by its root mean square, √(mean of x²), and applies a learned gain, with no mean subtraction and usually no bias. They reported similar quality with 7% to 64% less running time in their experiments, and many recent language models use it. For vision models with small batches, group normalization computes statistics over groups of channels within each example, sitting between layer norm, which uses all channels, and instance norm, which uses one channel. The choice depends on the architecture and on whether batch statistics are reliable.',
    'Layer norm rescales each example by itself, so it never needs a batch. RMSNorm does the same with one step fewer: it only divides by the size of the vector and skips subtracting the mean.',
    'A token vector [1, 2, 3, 6] has mean 3 and variance 3.5, so layer norm gives about [−1.07, −0.53, 0, 1.60]. Its root mean square is √12.5 ≈ 3.54, so RMSNorm gives about [0.28, 0.57, 0.85, 1.70], keeping the vector’s direction and only fixing its scale.',
    [
      'Decide which axis the statistics run over: the batch for batch norm, one example’s features for layer norm, or channel groups for group norm.',
      'For transformers, use layer norm or RMSNorm on each token’s features.',
      'Apply the learned gain, and the bias if there is one, after normalizing.',
    ],
    'Assuming layer norm normalizes across the batch or the sequence. It normalizes each token’s feature vector separately, so tokens and examples never affect one another’s statistics.',
    [
      [
        'Over which dimension does layer normalization compute its statistics in a transformer?',
        [
          'The features of each token',
          'The batch, for each feature',
          'The positions, for each feature',
        ],
        0,
        'Each token’s vector is normalized on its own, so the result does not depend on other tokens or other examples.',
      ],
      [
        'What does RMSNorm leave out compared with layer norm?',
        ['Subtracting the mean', 'Dividing by a scale', 'The learned gain'],
        0,
        'RMSNorm divides by the root mean square and applies a gain, skipping the re-centering, which is cheaper and works about as well.',
      ],
      [
        'Why does layer norm behave the same in training and inference?',
        [
          'Its statistics come from each example alone, so there are no running averages',
          'It is switched off at inference, so only training uses it at all',
          'It freezes the last training batch’s statistics for use at inference',
        ],
        0,
        'Without any dependence on the batch, there is nothing to estimate in advance and no mode to switch.',
      ],
    ],
    [
      [
        'Compare batch norm, layer norm and RMSNorm.',
        [
          'Batch norm: statistics per feature over the batch, with running averages at inference; excellent for CNNs with decent batch sizes.',
          'Layer norm: statistics over each example’s features; independent of the batch and the same in training and inference; standard in transformers.',
          'RMSNorm: divide by the root mean square and apply a gain, with no mean subtraction; cheaper, and used in many recent LLMs.',
          'Group norm: statistics over groups of channels in each example, for vision with small batches.',
        ],
        'Why might dropping the mean subtraction be acceptable?',
        'The part of normalization that matters most for stable training appears to be controlling the scale of the activations. Re-centering costs computation and its benefit is small in practice, so RMSNorm keeps the invariance to rescaling and drops the invariance to shifting.',
      ],
      [
        'Where are the normalization layers in a transformer block, and what do they normalize?',
        [
          'Each block has one normalization per residual sublayer: one for attention and one for the feed-forward network.',
          'Each normalizes every token’s feature vector independently.',
          'In pre-norm it is applied to the sublayer’s input, inside the residual branch; in post-norm, after the residual addition.',
          'Pre-norm models usually add one final normalization before the output head.',
        ],
        'Why is there a final normalization in pre-norm models?',
        'Because in pre-norm the residual stream itself is never normalized: each sublayer adds to it, and its scale grows with depth. A final normalization brings it to a consistent scale before the output projection.',
      ],
    ],
  ),
  lesson(
    'prenorm',
    'Pre-norm versus post-norm transformers',
    'Normalization',
    ['norm-papers:pre-ln', 'bishop:12'],
    [
      'Where the normalization sits',
      'Gradients at initialization',
      'Warm-up and stability trade-offs',
    ],
    'The original transformer used post-norm: each sublayer’s output is added to its input and the sum is normalized, x ← Norm(x + F(x)). Most large modern models use pre-norm instead: x ← x + F(Norm(x)), which normalizes only the branch’s input and leaves the residual stream as a clean identity path. Bishop’s chapter on transformers describes the architecture in detail, and the placement of this one layer has a large effect on how easily it trains.\n\nXiong and colleagues analysed both layouts at initialization. In post-norm, the expected gradients of the parameters near the output layer are large, so large learning rates at the start are unstable and a warm-up period is required. In pre-norm the gradients are well behaved across layers, warm-up can often be shortened or removed, and training converges faster. Pre-norm has costs of its own: since the stream is never normalized, its scale grows with depth, later layers’ contributions become relatively smaller, and a final normalization is needed before the output. Some studies find that post-norm models that do train stably can reach slightly better quality, which has motivated variants that rescale the residual connections. In practice, pre-norm, often with RMSNorm, is the default for large language models, because stability at scale matters most.',
    'Post-norm cleans up after each addition; pre-norm cleans up what goes into each sublayer and leaves the main road untouched. The untouched road makes deep transformers much easier to train.',
    'Take a 24-layer transformer trained with Adam at a peak learning rate of 10⁻³. In post-norm form it can diverge within the first few hundred steps unless the learning rate is warmed up over thousands of steps. In pre-norm form it typically trains stably with little or no warm-up, which is the pattern Xiong and colleagues reported.',
    [
      'Identify the layout: is the normalization applied to x + F(x), post-norm, or to x inside the branch, pre-norm?',
      'Expect post-norm to need warm-up, because of large gradients near the output at initialization.',
      'With pre-norm, add a final normalization and watch the growing scale of the residual stream.',
    ],
    'Removing the warm-up from a post-norm transformer because a pre-norm recipe did not need it. The two layouts behave differently at initialization, and post-norm usually diverges without warm-up.',
    [
      [
        'Which formula describes a pre-norm residual sublayer?',
        ['x + F(Norm(x))', 'Norm(x + F(x))', 'x + Norm(F(x))'],
        0,
        'Pre-norm normalizes only the branch’s input, so the residual stream passes through unchanged.',
      ],
      [
        'Why do post-norm transformers typically need learning-rate warm-up?',
        [
          'Gradients of parameters near the output are large at initialization',
          'They have no residual connections, so early gradients vanish',
          'Their layer norm uses batch statistics that are noisy early on',
        ],
        0,
        'Xiong and colleagues showed that in post-norm the gradient scale near the output is large at the start, so big early steps destabilize training.',
      ],
      [
        'What is a known downside of pre-norm?',
        [
          'The residual stream grows with depth, diluting later layers’ contributions',
          'Gradients near the output become large, so it needs a long warm-up',
          'It needs batch statistics, so it breaks with small batches',
        ],
        0,
        'Each sublayer adds to an unnormalized stream, so the stream grows and each new contribution is relatively smaller.',
      ],
    ],
    [
      [
        'What is the difference between pre-norm and post-norm transformers, and which would you choose?',
        [
          'Post-norm: x ← Norm(x + F(x)), the original transformer layout.',
          'Pre-norm: x ← x + F(Norm(x)), which leaves an identity path through the residual stream.',
          'Post-norm has large gradients near the output at initialization and needs warm-up; pre-norm trains stably and often needs little warm-up.',
          'Choose pre-norm, usually with RMSNorm, for deep or large models; post-norm can match or beat it when it trains stably.',
        ],
        'If pre-norm is so stable, why would anyone use post-norm?',
        'Some results suggest post-norm can give slightly better final quality, because every layer’s output is normalized and later layers are not diluted. Variants that rescale the residual connection try to combine post-norm quality with pre-norm stability.',
      ],
      [
        'How does the placement of normalization interact with learning-rate warm-up?',
        [
          'Warm-up exists partly to survive an unstable start: unreliable Adam statistics and large early gradients.',
          'Post-norm makes the early gradients near the output large, so it depends on warm-up.',
          'Pre-norm’s well-behaved gradients allow shorter warm-up, though many recipes keep a short one for Adam.',
          'Changing depth or the learning rate can change how much warm-up is needed.',
        ],
        'Can you train a transformer with no warm-up at all?',
        'Often yes, with pre-norm, a moderate learning rate and a suitable initialization, as Xiong and colleagues showed. At large scale most recipes still keep a short warm-up, because it is cheap insurance against early instability.',
      ],
    ],
  ),
  lesson(
    'explicit-reg',
    'Explicit regularization: L2, weight decay and priors',
    'Regularization',
    ['udl:9.1', 'bishop:9', 'goodfellow:7', 'generalization-papers:adamw'],
    ['Penalties as priors', 'L2 versus L1', 'Weight decay is not L2 under Adam'],
    'Explicit regularization adds a penalty to the training loss, most often λ‖θ‖², the L2 or ridge penalty. UDL presents it probabilistically: minimizing the loss plus a penalty is maximum a posteriori estimation, in which the penalty is the negative log of a prior over the parameters, and L2 corresponds to a zero-mean Gaussian prior. It discourages large weights and therefore functions that change too sharply, trading a little training fit for smoother solutions. An L1 penalty corresponds to a Laplace prior and drives some weights exactly to zero, producing sparse models; it is less common in deep learning than in linear models.\n\nFor plain SGD, adding λ‖θ‖² to the loss is equivalent to weight decay, shrinking every weight by a constant fraction at each step. Loshchilov and Hutter showed that this equivalence breaks for adaptive optimizers: in Adam the penalty’s gradient is divided by each parameter’s running gradient scale, so weights with large gradient histories are barely regularized. Decoupling the decay from the gradient step, as AdamW does, restores uniform shrinkage and made weight decay work well with Adam. Bishop and Goodfellow both treat regularization broadly, as anything that reduces test error more than it reduces training fit, which includes the implicit and heuristic methods in the next lessons.',
    'A penalty on large weights says: prefer simpler explanations. In probability terms, it is a prior belief that weights are usually small.',
    'Fitting a 9th-degree polynomial to 10 noisy points, the unregularized fit swings wildly between the points. A small L2 penalty on the coefficients keeps them small, and the curve becomes smooth, with slightly higher training error and much lower error on new points.',
    [
      'Write the regularized objective: loss plus λ times the penalty.',
      'Read it as maximum a posteriori estimation: L2 is a Gaussian prior, L1 a Laplace prior.',
      'With Adam, use decoupled weight decay, AdamW, rather than adding the L2 term to the loss.',
    ],
    'Applying weight decay to every parameter, including biases and normalization gains. These rarely benefit, and decaying normalization scales can interfere with training, so many recipes exclude them.',
    [
      [
        'Which prior corresponds to an L2 penalty on the weights?',
        ['A zero-mean Gaussian', 'A Laplace distribution', 'A uniform distribution'],
        0,
        'The negative log of a zero-mean Gaussian density is proportional to ‖θ‖², so MAP estimation under it adds an L2 penalty.',
      ],
      [
        'Why is adding an L2 penalty to the loss not the same as weight decay when using Adam?',
        [
          'Adam rescales the penalty’s gradient per parameter, so the shrinkage is uneven',
          'Adam’s momentum cancels the penalty’s gradient after a few steps',
          'Weight decay applies only to biases, while L2 applies to weights',
        ],
        0,
        'Adaptive scaling turns a uniform penalty into one that is weak for parameters with large gradients. AdamW applies the decay directly to the weights instead.',
      ],
      [
        'What does an L1 penalty tend to do that L2 does not?',
        [
          'Set some weights exactly to zero',
          'Make all weights roughly equal in size',
          'Shrink large weights faster than small ones',
        ],
        0,
        'L1’s constant pull toward zero, and the corners of its unit ball, produce sparse solutions.',
      ],
    ],
    [
      [
        'What is the difference between L2 regularization and weight decay?',
        [
          'L2 adds λ‖θ‖² to the loss; weight decay shrinks the weights by a fraction at each step.',
          'For plain SGD they are equivalent, with the decay rate tied to the learning rate.',
          'With Adam the L2 gradient is rescaled per parameter, so they differ; AdamW decouples the decay.',
          'Loshchilov and Hutter showed decoupled decay generalizes better and is easier to tune.',
        ],
        'Which parameters would you exclude from weight decay?',
        'Usually biases and the gains and biases of normalization layers, and often embeddings. They contribute little to overfitting, and for scale-invariant normalized layers decay mainly changes the effective learning rate.',
      ],
      [
        'Give a Bayesian interpretation of regularization.',
        [
          'Regularized training is MAP estimation: maximize the log-likelihood plus the log-prior.',
          'An L2 penalty is a Gaussian prior and L1 a Laplace prior; the strength λ reflects the prior’s width relative to the noise.',
          'Full Bayesian inference would average predictions over the posterior instead of choosing one point.',
          'This view explains regularization as encoding beliefs about which parameters are plausible.',
        ],
        'How would you choose λ?',
        'On a validation set or by cross-validation, usually searching on a log scale. In the Bayesian view one could also maximize the marginal likelihood, but for deep networks validation performance is the practical choice.',
      ],
    ],
  ),
  lesson(
    'implicit-reg',
    'Implicit regularization of SGD',
    'Regularization',
    ['udl:9.2'],
    [
      'Regularization without a penalty',
      'The modified loss of finite-step gradient descent',
      'Learning rate, batch size and noise',
    ],
    'Deep networks often generalize well with no explicit penalty, which suggests the training procedure itself prefers some solutions over others. UDL explains one mechanism. Gradient descent with a finite step size does not follow the continuous gradient flow exactly: to a first approximation, it follows the flow of a modified loss that adds a term proportional to the step size times the squared gradient norm. Larger steps therefore favour regions where the gradient stays small over a neighbourhood, which are flatter. Stochastic gradient descent adds a further implicit term related to the variance of the minibatch gradients, favouring solutions on which different batches agree.\n\nThis gives practical settings a regularizing role. A larger learning rate, or a smaller batch at the same learning rate, strengthens the implicit effect. That is one explanation for the observation that small-batch SGD often generalizes better than large-batch training for the same number of epochs, and that learning-rate schedules affect final test accuracy, not just speed. For simpler models the implicit bias can be stated exactly: gradient descent on an underdetermined least-squares problem, started at zero, converges to the minimum-norm solution. For deep networks the full story is still open, but implicit regularization is a central part of the generalization puzzle.',
    'Even without a penalty, the way you train nudges the network toward certain solutions. Big, noisy steps prefer broad, flat valleys over narrow, sharp ones.',
    'Fit 100 points with a linear model that has 1,000 features, starting from zero weights. Infinitely many weight vectors fit the data exactly, and gradient descent lands on the one with the smallest norm, without any penalty, because its updates never leave the span of the training inputs.',
    [
      'Notice that the trained solution depends on the optimizer, not only on the loss.',
      'Explain the modified loss: finite steps add a penalty on the squared gradient norm, scaled by the learning rate.',
      'Connect it to practice: the learning rate, batch size and schedule change which solution is found.',
    ],
    'Comparing two training runs with different batch sizes or learning rates and attributing every difference to the model. The optimizer’s settings themselves change the implicit regularization and the test accuracy.',
    [
      [
        'What does finite-step gradient descent approximately minimize, according to the analysis UDL describes?',
        [
          'The loss plus a term proportional to the learning rate times the squared gradient norm',
          'The loss plus a term proportional to the learning rate times the squared weight norm',
          'Exactly the training loss, since each step follows the gradient',
        ],
        0,
        'Discrete steps depart from gradient flow in a way that acts like an extra penalty on large gradients, favouring flatter regions.',
      ],
      [
        'Starting from zero, which solution does gradient descent find for an underdetermined least-squares problem?',
        [
          'The minimum-norm solution that fits the data',
          'A random solution among those that fit the data',
          'The sparsest solution that fits the data',
        ],
        0,
        'Every update lies in the span of the training inputs, so the limit is the interpolating solution of smallest norm.',
      ],
      [
        'How do batch size and learning rate relate to implicit regularization?',
        [
          'Larger learning rates and smaller batches strengthen the implicit effect',
          'Smaller learning rates and larger batches strengthen the implicit effect',
          'Only the number of epochs matters, not the step size or batch size',
        ],
        0,
        'Both scale the step-size and noise terms of the modified loss, which is why they influence generalization, not just speed.',
      ],
    ],
    [
      [
        'What is implicit regularization, and why does it matter for deep learning?',
        [
          'Good generalization without explicit penalties suggests the optimizer itself prefers certain solutions.',
          'Finite-step gradient descent behaves like gradient flow on the loss plus a penalty on the squared gradient norm, scaled by the learning rate.',
          'SGD adds a term related to the variance of the minibatch gradients.',
          'In linear least squares, gradient descent from zero finds the minimum-norm interpolant; the theory for deep networks is still incomplete.',
        ],
        'How would you test whether the optimizer’s implicit bias matters for your model?',
        'Train the same model to the same training loss with different learning rates and batch sizes, or with full-batch and stochastic gradients, and compare test performance. Differences at equal training loss come from which solution each setting found.',
      ],
      [
        'Why might small-batch training generalize better than large-batch training?',
        [
          'Smaller batches give noisier gradients, which strengthens implicit regularization.',
          'Noise helps escape sharp regions and favours flatter minima, which tend to generalize better, as Keskar and colleagues reported.',
          'The gap can often be closed by scaling the learning rate with the batch size, using warm-up and training longer.',
          'The flat-minima explanation is debated, because sharpness depends on the parameterization.',
        ],
        'How do practitioners train with very large batches anyway?',
        'They scale the learning rate with the batch size, roughly linearly for SGD and often by about the square root for Adam, add warm-up, and sometimes use layer-wise adaptive methods such as LARS or LAMB. With these, large-batch training matches small-batch accuracy on many tasks, up to a critical batch size.',
      ],
    ],
  ),
  lesson(
    'early-stopping',
    'Early stopping and ensembles',
    'Regularization',
    ['udl:9.3'],
    [
      'Early stopping as regularization',
      'Ensembles and variance reduction',
      'Choosing a stopping point',
    ],
    'Early stopping halts training when validation error stops improving and keeps the best checkpoint. It regularizes because the weights start small and move gradually away from their initialization, so stopping early limits how far they travel and how complex the learned function becomes. For a linear model trained by gradient descent, stopping after a given number of steps is approximately equivalent to an L2 penalty whose strength shrinks as training continues. UDL lists early stopping among the heuristics that improve performance, alongside ensembling, dropout, added noise, data augmentation and transfer learning. It costs nothing extra and needs only a held-out validation set.\n\nEnsembling trains several models and averages their predictions. Members that make different errors partly cancel, which reduces variance. The differences can come from random initialization alone, from different data orderings or resampled subsets, known as bagging, or from different architectures. Ensembles of a few networks reliably improve accuracy and calibration at a multiplied cost for training and inference, and snapshot ensembles, weight averaging and distillation try to keep part of the benefit for less. Double descent, discussed in the next module, makes early stopping subtler: test error can rise and then fall again during training, so the best checkpoint is not always the first minimum.',
    'Stop training when the model stops getting better on data it has not seen. Train several models and let them vote, and their individual mistakes average out.',
    'Validation loss falls until epoch 30, then rises while the training loss keeps falling, so early stopping keeps the epoch-30 weights. Averaging the predictions of five such models, trained from different random seeds, often improves accuracy further and makes the predicted probabilities better calibrated.',
    [
      'Hold out a validation set and evaluate on it regularly during training.',
      'Keep the checkpoint with the best validation score, allowing some patience before stopping.',
      'For more accuracy and better calibration, average several independently trained models.',
    ],
    'Using the test set to decide when to stop. The stopping point is then tuned to the test data, so the reported test score is optimistic; use a separate validation set.',
    [
      [
        'Why does early stopping act as a regularizer?',
        [
          'It limits how far the weights move from their small initial values',
          'It removes the neurons that were least useful during training',
          'It adds noise to the labels in the last epochs of training',
        ],
        0,
        'For linear models it is approximately an L2 penalty whose strength decreases with training time, and in deep networks it similarly limits complexity.',
      ],
      [
        'Why does averaging several independently trained networks help?',
        [
          'Their errors are partly independent, so averaging reduces variance',
          'Averaging reduces bias, because each single network underfits',
          'It is equivalent to training one network for more epochs',
        ],
        0,
        'Different initializations and data orders lead to different mistakes, and averaging cancels some of them.',
      ],
      [
        'What should be used to choose the early-stopping point?',
        [
          'A validation set, kept separate from the test set',
          'The training loss, stopping when it stops falling',
          'The test set, since it best reflects new data',
        ],
        0,
        'Using test data for any decision makes the test estimate optimistic.',
      ],
    ],
    [
      [
        'How does early stopping regularize, and what are its pros and cons?',
        [
          'Weights start small and grow during training, so stopping early limits the complexity of the learned function.',
          'For linear models it is roughly equivalent to L2 regularization whose strength decreases over time.',
          'Pros: free, needs only validation data, adapts automatically. Cons: needs a held-out set, noisy curves need patience, and epoch-wise double descent can mislead.',
        ],
        'How would you set the patience?',
        'Large enough to ride out noise in the validation curve, often several evaluation intervals, and with the learning-rate schedule in mind, since validation loss often improves again after the learning rate drops. Always keep the best checkpoint, not the last.',
      ],
      [
        'Why do ensembles improve performance, and how can you get some of the benefit more cheaply?',
        [
          'Members make partly independent errors, so averaging reduces variance and improves calibration.',
          'Diversity can come from random seeds alone, from data subsets, or from different architectures.',
          'Cheaper options: snapshot ensembles from a single run, averaging weights along the training trajectory, dropout as an implicit ensemble, or distilling the ensemble into one model.',
        ],
        'Why can you average the weights of checkpoints from one run but not of independently trained networks?',
        'Checkpoints from one run usually lie in the same basin, so their average is also a good solution. Independently trained networks may have their hidden units permuted relative to each other and sit in different basins, so averaging their weights usually gives a poor network unless the units are aligned first.',
      ],
    ],
  ),
  lesson(
    'dropout',
    'Dropout',
    'Regularization',
    ['generalization-papers:dropout'],
    [
      'Randomly removing units',
      'Scaling at training or test time',
      'Dropout as an implicit ensemble',
    ],
    'Dropout, introduced by Srivastava and colleagues, sets each unit’s output to zero with some probability during training, with a fresh random choice for every example and step. A unit cannot rely on any particular other unit being present, which discourages co-adaptation, where groups of units only work together, and pushes each unit to be useful on its own. At test time every unit is kept. To keep the expected activations the same, the original paper scaled the weights down at test time by the probability of keeping a unit; modern implementations use inverted dropout instead, dividing the kept activations by the keep probability during training, so inference needs no change.\n\nThe paper interprets dropout as training an exponentially large ensemble of thinned networks that share weights, with the full network at test time approximating their average. Typical drop rates were about 0.5 for hidden units and lower for inputs. Modern architectures use smaller rates or none, because batch norm, data augmentation and massive datasets already regularize, and large language models trained for about one pass over huge datasets often disable it. Keeping dropout on at test time and averaging several stochastic passes, called Monte Carlo dropout, gives a rough estimate of predictive uncertainty.',
    'Dropout randomly switches off parts of the network during training, so no part can lean too heavily on another. At test time everything is switched back on.',
    'With a drop probability of 0.2, a layer keeps each activation with probability 0.8. Inverted dropout divides the kept values by 0.8, so an activation of 4.0 becomes 5.0 when kept and 0 when dropped, and its expected value is still 0.8 × 5.0 = 4.0. At inference the layer passes 4.0 through unchanged.',
    [
      'During training, zero each unit with probability p and divide the survivors by 1 − p.',
      'At inference, keep every unit and apply no scaling, with inverted dropout.',
      'Tune p, usually lower than 0.5 in modern architectures, or remove dropout when other regularization suffices.',
    ],
    'Forgetting that dropout behaves differently in training and inference. Leaving it on at evaluation gives noisy predictions, and scaling at both training and test time applies the correction twice.',
    [
      [
        'With inverted dropout and a keep probability of 0.8, what happens to a kept activation during training?',
        ['It is divided by 0.8', 'It is multiplied by 0.8', 'It is unchanged'],
        0,
        'Dividing the survivors by the keep probability keeps each activation’s expected value equal to its value at inference, when nothing is dropped.',
      ],
      [
        'How did Srivastava and colleagues interpret dropout?',
        [
          'As training an ensemble of exponentially many thinned networks sharing weights',
          'As a cheaper approximation of training with a smaller learning rate',
          'As a form of data augmentation applied to the training inputs only',
        ],
        0,
        'Every dropout mask defines a subnetwork, and the full network at test time approximates averaging their predictions.',
      ],
      [
        'Why do many large language models use little or no dropout?',
        [
          'They see huge datasets about once, so overfitting is not the limiting problem',
          'Dropout is mathematically incompatible with attention layers',
          'Layer normalization already removes any benefit dropout could add',
        ],
        0,
        'With far more data than the model can memorize, regularization matters less than capacity and compute, and dropout mainly slows learning.',
      ],
    ],
    [
      [
        'How does dropout work, and why does it reduce overfitting?',
        [
          'During training each unit is zeroed with probability p, with a fresh mask for every example, and the survivors are scaled by 1/(1 − p).',
          'Units cannot co-adapt, so each must be useful in many contexts.',
          'It acts like averaging an exponentially large ensemble of subnetworks that share weights.',
          'At inference all units are used, with no scaling under inverted dropout.',
        ],
        'What is the difference between dropout and DropConnect?',
        'Dropout zeroes activations, removing a unit’s whole output, while DropConnect zeroes individual weights, removing single connections. Dropout is far more common because it is cheaper and works well.',
      ],
      [
        'When would you not use dropout?',
        [
          'When the dataset is huge relative to the model, as in LLM pretraining, so the model is underfitting.',
          'When other regularization already suffices, such as data augmentation and weight decay.',
          'When it conflicts with batch norm, because dropout changes activation variance between training and inference.',
          'When training time is tight, since dropout slows convergence.',
        ],
        'How could dropout give you an estimate of uncertainty?',
        'Keep it on at inference, run the same input several times, and look at the spread of the predictions. This Monte Carlo dropout approximates sampling from a distribution over networks; it is cheap but only roughly calibrated.',
      ],
    ],
  ),
  lesson(
    'augmentation',
    'Data augmentation, label smoothing and transfer',
    'Regularization',
    ['goodfellow:7', 'udl:9.3'],
    [
      'Augmentation as encoded invariance',
      'Label smoothing and noise',
      'Pretraining as the strongest regularizer',
    ],
    'Data augmentation creates new training examples by transforming existing ones in ways that should not change the label: crops, flips, small rotations and colour changes for images, noise and time shifts for audio, and back-translation or masking for text. It encodes prior knowledge about invariances directly into the data, and for vision it is often worth more than any penalty. Stronger recipes mix examples, as mixup does by blending two inputs and their labels, or cutmix by pasting a patch of one image into another. Augmentations must respect the task: rotating a handwritten 6 by 180 degrees turns it into a 9.\n\nOther heuristics add noise elsewhere. Label smoothing replaces the one-hot target with a mixture of the one-hot vector and a uniform distribution, so the model is never pushed toward infinite logits; it often improves accuracy and calibration, though it can hurt knowledge distillation. Adding noise to inputs or weights has related effects. Transfer learning, starting from a model pretrained on a large dataset and fine-tuning it on a small one, is the most powerful regularizer in practice: the pretrained features already capture general structure, so far fewer task examples are needed. Goodfellow’s chapter on regularization surveys these strategies, and UDL lists them among the heuristics that improve performance.',
    'If you know a change, such as flipping a photo, should not change the answer, show the network flipped photos. If you know the labels are not perfectly certain, do not let the model become perfectly certain either.',
    'With 10 classes and label smoothing ε = 0.1, the target for class 3 becomes 0.91 for class 3 and 0.01 for each of the other nine classes. The loss is then minimized by finite logits, so the model stops pushing its largest logit ever higher.',
    [
      'List the transformations that should not change the label for your task.',
      'Apply them randomly during training, checking that they really preserve the label.',
      'Add label smoothing or mixup for calibration, and start from a pretrained model when one exists.',
    ],
    'Augmenting the validation or test set the way you augment training data, or using augmentations that change the label. Evaluation should reflect real inputs, and a transformation that alters the meaning teaches the model the wrong invariance.',
    [
      [
        'What does data augmentation encode into training?',
        [
          'Invariances the true labels have, such as a flip not changing the class',
          'A prior that the weights should be small, like weight decay',
          'Extra information about the test distribution that training lacks',
        ],
        0,
        'Each augmented example tells the model that the transformation should not change its prediction.',
      ],
      [
        'With 5 classes and label smoothing ε = 0.1, what is the target probability for the true class?',
        ['0.92', '0.9', '0.98'],
        0,
        'The target is (1 − ε) times the one-hot vector plus ε/K: 0.9 + 0.1/5 = 0.92 for the true class and 0.02 for each of the others.',
      ],
      [
        'Why is fine-tuning a pretrained model such an effective regularizer?',
        [
          'Pretrained features already capture general structure, so few task examples are needed',
          'Pretraining shrinks the model, so it has less capacity left to overfit the task',
          'Fine-tuning freezes every layer, so the model cannot overfit the small task',
        ],
        0,
        'Starting near a good solution limits how far fine-tuning must move, which limits overfitting to the small task dataset.',
      ],
    ],
    [
      [
        'How would you regularize an image classifier trained on 5,000 labelled images?',
        [
          'Start from a pretrained backbone and fine-tune it, possibly freezing the early layers.',
          'Use strong augmentations that preserve the label: random crops, flips, colour jitter, perhaps mixup or cutmix.',
          'Add weight decay, label smoothing and early stopping on a validation split.',
          'Consider dropout in the classifier head, and ensembling if the inference budget allows.',
        ],
        'How would you decide which layers to freeze?',
        'With very little data, or data close to the pretraining domain, freeze more and train mainly the head. With more data or a different domain, unfreeze progressively, often with smaller learning rates for earlier layers, and compare on the validation set.',
      ],
      [
        'What does label smoothing do, and when might it hurt?',
        [
          'It replaces one-hot targets with 1 − ε on the true class plus ε spread over all classes.',
          'It stops the logits from growing without bound and often improves accuracy and calibration.',
          'It can hurt knowledge distillation, because the teacher’s probabilities on wrong classes carry less information.',
          'It is the wrong tool when you need the model’s raw confidence for something else, such as detecting rare errors.',
        ],
        'How is label smoothing related to the entropy of the predictions?',
        'Training on smoothed targets equals the usual cross-entropy plus a penalty that pulls the predictions toward the uniform distribution. That raises their entropy and discourages overconfidence.',
      ],
    ],
  ),
];
