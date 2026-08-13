import type { CurriculumNode } from "@/learning/catalog/types";
import { foundationsCatalog } from "@/learning/catalog/data/foundations";
import { algebraPrecalculusCatalog, arithmeticCatalog, schoolGeometryCatalog, trigonometryCatalog } from "@/learning/catalog/data/school";
import { advancedAnalysisCatalog, calculusCatalog, differentialEquationsCatalog, linearAlgebraCatalog, reasoningCatalog } from "@/learning/catalog/data/analysis";
import { abstractAlgebraCatalog, discreteCatalog, geometryTopologyCatalog, logicFoundationsCatalog, numberTheoryCatalog } from "@/learning/catalog/data/pure";
import { controlSystemsCatalog, informationCodingCatalog, modelingCatalog, numericalComputingCatalog, optimizationOperationsCatalog, probabilityStatisticsCatalog } from "@/learning/catalog/data/probability-applied";
import { dataScienceCatalog, machineLearningCatalog, theoreticalComputerScienceCatalog } from "@/learning/catalog/data/computing";
import { economicsFinanceCatalog, geoscienceAstronomyCatalog, mathematicalBiologyCatalog, mathematicalPhysicsCatalog, networksComplexSystemsCatalog } from "@/learning/catalog/data/sciences";
import { historyPhilosophyCatalog, modernMathematicsCatalog, researchSkillsCatalog } from "@/learning/catalog/data/research";

export const curriculumCatalog: CurriculumNode[] = [
  ...foundationsCatalog,
  ...arithmeticCatalog,
  ...schoolGeometryCatalog,
  ...algebraPrecalculusCatalog,
  ...trigonometryCatalog,
  ...reasoningCatalog,
  ...calculusCatalog,
  ...linearAlgebraCatalog,
  ...differentialEquationsCatalog,
  ...advancedAnalysisCatalog,
  ...discreteCatalog,
  ...abstractAlgebraCatalog,
  ...numberTheoryCatalog,
  ...geometryTopologyCatalog,
  ...logicFoundationsCatalog,
  ...probabilityStatisticsCatalog,
  ...numericalComputingCatalog,
  ...optimizationOperationsCatalog,
  ...controlSystemsCatalog,
  ...informationCodingCatalog,
  ...modelingCatalog,
  ...theoreticalComputerScienceCatalog,
  ...machineLearningCatalog,
  ...dataScienceCatalog,
  ...mathematicalPhysicsCatalog,
  ...economicsFinanceCatalog,
  ...mathematicalBiologyCatalog,
  ...networksComplexSystemsCatalog,
  ...geoscienceAstronomyCatalog,
  ...modernMathematicsCatalog,
  ...researchSkillsCatalog,
  ...historyPhilosophyCatalog,
];

export const curriculumNodeById = new Map(curriculumCatalog.map((node) => [node.id, node]));
export const curriculumBranches = curriculumCatalog.filter((node) => node.kind === "domain");

export function curriculumUnlocks(nodeId: string): CurriculumNode[] {
  return curriculumCatalog.filter((node) => node.prerequisiteIds.includes(nodeId));
}
