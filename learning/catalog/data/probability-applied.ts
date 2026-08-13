import { defineBranch } from "@/learning/catalog/define";

export const probabilityStatisticsCatalog = defineBranch({
  id: "probability-statistics",
  title: "Probability and Statistics",
  description: "Uncertainty, random systems, data, inference, prediction, decisions, and modern high-dimensional methods.",
  level: "undergraduate",
  classificationReferences: ["MSC 60", "MSC 62"],
  tracks: [
    { id: "probability", title: "Probability", prerequisiteIds: ["calculus-single-variable"], modules: [
      { id: "probability-foundations", title: "Probability foundations", topics: ["Probability spaces", "Conditional probability", "Independence", "Random variables", "Discrete distributions", "Continuous distributions", "Expectation", "Variance", "Joint distributions", "Transforms of random variables"] },
      { id: "probability-limit-theory", title: "Limit theory and concentration", level: "graduate", topics: ["Laws of large numbers", "Central limit theorem", "Concentration inequalities", "Large deviations", "Coupling methods", "High-dimensional probability"] },
      { id: "probability-martingales", title: "Martingales and random structures", level: "graduate", topics: ["Martingales", "Stopping times", "Random walks", "Branching processes", "Percolation", "Interacting particle systems", "Random matrices", "Random fields", "Stochastic geometry", "Random geometry", "Free probability"] },
    ] },
    { id: "stochastic-processes", title: "Stochastic Processes", level: "graduate", prerequisiteIds: ["measure-theory", "probability"], modules: [
      { id: "stochastic-processes-core", title: "Core stochastic processes", topics: ["Stochastic processes", "Markov chains", "Poisson processes", "Brownian motion", "Gaussian processes", "Stationary processes", "Ergodic processes"] },
      { id: "stochastic-calculus", title: "Stochastic calculus", topics: ["Stochastic integration", "Itô calculus", "Stochastic differential equations", "Diffusion processes", "Stochastic control foundations", "Rough paths", "Regularity structures"] },
    ] },
    { id: "statistics", title: "Statistics", prerequisiteIds: ["probability-foundations", "linear-algebra-core"], modules: [
      { id: "statistics-foundations", title: "Data and inference", topics: ["Descriptive statistics", "Sampling", "Estimation", "Confidence intervals", "Hypothesis testing", "Likelihood", "Frequentist inference", "Bayesian statistics", "Decision theory"] },
      { id: "statistics-models", title: "Statistical models", topics: ["Regression", "Linear models", "Generalized linear models", "ANOVA", "Experimental design", "Nonparametric statistics", "Multivariate statistics", "Robust statistics"] },
      { id: "statistics-specialized", title: "Specialized statistics", level: "graduate", topics: ["Time series", "Spatial statistics", "Survival analysis", "Causal inference", "Sequential analysis", "Extreme-value theory", "Survey sampling", "Missing data", "Biostatistics", "Financial econometrics"] },
      { id: "statistics-modern", title: "Modern statistical theory", level: "graduate", topics: ["High-dimensional statistics", "Algebraic statistics", "Information geometry", "Statistical learning theory", "Statistical computing"] },
    ] },
  ],
});

export const numericalComputingCatalog = defineBranch({
  id: "numerical-scientific-computing",
  title: "Numerical Analysis and Scientific Computing",
  description: "Reliable approximation and computation for mathematical models, linear systems, differential equations, and uncertainty.",
  level: "undergraduate",
  classificationReferences: ["MSC 65", "MSC 68"],
  tracks: [
    { id: "numerical-analysis", title: "Numerical Analysis", prerequisiteIds: ["calculus-single-variable", "linear-algebra-core"], modules: [
      { id: "numerical-foundations", title: "Numerical foundations", topics: ["Floating-point arithmetic", "Roundoff error", "Error analysis", "Conditioning", "Stability", "Convergence of numerical methods", "Interval arithmetic"] },
      { id: "numerical-basic-methods", title: "Core numerical methods", topics: ["Root finding", "Interpolation", "Numerical differentiation", "Numerical integration", "Approximation algorithms"] },
      { id: "numerical-linear-algebra", title: "Numerical linear algebra", topics: ["Direct linear solvers", "Iterative linear solvers", "Preconditioning", "Eigenvalue algorithms", "Singular value algorithms", "Sparse matrices"] },
      { id: "numerical-differential-equations", title: "Numerical differential equations", topics: ["Numerical ODEs", "Numerical PDEs", "Finite differences", "Finite elements", "Spectral methods", "Adaptive methods"] },
    ] },
    { id: "scientific-computing", title: "Scientific Computing", modules: [
      { id: "scientific-computing-methods", title: "Computational science methods", topics: ["Monte Carlo methods", "Scientific computing", "Parallel numerical methods", "High-performance mathematical computing", "Computational approximation", "Reproducible computation"] },
      { id: "scientific-computing-uncertainty", title: "Uncertainty and inverse computation", topics: ["Uncertainty quantification", "Inverse problems", "Data assimilation", "Parameter estimation", "Sensitivity computation"] },
      { id: "symbolic-computation", title: "Symbolic computation", topics: ["Computer algebra", "Symbolic computation", "Exact arithmetic", "Gröbner basis computation", "Computer-assisted proof"] },
    ] },
  ],
});

export const optimizationOperationsCatalog = defineBranch({
  id: "optimization-operations-research",
  title: "Optimization and Operations Research",
  description: "Choosing the best feasible action in continuous, discrete, uncertain, and operational systems.",
  level: "undergraduate",
  classificationReferences: ["MSC 49", "MSC 90"],
  tracks: [
    { id: "optimization", title: "Optimization", prerequisiteIds: ["calculus-multivariable", "linear-algebra-core"], modules: [
      { id: "optimization-linear-convex", title: "Linear and convex optimization", topics: ["Linear programming", "Simplex method", "Linear programming duality", "Convex sets", "Convex functions", "Convex analysis", "Convex optimization", "Semidefinite programming"] },
      { id: "optimization-nonlinear", title: "Nonlinear optimization", topics: ["Unconstrained optimization", "Constrained optimization", "Lagrange multipliers", "KKT conditions", "Nonsmooth optimization", "Global optimization", "Variational inequalities"] },
      { id: "optimization-discrete-uncertain", title: "Discrete and uncertain optimization", topics: ["Integer programming", "Combinatorial optimization", "Dynamic programming", "Stochastic optimization", "Robust optimization", "Multiobjective optimization"] },
      { id: "optimization-modern", title: "Modern optimization", level: "graduate", topics: ["Optimal transport", "Compressed sensing", "Sparse approximation", "Proximal algorithms", "Distributed optimization", "Optimization landscapes"] },
    ] },
    { id: "operations-research", title: "Operations Research", modules: [
      { id: "operations-research-networks", title: "Networks and allocation", topics: ["Network optimization", "Transportation problems", "Assignment problems", "Resource allocation", "Facility location", "Logistics"] },
      { id: "operations-research-systems", title: "Operational systems", topics: ["Scheduling", "Inventory theory", "Queueing theory", "Simulation", "Decision analysis", "Markov decision processes", "Reliability theory", "Operations planning"] },
    ] },
  ],
});

export const controlSystemsCatalog = defineBranch({
  id: "control-systems",
  title: "Control and Systems Theory",
  description: "Dynamics, feedback, estimation, and decision-making for engineered and natural systems.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 93"],
  tracks: [
    { id: "control-theory", title: "Control Theory", prerequisiteIds: ["ordinary-differential-equations", "linear-algebra-core"], modules: [
      { id: "control-linear", title: "Linear systems and feedback", topics: ["Linear systems", "State-space models", "Controllability", "Observability", "System stability", "Feedback control", "Frequency-domain methods", "Root locus"] },
      { id: "control-advanced", title: "Advanced control", level: "graduate", topics: ["Optimal control", "Nonlinear control", "Robust control", "Adaptive control", "Stochastic control", "Model predictive control", "Hybrid systems"] },
      { id: "control-estimation", title: "Estimation and identification", topics: ["System identification", "Filtering", "Kalman filters", "State estimation", "Bayesian filtering"] },
    ] },
  ],
});

export const informationCodingCatalog = defineBranch({
  id: "information-coding",
  title: "Information, Coding, and Cryptography",
  description: "Quantifying information, communicating through noise, and securing computation with mathematical structure.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 94"],
  tracks: [
    { id: "information-theory", title: "Information Theory", prerequisiteIds: ["probability-foundations"], modules: [
      { id: "information-theory-core", title: "Information measures and limits", topics: ["Entropy", "Joint entropy", "Conditional entropy", "Mutual information", "Source coding", "Channel capacity", "Noisy-channel coding theorem", "Rate-distortion theory", "Information inequalities"] },
      { id: "information-theory-advanced", title: "Advanced information theory", level: "graduate", topics: ["Network information theory", "Algorithmic information theory", "Information geometry", "Quantum information theory"] },
    ] },
    { id: "coding-theory", title: "Coding Theory", prerequisiteIds: ["linear-algebra-core", "abstract-algebra-core"], modules: [
      { id: "coding-theory-core", title: "Error control codes", topics: ["Error-detecting codes", "Error-correcting codes", "Linear codes", "Hamming codes", "Cyclic codes", "Reed–Solomon codes", "BCH codes", "Convolutional codes", "LDPC codes", "Coding bounds", "Algebraic coding theory", "Quantum error correction"] },
    ] },
    { id: "cryptography", title: "Cryptography", prerequisiteIds: ["elementary-number-theory", "theoretical-computer-science"], modules: [
      { id: "cryptography-foundations", title: "Classical and public-key mathematics", topics: ["Classical ciphers", "Modular arithmetic for cryptography", "Public-key cryptography", "RSA", "Diffie–Hellman key exchange", "Elliptic-curve cryptography", "Finite-field cryptography", "Cryptographic hash mathematics", "Digital signatures"] },
      { id: "cryptography-modern", title: "Modern cryptographic mathematics", level: "graduate", topics: ["Lattice-based cryptography", "Coding-based cryptography", "Post-quantum cryptography", "Zero-knowledge proof mathematics", "Cryptographic protocols", "Computational number theory for cryptography"] },
    ] },
  ],
});

export const modelingCatalog = defineBranch({
  id: "mathematical-modeling",
  title: "Mathematical Modeling",
  description: "A cross-disciplinary path for turning questions into testable, interpretable mathematical models.",
  level: "undergraduate",
  classificationReferences: ["MSC 00A71", "MSC 00A72"],
  tracks: [
    { id: "modeling-practice", title: "Modeling Practice", modules: [
      { id: "modeling-formulation", title: "Model formulation", topics: ["Defining variables", "Model assumptions", "Dimensional analysis", "Scaling", "Model construction", "Discrete models", "Continuous models", "Deterministic models", "Stochastic models"] },
      { id: "modeling-analysis", title: "Model analysis and trust", topics: ["Parameter estimation", "Sensitivity analysis", "Model validation", "Model uncertainty", "Simulation", "Inverse problems in modeling", "Model comparison"] },
    ] },
  ],
});
