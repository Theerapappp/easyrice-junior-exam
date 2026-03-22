export interface GrainResult {
  length: number;
  weight: number;
  shape: "wholegrain" | "broken";
  type: "white" | "yellow" | "red" | "damage" | "paddy" | "chalky" | "glutinous";
}

export interface StandardData {
  key: string;
  name: string;
  maxLength: number;
  minLength: number;
  conditionMax: "LE" | "LT";
  conditionMin: "GE" | "GT";
  shape: ("wholegrain" | "broken")[];
}

export interface Standard {
  id: string;
  name: string;
  createDate: string;
  standardData: StandardData[];
}

export interface CompositionResult {
  name: string;
  lengthRange: string;
  actualPercent: number;
  actualWeight: number;
}

export interface DefectResult {
  key: string;
  name: string;
  actualPercent: number;
  actualWeight: number;
}

export function roundToTwo(num: number): number {
  return Math.round(num * 100) / 100;
}

export function calculateResult(rawData: GrainResult[], standard: Standard) {
  const totalWeight = rawData.reduce((sum, grain) => sum + grain.weight, 0);

  if (totalWeight === 0) {
    return { composition: [], defect: [] };
  }

  // STEP 1 - Composition (shape-based)
  const composition: CompositionResult[] = standard.standardData.map(subStandard => {
    const matchedGrains = rawData.filter(grain => {
      if (!subStandard.shape.includes(grain.shape)) return false;

      const { length } = grain;
      const { minLength, maxLength, conditionMin, conditionMax } = subStandard;

      // ConditionMin
      if (conditionMin === 'GE' && length < minLength) return false;
      if (conditionMin === 'GT' && length <= minLength) return false;

      // ConditionMax
      if (conditionMax === 'LE' && length > maxLength) return false;
      if (conditionMax === 'LT' && length >= maxLength) return false;

      return true;
    });

    const actualWeight = matchedGrains.reduce((sum, grain) => sum + grain.weight, 0);
    const actualPercent = (actualWeight / totalWeight) * 100;
    
    // e.g. "≥7 - ≤10"
    const minSymbol = subStandard.conditionMin === 'GE' ? '≥' : '>';
    const maxSymbol = subStandard.conditionMax === 'LE' ? '≤' : '<';
    const lengthRange = `${minSymbol}${subStandard.minLength} - ${maxSymbol}${subStandard.maxLength}`;

    return {
      name: subStandard.name,
      lengthRange,
      actualPercent: roundToTwo(actualPercent),
      actualWeight: roundToTwo(actualWeight)
    };
  });

  // STEP 2 - Defect (type-based)
  const defectDisplayNames: Record<string, string> = {
    yellow: "ข้าวเหลือง",
    chalky: "ข้าวท้องไข่",
    paddy: "ข้าวเปลือก",
    red: "ข้าวแดง",
    damage: "ข้าวเสีย",
    glutinous: "ข้าวเหนียว",
    total: "ข้าวปลอมปนทั้งหมด"
  };

  const defectTypes = ["yellow", "chalky", "paddy", "red", "damage", "glutinous"];
  
  const defect: DefectResult[] = defectTypes.map(type => {
    const matchedGrains = rawData.filter(grain => grain.type === type);
    const actualWeight = matchedGrains.reduce((sum, grain) => sum + grain.weight, 0);
    const actualPercent = (actualWeight / totalWeight) * 100;

    return {
      key: type,
      name: defectDisplayNames[type],
      actualPercent: roundToTwo(actualPercent),
      actualWeight: roundToTwo(actualWeight)
    };
  });

  // Calculate total defect
  const totalDefectWeight = rawData
    .filter(grain => defectTypes.includes(grain.type))
    .reduce((sum, grain) => sum + grain.weight, 0);
  const totalDefectPercent = (totalDefectWeight / totalWeight) * 100;

  defect.push({
    key: "total",
    name: defectDisplayNames["total"],
    actualPercent: roundToTwo(totalDefectPercent),
    actualWeight: roundToTwo(totalDefectWeight)
  });

  return { composition, defect };
}
