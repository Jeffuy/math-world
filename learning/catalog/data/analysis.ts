import { defineBranch } from "@/learning/catalog/define";

export const reasoningCatalog = defineBranch({
  id: "reasoning-proof",
  title: "Mathematical Reasoning and Proof",
  description: "A reusable path for definitions, logic, conjecture, proof construction, proof reading, and proof critique.",
  level: "undergraduate",
  classificationReferences: ["MSC 03"],
  tracks: [
    { id: "reasoning-language", title: "Mathematical language", modules: [
      { id: "reasoning-logic", title: "Statements and logic", topics: ["Statements", "Truth values", "Predicates", "Quantifiers", "Implication", "Logical equivalence", "Negation", "Truth tables"] },
      { id: "reasoning-sets-functions", title: "Sets, relations, and functions", topics: ["Sets", "Subsets", "Set operations", "Cartesian products", "Relations", "Equivalence relations", "Functions", "Injective functions", "Surjective functions", "Bijective functions"] },
      { id: "reasoning-definitions", title: "Definitions and theorems", topics: ["Mathematical definitions", "Examples and nonexamples", "Theorem structure", "Necessary and sufficient conditions", "Existence", "Uniqueness", "Counterexamples"] },
    ] },
    { id: "reasoning-proof-methods", title: "Proof methods", modules: [
      { id: "reasoning-core-proofs", title: "Core proof forms", topics: ["Direct proof", "Proof by cases", "Contrapositive", "Proof by contradiction", "Constructive proof", "Existence proofs", "Uniqueness proofs"] },
      { id: "reasoning-induction", title: "Induction and discrete arguments", topics: ["Mathematical induction", "Strong induction", "Structural induction", "Invariants", "Extremal arguments", "Pigeonhole principle"] },
      { id: "reasoning-practice", title: "Working with proof", topics: ["Reading proofs", "Proof writing", "Proof critique", "Conjecture formation", "Finding counterexamples", "Proof planning", "Communicating a proof"] },
    ] },
  ],
});

export const calculusCatalog = defineBranch({
  id: "calculus",
  title: "Analysis and Calculus",
  description: "Change, accumulation, approximation, infinite processes, and multivariable geometry from intuition to theorem.",
  level: "undergraduate",
  classificationReferences: ["MSC 26", "MSC 28", "MSC 40"],
  tracks: [
    { id: "calculus-single-variable", title: "Single-variable calculus", modules: [
      { id: "calculus-limits", title: "Limits and continuity", topics: ["Limits", "One-sided limits", "Limits at infinity", "Continuity", "Intermediate Value Theorem", "Asymptotes", "Epsilon-delta intuition"] },
      { id: "calculus-derivatives", title: "Derivatives", topics: ["Derivative as a limit", "Derivative rules", "Chain rule", "Implicit differentiation", "Related rates", "Linear approximation", "Optimization", "Curve sketching", "Mean Value Theorem"] },
      { id: "calculus-integrals", title: "Integrals", topics: ["Antiderivatives", "Riemann sums", "Definite integrals", "Fundamental Theorem of Calculus", "Substitution", "Integration by parts", "Partial fractions", "Improper integrals", "Numerical integration"] },
      { id: "calculus-series", title: "Infinite sequences and series", topics: ["Sequence convergence", "Infinite series", "Integral test", "Comparison tests", "Ratio test", "Root test", "Alternating series", "Absolute convergence", "Power series", "Taylor series", "Fourier-series intuition"] },
    ] },
    { id: "calculus-multivariable", title: "Multivariable calculus", prerequisiteIds: ["linear-algebra-core"], modules: [
      { id: "calculus-space", title: "Geometry of space", topics: ["Vectors in space", "Lines and planes in space", "Quadric surfaces", "Vector-valued functions", "Arc length and curvature"] },
      { id: "calculus-multivariable-functions", title: "Multivariable functions", topics: ["Functions of several variables", "Partial derivatives", "Gradient", "Directional derivatives", "Tangent planes", "Total derivative", "Multivariable Taylor approximation", "Extrema", "Lagrange multipliers"] },
      { id: "calculus-multiple-integrals", title: "Multiple integrals", topics: ["Double integrals", "Triple integrals", "Polar integration", "Cylindrical coordinates", "Spherical coordinates", "Change of variables", "Jacobian determinant"] },
    ] },
    { id: "calculus-vector", title: "Vector calculus", prerequisiteIds: ["calculus-multivariable"], modules: [
      { id: "calculus-vector-fields", title: "Vector fields and integrals", topics: ["Vector fields", "Line integrals", "Conservative fields", "Surface integrals", "Flux", "Divergence", "Curl"] },
      { id: "calculus-integral-theorems", title: "Integral theorems", topics: ["Green's theorem", "Stokes' theorem", "Divergence theorem", "Differential-forms intuition"] },
    ] },
  ],
});

export const linearAlgebraCatalog = defineBranch({
  id: "linear-algebra",
  title: "Linear Algebra",
  description: "Linear systems, vector spaces, transformations, spectral structure, tensors, and computational methods.",
  level: "undergraduate",
  classificationReferences: ["MSC 15"],
  tracks: [
    { id: "linear-algebra-core", title: "Core linear algebra", prerequisiteIds: ["algebra-functions"], modules: [
      { id: "linear-algebra-systems", title: "Systems and matrices", topics: ["Linear systems", "Matrices", "Matrix arithmetic", "Gaussian elimination", "Row-reduced echelon form", "Matrix inverses", "LU factorization"] },
      { id: "linear-algebra-vector-spaces", title: "Vector spaces", topics: ["Vector spaces", "Subspaces", "Span", "Linear independence", "Basis", "Dimension", "Coordinates and change of basis"] },
      { id: "linear-algebra-transformations", title: "Linear transformations", topics: ["Linear transformations", "Kernel", "Image", "Rank-nullity theorem", "Matrix representations", "Composition of linear maps", "Isomorphisms"] },
      { id: "linear-algebra-determinants", title: "Determinants and eigenstructure", topics: ["Determinants", "Eigenvalues", "Eigenvectors", "Characteristic polynomial", "Diagonalization", "Jordan canonical form", "Cayley-Hamilton theorem"] },
    ] },
    { id: "linear-algebra-inner-products", title: "Inner products and spectral methods", modules: [
      { id: "linear-algebra-orthogonality", title: "Orthogonality", topics: ["Inner-product spaces", "Orthogonality", "Orthogonal complements", "Projections", "Gram-Schmidt process", "Least squares", "QR factorization"] },
      { id: "linear-algebra-spectral", title: "Spectral structure", topics: ["Spectral theorem", "Self-adjoint operators", "Normal operators", "Positive-definite matrices", "Singular value decomposition", "Principal component connections"] },
      { id: "linear-algebra-multilinear", title: "Bilinear and multilinear algebra", level: "advanced-undergraduate", topics: ["Bilinear forms", "Quadratic forms", "Dual spaces", "Multilinear maps", "Tensor products", "Exterior algebra", "Canonical forms"] },
    ] },
  ],
});

export const differentialEquationsCatalog = defineBranch({
  id: "differential-equations",
  title: "Differential and Functional Equations",
  description: "Equations for change across time and space, from elementary solution methods to weak and nonlinear theory.",
  level: "undergraduate",
  classificationReferences: ["MSC 34", "MSC 35", "MSC 39", "MSC 45"],
  tracks: [
    { id: "ordinary-differential-equations", title: "Ordinary Differential Equations", prerequisiteIds: ["calculus-single-variable", "linear-algebra-core"], modules: [
      { id: "ode-first-order", title: "First-order ODEs", topics: [{ title: "Ordinary differential equations", aliases: ["ODE", "ODEs"] }, "Separable equations", "First-order linear equations", "Exact equations", "Existence and uniqueness for ODEs", "Numerical slope fields"] },
      { id: "ode-higher-systems", title: "Higher order and systems", topics: ["Higher-order linear equations", "Constant-coefficient equations", "Systems of ODEs", "Matrix exponential", "Laplace transforms", "Series solutions", "Boundary-value problems"] },
      { id: "ode-nonlinear", title: "Nonlinear dynamics", topics: ["Phase planes", "Equilibria", "Stability", "Lyapunov functions", "Nonlinear ODEs", "Bifurcations", "Limit cycles"] },
    ] },
    { id: "partial-differential-equations", title: "Partial Differential Equations", level: "graduate", prerequisiteIds: ["real-analysis", "measure-theory", "functional-analysis"], modules: [
      { id: "pde-classical", title: "Classical PDEs", topics: [{ title: "Partial differential equations", aliases: ["PDE", "PDEs"] }, "First-order PDEs", "Method of characteristics", "Heat equation", "Wave equation", "Laplace equation", "PDE classification", "Fourier methods"] },
      { id: "pde-modern", title: "Modern PDE theory", topics: ["Weak solutions", "Sobolev spaces for PDE", "Elliptic PDE", "Parabolic PDE", "Hyperbolic PDE", "Nonlinear PDE", "Conservation laws", "Distributions in PDE", { title: "Navier–Stokes equations", aliases: ["Navier Stokes"] }] },
    ] },
    { id: "other-equations", title: "Other equation families", modules: [
      { id: "equations-discrete-integral", title: "Discrete, integral, and delayed equations", topics: ["Difference equations", "Functional equations", "Integral equations", "Delay differential equations", "Differential-algebraic equations"] },
    ] },
  ],
});

export const advancedAnalysisCatalog = defineBranch({
  id: "advanced-analysis",
  title: "Advanced Analysis",
  description: "Rigorous real and complex analysis, measure, operators, harmonic methods, approximation, and dynamics.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 26", "MSC 28", "MSC 30", "MSC 31", "MSC 32", "MSC 33", "MSC 41", "MSC 42", "MSC 46", "MSC 47"],
  tracks: [
    { id: "real-analysis", title: "Real Analysis", prerequisiteIds: ["calculus-single-variable", "reasoning-proof-methods"], modules: [
      { id: "real-analysis-real-numbers", title: "Real numbers and convergence", topics: ["Construction of real numbers", "Completeness of the real numbers", "Sequences", "Cauchy sequences", "Limsup and liminf", "Series of real numbers", "Topology of the real line"] },
      { id: "real-analysis-functions", title: "Functions of a real variable", topics: ["Continuity", "Uniform continuity", "Differentiation in real analysis", "Riemann integration", "Pointwise convergence", "Uniform convergence", "Sequences of functions"] },
      { id: "real-analysis-metric", title: "Metric and normed spaces", topics: ["Metric spaces", "Normed spaces", "Compactness", "Connectedness", "Contraction mapping theorem", "Rigorous multivariable analysis"] },
    ] },
    { id: "measure-theory", title: "Measure Theory and Integration", level: "graduate", prerequisiteIds: ["real-analysis"], modules: [
      { id: "measure-foundations", title: "Measure foundations", topics: ["Sigma-algebras", "Measures", "Measurable functions", "Lebesgue measure", "Lebesgue integration", "Monotone convergence theorem", "Dominated convergence theorem", "Fatou's lemma"] },
      { id: "measure-advanced", title: "Advanced measure", topics: ["Product measures", "Fubini's theorem", "Signed measures", "Radon–Nikodym theorem", "Lp spaces", "Modes of convergence", "Radon measures", "Differentiation of measures", "Geometric measure theory foundations"] },
    ] },
    { id: "complex-analysis", title: "Complex Analysis", prerequisiteIds: ["real-analysis"], modules: [
      { id: "complex-analysis-core", title: "Functions of one complex variable", topics: ["Complex functions", "Analytic functions", "Cauchy–Riemann equations", "Contour integration", "Cauchy's theorem", "Cauchy's integral formula", "Complex power series", "Laurent series", "Singularities", "Residue theorem"] },
      { id: "complex-analysis-geometry", title: "Complex geometry and continuation", level: "graduate", topics: ["Conformal mappings", "Analytic continuation", "Harmonic functions", "Riemann surfaces", "Several complex variables", "Complex manifolds", "Analytic spaces"] },
    ] },
    { id: "functional-analysis", title: "Functional Analysis", level: "graduate", prerequisiteIds: ["measure-theory", "linear-algebra-inner-products"], modules: [
      { id: "functional-analysis-spaces", title: "Banach and Hilbert spaces", topics: ["Banach spaces", "Hilbert spaces", "Bounded operators", "Dual spaces", "Hahn–Banach theorem", "Open mapping theorem", "Closed graph theorem", "Uniform boundedness principle", "Weak topologies"] },
      { id: "functional-analysis-operators", title: "Operators and generalized functions", topics: ["Compact operators", "Spectral theory", "Banach algebras", "C*-algebras", "Von Neumann algebras", "Distributions", "Locally convex spaces", "Nonlinear functional analysis"] },
    ] },
    { id: "harmonic-analysis", title: "Harmonic and Fourier Analysis", level: "graduate", prerequisiteIds: ["measure-theory", "functional-analysis"], modules: [
      { id: "harmonic-fourier", title: "Fourier methods", topics: ["Fourier series", "Fourier transform", "Convolution", "Harmonic functions", "Distributions in Fourier analysis", "Wavelets", "Time-frequency analysis"] },
      { id: "harmonic-modern", title: "Modern harmonic analysis", topics: ["Maximal functions", "Singular integrals", "Hardy spaces", "Littlewood–Paley theory", "Abstract harmonic analysis", "Representation-theoretic harmonic analysis"] },
    ] },
    { id: "operator-theory", title: "Operator Theory", level: "graduate", prerequisiteIds: ["functional-analysis"], modules: [
      { id: "operator-theory-core", title: "Linear operators", topics: ["Bounded operators", "Unbounded operators", "Operator spectra", "Compact operators", "Normal operators", "Self-adjoint operators", "Operator algebras", "Semigroups of operators", "Functional calculus", "Fredholm theory", "Spectral operators"] },
    ] },
    { id: "special-functions-approximation", title: "Special Functions and Approximation", modules: [
      { id: "special-functions", title: "Special functions and transforms", topics: ["Gamma function", "Beta function", "Orthogonal polynomials", "Hypergeometric functions", "Bessel functions", "Elliptic functions", "Special-function asymptotics", "Integral transforms", "Laplace transforms", "Wavelet transforms"] },
      { id: "approximation-theory", title: "Approximation and asymptotics", topics: ["Approximation theory", "Polynomial approximation", "Interpolation", "Splines", "Orthogonal approximation", "Rational approximation", "Asymptotic analysis", "Summability", "Sequence transformations"] },
    ] },
    { id: "dynamical-systems", title: "Dynamical Systems and Ergodic Theory", level: "graduate", prerequisiteIds: ["ordinary-differential-equations", "measure-theory"], modules: [
      { id: "dynamics-core", title: "Dynamical systems", topics: ["Discrete dynamical systems", "Continuous dynamical systems", "Phase spaces", "Fixed points", "Periodic orbits", "Bifurcation theory", "Chaos", "Lyapunov exponents", "Symbolic dynamics", "Hamiltonian systems"] },
      { id: "ergodic-theory", title: "Ergodic theory", topics: ["Measure-preserving systems", "Ergodicity", "Mixing", "Dynamical entropy", "Smooth dynamics", "Complex dynamics", "Random dynamical systems"] },
    ] },
  ],
});
