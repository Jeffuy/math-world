import { defineBranch } from "@/learning/catalog/define";

export const discreteCatalog = defineBranch({
  id: "discrete-mathematics",
  title: "Discrete Mathematics",
  description: "Finite structures, counting, graphs, recurrences, algorithms, and discrete models.",
  level: "undergraduate",
  classificationReferences: ["MSC 05", "MSC 06"],
  tracks: [
    { id: "discrete-core", title: "Discrete structures", prerequisiteIds: ["reasoning-language"], modules: [
      { id: "discrete-counting", title: "Counting and recurrences", topics: ["Sum and product rules", "Permutations", "Combinations", "Inclusion–exclusion", "Pigeonhole principle", "Recurrence relations", "Generating functions", "Discrete probability"] },
      { id: "discrete-structures", title: "Relations and algebraic structures", topics: ["Relations", "Equivalence relations", "Partial orders", "Boolean algebra", "Lattices", "Discrete structures"] },
      { id: "discrete-algorithms", title: "Algorithms and complexity", topics: ["Algorithms", "Asymptotic complexity", "Recursion", "Correctness of algorithms", "Greedy algorithms", "Dynamic programming foundations"] },
    ] },
    { id: "graph-theory", title: "Graph Theory", modules: [
      { id: "graph-theory-core", title: "Graphs and networks", topics: ["Graphs", "Directed graphs", "Trees", "Connectivity", "Eulerian paths", "Hamiltonian paths", "Matchings", "Graph colorings", "Planar graphs", "Network flows"] },
      { id: "graph-theory-advanced", title: "Advanced graph theory", level: "graduate", topics: ["Extremal graph theory", "Spectral graph theory", "Random graphs", "Graph minors", "Infinite graphs", "Topological graph theory"] },
    ] },
    { id: "combinatorics", title: "Combinatorics", modules: [
      { id: "combinatorics-enumerative", title: "Enumerative and algebraic combinatorics", topics: ["Enumerative combinatorics", "Generating functions", "Partitions", "Young tableaux", "Symmetric functions", "Algebraic combinatorics", "Posets"] },
      { id: "combinatorics-extremal", title: "Extremal and probabilistic combinatorics", topics: ["Extremal combinatorics", "Probabilistic method", "Ramsey theory", "Additive combinatorics", "Hypergraphs", "Design theory", "Finite geometries", "Matroid theory"] },
      { id: "combinatorics-geometric", title: "Geometric combinatorics", topics: ["Geometric combinatorics", "Convex polytopes", "Discrete geometry", "Incidence combinatorics"] },
    ] },
  ],
});

export const abstractAlgebraCatalog = defineBranch({
  id: "abstract-algebra",
  title: "Pure Algebra",
  description: "Groups, rings, fields, modules, representations, categories, and higher algebraic structures.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 06", "MSC 08", "MSC 12", "MSC 13", "MSC 15", "MSC 16", "MSC 17", "MSC 18", "MSC 19", "MSC 20", "MSC 22"],
  tracks: [
    { id: "abstract-algebra-core", title: "Abstract Algebra", prerequisiteIds: ["reasoning-proof-methods", "linear-algebra-core"], modules: [
      { id: "algebra-groups", title: "Group theory", topics: ["Groups", "Subgroups", "Cyclic groups", "Permutation groups", "Cosets", "Quotient groups", "Group homomorphisms", "Isomorphism theorems", "Group actions", "Sylow theory", "Finite groups", "Solvable groups", "Nilpotent groups", "Infinite groups"] },
      { id: "algebra-rings", title: "Ring and module theory", topics: ["Rings", "Ideals", "Quotient rings", "Integral domains", "Principal ideal domains", "Unique factorization domains", "Modules", "Noetherian rings", "Artinian rings", "Noncommutative rings", "Associative algebras"] },
      { id: "algebra-fields", title: "Field theory", topics: ["Fields", "Field extensions", "Algebraic extensions", "Transcendence", "Finite fields", "Splitting fields", "Separability", { title: "Galois theory", aliases: ["Galois"] }] },
      { id: "algebra-additional", title: "Additional algebraic structures", topics: ["Semigroups", "Monoids", "Ordered algebraic structures", "Universal algebra", "Nonassociative algebra", "Lie algebras", "Jordan algebras", "Alternative algebras"] },
    ] },
    { id: "commutative-algebra", title: "Commutative Algebra", level: "graduate", prerequisiteIds: ["abstract-algebra-core"], modules: [
      { id: "commutative-algebra-core", title: "Commutative rings and modules", topics: ["Prime ideals", "Maximal ideals", "Localization", "Modules over commutative rings", "Exact sequences", "Noetherian modules", "Primary decomposition", "Krull dimension", "Integral dependence", "Valuations", "Completions", "Regular local rings", "Cohen–Macaulay rings", "Homological methods", "Computational commutative algebra"] },
    ] },
    { id: "category-theory", title: "Category Theory and Homological Algebra", level: "graduate", prerequisiteIds: ["abstract-algebra-core"], modules: [
      { id: "category-theory-core", title: "Categories and universal constructions", topics: ["Categories", "Functors", "Natural transformations", "Universal properties", "Limits", "Colimits", "Adjunctions", "Monads", "Yoneda lemma"] },
      { id: "homological-algebra", title: "Homological algebra", topics: ["Abelian categories", "Chain complexes", "Homology", "Derived functors", "Ext functor", "Tor functor", "Derived categories", "Triangulated categories"] },
      { id: "category-theory-higher", title: "Higher and applied categories", level: "advanced-graduate", topics: ["Enriched categories", "Higher categories", "Infinity categories", "Applied category theory"] },
    ] },
    { id: "representation-lie-theory", title: "Representation Theory and Lie Theory", level: "graduate", prerequisiteIds: ["abstract-algebra-core", "linear-algebra-inner-products"], modules: [
      { id: "representation-theory", title: "Representation theory", topics: ["Group representations", "Characters", "Finite-group representations", "Representation categories", "Harmonic-analysis connections", "Geometric representation theory"] },
      { id: "lie-theory", title: "Lie theory", topics: ["Lie groups", "Lie algebras", "Root systems", "Semisimple Lie algebras", "Highest-weight theory", "Algebraic groups"] },
    ] },
    { id: "higher-algebra-k-theory", title: "K-Theory and Higher Algebra", level: "advanced-graduate", prerequisiteIds: ["category-theory", "algebraic-topology"], modules: [
      { id: "k-theory", title: "K-theory", topics: ["Algebraic K-theory", "Topological K-theory", "Operator K-theory", "Generalized cohomology"] },
      { id: "higher-algebra", title: "Higher algebra", topics: ["Spectra", "Stable homotopy theory", "Operads", "Higher algebra", "Derived algebraic geometry", "Homotopical algebra"] },
    ] },
  ],
});

export const numberTheoryCatalog = defineBranch({
  id: "number-theory",
  title: "Number Theory",
  description: "Arithmetic structure from divisibility and congruences through analytic, algebraic, and geometric number theory.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 11"],
  tracks: [
    { id: "elementary-number-theory", title: "Elementary Number Theory", modules: [
      { id: "number-theory-elementary", title: "Elementary arithmetic structure", topics: ["Divisibility", "Prime numbers", "Congruences", "Diophantine equations", "Arithmetic functions", "Quadratic residues", "Continued fractions", "Geometry of numbers"] },
    ] },
    { id: "analytic-number-theory", title: "Analytic Number Theory", level: "graduate", prerequisiteIds: ["complex-analysis", "measure-theory"], modules: [
      { id: "number-theory-analytic", title: "Analytic methods in number theory", topics: ["Distribution of primes", "Riemann zeta function", "Dirichlet series", "Dirichlet characters", "Prime number theorem", "Sieve methods", "Exponential sums", "Additive number theory", "Probabilistic number theory"] },
    ] },
    { id: "algebraic-number-theory", title: "Algebraic Number Theory", level: "graduate", prerequisiteIds: ["abstract-algebra-core"], modules: [
      { id: "number-theory-algebraic", title: "Number fields and local methods", topics: ["Number fields", "Algebraic integers", "Ideals in number fields", "Class groups", "Units in number fields", "Ramification", "Local fields", "Valuations", "p-adic numbers", "p-adic analysis"] },
    ] },
    { id: "arithmetic-geometry", title: "Arithmetic Geometry", level: "advanced-graduate", prerequisiteIds: ["algebraic-number-theory", "algebraic-geometry"], modules: [
      { id: "number-theory-arithmetic-geometry", title: "Geometry of arithmetic equations", topics: ["Elliptic curves", "Abelian varieties", "Diophantine geometry", "Modular forms", "Automorphic forms", "Galois representations", "Galois cohomology", "Arithmetic schemes"] },
      { id: "number-theory-computational", title: "Computational and transcendental number theory", topics: ["Computational number theory", "Transcendental number theory", "Integer factorization algorithms", "Primality testing"] },
    ] },
  ],
});

export const geometryTopologyCatalog = defineBranch({
  id: "geometry-topology",
  title: "Geometry and Topology",
  description: "Geometric structures and spaces from classical geometry to manifolds, homotopy, schemes, and modern geometric analysis.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 14", "MSC 32", "MSC 51", "MSC 52", "MSC 53", "MSC 54", "MSC 55", "MSC 57", "MSC 58"],
  tracks: [
    { id: "advanced-geometry", title: "Advanced Geometry", modules: [
      { id: "geometry-classical-advanced", title: "Classical and discrete geometries", topics: ["Euclidean geometry", "Affine geometry", "Projective geometry", "Convex geometry", "Discrete geometry", "Computational geometry", "Metric geometry", "Finite geometry", "Transformation groups", "Incidence geometry"] },
      { id: "differential-geometry", title: "Differential Geometry", level: "graduate", topics: ["Smooth manifolds", "Tangent spaces", "Differential forms", "Riemannian geometry", "Pseudo-Riemannian geometry", "Connections", "Curvature", "Geodesics", "Symplectic geometry", "Contact geometry", "Complex geometry", "Geometric analysis", "Global analysis"], prerequisiteIds: ["linear-algebra-core", "calculus-multivariable", "real-analysis", "general-topology"] },
      { id: "geometric-measure", title: "Geometric measure theory", level: "graduate", topics: ["Hausdorff measure", "Rectifiable sets", "Currents", "Minimal surfaces", "Calculus of variations in geometry"] },
    ] },
    { id: "general-topology", title: "General Topology", prerequisiteIds: ["real-analysis-metric"], modules: [
      { id: "topology-general", title: "Topological spaces", topics: ["Topological spaces", "Bases and subbases", "Continuity in topology", "Product spaces", "Quotient spaces", "Separation axioms", "Compactness", "Connectedness", "Metrization theorems"] },
    ] },
    { id: "algebraic-topology", title: "Algebraic Topology", level: "graduate", prerequisiteIds: ["general-topology", "abstract-algebra-core"], modules: [
      { id: "topology-algebraic-core", title: "Homotopy and homology", topics: ["Fundamental groups", "Covering spaces", "Singular homology", "Cohomology", "CW complexes", "Homotopy", "Homotopy groups", "Fibrations"] },
      { id: "topology-algebraic-advanced", title: "Advanced algebraic topology", level: "advanced-graduate", topics: ["Spectral sequences", "Characteristic classes", "Stable homotopy theory", "Generalized cohomology"] },
    ] },
    { id: "geometric-differential-topology", title: "Geometric and Differential Topology", level: "graduate", prerequisiteIds: ["general-topology", "differential-geometry"], modules: [
      { id: "topology-manifolds", title: "Topology of manifolds", topics: ["Manifolds", "Cobordism", "Transversality", "Morse theory", "Surgery theory", "Foliations", "Singularity theory"] },
      { id: "topology-low-dimensional", title: "Low-dimensional topology", topics: ["Knot theory", "Three-manifolds", "Four-manifolds", "Low-dimensional topology", "Quantum topology"] },
    ] },
    { id: "algebraic-geometry", title: "Algebraic Geometry", level: "graduate", prerequisiteIds: ["abstract-algebra-core", "commutative-algebra", "general-topology", "category-theory"], modules: [
      { id: "algebraic-geometry-foundations", title: "Varieties and schemes", topics: ["Affine varieties", "Projective varieties", "Coordinate rings", "Schemes", "Sheaves", "Morphisms of schemes", "Divisors", "Line bundles"] },
      { id: "algebraic-geometry-cohomology", title: "Cohomology and intersection", topics: ["Sheaf cohomology", "Intersection theory", "Algebraic curves", "Algebraic surfaces", "Singularities", "Moduli spaces", "Stacks"] },
      { id: "algebraic-geometry-modern", title: "Modern algebraic geometry", level: "advanced-graduate", topics: ["Étale theory", "Derived methods", "Birational geometry", "Arithmetic geometry", "Tropical geometry"] },
    ] },
  ],
});

export const logicFoundationsCatalog = defineBranch({
  id: "logic-foundations",
  title: "Logic and Foundations",
  description: "Formal reasoning, sets, models, proofs, computation, types, and alternative foundations of mathematics.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 03"],
  tracks: [
    { id: "mathematical-logic", title: "Mathematical Logic", prerequisiteIds: ["reasoning-language"], modules: [
      { id: "logic-formal", title: "Formal logic", topics: ["Propositional logic", "First-order logic", "Syntax and semantics", "Soundness", "Completeness theorem", "Decidability", "Incompleteness theorems"] },
      { id: "logic-model-proof", title: "Model and proof theory", level: "graduate", topics: ["Model theory", "Compactness theorem", "Proof theory", "Ordinal analysis", "Reverse mathematics"] },
      { id: "logic-computability", title: "Computability", topics: ["Computability theory", "Recursion theory", "Turing machines", "Recursive functions", "Undecidable problems"] },
    ] },
    { id: "set-theory", title: "Set Theory", level: "graduate", modules: [
      { id: "set-theory-axiomatic", title: "Axiomatic set theory", topics: ["Axiomatic set theory", "Zermelo–Fraenkel set theory", "Ordinal numbers", "Cardinal numbers", "Axiom of choice", "Transfinite induction", "Forcing", "Large cardinals", "Descriptive set theory"] },
    ] },
    { id: "type-constructive-foundations", title: "Type Theory and Constructive Foundations", level: "graduate", modules: [
      { id: "type-theory", title: "Types and constructive mathematics", topics: ["Type theory", "Dependent types", "Homotopy type theory", "Constructive mathematics", "Intuitionistic logic", "Proof assistants", "Formalized mathematics", "Foundations of category theory"] },
    ] },
  ],
});
