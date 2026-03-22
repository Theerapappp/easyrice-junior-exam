import { calculateResult, Standard, GrainResult } from '../src/utils';

describe('calculateResult', () => {
  const standard: Standard = {
    id: "std_001",
    name: "มาตรฐานข้าวหอมมะลิ",
    createDate: "2024-01-01",
    standardData: [
      {
        key: "wholegrain_long",
        name: "ข้าวเต็มเมล็ด",
        maxLength: 10,
        minLength: 7,
        conditionMax: "LE",
        conditionMin: "GE",
        shape: ["wholegrain"]
      },
      {
        key: "broken_large",
        name: "ข้าวหักใหญ่",
        maxLength: 6.9,
        minLength: 5,
        conditionMax: "LT",
        conditionMin: "GE",
        shape: ["broken"]
      }
    ]
  };

  test('should return empty result if no rawData', () => {
    const rawData: GrainResult[] = [];
    const result = calculateResult(rawData, standard);
    expect(result.composition).toEqual([]);
    expect(result.defect).toEqual([]);
  });

  test('should calculate composition and defect correctly with valid data', () => {
    const rawData: GrainResult[] = [
      { length: 8, weight: 1, shape: "wholegrain", type: "white" },   // wholegrain_long, white
      { length: 9, weight: 1.5, shape: "wholegrain", type: "white" }, // wholegrain_long, white
      { length: 6, weight: 0.5, shape: "broken", type: "red" },       // broken_large, red
      { length: 4, weight: 0.5, shape: "broken", type: "damage" },    // neither standard, damage
    ];

    const result = calculateResult(rawData, standard);

    const totalWeight = 3.5;

    // wholegrain weight: 2.5
    // broken_large weight: 0.5

    expect(result.composition).toEqual([
      {
        name: "ข้าวเต็มเมล็ด",
        lengthRange: "≥7 - ≤10",
        actualPercent: 71.43, // (2.5 / 3.5) * 100 = 71.428... -> 71.43
        actualWeight: 2.5
      },
      {
        name: "ข้าวหักใหญ่",
        lengthRange: "≥5 - <6.9",
        actualPercent: 14.29, // (0.5 / 3.5) * 100 = 14.285... -> 14.29
        actualWeight: 0.5
      }
    ]);

    expect(result.defect).toEqual([
      { key: "yellow", name: "ข้าวเหลือง", actualPercent: 0, actualWeight: 0 },
      { key: "chalky", name: "ข้าวท้องไข่", actualPercent: 0, actualWeight: 0 },
      { key: "paddy", name: "ข้าวเปลือก", actualPercent: 0, actualWeight: 0 },
      { key: "red", name: "ข้าวแดง", actualPercent: 14.29, actualWeight: 0.5 },
      { key: "damage", name: "ข้าวเสีย", actualPercent: 14.29, actualWeight: 0.5 },
      { key: "glutinous", name: "ข้าวเหนียว", actualPercent: 0, actualWeight: 0 },
      { key: "total", name: "ข้าวปลอมปนทั้งหมด", actualPercent: 28.57, actualWeight: 1.0 }
    ]);
  });
});
