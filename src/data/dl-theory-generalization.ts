import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('dl', true);

// Why overparameterized networks generalize, and how loss scales with
// parameters, data and compute. Mapped to Understanding Deep Learning chapters
// 8, 12 and 20, Goodfellow chapter 5, and the papers, which carry scaling laws.
export const generalizationLessons = [
  lesson(
    'bias-variance',
    'Bias, variance and the classical view',
    'Generalization',
    ['udl:8.2', 'udl:8.3', 'udl:8.5', 'goodfellow:5'],
    [
      'Noise, bias and variance',
      'Capacity and the U-shaped curve',
      'Validation and choosing hyperparameters',
    ],
    'UDL splits test error into three sources. Noise is the randomness in the targets themselves and sets a floor that no model can beat. Bias is the error that remains because the model family cannot represent the true function, even with unlimited data. Variance is the error that comes from fitting one particular finite training set: a different sample would give a different fitted model. For squared error, the expected test error is exactly the sum of the three, and the intuition carries over to other losses.\n\nThe classical picture, which Goodfellow’s chapter on machine-learning basics presents in terms of capacity, underfitting and overfitting, says that increasing a model’s capacity lowers bias but raises variance, so test error traces a U shape with the best model in between. Variance falls with more data and bias falls with more capacity, which is the logic of regularization: accept a little bias to cut variance. Settings such as capacity and regularization strength are chosen on a validation set, separate from both training and test data, using grid or random search, or Bayesian optimization when runs are expensive. The next lessons show where this classical picture breaks for modern overparameterized networks.',
    'A model can be wrong because it is too simple for the pattern (bias), because it latched onto quirks of its training data (variance), or because the data itself is noisy. You can fix the first two but not the third.',
    'Fit polynomials to 15 noisy points from a sine curve. A straight line misses the curve everywhere: high bias. A degree-14 polynomial passes through every point but changes wildly when the points are resampled: high variance. A degree-4 polynomial balances the two and has the lowest test error, though no model beats the noise level.',
    [
      'Estimate the noise floor, for example from repeated measurements or agreement between human labellers.',
      'Diagnose: high training error suggests bias; a large gap between training and validation error suggests variance.',
      'Fix bias with capacity or better features, and variance with data, regularization or ensembling; tune on validation data.',
    ],
    'Assuming a large gap between training and test error always means the model is too big. For modern networks more capacity can lower test error, as double descent shows, and more data or regularization is often the better first fix.',
    [
      [
        'For squared error, what makes up the expected test error?',
        [
          'Noise plus squared bias plus variance',
          'Squared bias plus variance, with no noise term',
          'Noise plus bias times variance',
        ],
        0,
        'The decomposition is exact for squared loss: an irreducible noise term, the squared bias of the average fitted model, and the variance across training sets.',
      ],
      [
        'Training error is low but validation error is much higher. What does that mainly indicate?',
        ['High variance', 'High bias', 'Too much noise in the validation labels'],
        0,
        'The model fits its training sample well but not new data, which is the signature of variance.',
      ],
      [
        'Why choose hyperparameters on a validation set rather than on the test set?',
        [
          'So the test set stays an unbiased estimate of performance on new data',
          'Because validation sets are larger, giving more reliable estimates',
          'Because the validation set comes from the same distribution as training',
        ],
        0,
        'Any choice made using test data fits the test data a little, which makes the final test score optimistic.',
      ],
    ],
    [
      [
        'Explain the bias–variance trade-off. Does it hold for deep networks?',
        [
          'For squared loss, test error = noise + bias² + variance.',
          'Classically, more capacity lowers bias and raises variance, giving a U-shaped test curve.',
          'For overparameterized networks, test error can fall again beyond the interpolation threshold, so bigger is often better.',
          'Variance is still real: ensembles and more data still help.',
        ],
        'How do you tell high bias from high variance in practice?',
        'Compare training and validation error with an estimate of the best achievable error. High training error close to the validation error means bias: add capacity or train longer. Low training error with a large gap means variance: add data, augmentation or regularization. Learning curves over the dataset size help separate the two.',
      ],
      [
        'How would you choose hyperparameters for an expensive model?',
        [
          'Use a validation set or cross-validation, never the test set.',
          'Prefer random search to grid search when several hyperparameters matter unequally.',
          'Use Bayesian optimization or successive halving when runs are costly.',
          'Tune the learning rate first, and tune at small scale with care, since the best values change with model size.',
        ],
        'Why is random search often better than grid search?',
        'When only a few hyperparameters really matter, random search tries many more distinct values of each important one for the same number of runs, while a grid keeps repeating the same few values.',
      ],
    ],
  ),
  lesson(
    'double-descent',
    'Double descent',
    'Generalization',
    ['udl:8.4', 'generalization-papers:belkin', 'generalization-papers:deep-double-descent'],
    [
      'The interpolation threshold',
      'Model-wise, epoch-wise and sample-wise double descent',
      'Why bigger can be better',
    ],
    'Belkin and colleagues showed that the U-shaped curve is only the first part of the story. As capacity grows, test error first follows the classical U, then peaks near the interpolation threshold, where the model has just enough capacity to fit the training data exactly, and then falls again as capacity keeps growing, often below the classical minimum. They observed it in random-feature models, neural networks and ensembles of decision trees. UDL reproduces the effect and explains the intuition: at the threshold there is essentially one way to fit the noisy data and it is wild, while far beyond it there are many interpolating solutions and training tends to find a smooth one.\n\nNakkiran and colleagues found the same peak in deep networks along several axes. Model-wise double descent appears as width grows. Epoch-wise double descent appears as training continues, with test error rising and then falling again. Sample-wise non-monotonicity means that, near the threshold, more data can temporarily hurt, because it moves the threshold to larger models. Label noise makes the peak more pronounced, and well-tuned regularization can flatten it. The practical lessons are that the largest models are often the best, that a bump in test error is not always a reason to stop, and that the classical rule of thumb about having too many parameters does not apply.',
    'Make a model bigger and test error first improves, then gets worse, then improves again. The worst point is where the model can only just fit the training data; well past it, extra capacity lets training find smoother fits.',
    'Train networks of increasing width on data with noisy labels. Test error falls, then climbs to a peak around the width at which training error first reaches zero, then falls steadily as the networks grow ten or a hundred times wider, eventually beating the best small network.',
    [
      'Find the interpolation threshold: the capacity at which training error first reaches about zero.',
      'Expect a test-error peak near it, sharper with noisy labels and weak regularization.',
      'Go well past it, or regularize, to reach the second descent.',
    ],
    'Concluding from one model size near the threshold that a bigger model will overfit more. Near the peak, both a smaller and a much larger model can generalize better.',
    [
      [
        'Where does the test-error peak of double descent occur?',
        [
          'Near the interpolation threshold, where the model can only just fit the data',
          'At the smallest model sizes, where the model badly underfits the data',
          'At the largest model sizes, once the model has far more parameters than data',
        ],
        0,
        'At the threshold there are few ways to fit the data, so the fit must bend sharply around the noise; with more capacity, smoother fits become available.',
      ],
      [
        'What is epoch-wise double descent?',
        [
          'Test error rising and then falling again as training continues',
          'Training loss rising and then falling again as training continues',
          'Validation loss falling twice as fast as training loss',
        ],
        0,
        'For some models, test error rises during training around the point at which the training set becomes fit, then improves again with further training.',
      ],
      [
        'How can more training data hurt near the interpolation threshold?',
        [
          'More data moves the threshold to larger models, so a fixed model can land near the peak',
          'More data always increases bias, which outweighs the drop in variance it brings',
          'It cannot; under double descent, more data always lowers the test error',
        ],
        0,
        'Nakkiran and colleagues showed sample-wise non-monotonicity: for a model near the threshold, more samples can raise test error temporarily.',
      ],
    ],
    [
      [
        'What is double descent, and what does it imply for choosing model size?',
        [
          'Test error against capacity follows a U, peaks at the interpolation threshold, then descends again.',
          'Belkin and colleagues showed it across model families; Nakkiran and colleagues showed model-wise, epoch-wise and sample-wise versions in deep networks.',
          'Intuition: at the threshold, interpolation is forced and wild; beyond it, the optimizer can pick a smooth interpolating solution.',
          'Implication: very large models often generalize best; avoid the threshold region, and regularize.',
        ],
        'Why does label noise make the peak worse?',
        'At the threshold the model must use all its capacity to memorize the noisy labels exactly, so the fitted function bends sharply around every mislabelled point. Without noise, the forced fit is closer to the true function and the peak is smaller.',
      ],
      [
        'Does double descent mean overfitting does not exist for deep networks?',
        [
          'No. Models can still overfit, for example near the threshold, with small data, or by memorizing noisy labels.',
          'It means parameter count alone is a poor measure of the risk of overfitting.',
          'Regularization and the optimizer’s implicit bias decide which interpolating solution is found.',
          'Monitoring validation error remains necessary.',
        ],
        'How does regularization change the double-descent curve?',
        'Well-tuned regularization, such as an appropriate L2 penalty, can largely remove the peak, so test error decreases more steadily with capacity. The peak is partly a symptom of interpolating noise with too little regularization.',
      ],
    ],
  ),
  lesson(
    'puzzle',
    'The generalization puzzle',
    'Generalization',
    ['generalization-papers:rethinking', 'udl:20.1', 'udl:20.4'],
    [
      'Networks can memorize random labels',
      'Why classical capacity bounds fall short',
      'Candidate explanations',
    ],
    'Zhang and colleagues ran a simple experiment that reframed the field. Standard image-classification networks trained on CIFAR-10 with the labels replaced by random ones still reached zero training error, and took only modestly longer to do so; they could even fit images of random pixels. The same architectures trained on the true labels generalize well. So the networks have enough capacity to memorize anything, and explicit regularizers such as weight decay, dropout and data augmentation were neither necessary nor sufficient to explain their good generalization. Capacity measures that depend only on the model class, such as VC dimension or Rademacher complexity, cannot tell the two cases apart, because the model class is the same.\n\nThe question becomes why training on real data finds functions that generalize when functions that do not are equally reachable. UDL’s chapter on why deep learning works sets out the case against it working at all, then examines candidate factors: the implicit bias of SGD toward simple or flat solutions, the architecture’s inductive biases such as convolution and weight sharing, the norm of the weights rather than their number, overparameterization, and the structure of real data, which lies near low-dimensional manifolds that networks learn to exploit. No single explanation is accepted as complete, which is why this is a favourite interview topic: a strong answer names the experiment, the failure of classical bounds, and several competing explanations.',
    'Networks are powerful enough to memorize pure noise, yet on real data they learn rules that work on new examples. Explaining why they choose the rules over memorization is the puzzle.',
    'The same network reaches 100% training accuracy on CIFAR-10 with the true labels and with shuffled labels. With the true labels its test accuracy is high; with shuffled labels it is about 10%, chance for ten classes. Nothing in the parameter count distinguishes the two runs; only the data does.',
    [
      'Describe the experiment: random labels, zero training error, chance-level test accuracy.',
      'Explain why bounds based only on capacity cannot distinguish real labels from random ones.',
      'List candidate explanations: SGD’s implicit bias, architectural inductive bias, weight norms and flatness, and the structure of the data.',
    ],
    'Claiming that explicit regularization explains why deep networks generalize. Zhang and colleagues showed they generalize well even with weight decay, dropout and augmentation turned off.',
    [
      [
        'What did Zhang and colleagues show by training on randomly shuffled labels?',
        [
          'Standard networks can memorize random labels to zero training error',
          'Standard networks fit random labels only after their width is greatly increased',
          'Training on random labels improves test accuracy on the real labels',
        ],
        0,
        'The same networks that generalize on real labels can fit completely random ones, so capacity alone cannot explain generalization.',
      ],
      [
        'Why do classical capacity measures fail to explain the result?',
        [
          'They depend only on the model class, which is the same for real and random labels',
          'They are too expensive to compute for networks with millions of weights',
          'They apply only to linear models, not to networks with hidden layers',
        ],
        0,
        'A bound that depends only on the hypothesis class must allow the memorization the experiment demonstrates, so it says little about the case with real labels.',
      ],
      [
        'Which statement about explicit regularization did the paper support?',
        [
          'It helps somewhat but is neither necessary nor sufficient for generalization',
          'It is the main reason that deep networks generalize well in practice',
          'It stops networks from fitting random labels, which explains generalization',
        ],
        0,
        'Networks generalized well without weight decay, dropout or augmentation, and could still memorize random labels with them.',
      ],
    ],
    [
      [
        'Why do overparameterized neural networks generalize well when they could memorize their training data?',
        [
          'Zhang and colleagues: networks fit random labels to zero error, so capacity alone cannot explain generalization.',
          'Classical bounds based on the model class are vacuous here.',
          'Candidate explanations: SGD’s implicit bias toward flat or low-norm solutions, architectural inductive biases, structure in real data, and overparameterization making simple solutions easy to reach.',
          'Acknowledge that the question is not fully solved.',
        ],
        'How does training on random labels differ in practice from training on real labels?',
        'It takes longer. With real labels the network quickly fits the patterned, easy examples, while with random labels it must memorize every example individually. Zhang and colleagues found the slowdown was only a modest factor, but the learned function is useless on new data.',
      ],
      [
        'What would you say to someone who claims that a 100-million-parameter model trained on 50,000 images must be overfitting?',
        [
          'Parameter count is not a good measure of effective complexity for deep networks.',
          'Double descent: heavily overparameterized models often generalize better than smaller ones.',
          'What matters is validation performance, along with the implicit regularization of training and the architecture’s inductive biases.',
          'It can still overfit, for example by memorizing noisy labels, so monitor validation error and use augmentation.',
        ],
        'Is there a complexity measure that tracks generalization better than parameter count?',
        'Measures based on weight norms, margins, sharpness, compression or PAC-Bayes bounds do better in some studies, but none is reliable across settings. Large empirical comparisons found that many proposed measures correlate poorly with generalization, so validation data remains the arbiter.',
      ],
    ],
  ),
  lesson(
    'flat-minima',
    'Loss landscapes, flat minima and sharpness',
    'Generalization',
    ['udl:20.2', 'udl:20.3', 'generalization-papers:sharp-minima'],
    [
      'Many minima, and the paths between them',
      'Flat versus sharp minima',
      'Why sharpness is contested',
    ],
    'The loss surfaces of deep networks are not the treacherous landscapes classical intuition expected. UDL’s discussion of their properties notes that overparameterized networks have many global minima, that training usually reaches low loss along a fairly direct route, that minima found from different starting points are often connected by paths of low loss, and that most critical points with high loss are saddle points rather than bad local minima. Overparameterization itself makes fitting easier, and UDL lists it among the factors that influence fitting performance.\n\nAmong the many solutions, some generalize better than others. Keskar and colleagues found that training with very large batches converged to sharp minima, where the loss rises steeply in some directions, and generalized worse than small-batch training, which found flatter ones. The intuition is that a flat minimum is robust: if the test data shifts the loss surface a little, a flat region stays low. This motivates methods such as sharpness-aware minimization, which explicitly seeks parameters whose whole neighbourhood has low loss. The idea is contested, though. Sharpness depends on how the network is parameterized, and Dinh and colleagues showed that the minimum of a ReLU network can be made arbitrarily sharp by rescaling its weights without changing the function, so flatness has to be measured carefully to mean anything.',
    'Training can end in a broad, flat valley or a narrow, sharp one. Broad valleys tend to generalize better, because a small shift in the data does not lift you out of them, though measuring flatness fairly is tricky.',
    'Multiply the weights of one ReLU layer by 10 and the next layer’s weights by 1/10. The network computes exactly the same function, but the curvature of the loss with respect to the first layer’s weights shrinks by a factor of 100 and with respect to the second layer’s grows by 100, so the same solution can look flat or sharp depending on the scaling.',
    [
      'Recall that deep networks have many minima, mostly connected, with saddle points rather than bad local minima.',
      'Compare flat and sharp minima: flat ones tolerate perturbations and often generalize better.',
      'Measure flatness in a way that accounts for scale, since reparameterizing can change sharpness without changing the function.',
    ],
    'Treating the largest Hessian eigenvalue at a minimum as a direct measure of generalization. It changes under rescalings that leave the function unchanged, so it must be normalized or compared within one parameterization.',
    [
      [
        'What did Keskar and colleagues associate with large-batch training?',
        [
          'Convergence to sharper minima and worse generalization',
          'Convergence to flatter minima and better generalization',
          'Faster convergence with no change in generalization',
        ],
        0,
        'Their experiments linked the generalization gap of large-batch training to sharper solutions found with less gradient noise.',
      ],
      [
        'Why might flat minima generalize better?',
        [
          'A small train–test shift in the loss surface barely lifts a flat minimum',
          'Flat minima always reach lower training loss than sharp minima can',
          'Flat minima are reached sooner, leaving less training time to overfit',
        ],
        0,
        'Robustness to small perturbations of the parameters or the data is the intuition behind methods that seek flatness.',
      ],
      [
        'Why is sharpness a contested measure?',
        [
          'Rescaling a ReLU network’s weights can change sharpness but not the function',
          'Sharpness cannot be computed for networks with more than one hidden layer',
          'Every minimum of a given network has exactly the same sharpness value',
        ],
        0,
        'Dinh and colleagues showed that function-preserving reparameterizations make sharpness arbitrary unless it is defined carefully.',
      ],
    ],
    [
      [
        'What are flat minima, and why might they generalize better than sharp ones?',
        [
          'A flat minimum has low curvature: the loss stays low in a neighbourhood of the parameters.',
          'Intuition: it is robust to small shifts between the training and test loss surfaces, and it can be described with fewer bits.',
          'Keskar and colleagues linked large-batch training to sharp minima and a generalization gap.',
          'Caveat: sharpness changes under reparameterization, so it must be measured carefully.',
        ],
        'How does sharpness-aware minimization work?',
        'At each step it finds the direction within a small ball around the weights that increases the loss most, computes the gradient at that perturbed point, and uses it to update the original weights. This minimizes the worst-case loss in a neighbourhood, pushing training toward flatter regions, at roughly twice the cost per step.',
      ],
      [
        'Are bad local minima a serious problem when training large networks?',
        [
          'Mostly not: in high dimensions, most critical points with high loss are saddle points, not local minima.',
          'Overparameterized networks have many global minima, often connected by paths of low loss.',
          'Practical difficulties come more from ill-conditioning, plateaus, saddle points and instability.',
          'Gradient noise and momentum help escape saddle points.',
        ],
        'What is mode connectivity?',
        'The observation that two independently trained solutions can usually be joined by a curved path along which the loss stays low, rather than being separated by high barriers. It suggests the low-loss regions of large networks form connected structures.',
      ],
    ],
  ),
  lesson(
    'overparam',
    'Why so many parameters? Lottery tickets and grokking',
    'Generalization',
    ['udl:20.5', 'generalization-papers:lottery', 'generalization-papers:grokking'],
    [
      'Overparameterization helps training',
      'Pruning and the lottery ticket hypothesis',
      'Grokking: generalization long after fitting',
    ],
    'Trained networks can often be pruned dramatically, removing most of their weights with little loss of accuracy, and their knowledge can be distilled into much smaller networks. UDL asks the obvious question: if a small network can represent the solution, why train a large one? Part of the answer is that overparameterization makes optimization easier. Frankle and Carbin’s lottery ticket hypothesis gives a sharper picture: a randomly initialized dense network contains sparse subnetworks, winning tickets, that reach accuracy comparable to the full network when trained in isolation from their original initial weights. They found them by training, pruning the smallest weights, resetting the rest to their initial values and repeating; on small benchmarks the tickets were often 10–20% of the original size. Randomly reinitializing the same sparse structure worked much worse, so the initial values matter. For larger networks, later work found it necessary to rewind to an early point in training rather than to initialization.\n\nGrokking, reported by Power and colleagues on small algorithmic tasks such as modular arithmetic, adds a twist to when generalization happens. Networks first memorize the training set, reaching perfect training accuracy with poor validation accuracy, and then, long afterwards, suddenly generalize. Weight decay made the delayed generalization arrive sooner. It is a vivid example that training and test performance can be decoupled in time, and that continued training under regularization can move a network from a memorizing solution to a simpler, general one.',
    'Big networks are easier to train, even if the final solution fits in a small one. The lottery ticket idea says a big network contains a small, lucky subnetwork that does the real work; grokking shows a network can memorize first and understand much later.',
    'Train a network on modular addition with half of all number pairs as training data. Training accuracy reaches 100% within about a thousand steps while validation accuracy stays near chance; only after roughly a hundred times as many steps does validation accuracy climb to nearly 100%. With stronger weight decay, the jump comes sooner.',
    [
      'Separate representation from optimization: a small network may represent the solution, but a large one is easier to train.',
      'Describe lottery tickets: iterative magnitude pruning plus rewinding finds sparse, trainable subnetworks.',
      'Describe grokking: memorization first, generalization much later, sped up by weight decay.',
    ],
    'Concluding from the lottery ticket hypothesis that sparse networks can be trained cheaply from scratch. Finding a winning ticket required training the dense network first, and random sparse networks of the same size usually train worse.',
    [
      [
        'What is a winning ticket in the lottery ticket hypothesis?',
        [
          'A sparse subnetwork that, reset to its initial weights, trains to full accuracy',
          'A random seed whose initialization trains much faster than the others',
          'The largest weights after training, which can be kept and fine-tuned alone',
        ],
        0,
        'Frankle and Carbin found such subnetworks by iterative magnitude pruning, resetting the remaining weights to their initial values each round.',
      ],
      [
        'What happened when a winning ticket’s structure was kept but its weights were randomly reinitialized?',
        ['It trained noticeably worse', 'It trained exactly as well', 'It trained better'],
        0,
        'The particular initial values matter, not only the sparse structure.',
      ],
      [
        'What is grokking?',
        [
          'Generalization that appears long after the training set has been fit',
          'Fitting the training set much faster than the learning rate suggests',
          'Sudden forgetting of an earlier task when training on a new one',
        ],
        0,
        'On small algorithmic datasets, validation accuracy jumped long after training accuracy reached 100%, and weight decay made it happen sooner.',
      ],
    ],
    [
      [
        'If trained networks can be pruned by 90%, why not train small networks from the start?',
        [
          'Overparameterization makes optimization easier: more paths to good solutions and fewer bad minima.',
          'Lottery ticket hypothesis: dense networks contain sparse trainable subnetworks, but finding them requires dense training.',
          'Randomly initialized sparse networks of the same size usually train worse.',
          'Pruning, distillation and quantization then cut the inference cost after training.',
        ],
        'How is a winning ticket found, and what changes for large networks?',
        'Train the dense network, prune the smallest-magnitude weights, reset the remaining weights to their initial values, and repeat a few times. For larger networks, resetting to the exact initialization fails, and rewinding to the weights from early in training works instead.',
      ],
      [
        'What is grokking, and what does it suggest about training dynamics?',
        [
          'On small algorithmic tasks, networks first memorize, with perfect training but poor validation accuracy, and generalize much later.',
          'Weight decay speeds it up, suggesting regularization slowly favours a simpler, general solution over a memorizing one.',
          'It shows that training and test performance can be decoupled in time.',
          'Implication: stopping at a plateau can stop too early in some settings.',
        ],
        'Is there anything similar on realistic tasks?',
        'Epoch-wise double descent, where test error rises and then falls again during training, is a related phenomenon on standard benchmarks. Grokking itself is clearest on small, structured tasks, and how much it matters for large models is still being studied.',
      ],
    ],
  ),
  lesson(
    'power-laws',
    'Scaling laws: loss as a power law',
    'Scaling laws',
    ['scaling-papers:hestness', 'scaling-papers:kaplan'],
    [
      'Power laws in data, parameters and compute',
      'What the exponents mean',
      'What scaling laws are used for',
    ],
    'Hestness and colleagues found, across machine translation, language modelling, image classification and speech recognition, that test error falls as a power law in the amount of training data over orders of magnitude, with an exponent set mainly by the task rather than the architecture. Kaplan and colleagues made the idea precise for transformer language models. Test loss follows a power law in the number of non-embedding parameters N, the dataset size D and the training compute C, each when the other two are not the bottleneck; for parameters, L(N) ≈ (N_c/N)^α_N with α_N ≈ 0.076. Some trends held across more than seven orders of magnitude, and architectural details such as the ratio of depth to width mattered much less than total scale.\n\nOn a log–log plot a power law is a straight line, so a small exponent like 0.076 means slow but steady progress: halving the loss through model size alone takes about 9,000 times more parameters. Real curves also flatten toward an irreducible loss, the entropy of the data that no model can remove. The power of scaling laws is prediction: small, cheap runs can be fitted and extrapolated to decide how large a model to train, and on how much data, before a large budget is spent. Kaplan and colleagues also concluded that large models are more sample-efficient and should be trained well short of convergence, a conclusion the next lesson revisits.',
    'Make a model ten times bigger, or give it ten times more data or compute, and its loss falls by a predictable fraction. That regularity lets you experiment cheaply and predict what an expensive run will achieve.',
    'With α_N ≈ 0.076, multiplying the parameter count by 10 multiplies this part of the loss by 10^−0.076 ≈ 0.84, a 16% reduction, and halving it needs about 2^(1/0.076) ≈ 9,000 times more parameters. A line fitted to models from 10 million to 1 billion parameters predicts the loss of a 10-billion-parameter model before it is trained.',
    [
      'Train a series of small models across a range of sizes, with well-tuned hyperparameters for each.',
      'Plot loss against size, data or compute on log–log axes and fit a power law, plus an irreducible term.',
      'Extrapolate to the target budget, and check the prediction with one intermediate run.',
    ],
    'Extrapolating a scaling fit from badly tuned small runs. If the small models’ learning rates or schedules are off, the fitted line is wrong, and so is every decision based on it.',
    [
      [
        'What does a power law look like on a log–log plot?',
        ['A straight line', 'An exponential curve', 'A U shape'],
        0,
        'log L = log a − α log N, so the line’s slope is −α.',
      ],
      [
        'With a scaling exponent of 0.076 for parameters, what does a 10× larger model do to the loss term that depends on size?',
        ['Multiplies it by about 0.84', 'Multiplies it by about 0.5', 'Multiplies it by about 0.1'],
        0,
        '10^−0.076 ≈ 0.84, a 16% reduction for every tenfold increase.',
      ],
      [
        'According to Kaplan and colleagues, what matters most for a transformer language model’s loss?',
        [
          'Total scale: parameters, data and compute',
          'The exact ratio of depth to width',
          'The choice of activation function',
        ],
        0,
        'Within broad ranges, the shape of the architecture had much smaller effects than overall scale.',
      ],
    ],
    [
      [
        'What are neural scaling laws, and why are they useful?',
        [
          'Test loss falls as a power law in parameters, data and compute over many orders of magnitude, as Hestness and Kaplan and their colleagues showed.',
          'On log–log axes they are straight lines, and real curves flatten toward an irreducible loss.',
          'They predict a large run’s loss from small runs and guide how to split a budget between model size and data.',
          'Architectural details matter much less than scale within broad ranges.',
        ],
        'What can go wrong when you extrapolate a scaling law?',
        'Poorly tuned small runs bias the fit, the trend can bend near the irreducible loss or when the data runs out, and downstream task metrics often do not follow the smooth loss curve. A check run at an intermediate scale guards against surprises.',
      ],
      [
        'Does a lower pretraining loss always mean better downstream performance?',
        [
          'The two are usually correlated, which is why loss is the quantity that scaling studies target.',
          'Downstream accuracy can be noisy, saturate, or jump, depending on the metric and the task.',
          'Fine-tuning, prompting and the data mix change downstream results independently of the pretraining loss.',
          'So evaluate on the target tasks, not only the loss.',
        ],
        'Why is loss the preferred quantity for scaling studies?',
        'It is smooth, available for every token, and measured on the training distribution, so it changes predictably with scale. Task accuracies are coarser and depend on thresholds, which makes them harder to extrapolate.',
      ],
    ],
  ),
  lesson(
    'compute-optimal',
    'Compute-optimal training: Kaplan versus Chinchilla',
    'Scaling laws',
    ['scaling-papers:kaplan', 'scaling-papers:chinchilla', 'udl:12.7'],
    [
      'Training compute C ≈ 6ND',
      'Chinchilla’s equal scaling of parameters and tokens',
      'Why the two studies disagreed',
    ],
    'Training a transformer with N parameters on D tokens costs about C ≈ 6ND floating-point operations: roughly 2ND for the forward passes and 4ND for the backward passes. For a fixed compute budget a bigger model must see fewer tokens, so the question is how to split C between N and D. Kaplan and colleagues concluded that model size should grow much faster than data, roughly N ∝ C^0.73, which encouraged very large models trained on relatively few tokens. GPT-3, which UDL describes as its example of a decoder model, has 175 billion parameters and was trained on about 300 billion tokens.\n\nHoffmann and colleagues revisited the question by training over 400 models across many budgets and analysing them with three methods. They found that parameters and tokens should grow in equal proportion, N ∝ C^0.5 and D ∝ C^0.5, which works out to roughly 20 training tokens per parameter. They demonstrated it with Chinchilla, a 70-billion-parameter model trained on 1.4 trillion tokens with the same compute as the 280-billion-parameter Gopher, which it outperformed on most evaluations. They attributed much of the earlier result to training every model with a learning-rate schedule whose length did not match its number of tokens, which penalizes the shorter runs; later analyses also point to counting only non-embedding parameters and to the small sizes of the earlier models. The result changed practice: many large models trained before 2022 had been too big for their data and undertrained.',
    'With a fixed budget you can train a bigger model on less data or a smaller model on more data. Chinchilla showed that the best balance grows both together, at about 20 training tokens for every parameter.',
    'A budget of 6 × 10²³ FLOPs allows N × D = 10²³. At 20 tokens per parameter, N = √(10²³/20) ≈ 7 × 10¹⁰ and D ≈ 1.4 × 10¹²: about 70 billion parameters trained on 1.4 trillion tokens, which is Chinchilla’s configuration.',
    [
      'Estimate the compute: C ≈ 6 × parameters × tokens.',
      'Split it: under Chinchilla scaling, grow N and D together, at about 20 tokens per parameter.',
      'Adjust for your real constraints: the data available, and how much the model will be used for inference.',
    ],
    'Treating 20 tokens per parameter as a law of nature. It is the compute-optimal point for training loss under one setup; data quality, architecture and inference costs all move the best ratio.',
    [
      [
        'Approximately how many FLOPs does it take to train a transformer with N parameters on D tokens?',
        ['6ND', '2ND', 'N²D'],
        0,
        'About 2ND for the forward passes and 4ND for the backward passes.',
      ],
      [
        'What did Chinchilla conclude about allocating a compute budget?',
        [
          'Parameters and training tokens should grow in equal proportion',
          'Parameters should grow much faster than training tokens',
          'Training tokens should grow much faster than parameters',
        ],
        0,
        'Hoffmann and colleagues found that N and D should both scale as about C^0.5, roughly 20 tokens per parameter.',
      ],
      [
        'Chinchilla used the same compute as Gopher. How did the two differ?',
        [
          'Chinchilla had 4× fewer parameters and almost 5× more tokens, and did better',
          'Chinchilla had 4× more parameters and 5× fewer tokens, and did better',
          'They matched in size and data, differing only in the data mix',
        ],
        0,
        'Seventy billion parameters on 1.4 trillion tokens, against Gopher’s 280 billion on 300 billion, outperformed Gopher on most evaluations.',
      ],
    ],
    [
      [
        'What is the Chinchilla scaling law, and how did it change LLM training?',
        [
          'Training compute is about 6ND, and for a fixed budget N and D should grow equally, at about 20 tokens per parameter.',
          'Chinchilla, 70B parameters on 1.4T tokens, beat Gopher, 280B on 300B tokens, at the same compute.',
          'Kaplan and colleagues had suggested growing N much faster than D; Hoffmann and colleagues attributed this partly to learning-rate schedules that did not match each run’s length.',
          'Afterwards, models were trained on far more tokens per parameter.',
        ],
        'Why do recent models train far beyond 20 tokens per parameter?',
        'Because Chinchilla optimizes training compute only. A model that will serve huge numbers of requests is cheaper overall if it is smaller and trained for longer, even though reaching the same loss costs more training compute. Smaller models are also cheaper to fine-tune and deploy.',
      ],
      [
        'You have a fixed GPU budget for pretraining. How do you decide the model size and dataset size?',
        [
          'Estimate the total FLOPs available, and use C ≈ 6ND.',
          'Run a small scaling study: several model sizes at several budgets, and fit loss as a function of N and D.',
          'Pick the compute-optimal point, then adjust for inference cost, data availability and latency.',
          'Check the data: if unique tokens are limited, plan for repetition or a smaller model.',
        ],
        'What form did Hoffmann and colleagues fit to the loss?',
        'L(N, D) = E + A/N^α + B/D^β: an irreducible loss E plus terms that shrink as parameters and data grow. Minimizing it subject to 6ND = C gives the compute-optimal N and D.',
      ],
    ],
  ),
  lesson(
    'data-limits',
    'Data limits and inference-aware scaling',
    'Scaling laws',
    ['scaling-papers:data-constrained', 'scaling-papers:inference-aware'],
    [
      'Repeating data when unique tokens run out',
      'Training beyond compute-optimal for inference',
      'Scaling decisions as cost decisions',
    ],
    'Compute-optimal scaling assumes an unlimited supply of fresh data, but high-quality text is finite. Muennighoff and colleagues studied training when data must be repeated. Up to about four epochs over the same data, the loss was barely worse than with the same number of unique tokens; beyond that, the value of repeated tokens decayed, and with very many epochs extra compute added almost nothing. They fitted a data-constrained scaling law in which both repeated tokens and excess parameters have diminishing returns, and found that excess parameters lose value faster than repeated data, so with scarce data it is better to repeat it for a few epochs than to put the compute into a much larger model. Adding code, filtered web text or synthetic data is part of the same picture.\n\nThe second correction concerns what is being optimized. Chinchilla minimizes training compute for a target loss, but a deployed model’s lifetime cost includes inference, which grows with its size and with the number of tokens it serves. Sardana and colleagues added inference to the objective and showed that, for models expecting large inference demand, it is cheaper overall to train a smaller model on many more tokens than the Chinchilla ratio suggests. This is why widely deployed open models have been trained on hundreds of tokens per parameter. Scaling laws are tools for cost decisions, and what is optimal depends on what you are paying for.',
    'When you run out of new text, repeating it a few times works almost as well as fresh data, but not forever. And if a model will answer millions of questions, it pays to make it smaller and train it longer.',
    'A 7-billion-parameter model trained on 2 trillion tokens has seen about 285 tokens per parameter, far past Chinchilla’s 20. For the same final loss, a compute-optimal model would be larger and cheaper to train, but every one of its billions of later answers would cost more to serve.',
    [
      'Count the unique high-quality tokens, and plan to repeat them up to a few epochs before repetition stops paying.',
      'Estimate the lifetime inference demand, not only the training compute.',
      'Choose the smallest model that reaches the target quality within the total cost, and train it on as many tokens as that requires.',
    ],
    'Choosing a model size from the training budget alone. For a heavily used model, inference can dominate the total cost, and a compute-optimal model is then too large.',
    [
      [
        'According to Muennighoff and colleagues, how much does repeating data for up to about four epochs hurt?',
        [
          'Very little, compared with the same number of unique tokens',
          'About as much as halving the dataset, even for two epochs',
          'Enough to make training diverge after the second epoch',
        ],
        0,
        'Up to roughly four epochs, repeated data was nearly as useful as fresh data; beyond that, returns fell quickly.',
      ],
      [
        'Why might you train a smaller model than Chinchilla-optimal on more data?',
        [
          'Its lower inference cost outweighs the extra training compute at high traffic',
          'Smaller models always reach a lower loss for the same training compute',
          'Chinchilla’s rule applies only to models above about 100B parameters',
        ],
        0,
        'Sardana and colleagues showed that including inference demand moves the optimum toward smaller models trained for longer.',
      ],
      [
        'In the Chinchilla setting, what does the compute-optimal point optimize?',
        [
          'Loss for a given training compute budget',
          'Inference latency',
          'Total lifetime cost, including inference',
        ],
        0,
        'Chinchilla’s optimum is defined for training compute only, which is why analyses that include inference reach different answers.',
      ],
    ],
    [
      [
        'What happens when you run out of fresh training data?',
        [
          'Repeating data works almost as well as unique data for up to about four epochs, as Muennighoff and colleagues found.',
          'Beyond that, the returns on repeated tokens, and on extra parameters, diminish quickly.',
          'Options: repeat for a few epochs, add other sources such as code or filtered web data, use synthetic data carefully, and prefer a smaller model to heavy repetition.',
          'Data quality and deduplication matter as much as quantity.',
        ],
        'What are the risks of training heavily on synthetic data?',
        'It can narrow the distribution, amplify the generator’s errors and biases, and, repeated across generations of models, collapse diversity. It works best filtered, verified where possible, mixed with real data, and aimed at specific skills.',
      ],
      [
        'Why are many deployed LLMs trained far beyond the Chinchilla-optimal number of tokens?',
        [
          'Chinchilla minimizes training compute for a given loss, not the total cost of use.',
          'Inference cost grows with model size and usage, so a smaller model trained longer can be cheaper overall, as Sardana and colleagues showed.',
          'Smaller models also have lower latency and memory needs and are easier to fine-tune and run on devices.',
          'Loss keeps improving with more tokens, just less efficiently per training FLOP.',
        ],
        'Is there a limit to over-training a small model?',
        'Yes. Returns diminish as the model approaches its capacity, and unique data eventually runs out. At some point a slightly larger model reaches the target quality with far less training, so the best choice balances both costs.',
      ],
    ],
  ),
  lesson(
    'emergence',
    'Emergent abilities and what scaling predicts',
    'Scaling laws',
    ['scaling-papers:emergent', 'scaling-papers:mirage'],
    [
      'Emergent abilities as reported',
      'The metric-choice explanation',
      'What is and is not predictable',
    ],
    'Wei and colleagues catalogued emergent abilities: tasks on which small language models perform at chance, after which performance rises sharply once models pass some scale, such as multi-digit arithmetic, some reasoning benchmarks and following few-shot prompts. Such abilities cannot be predicted by extrapolating the smaller models’ task performance, which raised the prospect that scaling produces qualitatively new capabilities at unpredictable points, with implications for planning and for safety.\n\nSchaeffer and colleagues argued that much of this apparent emergence comes from the choice of metric. Exact-match accuracy gives credit only when every token of an answer is right, so a model whose per-token accuracy improves smoothly can show a sudden jump in exact match. Measured with continuous metrics, such as per-token log-likelihood or edit distance, the same models improved smoothly and predictably, and the authors could manufacture apparent emergence in vision models by choosing discontinuous metrics. The debate is not fully settled, since some capabilities may still change sharply in the ways users care about. The practical lessons: pretraining loss scales smoothly; task metrics with thresholds can jump; and predicting capabilities needs continuous proxies evaluated across many scales.',
    'Some skills seem to appear suddenly in big models. Often the skill was improving gradually all along, and an all-or-nothing score made it look sudden.',
    'A 5-digit answer is scored right only if all 5 digits are correct. If per-digit accuracy rises smoothly from 60% to 90% across model sizes, exact-match accuracy rises from 0.6⁵ ≈ 8% to 0.9⁵ ≈ 59%, slowly at first and steeply later: a curve that looks like an ability switching on.',
    [
      'Distinguish the smooth quantity, such as loss or per-token accuracy, from the thresholded one, such as exact match.',
      'Re-plot apparent emergence with a continuous metric before concluding it is sudden.',
      'Predict capabilities from continuous proxies evaluated at many scales, and keep checking the real task.',
    ],
    'Using exact-match accuracy at a few model sizes to decide that a capability is absent and will stay absent. Smooth progress can be invisible under an all-or-nothing metric until, suddenly, it is not.',
    [
      [
        'What did Wei and colleagues mean by an emergent ability?',
        [
          'Absent in smaller models, present in larger ones, and not predictable by extrapolation',
          'Any ability a large model has that its training data does not mention',
          'An ability that appears only after instruction fine-tuning, at any scale',
        ],
        0,
        'They defined emergence by its unpredictability from smaller scales, often seen as a sharp rise in a task metric.',
      ],
      [
        'What was Schaeffer and colleagues’ main explanation for apparent emergence?',
        [
          'Discontinuous metrics, such as exact match, turn smooth improvement into jumps',
          'Leakage of benchmark test data into the larger models’ training sets',
          'Larger models switch to a qualitatively different internal algorithm',
        ],
        0,
        'With continuous metrics the same models improved smoothly, and the authors could create apparent emergence just by changing the metric.',
      ],
      [
        'Per-token accuracy is 0.8 on a 4-token answer scored by exact match. Assuming independent errors, what is the expected exact-match accuracy?',
        ['About 41%', 'About 80%', 'About 20%'],
        0,
        '0.8⁴ ≈ 0.41. Exact match multiplies the per-token accuracies, which is why it rises sharply only late.',
      ],
    ],
    [
      [
        'Are emergent abilities in LLMs real?',
        [
          'Wei and colleagues documented abilities that are near chance at small scale and rise sharply with scale.',
          'Schaeffer and colleagues showed that many jumps disappear with continuous metrics: exact match and similar thresholded metrics make smooth progress look sudden.',
          'Loss and per-token metrics scale smoothly and predictably.',
          'Some sharp changes in usefulness may still be real, so evaluate across many scales with both kinds of metric.',
        ],
        'How would you predict whether a larger model will be able to do a task?',
        'Measure a continuous proxy, such as the log-likelihood of correct answers or per-step accuracy, across several smaller models, fit a trend and extrapolate, then validate with the real task metric at an intermediate scale. Avoid relying on a pass-or-fail metric at a couple of sizes.',
      ],
      [
        'What is predictable about scaling up a language model, and what is not?',
        [
          'Pretraining loss as a function of parameters, data and compute is predictable from small runs.',
          'Downstream metrics are less predictable, especially thresholded ones and those sensitive to prompting.',
          'Behaviour with new prompts, safety-relevant behaviour and multi-step capabilities are harder to forecast.',
          'Hence the practice of evaluating at many scales and building continuous proxies.',
        ],
        'Why does this matter for safety and planning?',
        'If capabilities appear abruptly and unpredictably, a lab could deploy a model without anticipating what it can do. If most progress is smooth when measured well, continuous evaluations can give warning, which is why designing evaluations is itself an active research area.',
      ],
    ],
  ),
];
