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

export interface HistoryRecord {
  id: string;
  name: string;
  standardId: string;
  standardName: string;
  note?: string;
  price?: number;
  samplingPoint?: string[];
  samplingDateTime?: string;
  totalSample: number;
  composition: CompositionResult[];
  defect: DefectResult[];
  createdAt: string;
  updatedAt: string;
}

export interface InspectionDataInput {
  name: string;
  standardId: string;
  note?: string;
  price?: number;
  samplingPoint?: string[];
  samplingDateTime?: string;
  rawData: GrainResult[];
}
