import { lessonFactory } from '../lib/theory-types';

const lesson = lessonFactory('evals', true);

// Statistical significance of eval deltas and overfitting the eval. Mapped to
// Miller’s “Adding Error Bars to Evals”, The Leaderboard Illusion and papers on
// significance tests, power, adaptive data analysis and backtest overfitting.
export const statisticsLessons = [
  lesson(
    'standard-error',
    'The standard error of an eval score',
    'Statistics of eval deltas',
    ['errorbars:2.1', 'stats-papers:significance-tests'],
    [
      'Why an eval score is an estimate',
      'The standard error and confidence interval of a mean score',
      'What the interval does and does not cover',
    ],
    'An eval score is an estimate, not a property of the model. Miller’s paper proposes a useful picture: the questions are a sample from an unseen super-population of questions that could have been asked, and we want the mean score on that population. With n independent questions the estimate is the average score and its standard error is √(Var(s)/n). For right-or-wrong scores this becomes √(p(1 − p)/n), and a 95 percent confidence interval is the score plus or minus 1.96 standard errors. Miller recommends reporting the number of questions and the standard error next to every score. Bootstrapping gives the same answer for a plain mean and is needed only for complicated estimators or sampling schemes.\n\nThe numbers are sobering. At 80 percent accuracy on 500 questions the standard error is 1.8 points, so the interval is about ±3.5 points. Halving the interval takes four times as many questions. Two cautions apply. The binomial formula is only for scores that are 0 or 1; for fractional scores, such as F1, use the sample variance, since the binomial formula is then too wide. And the interval covers sampling of questions, plus whatever randomness in the answers is present in the scores. It does not cover a biased judge, contamination, a prompt format that favours one model, or questions that do not resemble your users’. Those are errors that more questions will not shrink, exactly as a longer backtest does not repair a survivorship-biased universe.',
    'Ask 500 people and you know roughly what a country thinks, give or take a few points. Ask 500 questions and you know roughly how good a model is, give or take a few points. “Roughly” has a formula.',
    'p = 0.80, n = 500: SE = √(0.8 × 0.2 / 500) = 0.0179, so the 95 percent interval is 76.5 to 83.5 percent. With n = 2,000 the SE falls to 0.0089 and the interval to 78.2 to 81.8. A leaderboard gap of one point is inside both.',
    [
      'Compute the mean and the standard error from the per-question scores.',
      'Report n, the standard error and the 95% interval beside the score.',
      'List the biases that the interval does not cover.',
    ],
    'Reading a narrow interval as proof of validity. It quantifies the noise from sampling questions; it says nothing about leaked, unrepresentative or badly graded ones.',
    [
      [
        'What is the standard error at 80% accuracy on 500 independent questions?',
        ['About 1.8 points', 'About 0.4 points', 'About 4.0 points'],
        0,
        '√(0.8 × 0.2 / 500) = 0.0179, so the 95% interval is about ±3.5 points.',
      ],
      [
        'How many times more questions halve the width of the interval?',
        ['Four times as many', 'Two times as many', 'Ten times as many'],
        0,
        'The standard error falls with 1/√n, so halving it needs four times the sample.',
      ],
      [
        'What does the confidence interval of an eval score not account for?',
        [
          'Contaminated items and a biased judge',
          'The random choice of the questions',
          'The number of questions in the sample',
        ],
        0,
        'Systematic errors do not shrink with sample size and are outside the sampling interval.',
      ],
    ],
    [
      [
        'What does a confidence interval on an eval score mean?',
        [
          'Questions are treated as a random sample from a larger population of possible questions.',
          'SE = √(Var(s)/n), or √(p(1 − p)/n) for binary scores, and ±1.96 SE covers the mean 95% of the time.',
          'It covers question sampling, not contamination, judge bias or unrepresentative questions.',
        ],
        'Is the super-population view reasonable for a hand-picked benchmark?',
        'Only partly. Benchmark questions are rarely drawn at random, so the interval describes hypothetical questions like these rather than your users’ questions. It is still a useful lower bound on uncertainty: if a difference is not significant even under this favourable assumption, it should not be trusted.',
      ],
      [
        'A colleague reports that the model improved from 71.2% to 72.5% on 300 questions. What do you say?',
        [
          'Each score has a standard error of about 2.6 points, so a 1.3-point change is well inside the noise.',
          'The same questions were probably used, so compute the paired difference instead.',
          'Estimate how many questions would be needed to detect a change of this size.',
        ],
        'What would you want in their report next time?',
        'The number of questions, the paired difference with its interval, the per-question results, how the sample was chosen, and how many variants were tried. With those, anyone can check whether the result is likely to hold on new questions.',
      ],
    ],
  ),
  lesson(
    'clustered-errors',
    'Clustered questions',
    'Statistics of eval deltas',
    ['errorbars:2.2'],
    [
      'Why related questions carry less information',
      'The clustered standard error and the design effect',
      'Choosing the cluster correctly',
    ],
    'Many evals ask several questions about one passage, translate one question into many languages, or take several turns from one conversation. Those scores are correlated: if the model misunderstands the passage it misses them all. Treating them as independent understates the uncertainty, because the effective sample is closer to the number of clusters than to the number of questions. Miller recommends clustered standard errors, a tool from the social sciences: the usual variance plus the covariance terms between questions in the same cluster. The formula slides between two extremes. If questions in a cluster are uncorrelated it reduces to the ordinary standard error; if they are perfectly correlated each cluster counts as one observation. In the paper’s real examples the clustered standard errors were up to three times the naive ones.\n\nFor clusters of equal size m with intra-cluster correlation ρ, a useful rule of thumb is the design effect 1 + (m − 1)ρ, by which the variance is multiplied. A hundred passages with five questions each and ρ = 0.5 have a design effect of 3: 500 questions behave like 167 independent ones, and the standard error rises by √3. The cluster is the unit that was sampled at random, so ask what could have been drawn differently: a document, a conversation, a user, a template. The same reasoning applies to overlapping returns in finance, where daily observations of a monthly signal are not independent bets, and to bootstrap intervals, which must resample whole clusters.',
    'Five questions about one story are not five opinions about your reading; they are one opinion asked five times. Count stories, not questions.',
    'Accuracy 70 percent on 100 passages × 5 questions. Naive SE = √(0.21/500) = 2.05 points. With ρ = 0.5, design effect 3: SE = 3.55 points, interval ±7.0 instead of ±4.0. A five-point “significant” gain stops being one.',
    [
      'Identify the unit that was sampled: passage, conversation, user or template.',
      'Compute clustered standard errors, or bootstrap whole clusters.',
      'Report the number of clusters as well as the number of questions.',
    ],
    'Adding more questions per passage to shrink the error bar. Beyond a few, extra questions in the same cluster add little information; new clusters do.',
    [
      [
        'Why do naive standard errors mislead when several questions share a passage?',
        [
          'The scores are correlated, so there is less information than n suggests',
          'The scores are averaged twice, so the mean is biased towards one half',
          'The scores have no variance, so the interval is always far too wide',
        ],
        0,
        'Correlated scores make the true uncertainty larger than the independent formula says.',
      ],
      [
        'What is the design effect for 5 questions per passage with ρ = 0.5?',
        ['3.0', '2.5', '5.0'],
        0,
        '1 + (5 − 1) × 0.5 = 3, so the variance triples and the standard error rises by √3.',
      ],
      [
        'How should a bootstrap be done with clustered questions?',
        [
          'Resample whole clusters and recompute the mean score',
          'Resample individual questions and recompute the mean',
          'Resample the model’s answers and recompute the mean',
        ],
        0,
        'Resampling questions would treat the correlated scores as independent and understate the uncertainty.',
      ],
    ],
    [
      [
        'Your eval has 200 conversations with 10 turns each, scored per turn. How do you compute the error bar?',
        [
          'Turns in a conversation are correlated, so cluster by conversation.',
          'Use clustered standard errors or a bootstrap over conversations.',
          'Report 200 clusters and 2,000 turns, and expect a much wider interval than the naive one.',
        ],
        'What if the same users appear in several conversations?',
        'Then user is the higher-level cluster, because a user’s conversations resemble each other. Cluster at the highest level at which scores are correlated and units were sampled; with many users this gives valid intervals, and it is conservative to cluster too broadly rather than too narrowly.',
      ],
      [
        'How does the design effect affect planning an eval?',
        [
          'Effective sample size = n / (1 + (m − 1)ρ).',
          'With noticeable ρ, spending the budget on more clusters beats more questions per cluster.',
          'Estimate ρ from a pilot, then size the number of clusters.',
        ],
        'When is the design effect close to 1?',
        'When questions in a cluster are nearly independent given the model, so ρ is near 0, or when there is only one question per cluster. Independent facts in different areas share little, whereas questions about a single passage or a single template share a lot.',
      ],
    ],
  ),
  lesson(
    'paired-comparison',
    'Comparing two models on the same questions',
    'Statistics of eval deltas',
    ['errorbars:4.1', 'errorbars:4.2', 'stats-papers:significance-tests'],
    [
      'Unpaired and paired standard errors of a difference',
      'Why pairing is nearly free extra power',
      'McNemar’s test for right-or-wrong scores',
    ],
    'The question that decides anything is whether B is better than A. If the two models were tested on different random subsets, the standard error of the difference is √(SE_A² + SE_B²). If they answered the same questions, there is something better: take the difference of scores question by question and compute the standard error of that mean, √(Var(s_A − s_B)/n). The variance of the paired difference is Var(A) + Var(B) − 2 Cov(A, B), so the more the models agree on which questions are easy and hard, the smaller it is. Models tend to agree a good deal, since some questions are simply easier. Miller calls this a free reduction in variance, recommends the paired version wherever practicable, and suggests reporting the correlation of the scores as well.\n\nFor binary scores only the discordant pairs matter: questions that A got right and B wrong, and the reverse. McNemar’s test asks whether those two counts differ by more than chance, χ² = (b − c)² / (b + c). Questions that both models pass or both fail say nothing about the difference. With noisy scores, such as a judge’s rating, use the paired t-test or a paired permutation test; Dror and colleagues’ guide covers which test suits which metric. Finally, a significant result is not a large one. Report the difference and its interval, and state the smallest difference that would change your decision. A change of 0.2 points can be significant on a huge benchmark and irrelevant to every user.',
    'To compare two runners, do not send one out on Monday and the other on Friday. Let them run the same course on the same day, and compare hill by hill.',
    'On 1,000 questions A scores 72 and B 70. Unpaired: SEs of 1.42 and 1.45 give 2.03 points, z = 0.99. Paired: A alone was right on 60 questions and B alone on 40, difference 2.0, SE = √((0.10 − 0.0004)/1000) = 1.00 point, z = 2.0, and McNemar’s χ² = 20²/100 = 4.0 (p ≈ 0.046). Same data, different answer.',
    [
      'Run both models on the same questions and store per-question scores.',
      'Compute the paired difference, its standard error and its interval.',
      'Test with McNemar, a paired t-test or a permutation test, and report the effect size.',
    ],
    'Checking whether two confidence intervals overlap. Overlapping separate intervals do not imply that the paired difference is insignificant; they discard the pairing.',
    [
      [
        'Why does pairing reduce the variance of the difference?',
        [
          'The models’ scores are correlated, and the covariance is subtracted',
          'The paired test uses twice as many questions as the unpaired test does',
          'The paired test ignores the questions that both of the models failed',
        ],
        0,
        'Var(A − B) = Var(A) + Var(B) − 2 Cov(A, B), so positive correlation shrinks it.',
      ],
      [
        'Which pairs decide McNemar’s test?',
        [
          'Questions on which only one of the models is right',
          'Questions on which both of the models are right',
          'Questions on which both of the models are wrong',
        ],
        0,
        'Only discordant pairs carry information about the difference in accuracy.',
      ],
      [
        'A’s 95% interval is 70–74 and B’s is 68–72, on the same questions. What follows?',
        [
          'Nothing yet: a paired test of the differences is needed',
          'The difference is not significant since intervals overlap',
          'The difference is significant since the means are apart',
        ],
        0,
        'Overlap of separate intervals ignores the pairing; the paired difference may well be significant.',
      ],
    ],
    [
      [
        'How would you test whether model B is better than A on a benchmark?',
        [
          'Run both on the same questions and compare per-question scores.',
          'Compute the paired difference with its confidence interval, clustering if needed.',
          'Use McNemar for binary scores or a permutation or paired t-test for graded ones.',
          'Report the effect size and compare it with the smallest difference that matters.',
        ],
        'When would you use a bootstrap here?',
        'When the metric is not a plain mean, such as F1 over a set, a ratio or a ranking metric, or when the sampling is complicated. Resample questions, or clusters, jointly for both models so that the pairing is preserved, and read the interval from the distribution of the difference.',
      ],
      [
        'A 0.3-point gain is significant at p = 0.01 on 50,000 questions. Is it worth shipping?',
        [
          'Significance says the difference is unlikely to be zero, not that it matters.',
          'Compare it with the smallest effect that changes user outcomes, cost and risk.',
          'Check robustness across slices, prompts and other benchmarks.',
        ],
        'When would a small but significant gain still be worth shipping?',
        'When the metric directly drives a high-volume outcome, such as a fraud or medical-safety rate, or when the change is free and the gain accumulates over many releases. Then the cost of shipping is small compared with the benefit, and the important thing is that the gain is real.',
      ],
    ],
  ),
  lesson(
    'variance-reduction',
    'Reducing noise: resampling and the thermostat',
    'Statistics of eval deltas',
    ['errorbars:3.1', 'errorbars:3.2', 'errorbars:3.3'],
    [
      'Two sources of variance: questions and answers',
      'How far resampling helps',
      'Why lowering the temperature is not the way out',
    ],
    'A score on one question varies for two reasons. Questions differ in difficulty, so drawing different questions changes the mean: this is the variance of the conditional means, Var(x). And the model answers differently each time, so even a fixed question gives a varying score: the conditional variance, averaged over questions, E[σ²]. The total variance of the mean is (Var(x) + E[σ²]) / n. Sampling each question K times divides only the second term by K. Miller’s example, with question difficulty uniform on [0, 1], gives Var(x) = 1/12 and E[σ²] = 1/6: two samples per question cut the total variance by a third, four by half, six by five ninths, and no number can cut it by more than two thirds. When E[σ²]/K is much smaller than Var(x), more samples are wasted and more questions are better.\n\nTwo alternatives reduce the same term. If the answer is a single token, such as a multiple-choice letter, use the next-token probability of the correct answer as the score, which removes the conditional variance entirely. The tempting shortcut is to set the temperature to zero. Miller advises against it unless you want to study the model at that temperature, because it changes the behaviour being measured and can move the variance from the part that resampling cures to the part it cannot. In one of the paper’s examples, with scores uniform at T = 1, making the answers deterministic rounds them to 0 or 1 and raises Var(x) from 1/12 to 1/4, three times larger. In another the expected score changes too, from 2/3 to 3/4: bias bought with the illusion of stability.',
    'To learn how good a free-throw shooter is, let them shoot several times from each of many spots. Letting them shoot only once, in whatever way is most repeatable, tells you about the repeatability and not the skill.',
    'Var(x) = 1/12 and E[σ²] = 1/6, n = 100. K = 1: variance (1/12 + 1/6)/100 = 0.0025, SE 5.0 points. K = 4: (1/12 + 1/24)/100 = 0.00125, SE 3.5. K = ∞: (1/12)/100 = 0.00083, SE 2.9. Going from 4 samples to infinitely many gains less than going from 1 to 4.',
    [
      'Estimate both variances from a pilot with several samples per question.',
      'Choose K so that E[σ²]/K is small against Var(x), then spend the rest on questions.',
      'Evaluate at the temperature you will deploy, and use next-token probabilities where they apply.',
    ],
    'Setting temperature to zero to make results reproducible. The run repeats, but the score now measures a different policy and may have larger question-level variance.',
    [
      [
        'What does resampling each question K times reduce?',
        [
          'The answer-to-answer part of the variance, by a factor of K',
          'The question-to-question part of the variance, by a factor of K',
          'Both parts of the variance, each by a factor of the square of K',
        ],
        0,
        'E[σ²] is divided by K, while Var(x), which comes from which questions were drawn, is unchanged.',
      ],
      [
        'In Miller’s example, how much can resampling cut the total variance at most?',
        ['By two thirds', 'By nine tenths', 'By one quarter'],
        0,
        'With Var(x) = 1/12 and E[σ²] = 1/6, the second term is two thirds of the total, so that is the limit.',
      ],
      [
        'Why does the paper advise against lowering the temperature for evals?',
        [
          'It changes the behaviour and may move variance into the question part',
          'It makes every language model give the same answer to every question',
          'It prevents the calculation of a standard error for the score it gives',
        ],
        0,
        'Deterministic answers can increase Var(x) and shift the expected score, so stability comes with bias.',
      ],
    ],
    [
      [
        'You have a budget of 10,000 generations. How do you split them between questions and samples?',
        [
          'Total variance is (Var(x) + E[σ²]/K) / n with n × K fixed at 10,000.',
          'For a fixed number of generations, K = 1 with more questions minimizes the variance, if good questions are available.',
          'Use more samples when questions are scarce or expensive, when you want per-question reliability, or when grading is shared.',
        ],
        'Then why recommend resampling at all?',
        'Because questions are often the fixed resource. If a benchmark has 198 questions, you cannot add more, but you can sample each ten times, which in Miller’s example reduces the minimum detectable effect from 13.2 to 7.5 points.',
      ],
      [
        'A team reports evals at temperature 0 but serves at 0.7. What is wrong?',
        [
          'The evaluation describes a different policy from the one users see.',
          'Deterministic decoding hides the failure rate of rare bad samples.',
          'The variance can move into the question level, where resampling cannot help.',
        ],
        'What would you recommend instead?',
        'Evaluate at the serving settings, sample each question several times, report the standard error, and track the rate of failures across samples, such as the share of questions with at least one bad answer. Use temperature 0 only as a separate debugging run.',
      ],
    ],
  ),
  lesson(
    'power',
    'Power and the minimum detectable effect',
    'Statistics of eval deltas',
    ['errorbars:5', 'stats-papers:power'],
    [
      'What power and the minimum detectable effect are',
      'How many questions a comparison needs',
      'What an underpowered eval does to conclusions',
    ],
    'Power is the probability that your test detects an effect that is really there. Fix the significance level α, the power 1 − β and the smallest difference δ that matters, and Miller gives the number of paired questions: n = (z_{α/2} + z_β)² (ω² + σ_A²/K_A + σ_B²/K_B) / δ², where ω² is the variance of the difference in the models’ conditional mean scores and the σ² are their conditional variances. With α = 0.05, power 80 percent, ω² = 1/9 and no conditional variance, detecting 3 points takes about 969 questions; the paper concludes that new evals should have at least 1,000. The required n grows with 1/δ², so detecting 1 point takes about 8,700. Inverting the formula gives the minimum detectable effect of an eval you already have, which is the number to check before running it.\n\nAn underpowered eval is worse than it looks. Card and colleagues found underpowered experiments common in NLP, including for several GLUE tasks and typical human rating studies, and showed two consequences: you often miss real improvements, and those you do find are exaggerated, because only a lucky overestimate can clear the significance bar. Traders meet the same thing in a short Sharpe ratio estimate: the strategies that pass a filter on limited data are the luckiest, so their true performance is worse. The remedy is planning rather than testing: decide δ and n first, use paired designs and covariance to shrink ω², resample if the questions are few, and if the eval cannot see the effect you care about, do not run it as a decision tool.',
    'A magnifying glass that shows one-millimetre details will not reveal bacteria. Before looking, ask what the smallest thing you need to see is, and whether the instrument is strong enough.',
    'A 200-question eval with ω² = 1/9: MDE = (1.96 + 0.84) × √((1/9)/200) = 6.6 points. Testing a change expected to add 2 points there has little chance of success: the honest options are more questions, a different metric or no test.',
    [
      'State the smallest difference that would change your decision.',
      'Estimate the paired variance from a pilot or earlier data and compute n or the MDE.',
      'Run the eval only if the MDE is below the effect you expect, and fix n in advance.',
    ],
    'Treating “not significant” as “no difference”. In an underpowered eval it mainly means that the test could not see it; report the interval and the minimum detectable effect.',
    [
      [
        'What is the power of an eval comparison?',
        [
          'The probability of detecting a difference that truly exists',
          'The probability that a detected difference is truly real',
          'The number of questions that are needed for significance',
        ],
        0,
        'Power is 1 − β, the chance of rejecting the null when the effect is there.',
      ],
      [
        'About 969 questions are needed to detect 3 points. How many for 1 point?',
        ['About 8,700', 'About 1,900', 'About 3,000'],
        0,
        'The required n grows with 1/δ²; three times smaller takes nine times as many.',
      ],
      [
        'Why are significant findings from underpowered studies exaggerated?',
        [
          'Only lucky overestimates are large enough to reach significance',
          'Small samples always have a bias towards positive differences',
          'The standard error formula overstates the noise in these studies',
        ],
        0,
        'Conditioning on significance selects the draws that overestimated the effect.',
      ],
    ],
    [
      [
        'How do you decide how large an eval set has to be?',
        [
          'Choose the smallest difference that matters, the significance level and the power.',
          'Estimate the variance of paired differences from a pilot.',
          'Use n = (z_{α/2} + z_β)² × variance / δ², adjusting for clustering and resampling.',
          'Check whether the budget allows it, or change the design.',
        ],
        'What if the required size is impossible?',
        'Lower the noise: pair the comparison, resample, use next-token probabilities or a finer score. Pool several benchmarks with a pre-registered combination, measure with more sensitive proxies, or accept a larger minimum detectable effect and say so instead of pretending the test can decide.',
      ],
      [
        'What is the minimum detectable effect of an eval and how do you use it?',
        [
          'The smallest true difference the eval would detect with given power and significance.',
          'It tells whether the eval can answer the question before spending the money.',
          'Compare it with the effect you expect and with what would change the decision.',
        ],
        'How would resampling change it, with an example?',
        'It lowers the conditional-variance term. In Miller’s example with 198 questions, going from 1 to 10 samples per question reduces the MDE from 13.2 to 7.5 points, so a question set that could not settle anything becomes usable for medium-sized effects.',
      ],
    ],
  ),
  lesson(
    'holdout-reuse',
    'Overfitting to the eval through reuse',
    'Overfitting the eval',
    ['stats-papers:reusable-holdout', 'stats-papers:ladder', 'stats-papers:imagenet-v2'],
    [
      'Adaptive reuse and why it breaks the guarantee',
      'What the theory and the Kaggle-style defences offer',
      'What replication studies found in practice',
    ],
    'A held-out set gives an unbiased estimate once. If you look at its score, change the system and look again, the next change depends on the holdout, and the score is no longer independent of the choices that produced it. Dwork and colleagues put it exactly: reusing a holdout adaptively can easily lead to overfitting the holdout itself. They give an algorithm that can validate many adaptively chosen hypotheses without overfitting by answering with limited, noised information about the holdout. Blum and Hardt’s Ladder does something related for competitions: a submission moves the leaderboard only if it beats the best previous one by a meaningful margin, so tiny, noise-driven improvements do not leak the test set. Both formalize an old instinct, that every peek spends some of the holdout’s validity.\n\nHere the analogy with backtest overfitting is close and, fortunately, not total. Recht and colleagues rebuilt test sets for CIFAR-10 and ImageNet by following the original process, after a decade of intense reuse. Accuracy dropped by 3 to 15 percent and 11 to 14 percent, but the ranking of models was largely preserved, and improvements on the old test set became larger improvements on the new one. The authors conclude that the drops are not caused by adaptivity but by a slight shift to harder images. So a community of researchers publishing on a benchmark overfits less than theory might suggest, while a single team tuning prompts against a few hundred cases all day is a different situation: small set, many trials, one score. Trust the replication finding about the former and the theory about the latter.',
    'Reusing an exam is fine for a few students. If one student sits it again and again, adjusting after each mark, the exam starts to measure how well they know this exam.',
    'A team tunes a prompt against 150 eval questions, keeping a change whenever the score rises. After 60 rounds the score is up from 71 to 80 percent. On 600 untouched questions the new prompt scores 73. Most of the nine points were the eval’s noise, kept one round at a time.',
    [
      'Split the data: a development set for iteration and a sealed test set.',
      'Count and log every look at the test set, and limit them in advance.',
      'Refresh the test set from new traffic, and replicate the final result on it.',
    ],
    'Promoting a system because it finally beat the baseline on the test set after many attempts. The attempts are part of the result; without counting them the number is optimistic.',
    [
      [
        'Why does repeatedly using a test set weaken its guarantee?',
        [
          'Later choices depend on earlier scores, so the score is not independent',
          'The test set becomes slower to evaluate as more systems are submitted',
          'The questions lose their labels after they have been used many times',
        ],
        0,
        'The holdout’s validity assumes the system was chosen without it; adaptive reuse breaks the assumption.',
      ],
      [
        'What idea does Blum and Hardt’s Ladder use?',
        [
          'Only a meaningful improvement over the best score is reported',
          'Each submission receives the average of all earlier scores',
          'The test set is replaced every time a submission is made',
        ],
        0,
        'Tiny improvements do not change the leaderboard, so they reveal little about the holdout.',
      ],
      [
        'What did Recht and colleagues find after re-creating ImageNet?',
        [
          'Lower accuracy, but not because of adaptive overfitting',
          'Higher accuracy, because of adaptive overfitting earlier',
          'Equal accuracy, so the re-creation had not been needed',
        ],
        0,
        'Gains carried over to the new sets; the drop comes from slightly harder images.',
      ],
    ],
    [
      [
        'How is iterating on an eval like overfitting a backtest?',
        [
          'Both select the configuration that did best on fixed data, so the maximum is optimistic.',
          'Both hide the number of trials, and both fail on fresh data.',
          'The fixes match: sealed out-of-sample data, counted trials, pre-set rules, and replication.',
        ],
        'How is the situation in NLP benchmarks less severe than in finance?',
        'Recht and colleagues rebuilt famous test sets after ten years of reuse and found that adaptivity explained little; the models’ ranking mostly survived. Image and language benchmarks have large samples and real signal, while financial returns have low signal-to-noise, so each trial buys far more noise there. A small private prompt eval is closer to the financial case.',
      ],
      [
        'What procedure would you set up so a team cannot overfit the product eval?',
        [
          'Separate a development eval for daily iteration from a sealed release eval.',
          'Limit and log uses of the sealed set; only a lead can run it.',
          'Refresh from new traffic regularly and replicate the decision on a fresh sample.',
          'Report the number of variants tried beside the winning result.',
        ],
        'What would you do when the sealed eval is used up?',
        'Retire it to the development set, since it is now contaminated with decisions, and build a new one from recent traffic. Record the date and reason, and do not compare numbers across versions without re-running the baseline on the new set.',
      ],
    ],
  ),
  lesson(
    'multiple-testing',
    'Multiple testing: the best of many variants',
    'Overfitting the eval',
    [
      'stats-papers:show-your-work',
      'stats-papers:deflated-sharpe',
      'stats-papers:pbo',
      'errorbars:4.2',
    ],
    [
      'False positives among many comparisons',
      'The expected maximum of noisy scores',
      'Corrections, including the deflated-Sharpe idea',
    ],
    'Test 20 changes that do nothing at the 5 percent level and the chance that at least one looks significant is 1 − 0.95²⁰ = 64 percent. The simplest correction, Bonferroni, tests each at α/m (0.25 percent here); Holm’s method is uniformly more powerful, and Benjamini–Hochberg controls the proportion of false discoveries instead. A different face of the same problem is choosing the best of N noisy scores. Take the maximum of N independent standard normal variables: its expected value is about 1.54 for N = 10, 1.87 for 20, 2.25 for 50 and 2.51 for 100. The winner’s score is inflated by that many standard errors even if every variant is identical.\n\nFinance has built the matching tools. Bailey and López de Prado’s deflated Sharpe ratio adjusts an observed Sharpe ratio for the number of trials, along with the non-normality and length of the track record: it asks whether the best result exceeds what the best of N skill-less trials would produce. The probability of backtest overfitting asks, through cross-validated splits, how often the configuration that is best in sample falls below the median out of sample. Both translate directly: for an eval, correct the winner for the expected maximum, report the number of variants, and confirm on a fresh sample. In NLP, Dodge and colleagues argue for reporting expected validation performance as a function of the computation budget, so a result cannot be judged without knowing how hard it was searched for. Correlated variants, such as prompt edits that share most of their behaviour, have a smaller effective number of trials.',
    'Throw enough coins and one will come up heads ten times in a row. That coin is not lucky; you simply threw many. The question to ask about any champion is how many contestants there were.',
    'Twenty prompt variants with the same true accuracy, 70 percent, on 500 questions: SE = 2.05 points. The best of 20 is expected at 70 + 1.87 × 2.05 = 73.8 percent, a “gain” of almost four points from nothing. A fresh 500 questions would give about 70 again.',
    [
      'Count every variant you tried, including abandoned ones.',
      'Correct the significance level, or subtract the expected maximum from the winner.',
      'Confirm the winner on untouched data before claiming the gain.',
    ],
    'Reporting the best run of a sweep with its ordinary p-value. The p-value assumes one test; the sweep chose the luckiest of many.',
    [
      [
        'Twenty useless changes are tested at 5%. How likely is at least one false positive?',
        ['About 64%', 'About 5%', 'About 20%'],
        0,
        '1 − 0.95²⁰ = 0.64, assuming independent tests.',
      ],
      [
        'What does the deflated Sharpe ratio correct for?',
        [
          'Selection among many trials, along with non-normal returns',
          'Transaction costs, along with the delay of trade execution',
          'Missing prices, along with survivorship in the stock universe',
        ],
        0,
        'It compares the observed Sharpe ratio with what the best of N unskilled trials would show.',
      ],
      [
        'The best of 20 equal variants is expected about how far above the true mean?',
        ['1.9 standard errors', '0.5 standard errors', '4.5 standard errors'],
        0,
        'The expected maximum of 20 independent standard normals is about 1.87.',
      ],
    ],
    [
      [
        'Your sweep of 40 prompts found one that is 4 points better. Do you believe it?',
        [
          'The expected best of 40 equal variants is over two standard errors above the mean.',
          'Correct for the number of trials or compare with the expected maximum.',
          'Re-test the winner and the baseline on fresh, paired questions.',
        ],
        'How do correlated prompts change the answer?',
        'They share behaviour, so their scores move together and the effective number of independent trials is smaller than 40; the inflation is less. A simulation or a permutation test that keeps the correlations, resampling questions jointly for all variants, gives the right reference distribution.',
      ],
      [
        'What can ML evaluation borrow from the backtest-overfitting literature?',
        [
          'Count trials and deflate the best result by the expected maximum.',
          'Estimate the probability that the selected configuration is worse than the median out of sample.',
          'Keep a sealed out-of-sample period and report the search effort.',
        ],
        'What is hard about transferring it?',
        'Returns are a time series with one sample path and eval questions are exchangeable, so question splits are easier. But in ML the number of trials is often unknown: many experiments are never logged. A trial registry, even a simple spreadsheet, is the part that makes a deflated result possible.',
      ],
    ],
  ),
  lesson(
    'leaderboard-illusion',
    'Best-of-N on public leaderboards',
    'Overfitting the eval',
    ['illusion:3.1', 'illusion:3.2', 'illusion:3.3', 'illusion:4.2', 'illusion:6'],
    [
      'How private testing and selective disclosure inflate ranks',
      'The simulation and the real-world checks',
      'Recommendations for leaderboards and readers',
    ],
    'The Leaderboard Illusion studies Chatbot Arena as a case of multiple testing in the wild. Singh and colleagues report that preferred providers could test many variants privately and choose which score to publish; they identify 27 private variants tested by one provider in the lead-up to a single release. Testing several and publishing the best is the best-of-N strategy of the previous lesson, with a public audience. In the authors’ simulation, ten variants raise the expected best score by about 100 Arena points even though nothing is better on average, because the variants differ a little and scores are noisy. In a real experiment they submitted two identical checkpoints of one model: the scores were 1,069 and 1,052, so noise alone separated identical models by 17 points. Two different candidates of another model, both strong internally, scored 1,097 and 1,059.\n\nThe paper also documents unequal access: proprietary models were sampled in far more battles than open ones, and access to Arena data matters. With conservative estimates, limited additional data from the same distribution gave relative gains of up to 112 percent on ArenaHard, which is overfitting to the leaderboard’s population rather than general quality. Its recommendations are the statistical remedies in institutional form: no retraction of scores once submitted, so that all tested variants stay visible; a disclosed cap on private variants; transparent rules for retiring models; and fairer sampling. For a reader the question is simple. How many variants did this provider try, was each published, and who chose the prompts and the voters?',
    'If a runner can run ten private trials and publish only the best time, their record tells you less about them than about how many trials they were allowed.',
    'Two identical copies of a model get scores of 1,069 and 1,052. If one is released as the model and the other retracted, the public number gains 17 points from chance. Ten attempts make the gain of chance far larger.',
    [
      'Ask how many variants were tested and how many results were published.',
      'Compare gaps between models with the noise measured on identical copies.',
      'Prefer leaderboards with public histories, limits on submissions and balanced sampling.',
    ],
    'Dismissing a leaderboard as worthless because it can be gamed. Its ranking of large gaps can still be informative; what cannot be trusted is a narrow lead achieved after many private tries.',
    [
      [
        'What is the best-of-N strategy on a leaderboard?',
        [
          'Testing variants privately and publishing only the best score',
          'Testing one variant publicly and then averaging its N scores',
          'Testing N models from several providers in the same battles',
        ],
        0,
        'Choosing the best of many noisy scores inflates the result even if no variant is better.',
      ],
      [
        'In the simulation, how did ten private variants change the expected best score?',
        ['About 100 points higher', 'About 10 points higher', 'About 500 points higher'],
        0,
        'The paper reports a notable increase of approximately 100 points in the maximum score.',
      ],
      [
        'What did the identical-checkpoint experiment demonstrate?',
        [
          'Sampling noise alone separated two copies by 17 points',
          'Identical copies always receive exactly the same score',
          'Copies of one model lose against their own first version',
        ],
        0,
        'The scores were 1,069 and 1,052 for the same weights, so small leads can be noise.',
      ],
    ],
    [
      [
        'What is “The Leaderboard Illusion” and why does it matter?',
        [
          'Private testing of many variants and selective publication inflate the published score.',
          'Noise alone can separate identical models by many points.',
          'Data-access differences let some providers overfit the leaderboard’s distribution.',
          'It is multiple testing plus selection, so scores must be read together with the search behind them.',
        ],
        'How would you design a leaderboard that resists this?',
        'Register each submission before scoring, make every score permanent, limit and disclose private attempts per provider, balance sampling, publish uncertainty, and refresh prompts. A holdout that is never shown to providers, and replicate battles for close pairs, give a check on small leads.',
      ],
      [
        'You see that model X leads model Y by 15 points. What do you infer?',
        [
          'It depends on the confidence interval and on the number of variants submitted.',
          'A gap of similar size arose between identical copies of one model in the paper.',
          'On an Elo scale, 15 points is only about a 52% win rate.',
        ],
        'What extra evidence would make you believe the lead?',
        'A stable lead over several months and prompt sets, confidence intervals that separate, agreement on other benchmarks and on your own tasks, and disclosure that the lead is not the best of many private variants.',
      ],
    ],
  ),
];
