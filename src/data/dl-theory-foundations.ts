import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('dl', true);

// What networks compute, how they are trained, how gradients flow, and how to
// start them. Mapped to Understanding Deep Learning chapters 3 to 7 and 11,
// Bishop chapters 6 to 8, and the original papers.
export const foundationLessons = [
  lesson(
    'networks',
    'What a neural network computes',
    'Networks and training',
    ['udl:3.1', 'udl:3.2', 'udl:4.3', 'bishop:6', 'goodfellow:6'],
    [
      'Layers as affine maps plus nonlinearities',
      'ReLU networks as piecewise linear functions',
      'What universal approximation does and does not promise',
    ],
    'A fully connected network alternates affine maps and elementwise nonlinearities: each hidden layer computes h = a(Wx + b), and the output layer is usually affine. Without the nonlinearity, any stack of layers collapses into a single affine map, so depth would add nothing. With ReLU activations, a(z) = max(0, z), each hidden unit is on in some regions of the input and off in others, so the whole network is a continuous piecewise linear function. UDL draws these regions to show how even a shallow network builds a curve out of linear pieces joined at hinges.\n\nThe universal approximation theorem says that a network with one hidden layer and enough hidden units can approximate any continuous function on a bounded domain as closely as you like. It is an existence result. It does not say how many units are needed, which can be exponentially many, how to find the weights by training, or whether the result will generalize from finite data. Deep networks are compositions of such layers, and the questions that matter in practice, how to train them and why they generalize, are the subject of the rest of this track.',
    'A neural network is a stack of simple steps: mix the inputs with weights, then bend the result with a nonlinearity. With ReLU the bends are hinges, and enough hinges can trace almost any shape.',
    'A network with one input, three ReLU hidden units and a linear output computes y = φ₀ + Σᵢ φᵢ max(0, θᵢ₀ + θᵢ₁x). Each unit contributes a hinge at x = −θᵢ₀/θᵢ₁, so the output is a piecewise linear curve with up to three joints and four linear pieces.',
    [
      'Write each layer as an affine map followed by an activation.',
      'Remove the activations and see that the stack collapses into one affine map.',
      'With ReLU, count the hinges: each unit adds a joint where its pre-activation crosses zero.',
    ],
    'Citing the universal approximation theorem as the reason deep learning works. It guarantees that a good function exists, not that gradient descent finds it, that the network is a reasonable size, or that it generalizes.',
    [
      [
        'What does a stack of linear layers with no activation functions compute?',
        [
          'A single affine function of the input',
          'A piecewise linear function with many regions',
          'Any continuous function',
        ],
        0,
        'Composing affine maps gives another affine map, W₂(W₁x + b₁) + b₂ = (W₂W₁)x + (W₂b₁ + b₂), so the extra layers add no expressive power.',
      ],
      [
        'What does the universal approximation theorem guarantee?',
        [
          'One wide hidden layer can approximate any continuous function on a bounded domain',
          'Gradient descent will find weights that approximate any continuous function',
          'A network that can fit its training data will also generalize to new data',
        ],
        0,
        'It is an existence statement about representation. It says nothing about training, the number of units required, or generalization.',
      ],
      [
        'A ReLU network has a scalar input. What kind of function of x does it compute?',
        [
          'Continuous and piecewise linear',
          'Smooth, with continuous derivatives',
          'Piecewise constant, like a step function',
        ],
        0,
        'Every ReLU is linear on each side of zero, and compositions of continuous piecewise linear functions stay continuous and piecewise linear.',
      ],
    ],
    [
      [
        'Why do neural networks need nonlinear activation functions?',
        [
          'Without them, any number of layers collapses into one affine map, so depth adds no expressive power.',
          'Nonlinearities let the network bend the function; with ReLU it becomes piecewise linear with many regions.',
          'The choice also affects training: saturating activations such as the sigmoid shrink gradients, one reason ReLU-family activations are the default.',
        ],
        'Is ReLU itself linear?',
        'No. It is piecewise linear: linear on each side of zero, with a kink at zero. One kink per unit is enough, because many units with kinks in different places combine into complicated piecewise linear functions.',
      ],
      [
        'What does the universal approximation theorem say, and why is it not the explanation for deep learning’s success?',
        [
          'One hidden layer with enough units can approximate any continuous function on a bounded domain to any accuracy.',
          'It is an existence result: the width needed can be exponentially large, and it says nothing about finding the weights.',
          'It says nothing about generalization from finite data, which is the real puzzle.',
          'Depth, inductive biases and the behaviour of SGD are what make practical networks work.',
        ],
        'If one layer is enough in principle, why use deep networks?',
        'Because depth is far more efficient: some functions need exponentially many units in a shallow network but far fewer in a deep one, and deep networks reuse features hierarchically. In practice, deeper networks also tend to train and generalize better for the same parameter count.',
      ],
    ],
  ),
  lesson(
    'depth',
    'Why depth helps',
    'Networks and training',
    ['udl:4.5', 'udl:20.6'],
    [
      'Depth efficiency and linear regions',
      'Composition and feature reuse',
      'The costs of going deeper',
    ],
    'Composing layers multiplies expressive power rather than adding to it. Each layer of a ReLU network can fold and stretch the space produced by the one before, so the maximum number of linear regions can grow exponentially with depth but only polynomially with width for the same number of parameters. Some functions that a deep network represents compactly would need exponentially many units in a shallow one. UDL compares the two directly: for a fixed parameter budget, deep networks can create far more regions, and in practice they reach better test performance on structured data such as images and text.\n\nDepth also matches the structure of many problems: edges combine into textures, textures into parts and parts into objects, and the same intermediate features are reused by many later ones. The price is harder optimization. Gradients are products of many Jacobians, so they can vanish or explode, and very deep plain networks can even fit their training data worse than shallower ones. Residual connections, careful initialization and normalization are what made networks with dozens or hundreds of layers trainable. UDL’s chapter on why deep learning works asks whether depth is necessary at all; the honest answer is that it helps empirically, and theory explains only part of how much.',
    'Depth lets a network build ideas out of ideas. Each layer reuses what the previous one found, which is far cheaper than computing everything in one enormous layer.',
    'Fold a sheet of paper in half three times and make one cut: a single cut produces many separate pieces. A deep ReLU network does something similar, folding the input space layer by layer, so a modest number of units carves the input into a huge number of linear regions.',
    [
      'Fix a parameter budget and compare a wide, shallow network with a narrow, deep one.',
      'Count what each can represent: regions can grow exponentially with depth but only polynomially with width.',
      'Weigh the cost: deeper networks need residual connections, good initialization and normalization to train.',
    ],
    'Assuming deeper is always better. Without residual connections and normalization, adding layers to a plain network can raise the training error, which is a failure of optimization, not overfitting.',
    [
      [
        'For a fixed number of parameters, how can the maximum number of linear regions of a ReLU network grow?',
        [
          'Exponentially with depth, polynomially with width',
          'Polynomially with depth, exponentially with width',
          'Linearly with depth, and linearly with width',
        ],
        0,
        'Each layer can fold the regions created by the earlier layers, so their count compounds with depth, while widening a layer adds regions more slowly.',
      ],
      [
        'A 56-layer plain network has higher training error than a 20-layer one. What does that indicate?',
        [
          'An optimization failure, since the deeper network could copy the shallower one',
          'Overfitting, because the deeper network has many more parameters to fit noise',
          'Too little training data for a network of that depth to learn from',
        ],
        0,
        'The deeper network could copy the shallow one and make its extra layers identities, so a higher training error means the optimizer failed to find such a solution. This degradation problem motivated residual networks.',
      ],
      [
        'Which statement about depth is best supported?',
        [
          'Depth often helps per parameter in practice, though theory explains it only partly',
          'Depth is required for universal approximation, which shallow networks lack',
          'Depth adds computation but no expressive power beyond a wide shallow network',
        ],
        0,
        'One hidden layer is already universal, so depth is about efficiency and inductive bias. Its benefits are clear empirically, while the theory is still incomplete.',
      ],
    ],
    [
      [
        'Why use deep networks instead of one very wide layer?',
        [
          'Depth is parameter-efficient: some functions need exponentially many units if the network is shallow.',
          'Composition gives hierarchical, reusable features, matching the structure of images, audio and text.',
          'Empirically, deeper networks generalize better for the same parameter count on such data.',
          'Mention the cost: harder optimization, addressed by residual connections, initialization and normalization.',
        ],
        'Is there a point where adding depth hurts?',
        'Yes. Without residual connections, very deep plain networks become harder to optimize and can have higher training error. Even with them, returns diminish, and latency grows because layers run one after another, so depth and width are balanced in practice.',
      ],
      [
        'What is the degradation problem, and how did residual networks address it?',
        [
          'Deeper plain networks can have higher training error than shallower ones, so it is not overfitting.',
          'A deeper network could represent the shallower one by making its extra layers identities, so the optimizer is failing to find that solution.',
          'Residual blocks compute x + F(x), which makes the identity the default and gives gradients a direct path.',
        ],
        'Why is the identity hard for a plain layer to learn?',
        'A plain layer must set its weights so that a(Wx + b) ≈ x, which nonlinear layers do poorly, especially ReLU layers that discard negative values. A residual block only needs F(x) ≈ 0, which small weights already give.',
      ],
    ],
  ),
  lesson(
    'losses',
    'Loss functions from maximum likelihood',
    'Networks and training',
    ['udl:5.1', 'udl:5.2', 'udl:5.7'],
    [
      'The network as a predictor of distribution parameters',
      'Squared error and cross-entropy as negative log-likelihoods',
      'Choosing a loss for the type of output',
    ],
    'UDL derives loss functions from one recipe. Treat the network’s output as the parameters of a probability distribution over the target: the mean of a Gaussian for regression, the probability of a Bernoulli for binary labels, the class probabilities of a categorical distribution for classification. Training then maximizes the likelihood of the observed targets, which is the same as minimizing the negative log-likelihood summed over the data. Logs turn products over examples into sums and keep the numbers in a range computers handle well.\n\nThis recipe produces the familiar losses. A Gaussian with fixed variance gives squared error, a Bernoulli with a sigmoid gives binary cross-entropy, and a categorical with a softmax gives multiclass cross-entropy, which equals the cross-entropy between the labels and the model’s predictions, hence the name. The view also says what to do when the default does not fit: predict the variance as well when the noise varies with the input, use a heavier-tailed distribution for robustness to outliers, or use a mixture for targets with several plausible values. It also explains why squared error is a poor choice for classification: it does not match the Bernoulli or categorical likelihood, and through a sigmoid its gradient vanishes when the model is confidently wrong.',
    'Decide what kind of randomness the target has, let the network predict that distribution’s parameters, and make the observed data as probable as possible. The usual losses fall out of that one idea.',
    'For a binary label y and network output z, the model predicts p = σ(z). The negative log-likelihood is −[y log p + (1 − y) log(1 − p)], binary cross-entropy, and its gradient with respect to z is p − y. A confidently wrong prediction, p ≈ 1 when y = 0, gets a large and useful gradient, whereas squared error through the sigmoid, with gradient 2(p − y)p(1 − p), would give it almost none.',
    [
      'Pick a distribution that fits the target: Gaussian, Bernoulli, categorical, or something richer.',
      'Let the network output that distribution’s parameters, through a sigmoid or softmax where they must be constrained.',
      'Minimize the summed negative log-likelihood; at test time, report the distribution or its most likely value.',
    ],
    'Using squared error on sigmoid outputs for classification. It does not correspond to the Bernoulli likelihood, and its gradient vanishes exactly when the model is confidently wrong, so learning stalls.',
    [
      [
        'Squared-error loss corresponds to maximum likelihood under which assumption?',
        [
          'Gaussian noise with constant variance',
          'Laplace noise with constant scale',
          'Gaussian noise whose variance grows with the target',
        ],
        0,
        'The negative log of a Gaussian density with fixed variance is the squared error divided by 2σ², plus a constant.',
      ],
      [
        'Why is multiclass cross-entropy called cross-entropy?',
        [
          'It is the cross-entropy between the label distribution and the model’s prediction',
          'It measures the entropy of the model’s predictions across the classes',
          'It crosses the entropies of the inputs and the outputs of the network',
        ],
        0,
        'Averaging −log q(true class) over the data gives H(p_data, q). Minimizing it minimizes KL(p_data ‖ q), since the entropy of the data is fixed.',
      ],
      [
        'The noise in a regression target grows with x. What does the maximum-likelihood recipe suggest?',
        [
          'Predict the variance as well, and minimize the Gaussian negative log-likelihood',
          'Switch to cross-entropy, which handles noise that changes with the input',
          'Keep squared error but drop the examples with the largest residuals',
        ],
        0,
        'Predicting both the mean and the variance gives a heteroscedastic model: each error is weighted by its predicted variance, and the log term stops the variances from growing without limit.',
      ],
    ],
    [
      [
        'Why do we use cross-entropy instead of squared error for classification?',
        [
          'Cross-entropy is the negative log-likelihood of a categorical or Bernoulli model, so it is the principled choice.',
          'With softmax or sigmoid outputs its gradient with respect to the logits is p − y, which is large when the model is confidently wrong.',
          'Squared error through a sigmoid has gradient (p − y)p(1 − p) up to a factor, which vanishes for confident mistakes and slows learning.',
          'Cross-entropy strongly penalizes low probability on the true class, which encourages calibrated probabilities.',
        ],
        'What happens to cross-entropy if the model gives the true class probability 0?',
        'The loss is infinite, because −log 0 = ∞. That is why implementations work with logits and log-softmax, and why techniques such as label smoothing keep predicted probabilities away from exactly 0 and 1.',
      ],
      [
        'How would you design a loss for a new kind of output, such as counts or a value that must be positive?',
        [
          'Pick a likelihood that matches the target, such as Poisson for counts or a log-normal or gamma distribution for positive values.',
          'Have the network predict its parameters, constrained by a suitable output function such as exp or softplus.',
          'Minimize the negative log-likelihood of the observed targets.',
          'Check that the predicted distributions are calibrated, not just that the means are accurate.',
        ],
        'And for a target with two plausible values, such as a car that may turn left or right?',
        'A single Gaussian would predict the average, which may be neither turn. Use a mixture density network that outputs mixture weights, means and variances, or discretize the target and predict a categorical distribution.',
      ],
    ],
  ),
  lesson(
    'training',
    'Training: SGD, Adam and hyperparameters',
    'Networks and training',
    ['udl:6.2', 'udl:6.4', 'udl:6.5', 'goodfellow:8'],
    [
      'Why minibatch SGD works for deep networks',
      'Adam’s per-parameter step sizes',
      'The hyperparameters that matter most',
    ],
    'Deep networks are trained by minibatch stochastic gradient descent and its variants. A minibatch gradient is an unbiased estimate of the full gradient at a fraction of the cost, and its noise is not purely harmful: it helps the optimizer leave poor regions and, as the generalization module discusses, influences which solution is found. Momentum averages gradients over steps to damp oscillation. Adam also divides each parameter’s step by a running estimate of its gradient’s size, which makes it robust when different parameters’ gradients differ by orders of magnitude, as embeddings and attention weights often do.\n\nThe learning rate is the most important hyperparameter, followed by its schedule, the batch size and the optimizer’s own constants. Modern recipes often warm the learning rate up over the first steps, then decay it with a cosine or linear schedule. Warm-up helps Adam because its second-moment estimates are noisy at first, and it helps architectures whose early gradients are large. Batch size trades the noise of each step against throughput: within a range, doubling the batch allows roughly doubling the learning rate, but beyond a critical batch size the gains fade. Goodfellow’s chapter on optimization catalogues the classical difficulties: ill-conditioning, saddle points, plateaus and cliffs.',
    'Training is many small, noisy steps downhill. The learning rate decides how big each step is, and getting it right matters more than almost any other choice.',
    'A transformer recipe might warm the learning rate up linearly from 0 to 3 × 10⁻⁴ over the first 2,000 steps, then decay it with a cosine to 10% of the peak. Without the warm-up, the first updates, taken with unreliable Adam statistics and large early gradients, can push the model into a bad region it never recovers from.',
    [
      'Start from a known-good optimizer: usually AdamW for transformers, or SGD with momentum for many vision models.',
      'Tune the learning rate first, on a log scale, with warm-up and a decay schedule.',
      'Adjust the batch size for throughput, and rescale the learning rate when you change it.',
    ],
    'Tuning many hyperparameters at once on single runs. The learning rate interacts with the batch size, schedule and weight decay, so change one thing at a time and compare against a baseline with the same budget.',
    [
      [
        'Which hyperparameter usually has the largest effect on whether a deep network trains well?',
        ['The learning rate', 'The random seed', 'The number of output classes'],
        0,
        'Too high and training diverges or settles badly; too low and it barely moves. Most tuning effort goes into the learning rate and its schedule.',
      ],
      [
        'Why is learning-rate warm-up commonly used with Adam?',
        [
          'Early moment estimates are noisy and gradients can be large, so full steps are risky',
          'Adam’s bias correction only works once the learning rate reaches its peak',
          'Warm-up lets the weights grow to their final scale before training starts',
        ],
        0,
        'Small early steps let the moment estimates settle and the network leave its unstable initial phase before full-size updates begin.',
      ],
      [
        'What usually happens as the batch size grows far beyond a critical value?',
        [
          'Each extra example per batch speeds training up less and less',
          'Training gets faster in proportion to the batch size',
          'The gradient estimate becomes biased toward the largest examples',
        ],
        0,
        'Larger batches reduce gradient noise, but once the noise is small, more examples per step barely improve each update, so the number of steps needed stops falling.',
      ],
    ],
    [
      [
        'When would you choose Adam over SGD with momentum, and what are the trade-offs?',
        [
          'Adam adapts the step size per parameter, so it copes with badly scaled gradients and needs less tuning; it is the standard for transformers.',
          'SGD with momentum keeps less optimizer state, and for some vision models a tuned version generalizes as well or better.',
          'Adam keeps two moment estimates per parameter, so its optimizer state is twice the size of the parameters.',
          'Use AdamW for weight decay that is decoupled from the adaptive scaling.',
        ],
        'Why might Adam generalize worse in some settings?',
        'One explanation is that adaptive methods can converge to different, sometimes sharper solutions, and that an L2 penalty interacts badly with the adaptive scaling, which AdamW fixes. In practice, tuning the learning rate, schedule and weight decay often closes the gap, so it depends on the task.',
      ],
      [
        'Your training loss spikes or diverges early in training. What do you check?',
        [
          'Lower the learning rate, or add or lengthen the warm-up.',
          'Look for exploding gradients: log the gradient norm and add clipping.',
          'Check the initialization and where the normalization layers sit, for example pre-norm in transformers.',
          'Rule out data problems and numerical issues such as fp16 overflow or a log of zero.',
        ],
        'The loss is stable but plateaus well above what you expect. What next?',
        'Check that the model can overfit a tiny subset; if it cannot, there is a bug or too little capacity. If it can, try a higher learning rate or a better schedule, check the data and labels, and only then consider a larger model or more data.',
      ],
    ],
  ),
  lesson(
    'backprop',
    'Backpropagation: the chain rule on a graph',
    'Backpropagation',
    ['udl:7.2', 'udl:7.4', 'bishop:8'],
    [
      'The forward and backward passes',
      'Local derivatives and upstream gradients',
      'Why the cost is a small multiple of the forward pass',
    ],
    'Backpropagation computes the gradient of a scalar loss with respect to every parameter by applying the chain rule backwards through the computation. The forward pass evaluates each layer and stores what the backward pass will need: inputs, pre-activations and activations. The backward pass starts from ∂L/∂L = 1 at the loss and, layer by layer, multiplies the incoming gradient by each operation’s local derivative. For a linear layer h = Wx, the weight gradient is the outer product of the upstream gradient and the stored input, and the gradient sent further back is Wᵀ times the upstream gradient. A ReLU passes the upstream gradient only where its input was positive.\n\nUDL works through a toy example before stating the general algorithm, and Bishop’s chapter on backpropagation covers both the evaluation of gradients and automatic differentiation. The key fact is efficiency: one backward pass costs about two to three times a forward pass, however many parameters there are, because each intermediate result is computed once and reused by everything that depends on it. Gradients that reach the same value along several paths are added. Finite-difference checks remain the standard way to test a hand-written backward pass.',
    'Backpropagation passes blame backwards. Each operation receives how much the loss cares about its output, and works out how much the loss cares about each of its inputs.',
    'For y = w₂·relu(w₁x) with x = 2, w₁ = 1.5 and w₂ = −1, the forward pass gives z = 3, h = 3 and y = −3. For L = y², ∂L/∂y = −6. Going back, ∂L/∂w₂ = −6·h = −18 and ∂L/∂h = −6·w₂ = 6. The ReLU is active, so ∂L/∂z = 6, and ∂L/∂w₁ = 6·x = 12.',
    [
      'Run the forward pass and keep every value a local derivative will need.',
      'Start from gradient 1 at the loss and visit the operations in reverse order.',
      'At each one, multiply the upstream gradient by the local derivative, and add gradients that meet at the same value.',
    ],
    'Thinking that backpropagation is a training algorithm. It only computes gradients; the optimizer, such as SGD or Adam, decides what to do with them.',
    [
      [
        'What must the forward pass store for the backward pass?',
        [
          'The intermediate values local derivatives need, such as inputs and pre-activations',
          'Only the final loss value, since every gradient can be traced back from it',
          'The gradient of every weight, computed alongside the forward sweep and saved',
        ],
        0,
        'A linear layer’s weight gradient needs its input, and an activation’s derivative needs its pre-activation, so these are kept from the forward pass.',
      ],
      [
        'Roughly how does the cost of a backward pass compare with that of a forward pass?',
        [
          'A small constant multiple, about two to three times',
          'The forward cost times the number of parameters',
          'One forward pass per parameter',
        ],
        0,
        'Reverse mode computes every partial derivative of one scalar output in a single sweep, reusing shared intermediate results.',
      ],
      [
        'For a linear layer h = Wx with upstream gradient g = ∂L/∂h, what is ∂L/∂W?',
        ['The outer product g xᵀ', 'The product Wᵀg', 'The elementwise product g ⊙ x'],
        0,
        'Each weight Wᵢⱼ connects xⱼ to hᵢ, so its gradient is gᵢxⱼ. Wᵀg is the gradient sent back to x.',
      ],
    ],
    [
      [
        'Explain backpropagation for a two-layer MLP, as you would on a whiteboard.',
        [
          'Forward: z = W₁x + b₁, h = relu(z), y = W₂h + b₂, then the loss L(y); keep x, z and h.',
          'Backward: start with ∂L/∂y, then ∂L/∂W₂ = (∂L/∂y)hᵀ and ∂L/∂h = W₂ᵀ(∂L/∂y).',
          'Through the ReLU: ∂L/∂z is ∂L/∂h masked to where z > 0; then ∂L/∂W₁ = (∂L/∂z)xᵀ.',
          'Bias gradients equal the upstream gradients, summed over the batch.',
        ],
        'How would you check your implementation?',
        'Compare each analytic gradient with central finite differences on a tiny random example, using a loss such as sum(G * output) so the upstream gradient is known. In double precision, a relative error around 1e-7 means the formulas are right.',
      ],
      [
        'Why is backpropagation so much cheaper than computing each derivative separately?',
        [
          'A network has one scalar loss and many parameters, exactly the case reverse mode handles in one pass.',
          'Each intermediate result is computed once and reused along every path through it.',
          'Finite differences would need two forward passes per parameter, billions of passes for a large model.',
          'The cost is memory: activations must be stored for the backward pass.',
        ],
        'When would forward-mode differentiation be the better choice?',
        'When there are few inputs and many outputs, such as a Jacobian–vector product or the sensitivity of many outputs to one parameter. Forward mode costs one pass per input direction, reverse mode one pass per output.',
      ],
    ],
  ),
  lesson(
    'autodiff',
    'Automatic differentiation and memory',
    'Backpropagation',
    ['training-papers:autodiff', 'training-papers:checkpointing'],
    [
      'Forward mode and reverse mode',
      'Why activation memory dominates training',
      'Gradient checkpointing and stop-gradient',
    ],
    'Automatic differentiation computes exact derivatives of a program by applying the chain rule to each elementary operation it executes. Baydin and colleagues’ survey separates it from symbolic differentiation, which manipulates formulas and can produce huge expressions, and from numerical differentiation, which is approximate. Forward mode carries derivatives along with the values from the inputs, giving one Jacobian–vector product per pass. Reverse mode records the computation and sweeps back from the output, giving one vector–Jacobian product, and so the whole gradient of a scalar loss, per pass. Frameworks such as PyTorch and JAX use reverse mode, recording operations as the forward pass runs.\n\nThe price of reverse mode is memory. Every activation that a local derivative needs must be kept until the backward pass reaches it, so activation memory grows with depth, batch size and sequence length, and often exceeds the memory for the weights. Gradient checkpointing, analysed by Chen and colleagues, keeps only some activations and recomputes the rest during the backward pass; storing a checkpoint every √n layers cuts memory to about O(√n) for one extra forward pass. Operations such as detach or stop_gradient deliberately cut the graph and treat a value as a constant, which is how frozen layers, target networks and straight-through estimators are built.',
    'The framework records what you computed so it can replay it backwards. The record costs memory, and checkpointing trades some recomputation to save it.',
    'A 48-layer model runs out of memory at batch size 32. With a checkpoint every 7 layers, the backward pass recomputes each segment’s activations from its checkpoint, so only about 7 checkpoints and one segment’s activations are held at a time. Each step is roughly 30% slower because of the extra forward computation, but the batch now fits.',
    [
      'Recognize the shape of the problem: one scalar output and many parameters favour reverse mode.',
      'Estimate memory: activations scale with layers × batch size × sequence length × width.',
      'If it does not fit, checkpoint segments, use mixed precision, or use smaller batches with gradient accumulation.',
    ],
    'Keeping the graph alive by accident, for example by adding up loss tensors across steps for logging. Each step’s graph is then never freed and memory grows until the program crashes; log loss.item() or a detached value instead.',
    [
      [
        'What does one reverse-mode pass compute?',
        [
          'A vector–Jacobian product: the full gradient of a scalar output',
          'A Jacobian–vector product: one directional derivative of every output',
          'The full Hessian of the loss with respect to every parameter',
        ],
        0,
        'Seeding the output with 1 and sweeping back gives the gradient with respect to every input at once.',
      ],
      [
        'What does gradient checkpointing trade?',
        [
          'Extra computation in the backward pass for less activation memory',
          'Lower numerical precision in the gradients for faster training',
          'Extra parameter memory for saved copies of the optimizer state',
        ],
        0,
        'Discarded activations are recomputed from stored checkpoints when needed, so memory falls at the cost of about one extra forward pass.',
      ],
      [
        'What does detach, or stop_gradient, do to a value?',
        [
          'Treats it as a constant, so no gradient flows back through it',
          'Removes it from the forward pass, so later layers do not use it',
          'Freezes its value for the rest of training, like a fixed parameter',
        ],
        0,
        'The value is still used in the forward computation, but the graph is cut there, which is how frozen targets and straight-through tricks work.',
      ],
    ],
    [
      [
        'Your model trains at batch size 8 but runs out of GPU memory at 32. What are your options?',
        [
          'Recognize that activation memory scales with batch size, sequence length and depth.',
          'Use gradient accumulation: add up the gradients of several small batches before one optimizer step.',
          'Use activation checkpointing, recomputing activations instead of storing them.',
          'Use mixed precision such as bf16, and for very large models shard the optimizer state and parameters across devices.',
        ],
        'Is gradient accumulation exactly equivalent to a larger batch?',
        'For the gradient, yes, if the loss is averaged correctly over the whole effective batch. It is not equivalent for layers that use batch statistics, such as batch normalization, which only see each small batch, and it takes more wall-clock time per step.',
      ],
      [
        'What is the difference between forward-mode and reverse-mode automatic differentiation?',
        [
          'Forward mode propagates derivatives along with values, computing a Jacobian–vector product per pass.',
          'Reverse mode records the computation and sweeps back, computing a vector–Jacobian product per pass.',
          'For f from ℝⁿ to ℝ, reverse mode needs one pass and forward mode n passes.',
          'Reverse mode needs memory to store the intermediate values.',
        ],
        'How would you compute a Hessian–vector product efficiently?',
        'Differentiate the gradient in the direction v: apply forward mode to the gradient computation, or reverse mode to the scalar ∇L · v. Either costs a small multiple of one gradient evaluation and never forms the Hessian.',
      ],
    ],
  ),
  lesson(
    'vanishing',
    'Vanishing and exploding gradients',
    'Backpropagation',
    ['training-papers:pascanu', 'udl:7.5'],
    [
      'Gradients as products of Jacobians',
      'Saturating activations and depth',
      'Clipping, gating and other remedies',
    ],
    'The gradient that reaches an early layer is a product of one Jacobian for every later layer. If those Jacobians tend to shrink vectors, the product decays exponentially with depth and early layers barely learn: vanishing gradients. If they tend to stretch vectors, it grows exponentially: exploding gradients, which show up as loss spikes and NaNs. Saturating activations make vanishing worse. The sigmoid’s derivative is at most 1/4, so each sigmoid layer shrinks the gradient by at least a factor of four before the weights are even considered. ReLU’s derivative of 1 on its active side is one reason it replaced the sigmoid and tanh in hidden layers.\n\nRecurrent networks face the problem in its purest form, because the same weight matrix is applied at every time step, so its largest singular value decides whether gradients through time vanish or explode. Pascanu, Mikolov and Bengio analysed this and proposed gradient norm clipping for the exploding case: rescale the gradient whenever its norm exceeds a threshold, which keeps its direction and bounds the step. Vanishing gradients are handled structurally instead: gated units such as LSTMs and GRUs, residual connections, careful initialization and normalization all keep the per-layer Jacobians closer to norm-preserving.',
    'Multiply many numbers slightly below 1 and you get almost 0; multiply many slightly above 1 and you get something huge. Gradients through deep networks are exactly such products.',
    'If each of 50 layers scales the gradient’s norm by 0.9, the first layer receives 0.9⁵⁰ ≈ 0.005 of it; at 1.1 per layer, it receives 1.1⁵⁰ ≈ 117 times as much. Small per-layer effects compound into vanishing or exploding gradients.',
    [
      'Log the gradient norm of each layer during training.',
      'Norms that shrink toward the input suggest vanishing; spikes and NaNs suggest exploding.',
      'Fix the cause: residual connections, better initialization, normalization, non-saturating activations, and clipping for spikes.',
    ],
    'Treating gradient clipping as a fix for vanishing gradients. Clipping only caps gradients that are too large; it does nothing for gradients that are too small.',
    [
      [
        'What is the largest value of the sigmoid function’s derivative?',
        ['1/4', '1', '1/2'],
        0,
        'σ′(z) = σ(z)(1 − σ(z)), which peaks at z = 0 with value 0.5 × 0.5 = 0.25, so every sigmoid layer shrinks the gradient.',
      ],
      [
        'What does gradient norm clipping do?',
        [
          'Rescales the gradient when its norm exceeds a threshold, keeping its direction',
          'Caps each gradient component at the threshold, leaving the rest unchanged',
          'Limits every weight to a fixed range after each optimizer update',
        ],
        0,
        'Clipping bounds the size of an update during a gradient spike without changing the direction it points in.',
      ],
      [
        'Why are recurrent networks especially prone to vanishing and exploding gradients?',
        [
          'The same weight matrix is multiplied in at every time step',
          'Their activations are linear, so nothing limits the signal',
          'They are trained with much larger learning rates than other networks',
        ],
        0,
        'Backpropagating through T steps multiplies roughly T copies of the same Jacobian, so a largest singular value below or above 1 compounds over time.',
      ],
    ],
    [
      [
        'What causes vanishing gradients, and how do modern architectures avoid them?',
        [
          'Gradients are products of per-layer Jacobians, and norms below 1 compound toward zero with depth.',
          'Saturating activations such as the sigmoid, with a derivative of at most 1/4, and tanh make it worse.',
          'Remedies: ReLU-family activations, residual connections, variance-preserving initialization, normalization, and gating in recurrent networks.',
        ],
        'How would you diagnose it in a training run?',
        'Log per-layer gradient norms, or the ratio of each update’s size to its weights’ size, during training. If the earliest layers have norms orders of magnitude smaller and their weights barely change while later layers learn, gradients are vanishing.',
      ],
      [
        'How do you handle exploding gradients?',
        [
          'Recognize the symptoms: sudden loss spikes, NaNs and very large gradient norms.',
          'Clip the global gradient norm to a threshold, which keeps the direction of the update.',
          'Lower the learning rate or add warm-up.',
          'Fix the cause: the initialization scale, where normalization sits, or numerical issues in mixed precision.',
        ],
        'Should you clip each parameter separately or by the global norm?',
        'Usually by the global norm across all parameters, which preserves the update’s direction. Clipping each element or tensor separately changes the direction and can bias training.',
      ],
    ],
  ),
  lesson(
    'residual',
    'Residual connections and gradient flow',
    'Backpropagation',
    ['udl:11.2', 'udl:11.6', 'training-papers:resnet'],
    [
      'The residual block x + F(x)',
      'Why gradients flow through identity paths',
      'Residual networks as ensembles of paths',
    ],
    'A residual block computes x + F(x): the input is carried forward unchanged, and the block learns only a correction to it. He and colleagues introduced the idea to solve the degradation problem, in which deeper plain networks trained worse than shallower ones, and residual networks with over 150 layers then won the 2015 ImageNet competition. The same pattern now runs through almost every deep architecture, including every transformer layer. A residual block can represent the identity simply by making F output zero, so adding blocks rarely hurts.\n\nThe backward pass explains much of the benefit. The derivative of x + F(x) with respect to x is I + ∂F/∂x, so gradients reach early layers along the identity path without being multiplied by every later layer’s weights. UDL describes a second view: unrolling a stack of residual blocks gives a sum over exponentially many paths of different lengths, so the network behaves somewhat like an ensemble of shallower networks, with much of the useful gradient travelling along relatively short paths. UDL also shows the cost: adding each block’s output to its input increases the variance of the activations with depth, which is why residual networks are paired with normalization or scaled initialization.',
    'A residual block says: keep what you had, and add a small improvement. Because the original signal always passes straight through, both information and gradients have an easy road.',
    'With three residual blocks, each block adds its output to a running sum: y₁ = x + F₁(x), y₂ = y₁ + F₂(y₁), y₃ = y₂ + F₃(y₂). Expanding the composition gives 2³ = 8 paths from input to output, from the identity alone to the path through all three blocks, so even a deep residual network contains many short paths.',
    [
      'Write the block as y = x + F(x), where F is a few layers.',
      'Differentiate: ∂y/∂x = I + ∂F/∂x, so the identity term carries gradient past F.',
      'Watch the variance: each addition grows it, so use normalization or make F start small.',
    ],
    'Assuming residual connections remove the need for normalization or careful initialization. Without them, the summed activations grow with depth and training becomes unstable.',
    [
      [
        'What is the Jacobian of a residual block y = x + F(x) with respect to x?',
        ['I + ∂F/∂x', '∂F/∂x', 'I − ∂F/∂x'],
        0,
        'The identity term passes the upstream gradient straight through, in addition to whatever flows through F.',
      ],
      [
        'What problem did residual networks originally solve?',
        [
          'Deeper plain networks had higher training error than shallower ones',
          'Deeper networks overfit small datasets more than shallow ones did',
          'Deeper convolutional networks were too slow to evaluate at test time',
        ],
        0,
        'The degradation problem was an optimization failure. Making the identity the default let much deeper networks train well.',
      ],
      [
        'How does the ensemble view describe a deep residual network?',
        [
          'As a sum over many paths of different lengths, with most gradient on shorter ones',
          'As one long chain, in which every block must work for the output to be useful',
          'As a shallow network with very wide layers that behaves like a kernel method',
        ],
        0,
        'Unrolling the blocks gives exponentially many input-to-output paths, which helps explain why removing a single block from a trained ResNet often hurts only a little.',
      ],
    ],
    [
      [
        'Why do residual connections help train deep networks?',
        [
          'A block learns a correction F(x) on top of x, so the identity is the default and easy to represent.',
          'Backward, ∂y/∂x = I + ∂F/∂x, so gradients reach early layers without passing through every weight matrix.',
          'The network contains many short paths and behaves partly like an ensemble.',
          'They need normalization or scaled initialization, because activation variance grows with each block.',
        ],
        'Where do residual connections appear in a transformer?',
        'Around both sublayers of every layer: x + Attention(Norm(x)), then x + MLP(Norm(x)) in the common pre-norm layout. This residual stream carries information through the whole stack, and each sublayer reads from it and writes to it.',
      ],
      [
        'What would happen if you removed one block from a trained 100-block ResNet? Compare that with a plain network.',
        [
          'The ResNet usually degrades only slightly, because many paths bypass any single block.',
          'A plain network usually fails badly, since every input must pass through every layer.',
          'This supports the view of residual networks as ensembles of paths of different lengths.',
        ],
        'Does that mean the deep layers are useless?',
        'No. Removing more and more blocks hurts progressively, and the full network performs best. It shows that the computation is distributed and robust, with later blocks often refining the representation rather than transforming it completely.',
      ],
    ],
  ),
  lesson(
    'symmetry',
    'Why initialization matters: symmetry and scale',
    'Initialization',
    ['udl:7.5', 'bishop:7'],
    [
      'Breaking the symmetry between units',
      'The scale of the signal through depth',
      'Biases and the output layer',
    ],
    'If every weight starts at the same value, every hidden unit in a layer computes the same function and receives the same gradient, so the units stay identical forever and the layer behaves like a single unit. Random initialization breaks this symmetry. Biases are different: they can start at zero, because the random weights already make the units differ, although some recipes use a small positive bias for ReLU units, or set the output bias to match the class frequencies.\n\nThe scale of the random weights matters as much as their randomness. Each layer multiplies the activations by a weight matrix, so if the weights are too small the activations, and the gradients flowing back, shrink exponentially with depth; if they are too large, both grow exponentially, and saturating units stop passing gradient. UDL traces the variance of the pre-activations forward, and of the gradients backward, through a ReLU network and shows that both stay stable only for one particular variance of the weights. Getting this right does not make training perfect, but getting it wrong can make a deep network untrainable before the first step.',
    'Start every weight at the same value and the network has only one idea per layer. Start them too small or too big and the signal fades or blows up on its way through the layers.',
    'A three-layer MLP whose weights all start at 0.1 computes identical hidden units. After training, every row of its first weight matrix is still identical, because each row received exactly the same updates. The same network started from small random weights learns a different feature in each unit.',
    [
      'Draw the weights randomly, so units start different and learn different features.',
      'Set the variance so activations and gradients keep a stable scale from layer to layer.',
      'Start biases at zero unless there is a reason not to, such as matching the output to the class frequencies.',
    ],
    'Initializing all weights to zero. Every unit then computes and learns the same thing, and in a ReLU network with zero weights the hidden layers receive no gradient at all.',
    [
      [
        'Why can’t all the weights in a layer start at the same value?',
        [
          'Every unit would compute and learn the same thing, so the units would never differ',
          'The weights would grow without bound, since every update is identical',
          'The activations would explode, since equal weights add up coherently',
        ],
        0,
        'Identical units stay identical under gradient descent, so the layer’s width is wasted. Random initialization breaks this symmetry.',
      ],
      [
        'Is it fine to initialize biases to zero?',
        [
          'Usually yes, because the random weights already break the symmetry',
          'No, biases must be random as well, or the units stay identical',
          'Only with sigmoid units; ReLU units need positive biases to train',
        ],
        0,
        'Units differ because their weights differ, so zero biases create no symmetry. Special cases, such as an output bias set to the log of the class frequencies, are refinements.',
      ],
      [
        'What happens to the activations of a deep network whose weights are initialized too small?',
        [
          'They shrink exponentially with depth, and so do the gradients',
          'They grow exponentially with depth, while the gradients shrink',
          'Nothing lasting, because normalizing the inputs restores the scale',
        ],
        0,
        'Each layer scales the signal by roughly the same factor, so a factor below one compounds toward zero across many layers, in both the forward and backward passes.',
      ],
    ],
    [
      [
        'What happens if you initialize all the weights of a neural network to zero?',
        [
          'All hidden units in a layer compute the same output and get the same gradient, so they stay identical: the symmetry is never broken.',
          'With ReLU and zero weights, the hidden layers receive zero gradient, so they do not learn.',
          'Only the output layer’s bias, and perhaps its weights, would learn anything.',
          'Random initialization with a well-chosen variance fixes this.',
        ],
        'Would initializing all the weights to the same non-zero constant work?',
        'No. The units would no longer be zero, but they would still be identical to each other, so they would get identical updates and stay identical. The randomness, not the non-zero value, is what breaks the symmetry.',
      ],
      [
        'Why does the scale of the initial weights matter in a deep network?',
        [
          'Each layer multiplies the signal, and a per-layer factor away from 1 compounds exponentially with depth.',
          'Too small and activations and gradients vanish; too large and they explode, or saturating units stop passing gradient.',
          'Variance-preserving schemes such as Glorot and He choose the variance from the fan-in or fan-out.',
          'Normalization and residual connections reduce the sensitivity but do not remove it.',
        ],
        'How would you notice a bad initialization before training?',
        'Run one forward and backward pass on a batch and log the mean and standard deviation of each layer’s activations and gradient norms. They should stay roughly constant across layers; a steady decay or growth points to the wrong scale.',
      ],
    ],
  ),
  lesson(
    'xavier-he',
    'Variance-preserving initialization: Glorot and He',
    'Initialization',
    ['udl:7.5', 'training-papers:glorot', 'training-papers:he-init'],
    ['Variance through one layer', 'Glorot (Xavier) initialization', 'He initialization for ReLU'],
    'For a layer z = Wx with n_in inputs, independent zero-mean weights of variance σ² and inputs with mean square v, each pre-activation has variance n_in·σ²·v. Keeping that constant from layer to layer needs σ² = 1/n_in, LeCun’s rule for units that behave linearly near zero. The backward pass multiplies by Wᵀ instead, so keeping the gradient variance constant needs σ² = 1/n_out. Glorot and Bengio studied how saturation and poor scaling stalled the training of deep networks and proposed a compromise, σ² = 2/(n_in + n_out), often written as a uniform distribution on ±√(6/(n_in + n_out)).\n\nReLU zeroes about half of its inputs, which halves the mean square it passes on, so He and colleagues doubled the variance: σ² = 2/n_in. With it they trained a 30-layer rectifier network from scratch that did not converge with the Glorot rule. UDL derives the same factor of two by tracking the expected squared activation through a ReLU layer. These rules assume independent weights and roughly symmetric pre-activations. Frameworks apply them by default, so in practice the decision is which fan to use and which activation to compute the gain for.',
    'Each weight adds a little variance, and with n inputs you add n of them, so divide by n to keep the total the same. Double it for ReLU, which throws half of the signal away.',
    'A ReLU layer with 512 inputs gets weights with standard deviation √(2/512) = 0.0625 under He initialization. The Glorot rule with 512 outputs gives σ = √(2/1024) ≈ 0.044, about 30% smaller. In a ReLU network that shortfall halves the activations’ mean square at every layer, so after 30 layers their scale has shrunk by a factor of about 2¹⁵.',
    [
      'Compute the fan-in n_in, and the fan-out n_out if you balance the forward and backward passes.',
      'Choose the variance: 1/n_in for linear-like units, 2/(n_in + n_out) for Glorot, 2/n_in for ReLU.',
      'Check that activation and gradient statistics stay stable across layers.',
    ],
    'Using Glorot initialization in a deep ReLU network. It ignores that ReLU discards half of the variance, so the signal halves at every layer and a deep network may not train.',
    [
      [
        'A layer has 256 inputs and ReLU activations. What weight variance does He initialization use?',
        ['2/256', '1/256', '2/(256 + n_out)'],
        0,
        'He initialization sets σ² = 2/n_in, compensating for ReLU zeroing about half of the pre-activations.',
      ],
      [
        'Why does Glorot initialization combine the fan-in and the fan-out?',
        [
          'Forward variance needs 1/n_in and backward variance 1/n_out, so it compromises',
          'Using both keeps the weights positive, which sigmoid units need',
          'Its derivation assumes ReLU units, which halve both directions',
        ],
        0,
        'The forward pass sums over inputs and the backward pass over outputs. When the two differ, 2/(n_in + n_out) balances them.',
      ],
      [
        'Why does ReLU need twice the weight variance of a linear unit?',
        [
          'It zeroes about half of its inputs, halving the mean square it passes on',
          'Its outputs are always positive, which doubles their variance',
          'It is not smooth at zero, so it needs larger weights to train',
        ],
        0,
        'For pre-activations symmetric around zero, E[relu(z)²] = E[z²]/2, so doubling σ² restores the scale.',
      ],
    ],
    [
      [
        'Derive why He initialization uses variance 2/n_in for ReLU networks.',
        [
          'For z = Σᵢ wᵢxᵢ with independent zero-mean weights, Var(z) = n_in·σ²·E[x²].',
          'If z is symmetric around zero, the next layer’s input x = relu(z) has E[x²] = Var(z)/2.',
          'Keeping E[x²] constant across layers requires n_in·σ²/2 = 1, so σ² = 2/n_in.',
        ],
        'What does Glorot initialization assume instead?',
        'Activations that behave linearly near zero, such as tanh, and a balance between forward and backward variance, so it uses 2/(n_in + n_out). For ReLU it undershoots by about a factor of two per layer.',
      ],
      [
        'Does initialization still matter when you use batch or layer normalization?',
        [
          'Much less for the forward pass, since normalization rescales the activations at each layer.',
          'It still matters somewhat: the weight scale sets the effective learning rate of scale-invariant weights, and residual branches still add variance.',
          'Output and embedding layers, and the residual branches of deep transformers, still need care.',
          'A bad initialization can still slow early training or cause instability.',
        ],
        'How is the last layer of each residual branch often initialized?',
        'Scaled down or set to zero, so each block starts close to the identity. Examples are zero-initializing the scale of the last batch norm in each ResNet block, and scaling residual output projections by about 1/√(2L) in GPT-2-style models.',
      ],
    ],
  ),
  lesson(
    'deep-init',
    'Initializing very deep networks and transformers',
    'Initialization',
    ['udl:11.3', 'bishop:7'],
    [
      'Variance growth in residual stacks',
      'Scaled and zero initialization of residual branches',
      'Warm-up and initialization together',
    ],
    'Variance-preserving rules handle one layer at a time, but residual networks add each block’s output to its input, so even well-initialized blocks increase the variance of the residual stream with depth. UDL shows this effect for residual networks and the two standard responses: normalization inside the blocks, or rescaling so that each block starts by contributing little. Recipes do this in several ways: initializing the final scale of each residual branch to zero, so every block starts as the identity; scaling residual output projections by about 1/√(2L) for L layers, as in GPT-2-style models; or schemes such as Fixup, which train deep residual networks without normalization by rescaling the branches.\n\nInitialization also interacts with the optimizer. Early in training, Adam’s variance estimates are unreliable and gradients near the output can be large, especially in post-norm transformers, so a learning-rate warm-up lets the network move away from its initial state gently. Embeddings and output layers get their own treatment: embeddings are often drawn with a small fixed standard deviation, the output projection is sometimes tied to the embedding matrix, and a classifier’s last layer can be scaled down so its first predictions are close to uniform. None of this appears in a final results table, but much of the difficulty of training very deep models sits here.',
    'In a deep residual network every block adds to a running total. Start each block by adding almost nothing, and the total stays under control while the network learns what to add.',
    'A 48-layer transformer has 96 residual sublayers. If each adds an output with variance comparable to the stream’s starting variance, the stream’s variance grows roughly linearly, to about 97 times its starting value by the last layer. Scaling each output projection by 1/√96 makes every sublayer add only a ninety-sixth as much, keeping the total close to twice the start.',
    [
      'Count the residual additions: two per transformer layer, one or more per ResNet block.',
      'Make each branch start small: zero its last scale, or multiply its output weights by about 1/√(number of residual additions).',
      'Pair the initialization with warm-up, and monitor activation and gradient norms during the first steps.',
    ],
    'Changing a model’s depth without revisiting its initialization and warm-up. A recipe tuned for 12 layers can diverge at 48, because the residual stream and early gradients scale with depth.',
    [
      [
        'Why does activation variance grow with depth in a residual network even when every block is well initialized?',
        [
          'Each block adds its output to the running sum, so the variances accumulate',
          'ReLU doubles the variance at every block, compounding with depth',
          'Deeper blocks receive larger gradients, which inflate their weights',
        ],
        0,
        'x + F(x) has variance Var(x) + Var(F(x)) when the two are uncorrelated, so every block adds to the total.',
      ],
      [
        'What does zero-initializing the last scale of each residual branch achieve?',
        [
          'Every block starts as the identity, so the network starts out like a shallow one',
          'The branch receives no gradient, so the block stays frozen during training',
          'The block starts as a random projection, which helps break symmetry',
        ],
        0,
        'The block’s output is zero at the start, but its gradient is not, so it learns its correction from a stable starting point.',
      ],
      [
        'Why do warm-up and initialization interact?',
        [
          'Early optimizer statistics are unreliable, so small first steps protect the initial state',
          'Warm-up re-initializes any weights that grew too large in the first steps',
          'Warm-up replaces careful initialization, so either one is enough alone',
        ],
        0,
        'A gentle start keeps the network near its carefully chosen initial regime while Adam’s estimates and the activations settle.',
      ],
    ],
    [
      [
        'You double the depth of a transformer that trained fine, and now it diverges early. What do you change?',
        [
          'Recognize that the residual stream’s variance and the early gradients grow with depth.',
          'Scale the residual output projections by about 1/√(2L), or zero-initialize the branch outputs.',
          'Use pre-norm rather than post-norm, and lengthen the warm-up or lower the peak learning rate.',
          'Add gradient clipping and monitor per-layer gradient and activation norms.',
        ],
        'Why does post-norm make this worse?',
        'In post-norm, the normalization comes after each residual addition, so there is no clean identity path, and Xiong and colleagues showed that the gradients of the parameters near the output are large at initialization. That makes the first updates unstable without warm-up. Pre-norm keeps the residual stream an identity path.',
      ],
      [
        'How should you initialize the output layer of a classifier, and why?',
        [
          'Small enough that the initial logits are near zero, so predictions start close to uniform.',
          'Then the initial loss is about log K for K classes, a useful sanity check.',
          'Optionally set the output bias to the log of the class frequencies for imbalanced data.',
          'Large initial logits make the model confidently wrong and produce big, destabilizing early gradients.',
        ],
        'What initial loss would you expect with 1,000 balanced classes?',
        'About log 1000 ≈ 6.9 nats. A much higher initial loss suggests the logits start too large, or that something in the data or labels is wrong.',
      ],
    ],
  ),
];
