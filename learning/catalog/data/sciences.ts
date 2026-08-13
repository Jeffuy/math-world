import { defineBranch } from "@/learning/catalog/define";

export const mathematicalPhysicsCatalog = defineBranch({
  id: "mathematical-physics",
  title: "Mathematical Physics",
  description: "Mathematical structures for mechanics, fields, matter, waves, spacetime, quantum theory, and physical computation.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 70", "MSC 74", "MSC 76", "MSC 78", "MSC 80", "MSC 81", "MSC 82", "MSC 83"],
  tracks: [
    { id: "classical-mechanics", title: "Classical Mechanics", prerequisiteIds: ["ordinary-differential-equations", "calculus-vector"], modules: [
      { id: "physics-classical-mechanics", title: "Particle and rigid-body mechanics", topics: ["Newtonian mechanics", "Lagrangian mechanics", "Hamiltonian mechanics", "Rigid-body dynamics", "Celestial mechanics", "Calculus of variations"] },
    ] },
    { id: "continuum-fluid-mechanics", title: "Continuum and Fluid Mechanics", prerequisiteIds: ["partial-differential-equations"], modules: [
      { id: "physics-solids", title: "Continuum and solid mechanics", topics: ["Continuum mechanics", "Elasticity", "Plasticity", "Fracture mechanics mathematics", "Tensor calculus"] },
      { id: "tensor-calculus", title: "Tensor methods", topics: ["Tensor algebra in physics", "Tensor calculus", "Constitutive equations"] },
      { id: "physics-fluids", title: "Fluid mechanics", topics: ["Incompressible flow", "Compressible flow", { title: "Navier–Stokes equations", aliases: ["Navier Stokes"] }, "Turbulence", "Fluid waves", "Boundary layers"] },
    ] },
    { id: "electromagnetism-optics", title: "Electromagnetism and Optics", prerequisiteIds: ["calculus-vector", "partial-differential-equations"], modules: [
      { id: "physics-fields-waves", title: "Fields, waves, and optics", topics: ["Maxwell equations", "Electromagnetic fields", "Wave propagation", "Geometrical optics", "Diffraction", "Potential theory"] },
    ] },
    { id: "thermodynamics-statistical-mechanics", title: "Thermodynamics and Statistical Mechanics", prerequisiteIds: ["probability", "advanced-analysis"], modules: [
      { id: "physics-thermodynamics", title: "Thermal and statistical systems", topics: ["Thermodynamic state functions", "Statistical ensembles", "Partition functions", "Phase transitions", "Kinetic theory", "Equilibrium statistical mechanics", "Nonequilibrium statistical mechanics"] },
    ] },
    { id: "quantum-theory", title: "Quantum Theory", level: "graduate", prerequisiteIds: ["functional-analysis", "operator-theory", "probability"], modules: [
      { id: "physics-quantum", title: "Quantum mathematical structure", topics: ["Hilbert-space formulation of quantum mechanics", "Quantum operators", "Quantum dynamics", "Angular momentum", "Quantum spectral theory", "Quantum information", "Open quantum systems", "Mathematical quantum information"] },
    ] },
    { id: "relativity", title: "Relativity", level: "graduate", prerequisiteIds: ["differential-geometry", "partial-differential-equations"], modules: [
      { id: "physics-relativity", title: "Spacetime geometry", topics: ["Special relativity", "Lorentz geometry", "General relativity", "Differential geometry of spacetime", "Einstein field equations"] },
    ] },
    { id: "advanced-mathematical-physics", title: "Advanced Mathematical Physics", level: "advanced-graduate", prerequisiteIds: ["quantum-theory", "differential-geometry", "abstract-algebra-core"], modules: [
      { id: "physics-quantum-fields", title: "Fields, gauge, and strings", topics: ["Quantum field theory mathematics", "Gauge theory", "Integrable systems", "Conformal field theory", "String-theory mathematics", "Quantum topology"] },
      { id: "physics-quantum-computing", title: "Quantum computing mathematics", topics: ["Quantum bits", "Quantum circuits", "Quantum algorithms", "Quantum error correction", "Tensor networks", "Mathematical foundations of quantum computing"] },
    ] },
  ],
});

export const economicsFinanceCatalog = defineBranch({
  id: "economics-finance",
  title: "Economics, Finance, and Decisions",
  description: "Mathematical decisions, markets, games, risk, pricing, insurance, and social choice.",
  level: "undergraduate",
  classificationReferences: ["MSC 91"],
  tracks: [
    { id: "game-theory-economics", title: "Game Theory and Mathematical Economics", prerequisiteIds: ["probability-foundations", "optimization-linear-convex"], modules: [
      { id: "economics-games", title: "Games and mechanisms", topics: ["Strategic games", "Nash equilibrium", "Extensive-form games", "Repeated games", "Cooperative game theory", "Mechanism design", "Auction theory", "Matching theory", "Evolutionary games", "Network games"] },
      { id: "economics-social-choice", title: "Choice and welfare", topics: ["Social choice", "Voting theory", "Utility theory", "Decision theory", "Fair division", "Collective decision mathematics"] },
      { id: "economics-mathematical", title: "Mathematical economics", topics: ["General equilibrium", "Optimization in economics", "Dynamic economic models", "Econometrics foundations", "Input-output models"] },
    ] },
    { id: "mathematical-finance", title: "Mathematical Finance", prerequisiteIds: ["stochastic-calculus", "statistics-models"], modules: [
      { id: "finance-foundations", title: "Interest and securities", topics: ["Interest theory", "Annuities", "Bonds", "Duration", "Portfolio mathematics", "Mean–variance theory", "Arbitrage"] },
      { id: "finance-stochastic", title: "Stochastic finance", level: "graduate", topics: ["Derivative pricing", "Black–Scholes mathematics", "Martingale pricing", "Interest-rate models", "Risk measures", "Credit risk", "Stochastic volatility", "Financial econometrics"] },
    ] },
    { id: "actuarial-mathematics", title: "Actuarial Mathematics", prerequisiteIds: ["probability", "statistics"], modules: [
      { id: "actuarial-risk", title: "Insurance and actuarial risk", topics: ["Insurance mathematics", "Survival models", "Loss models", "Ruin theory", "Actuarial credibility", "Life contingencies", "Risk classification"] },
    ] },
  ],
});

export const mathematicalBiologyCatalog = defineBranch({
  id: "mathematical-biology",
  title: "Mathematical Biology and Medicine",
  description: "Models and inference for populations, disease, evolution, physiology, brains, medicine, and living networks.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 92"],
  tracks: [
    { id: "population-ecology-epidemiology", title: "Population, Ecology, and Epidemiology", prerequisiteIds: ["ordinary-differential-equations", "probability"], modules: [
      { id: "biology-populations", title: "Population and ecology models", topics: ["Population dynamics", "Ecological models", "Predator–prey models", "Evolutionary dynamics", "Population genetics", "Mathematical genetics"] },
      { id: "biology-epidemiology", title: "Mathematical epidemiology", topics: ["Epidemiological models", "Compartment models", "SIR models", "Reproduction numbers", "Network epidemiology", "Stochastic epidemics"] },
    ] },
    { id: "systems-neuroscience-medicine", title: "Systems Biology, Neuroscience, and Medicine", level: "graduate", modules: [
      { id: "biology-systems", title: "Systems and network biology", topics: ["Systems biology", "Biochemical networks", "Biological networks", "Reaction network theory", "Gene regulatory networks"] },
      { id: "biology-neuroscience", title: "Mathematical neuroscience", topics: ["Neural dynamics", "Spiking neuron models", "Neural field models", "Computational neuroscience", "Brain network mathematics"] },
      { id: "biology-medicine", title: "Medicine and physiology", topics: ["Physiological modeling", "Medical statistics", "Biostatistics", "Pharmacokinetic modeling", "Biomechanics", "Medical imaging mathematics"] },
    ] },
  ],
});

export const networksComplexSystemsCatalog = defineBranch({
  id: "networks-complex-systems",
  title: "Networks and Complex Systems",
  description: "Structure, dynamics, emergence, diffusion, and collective behavior in interconnected systems.",
  level: "advanced-undergraduate",
  tracks: [
    { id: "network-science", title: "Network Science", prerequisiteIds: ["graph-theory", "probability"], modules: [
      { id: "networks-structure", title: "Network structure", topics: ["Network theory", "Graph models", "Random networks", "Small-world networks", "Scale-free networks", "Community structure", "Network centrality", "Temporal networks", "Multilayer networks"] },
      { id: "networks-dynamics", title: "Dynamics on networks", topics: ["Diffusion on networks", "Contagion", "Synchronization", "Network control", "Adaptive networks"] },
      { id: "complex-systems", title: "Complex systems", topics: ["Complex adaptive systems", "Emergence", "Agent-based mathematical models", "Self-organization", "Critical phenomena in complex systems"] },
    ] },
  ],
});

export const geoscienceAstronomyCatalog = defineBranch({
  id: "geoscience-astronomy",
  title: "Geoscience, Climate, and Astronomy",
  description: "Mathematics for Earth systems, climate, oceans, atmospheres, planets, stars, and orbital motion.",
  level: "advanced-undergraduate",
  classificationReferences: ["MSC 85", "MSC 86"],
  tracks: [
    { id: "geoscience-climate", title: "Geoscience and Climate Mathematics", prerequisiteIds: ["partial-differential-equations", "numerical-analysis", "statistics"], modules: [
      { id: "earth-geophysics", title: "Geophysics", topics: ["Geophysical fluid dynamics", "Seismology", "Inverse geophysical problems", "Geophysical imaging", "Earth-system dynamics"] },
      { id: "earth-climate", title: "Atmosphere, ocean, and climate", topics: ["Atmospheric modeling", "Ocean modeling", "Climate models", "Climate uncertainty", "Environmental data assimilation"] },
    ] },
    { id: "astronomy-astrodynamics", title: "Astronomy and Astrodynamics", prerequisiteIds: ["classical-mechanics", "dynamical-systems"], modules: [
      { id: "space-orbits", title: "Orbits and celestial systems", topics: ["Celestial mechanics", "Orbital dynamics", "Astrodynamics", "N-body problems", "Perturbation theory"] },
      { id: "space-astrophysics", title: "Astronomical modeling", topics: ["Astronomy mathematics", "Astrophysical modeling", "Stellar dynamics", "Cosmological mathematics"] },
    ] },
  ],
});
