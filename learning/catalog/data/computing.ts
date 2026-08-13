import { defineBranch } from "@/learning/catalog/define";

export const theoreticalComputerScienceCatalog = defineBranch({
  id: "computer-science-mathematics",
  title: "Computer Science Mathematics",
  description: "The mathematical theory of computation, algorithms, complexity, verification, and quantum information processing.",
  level: "undergraduate",
  classificationReferences: ["MSC 68"],
  tracks: [
    { id: "theoretical-computer-science", title: "Theoretical Computer Science", prerequisiteIds: ["discrete-core", "reasoning-proof-methods"], modules: [
      { id: "tcs-computation", title: "Models of computation", topics: ["Automata theory", "Formal languages", "Computability", "Turing machines", "Lambda calculus", "Logic in computer science"] },
      { id: "tcs-complexity", title: "Computational complexity", topics: ["Time complexity", "Space complexity", "P and NP", "NP-completeness", "Complexity classes", "Circuit complexity", "Parameterized complexity", "Communication complexity"] },
      { id: "tcs-algorithms", title: "Algorithm theory", topics: ["Algorithm analysis", "Mathematical data structures", "Randomized algorithms", "Approximation algorithms", "Online algorithms", "Distributed algorithms", "Parallel algorithms", "Graph algorithms", "Computational geometry algorithms"] },
      { id: "tcs-symbolic-quantum", title: "Symbolic, verified, and quantum computation", level: "graduate", topics: ["Symbolic computation", "Quantum algorithms", "Quantum complexity", "Formal verification", "Program semantics", "Automated theorem proving"] },
    ] },
  ],
});

export const machineLearningCatalog = defineBranch({
  id: "machine-learning",
  title: "Machine Learning Mathematics",
  description: "Probability, optimization, geometry, computation, and theory behind learning from data.",
  level: "advanced-undergraduate",
  tracks: [
    { id: "machine-learning-foundations", title: "Mathematical Foundations for Machine Learning", prerequisiteIds: ["linear-algebra-core", "probability-foundations", "statistics", "calculus-multivariable", "optimization", "numerical-analysis"], modules: [
      { id: "ml-foundations", title: "Core mathematical tools", topics: ["Vectors and matrices for machine learning", "Probability for machine learning", "Statistics for machine learning", "Optimization for machine learning", "Numerical methods for machine learning", "Automatic differentiation"] },
      { id: "ml-supervised", title: "Supervised learning", topics: ["Linear regression", "Logistic regression", "Regularization", "Bias–variance tradeoff", "Nearest-neighbour methods", "Decision trees", "Ensemble methods", "Support-vector machines", "Kernel methods"] },
      { id: "ml-unsupervised", title: "Unsupervised and latent structure", topics: ["Clustering", "Dimensionality reduction", "Principal component analysis", "Matrix factorization", "Manifold learning", "Representation learning"] },
    ] },
    { id: "statistical-learning", title: "Statistical Learning Theory", level: "graduate", prerequisiteIds: ["machine-learning-foundations", "probability-limit-theory"], modules: [
      { id: "ml-generalization", title: "Generalization and capacity", topics: ["Empirical risk minimization", "Generalization theory", { title: "VC dimension", aliases: ["Vapnik Chervonenkis dimension"] }, "Shattering", "Rademacher complexity", "PAC learning", "Algorithmic stability", "Online learning", "Active learning", "Transfer learning", "Information-theoretic learning"] },
    ] },
    { id: "probabilistic-machine-learning", title: "Probabilistic Machine Learning", level: "graduate", prerequisiteIds: ["probability", "statistics"], modules: [
      { id: "ml-probabilistic-models", title: "Probabilistic models", topics: ["Probabilistic graphical models", "Bayesian machine learning", "Gaussian processes", "Variational inference", "Monte Carlo inference", "Latent-variable models"] },
    ] },
    { id: "deep-learning-mathematics", title: "Deep Learning Mathematics", level: "graduate", prerequisiteIds: ["machine-learning-foundations", "optimization-nonlinear"], modules: [
      { id: "ml-neural-foundations", title: "Neural networks", topics: ["Neural networks", "Backpropagation", "Deep learning mathematics", "Convolutional architectures", "Sequence models", "Attention", "Transformers", "Optimization landscapes in deep learning"] },
      { id: "ml-generative", title: "Generative modeling", topics: ["Generative modeling", "Variational autoencoders", "Generative adversarial models", "Normalizing flows", "Diffusion-model mathematics", "Score matching"] },
      { id: "ml-geometric", title: "Geometric and graph learning", topics: ["Graph machine learning", "Geometric deep learning", "Equivariant neural networks", "Topological methods in machine learning"] },
    ] },
    { id: "reinforcement-learning", title: "Reinforcement Learning", level: "graduate", prerequisiteIds: ["probability", "optimization", "operations-research-systems"], modules: [
      { id: "ml-reinforcement", title: "Sequential learning and decisions", topics: ["Markov decision processes", "Value functions", "Dynamic programming for reinforcement learning", "Value methods", "Policy optimization", "Multi-armed bandits", "Exploration and exploitation", "Multi-agent reinforcement learning"] },
    ] },
    { id: "modern-ai-mathematics", title: "Mathematical Foundations of Modern AI", level: "research-preparation", prerequisiteIds: ["deep-learning-mathematics", "statistical-learning"], modules: [
      { id: "ml-modern-theory", title: "Modern AI theory", topics: ["Scaling laws", "In-context learning theory", "Neural tangent kernels", "Implicit bias", "Mechanistic representation mathematics", "Causal machine learning", "Robustness and distribution shift", "AI alignment mathematics"] },
    ] },
  ],
});

export const dataScienceCatalog = defineBranch({
  id: "data-science-mathematics",
  title: "Data Science Mathematics",
  description: "Mathematics for representing data, finding structure, quantifying uncertainty, and drawing defensible conclusions.",
  level: "undergraduate",
  tracks: [
    { id: "data-science", title: "Data Science", prerequisiteIds: ["statistics-foundations", "linear-algebra-core"], modules: [
      { id: "data-science-core", title: "Data analysis foundations", topics: ["Data representation", "Descriptive analysis", "Probability for data science", "Statistical inference for data science", "Regression for data science", "Classification", "Resampling", "Uncertainty communication"] },
      { id: "data-science-structure", title: "Structure and computation", topics: ["Dimensionality reduction", "Clustering", "Time-series analysis", "Multivariate methods", "Matrix methods", "Statistical computing", "Optimization for data science"] },
      { id: "data-science-causal", title: "Experiments and causality", topics: ["Experimental design", "Causal reasoning", "Observational studies", "Confounding", "Data assimilation", "Inverse problems"] },
    ] },
  ],
});
