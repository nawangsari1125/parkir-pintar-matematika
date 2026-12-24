import { COLOR_IDS, CAR_COLORS } from '../data/colors';
import {
  CarColorId,
  GradeLevel,
  MathOperation,
  MathQuestion,
  MathTopic,
  ParkedCar,
  VehicleType,
} from '../types/game';

const VEHICLE_TYPES: VehicleType[] = ['sedan', 'minivan', 'minibus', 'jeep'];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDistractorNumbers(
  answer: number,
  operandA: number,
  operandB: number,
  op: MathOperation,
  count: number
): number[] {
  const candidates = new Set<number>();
  const plausible: number[] = [];

  if (op === 'multiply') {
    plausible.push(
      answer + operandA,
      answer - operandA,
      answer + operandB,
      answer - operandB,
      operandA + operandB,
      answer + 2,
      answer - 2,
      answer + 1,
      answer - 1,
      answer + 10,
      answer - 10
    );
  } else if (op === 'divide') {
    plausible.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      operandB,
      answer + 3,
      answer * 2
    );
  } else if (op === 'add') {
    plausible.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      Math.abs(operandA - operandB)
    );
  } else {
    plausible.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      operandA + operandB
    );
  }

  for (const val of plausible) {
    if (val > 0 && val !== answer) {
      candidates.add(val);
    }
  }

  let offset = 1;
  while (candidates.size < count + 4) {
    if (answer + offset !== answer) candidates.add(answer + offset);
    if (answer - offset > 0) candidates.add(answer - offset);
    offset++;
  }

  return shuffle(Array.from(candidates)).slice(0, count);
}

function buildParkedCars(
  targetColor: CarColorId,
  answer: number,
  operandA: number,
  operandB: number,
  op: MathOperation
): ParkedCar[] {
  const sameColorDistractors = buildDistractorNumbers(answer, operandA, operandB, op, 2);
  const otherColors = shuffle(COLOR_IDS.filter((c) => c !== targetColor)).slice(0, 3);
  const otherDistractors = buildDistractorNumbers(answer, operandA, operandB, op, 3);

  // One of the other-color cars intentionally displays the correct number,
  // encouraging kids to match BOTH color/symbol AND math answer!
  const carSpecs: Array<{ colorId: CarColorId; numberValue: number; isCorrect: boolean }> = [
    { colorId: targetColor, numberValue: answer, isCorrect: true },
    { colorId: targetColor, numberValue: sameColorDistractors[0], isCorrect: false },
    { colorId: targetColor, numberValue: sameColorDistractors[1], isCorrect: false },
    { colorId: otherColors[0], numberValue: answer, isCorrect: false },
    { colorId: otherColors[1], numberValue: otherDistractors[0], isCorrect: false },
    { colorId: otherColors[2], numberValue: otherDistractors[1], isCorrect: false },
  ];

  const shuffled = shuffle(carSpecs);

  return shuffled.map((spec, idx) => ({
    bayIndex: idx,
    bayCode: `P${idx + 1}`,
    colorId: spec.colorId,
    vehicleType: VEHICLE_TYPES[(idx + spec.numberValue) % VEHICLE_TYPES.length],
    numberValue: spec.numberValue,
    isCorrect: spec.isCorrect,
  }));
}

function generateMultiplyQuestion(grade: GradeLevel, targetColor: CarColorId): MathQuestion {
  const colorName = CAR_COLORS[targetColor].name;
  const groups = grade === 3 ? randomInt(2, 6) : randomInt(3, 9);
  const perGroup = grade === 3 ? randomInt(2, 7) : randomInt(4, 10);
  const answer = groups * perGroup;

  const skipSteps: number[] = [];
  for (let i = 1; i <= groups; i++) {
    skipSteps.push(i * perGroup);
  }

  const repeatedAdd = Array.from({ length: groups }, () => perGroup).join(' + ');

  return {
    id: `mul-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operation: 'multiply',
    missionMode: 'pickup',
    targetColor,
    operandA: groups,
    operandB: perGroup,
    answer,
    equationText: `${groups} × ${perGroup} = ?`,
    storyText: `Di halte ada ${groups} kelompok penumpang ${colorName}, tiap kelompok ${perGroup} orang. Pilih mobil ${colorName} untuk mengangkut semuanya!`,
    hintTitle: `Perkalian adalah penjumlahan berulang (${groups} kali angka ${perGroup}):`,
    hintSteps: [
      `${groups} × ${perGroup} = ${repeatedAdd}`,
      `Hitung lompat: ${skipSteps.join(' → ')}`,
    ],
    visualGroups: { groups, perGroup },
    cars: buildParkedCars(targetColor, answer, groups, perGroup, 'multiply'),
  };
}

function generateDivideQuestion(grade: GradeLevel, targetColor: CarColorId): MathQuestion {
  const colorName = CAR_COLORS[targetColor].name;
  const groups = grade === 3 ? randomInt(2, 5) : randomInt(3, 8);
  const perGroup = grade === 3 ? randomInt(2, 7) : randomInt(3, 10);
  const total = groups * perGroup;
  const answer = perGroup;

  return {
    id: `div-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operation: 'divide',
    missionMode: 'dropoff',
    targetColor,
    operandA: total,
    operandB: groups,
    answer,
    equationText: `${total} ÷ ${groups} = ?`,
    storyText: `Mobil ${colorName} menurunkan ${total} penumpang ke ${groups} bangku halte sama banyak. Pilih mobil ${colorName} bernomor jumlah per bangku!`,
    hintTitle: `Pembagian adalah kebalikan perkalian:`,
    hintSteps: [
      `Pikirkan: ${groups} × ? = ${total}`,
      `Jika ${total} dibagi rata ke ${groups} kelompok, tiap kelompok mendapat ${answer} orang.`,
    ],
    visualDropoff: { total, droppedOrGroups: groups },
    cars: buildParkedCars(targetColor, answer, total, groups, 'divide'),
  };
}

function generateAddQuestion(grade: GradeLevel, targetColor: CarColorId): MathQuestion {
  const colorName = CAR_COLORS[targetColor].name;
  const first = grade === 3 ? randomInt(6, 24) : randomInt(14, 48);
  const second = grade === 3 ? randomInt(4, 18) : randomInt(12, 39);
  const answer = first + second;

  const firstTens = Math.floor(first / 10) * 10;
  const firstOnes = first % 10;
  const secondTens = Math.floor(second / 10) * 10;
  const secondOnes = second % 10;

  const hintSteps =
    first >= 10 && second >= 10
      ? [
          `Pisahkan puluhan dan satuan: (${firstTens} + ${secondTens}) + (${firstOnes} + ${secondOnes})`,
          `= ${firstTens + secondTens} + ${firstOnes + secondOnes} = ${answer}`,
        ]
      : [`Mulai dari ${first}, lalu hitung maju ${second} langkah sampai ${answer}.`];

  return {
    id: `add-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operation: 'add',
    missionMode: 'pickup',
    targetColor,
    operandA: first,
    operandB: second,
    answer,
    equationText: `${first} + ${second} = ?`,
    storyText: `Ada ${first} penumpang ${colorName} sudah menunggu, lalu datang ${second} penumpang ${colorName} lagi. Pilih mobil ${colorName} untuk mengangkut totalnya!`,
    hintTitle: `Cara mudah menjumlahkan ${first} + ${second}:`,
    hintSteps,
    visualJoin: { first, second },
    cars: buildParkedCars(targetColor, answer, first, second, 'add'),
  };
}

function generateSubtractQuestion(grade: GradeLevel, targetColor: CarColorId): MathQuestion {
  const colorName = CAR_COLORS[targetColor].name;
  const remaining = grade === 3 ? randomInt(5, 22) : randomInt(12, 42);
  const dropped = grade === 3 ? randomInt(4, 16) : randomInt(9, 34);
  const total = remaining + dropped;
  const answer = remaining;

  return {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operation: 'subtract',
    missionMode: 'dropoff',
    targetColor,
    operandA: total,
    operandB: dropped,
    answer,
    equationText: `${total} - ${dropped} = ?`,
    storyText: `Mobil ${colorName} membawa ${total} penumpang. Di halte ini ${dropped} orang turun! Pilih mobil ${colorName} bernomor sisa penumpang di dalam mobil!`,
    hintTitle: `Cara mudah menghitung ${total} - ${dropped}:`,
    hintSteps: [
      `Hitung mundur dari ${total} sebanyak ${dropped}, atau cari ${dropped} + ? = ${total}`,
      `${total} - ${dropped} menyisakan ${answer} penumpang.`,
    ],
    visualDropoff: { total, droppedOrGroups: dropped },
    cars: buildParkedCars(targetColor, answer, total, dropped, 'subtract'),
  };
}

export function generateQuestionDeck(
  grade: GradeLevel,
  topic: MathTopic,
  count: number
): MathQuestion[] {
  const operationsPool: MathOperation[] =
    topic === 'mix' ? ['multiply', 'divide', 'add', 'subtract'] : [topic];

  const questions: MathQuestion[] = [];
  const usedSignatures = new Set<string>();
  let lastColor: CarColorId | null = null;

  for (let i = 0; i < count; i++) {
    const op =
      topic === 'mix'
        ? operationsPool[i % operationsPool.length]
        : operationsPool[0];

    const availableColors = COLOR_IDS.filter((c) => c !== lastColor);
    const color = pickRandom(availableColors);
    lastColor = color;

    let q: MathQuestion | null = null;
    for (let attempt = 0; attempt < 15; attempt++) {
      const candidate =
        op === 'multiply'
          ? generateMultiplyQuestion(grade, color)
          : op === 'divide'
          ? generateDivideQuestion(grade, color)
          : op === 'add'
          ? generateAddQuestion(grade, color)
          : generateSubtractQuestion(grade, color);

      const sig = `${candidate.operation}:${candidate.operandA}:${candidate.operandB}`;
      if (!usedSignatures.has(sig) || attempt === 14) {
        usedSignatures.add(sig);
        q = candidate;
        break;
      }
    }

    if (q) {
      questions.push(q);
    }
  }

  return topic === 'mix' ? shuffle(questions) : questions;
}
