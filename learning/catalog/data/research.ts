import { defineBranch } from "@/learning/catalog/define";

export const modernMathematicsCatalog = defineBranch({
  id: "modern-emerging",
  title: "Modern and Emerging Mathematics",
  description: "Cross-cutting areas whose modern form joins several classical branches or supports rapidly developing applications.",
  level: "research-preparation",
  tracks: [
    { id: "modern-data-geometry", title: "Data, Geometry, and Topology", prerequisiteIds: ["algebraic-topology", "probability", "numerical-analysis"], modules: [
      { id: "modern-topological-data", title: "Topological and geometric data methods", topics: ["Topological data analysis", "Persistent homology", "Computational topology", "High-dimensional geometry", "Manifold learning theory", "Geometric data analysis"] },
      { id: "modern-optimal-inverse", title: "Transport, sparsity, and inversion", topics: ["Optimal transport", "Compressed sensing", "Sparse approximation", "Inverse problems", "Uncertainty quantification"] },
    ] },
    { id: "modern-random-analysis", title: "Modern Random Analysis", prerequisiteIds: ["stochastic-processes", "functional-analysis"], modules: [
      { id: "modern-stochastic-analysis", title: "Singular and rough stochastic analysis", topics: ["Rough paths", "Regularity structures", "Singular stochastic PDE", "Random geometry", "Free probability", "High-dimensional probability"] },
    ] },
    { id: "modern-nonclassical-geometry", title: "Modern Geometry and Algebra", prerequisiteIds: ["geometry-topology", "abstract-algebra"], modules: [
      { id: "modern-geometric-algebraic", title: "Cross-cutting geometry", topics: ["Noncommutative geometry", "Tropical geometry", "Geometric group theory", "Geometric analysis", "Derived geometry", "Symplectic topology"] },
      { id: "modern-categorical", title: "Categorical and higher methods", topics: ["Applied category theory", "Higher category theory", "Infinity categories", "Homotopy type theory"] },
    ] },
    { id: "modern-quantum-formal", title: "Quantum and Formal Mathematics", prerequisiteIds: ["quantum-theory", "logic-foundations"], modules: [
      { id: "modern-quantum-information", title: "Quantum information mathematics", topics: ["Mathematical quantum information", "Quantum computing mathematics", "Tensor networks", "Quantum error correction theory"] },
      { id: "modern-formalized", title: "Formal and computer-assisted mathematics", topics: ["Formalized mathematics", "Automated theorem proving", "Interactive theorem proving", "Computer-assisted proof", "Proof-carrying computation"] },
    ] },
    { id: "modern-interdisciplinary", title: "Modern Interdisciplinary Mathematics", modules: [
      { id: "modern-statistical-ai", title: "Modern statistical and AI mathematics", topics: ["Mathematical foundations of modern AI", "High-dimensional statistics", "Algebraic statistics", "Information geometry", "Causal machine learning"] },
      { id: "modern-networks-biology", title: "Networks, brains, and disease", topics: ["Network science", "Mathematical neuroscience", "Mathematical epidemiology", "Systems medicine mathematics"] },
    ] },
  ],
});

export const researchSkillsCatalog = defineBranch({
  id: "research-mathematics",
  title: "Research Mathematics",
  description: "Practices for entering a field, exploring questions, producing trustworthy mathematics, and communicating original work.",
  level: "research-preparation",
  classificationReferences: ["MSC 00"],
  tracks: [
    { id: "research-practice", title: "Research Practice", prerequisiteIds: ["reasoning-proof-methods"], modules: [
      { id: "research-reading", title: "Reading and orientation", topics: ["Reading research papers", "Reading definitions efficiently", "Navigating notation", "Literature search concepts", "Finding examples", "Constructing counterexamples"] },
      { id: "research-exploration", title: "Exploration and discovery", topics: ["Conjecture formation", "Proof exploration", "Abstraction", "Generalization", "Specialization", "Open problems", "Research problem selection"] },
      { id: "research-computation", title: "Research computation", topics: ["Computational experimentation", "Symbolic experimentation", "Numerical experimentation", "Formal proof assistants", "Reproducible mathematical computation"] },
      { id: "research-communication", title: "Research communication", topics: ["Mathematical writing", "Mathematical exposition", "Communicating research", "Seminar mathematics", "Conference mathematics", "Research ethics and attribution"] },
    ] },
    { id: "research-frontier", title: "Research Frontier", level: "research-frontier", modules: [
      { id: "research-frontier-practice", title: "Working at the frontier", level: "research-frontier", topics: [
        { title: "Open-problem landscapes", status: "research-frontier" },
        { title: "Frontier seminar participation", status: "research-frontier" },
        { title: "Original mathematical research", status: "research-frontier" },
        { title: "Evolving research classifications", status: "research-frontier" },
      ] },
    ] },
  ],
});

export const historyPhilosophyCatalog = defineBranch({
  id: "history-philosophy",
  title: "History and Philosophy of Mathematics",
  description: "Optional context for how mathematical ideas, proof, foundations, and views of truth developed.",
  level: "undergraduate",
  classificationReferences: ["MSC 00A30", "MSC 01", "MSC 03A05"],
  tracks: [
    { id: "history-mathematics", title: "History of Mathematics", modules: [
      { id: "history-fields", title: "Histories of mathematical fields", topics: ["History of arithmetic", "History of geometry", "History of algebra", "History of calculus", "History of probability", "History of modern mathematics", "Development of proof"] },
    ] },
    { id: "philosophy-mathematics", title: "Philosophy of Mathematics", modules: [
      { id: "philosophy-schools", title: "Views of mathematics", topics: ["Philosophy of mathematics", "Platonism", "Formalism", "Intuitionism", "Logicism", "Structuralism"] },
      { id: "philosophy-foundations", title: "Foundational questions", topics: ["Infinity", "Mathematical truth", "Foundations crises", "Mathematical explanation", "Objectivity in mathematics"] },
    ] },
    { id: "mathematics-education", title: "Mathematics Education", classificationReferences: ["MSC 97"], modules: [
      { id: "mathematics-education-learning", title: "Learning and curriculum research", topics: ["Mathematics education research", "Mathematical learning progressions", "Mathematics curriculum theory", "Mathematical assessment", "Conceptual and procedural knowledge"] },
      { id: "mathematics-education-teaching", title: "Teaching and participation", topics: ["Mathematical knowledge for teaching", "Inclusive mathematics education", "Equity in mathematics education", "History of mathematics education"] },
    ] },
  ],
});
