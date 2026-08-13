import { defineBranch } from "@/learning/catalog/define";

export const arithmeticCatalog = defineBranch({
  id: "arithmetic-number",
  title: "Arithmetic and Number",
  description: "Whole-number, rational-number, proportional, and computational ideas that support later mathematics.",
  level: "elementary",
  tracks: [
    { id: "arithmetic-whole-numbers", title: "Whole-number arithmetic", prerequisiteIds: ["foundation-addition-combining"], modules: [
      { id: "arithmetic-number-systems", title: "Whole-number systems", topics: ["Natural numbers", "Whole numbers", "Place-value systems", "Base-ten notation", "Expanded form", "Comparing whole numbers", "Ordering whole numbers", "Rounding whole numbers", "Estimation"] },
      { id: "arithmetic-four-operations", title: "The four operations", topics: ["Multi-digit addition", "Multi-digit subtraction", "Multiplication meanings", "Multiplication facts", "Multi-digit multiplication", "Division meanings", "Division with remainders", "Long division", "Mental arithmetic", "Order of operations"] },
      { id: "arithmetic-properties", title: "Properties and structure", topics: ["Commutative property", "Associative property", "Distributive property", "Identity elements", "Inverse operations", "Equality and equivalence", "Unknown quantities", "Arithmetic patterns"] },
    ] },
    { id: "arithmetic-divisibility", title: "Divisibility and integer structure", modules: [
      { id: "arithmetic-factors", title: "Factors and multiples", topics: ["Divisibility rules", "Factors", "Multiples", "Prime numbers", "Composite numbers", "Prime factorization", "Greatest common divisor", "Least common multiple", { title: "Euclidean algorithm", aliases: ["GCD algorithm"] }] },
      { id: "arithmetic-integers", title: "Integers", topics: ["Negative numbers", "Integer number lines", "Absolute value", "Adding integers", "Subtracting integers", "Multiplying integers", "Dividing integers", "Modular arithmetic foundations"] },
    ] },
    { id: "arithmetic-rational-numbers", title: "Fractions, decimals, and percent", modules: [
      { id: "arithmetic-fractions", title: "Fractions", topics: ["Unit fractions", "Fractions as numbers", "Equivalent fractions", "Simplifying fractions", "Fraction comparison", "Mixed numbers", "Improper fractions", "Adding fractions", "Subtracting fractions", "Multiplying fractions", "Dividing fractions"] },
      { id: "arithmetic-decimals", title: "Decimals", topics: ["Decimal place value", "Fractions and decimals", "Comparing decimals", "Rounding decimals", "Decimal addition", "Decimal subtraction", "Decimal multiplication", "Decimal division"] },
      { id: "arithmetic-ratio-percent", title: "Ratio and percent", topics: ["Percentages", "Percent change", "Ratios", "Equivalent ratios", "Rates", "Unit rates", "Proportional reasoning", "Proportional relationships", "Scale factors", "Dimensional analysis foundations"] },
    ] },
    { id: "arithmetic-powers-approximation", title: "Powers and approximation", modules: [
      { id: "arithmetic-powers", title: "Powers and roots", topics: ["Exponents", "Powers of ten", "Square roots", "Cube roots", "Scientific notation", "Logarithmic intuition"] },
      { id: "arithmetic-approximation", title: "Approximation", topics: ["Estimation strategies", "Rounding", "Significant figures", "Error bounds intuition", "Reasonableness checks"] },
    ] },
  ],
});

export const schoolGeometryCatalog = defineBranch({
  id: "geometry-school",
  title: "Geometry",
  description: "Shape, measurement, transformation, coordinates, and proof from intuitive space to Euclidean reasoning.",
  level: "elementary",
  classificationReferences: ["MSC 51", "MSC 52"],
  tracks: [
    { id: "geometry-shapes-measure", title: "Shapes and measurement", modules: [
      { id: "geometry-elements", title: "Geometric elements", topics: ["Points", "Lines", "Rays", "Segments", "Angles", "Parallel and perpendicular lines", "Polygons", "Triangles", "Quadrilaterals", "Circles"] },
      { id: "geometry-measure", title: "Geometric measurement", topics: ["Perimeter", "Area", "Circle circumference", "Circle area", "Surface area", "Volume", "Angle measurement", "Unit conversion"] },
      { id: "geometry-space", title: "Space and visualization", topics: ["Spatial visualization", "Nets of solids", "Three-dimensional geometry", "Cross sections", "Loci"] },
    ] },
    { id: "geometry-transformations-proof", title: "Transformation and proof", level: "intermediate", modules: [
      { id: "geometry-transformations", title: "Transformations", topics: ["Translations", "Rotations", "Reflections", "Dilations", "Symmetry", "Congruence", "Similarity", "Transformation composition"] },
      { id: "geometry-euclidean", title: "Euclidean reasoning", topics: ["Geometric constructions", "Triangle congruence", "Triangle similarity", "Pythagorean theorem", "Circle theorems", "Euclidean postulates", "Geometric proof", "Coordinate proof"] },
      { id: "geometry-coordinate", title: "Coordinate geometry", topics: ["Cartesian coordinates", "Distance formula", "Midpoint formula", "Slope", "Lines in the plane", "Parallel and perpendicular slopes", "Coordinate transformations"] },
    ] },
  ],
});

export const algebraPrecalculusCatalog = defineBranch({
  id: "algebra-precalculus",
  title: "Algebra and Precalculus",
  description: "Symbolic relationships, equations, functions, sequences, and models that prepare learners for higher mathematics.",
  level: "intermediate",
  tracks: [
    { id: "algebra-symbols-equations", title: "Expressions and equations", modules: [
      { id: "algebra-variables", title: "Variables and expressions", topics: ["Variables", "Algebraic expressions", "Substitution", "Combining like terms", "Algebraic properties", "Literal equations", "Formulas"] },
      { id: "algebra-equations", title: "Equations and inequalities", topics: ["Linear equations", "Linear inequalities", "Absolute-value equations", "Absolute-value inequalities", "Systems of linear equations", "Systems of inequalities", "Unknown quantities", "Extraneous solutions"] },
      { id: "algebra-polynomials", title: "Polynomials and radicals", topics: ["Polynomial operations", "Factoring", "Quadratic equations", "Completing the square", "Quadratic formula", "Polynomial roots", "Rational expressions", "Radical expressions", "Rational exponents"] },
    ] },
    { id: "algebra-functions", title: "Functions", level: "pre-university", modules: [
      { id: "algebra-function-language", title: "Function language", topics: ["Relations", "Functions", "Function notation", "Domain and range", "Function composition", "Inverse functions", "Piecewise functions", "Function transformations"] },
      { id: "algebra-function-families", title: "Function families", topics: ["Linear functions", "Quadratic functions", "Polynomial functions", "Rational functions", "Radical functions", "Exponential functions", "Logarithmic functions", "Absolute-value functions"] },
      { id: "algebra-sequences-series", title: "Sequences and series", topics: ["Sequences", "Recursive sequences", "Arithmetic sequences", "Geometric sequences", "Finite series", "Sigma notation", "Series foundations", "Binomial theorem"] },
    ] },
    { id: "precalculus-models-coordinates", title: "Precalculus models and coordinates", level: "pre-university", modules: [
      { id: "precalculus-complex", title: "Complex numbers", topics: ["Imaginary unit", "Complex arithmetic", "Complex plane", "Polar form of complex numbers", "De Moivre's theorem", "Roots of complex numbers"] },
      { id: "precalculus-analytic", title: "Analytic geometry", topics: ["Conic sections", "Parabolas", "Ellipses", "Hyperbolas", "Parametric equations", "Polar coordinates", "Vectors in the plane"] },
      { id: "precalculus-modeling", title: "Precalculus modeling", topics: ["Mathematical modeling", "Rate of change", "Direct and inverse variation", "Function fitting", "Precalculus limit intuition"] },
    ] },
  ],
});

export const trigonometryCatalog = defineBranch({
  id: "trigonometry",
  title: "Trigonometry",
  description: "Angle, circular motion, periodic relationships, identities, triangles, and harmonic models.",
  level: "pre-university",
  tracks: [
    { id: "trigonometry-core", title: "Trigonometric relationships", modules: [
      { id: "trigonometry-angle-circle", title: "Angles and the unit circle", topics: ["Angle measure", "Degrees", "Radians", "Unit circle", "Reference angles", "Coterminal angles"] },
      { id: "trigonometry-functions", title: "Trigonometric functions", topics: ["Sine", "Cosine", "Tangent", "Secant", "Cosecant", "Cotangent", "Trigonometric graphs", "Inverse trigonometric functions"] },
      { id: "trigonometry-identities", title: "Identities and equations", topics: ["Pythagorean identities", "Angle-sum identities", "Double-angle identities", "Half-angle identities", "Trigonometric equations"] },
      { id: "trigonometry-applications", title: "Applications", topics: ["Right-triangle trigonometry", "Law of sines", "Law of cosines", "Vectors", "Polar relationships", "Complex-number connections", "Harmonic phenomena", "Sinusoidal modeling"] },
    ] },
  ],
});
