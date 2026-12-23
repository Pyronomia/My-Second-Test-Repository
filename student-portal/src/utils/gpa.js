export const GRADE_SCALES = {
  "4.0": {
    label: "4.0 Scale",
    max: 4.0,
    tiers: [
      { minScore: 90, grade: "A", points: 4.0, defaultScore: 94 },
      { minScore: 85, grade: "A-", points: 3.7, defaultScore: 87 },
      { minScore: 80, grade: "B+", points: 3.3, defaultScore: 82 },
      { minScore: 75, grade: "B", points: 3.0, defaultScore: 77 },
      { minScore: 70, grade: "B-", points: 2.7, defaultScore: 72 },
      { minScore: 65, grade: "C+", points: 2.3, defaultScore: 67 },
      { minScore: 60, grade: "C", points: 2.0, defaultScore: 62 },
      { minScore: 50, grade: "D", points: 1.0, defaultScore: 55 },
      { minScore: 0, grade: "F", points: 0.0, defaultScore: 35 },
    ],
  },
  "5.0": {
    label: "5.0 Scale",
    max: 5.0,
    tiers: [
      { minScore: 70, grade: "A", points: 5.0, defaultScore: 82 },
      { minScore: 60, grade: "B", points: 4.0, defaultScore: 65 },
      { minScore: 50, grade: "C", points: 3.0, defaultScore: 55 },
      { minScore: 45, grade: "D", points: 2.0, defaultScore: 47 },
      { minScore: 40, grade: "E", points: 1.0, defaultScore: 42 },
      { minScore: 0, grade: "F", points: 0.0, defaultScore: 30 },
    ],
  },
};

export function getGradeInfo(score, scaleKey = "4.0") {
  const scale = GRADE_SCALES[scaleKey] ?? GRADE_SCALES["4.0"];
  if (score === null || score === undefined) {
    return null;
  }
  const tier = scale.tiers.find((t) => score >= t.minScore) ?? scale.tiers[scale.tiers.length - 1];
  return {
    grade: tier.grade,
    points: tier.points,
  };
}

export function calculateSemesterGpa(courses, scaleKey = "4.0", simulatedGrades = {}) {
  let totalCredits = 0;
  let totalQualityPoints = 0;

  for (const course of courses) {
    const simGrade = simulatedGrades[course.code];
    let points = null;

    if (simGrade !== undefined && simGrade !== "") {
      const scale = GRADE_SCALES[scaleKey] ?? GRADE_SCALES["4.0"];
      const tier = scale.tiers.find((t) => t.grade === simGrade);
      if (tier) {
        points = tier.points;
      }
    } else if (course.score !== null && course.score !== undefined) {
      points = getGradeInfo(course.score, scaleKey)?.points ?? null;
    }

    if (points !== null) {
      totalCredits += course.credits;
      totalQualityPoints += points * course.credits;
    }
  }

  return {
    creditsAttempted: totalCredits,
    qualityPoints: totalQualityPoints,
    gpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
  };
}

export function calculateCumulativeGpa(semesters, scaleKey = "4.0", simulatedGrades = {}) {
  let totalCredits = 0;
  let totalQualityPoints = 0;
  const breakdown = [];

  for (const sem of semesters) {
    const stats = calculateSemesterGpa(sem.courses, scaleKey, simulatedGrades);
    if (stats.creditsAttempted > 0) {
      totalCredits += stats.creditsAttempted;
      totalQualityPoints += stats.qualityPoints;
    }
    breakdown.push({
      id: sem.id,
      label: sem.label,
      shortLabel: sem.shortLabel,
      ...stats,
    });
  }

  return {
    totalCredits,
    totalQualityPoints,
    cgpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
    breakdown,
  };
}

export function getAcademicStanding(cgpa, scaleKey = "4.0") {
  if (scaleKey === "5.0") {
    if (cgpa >= 4.5) return { label: "First Class Honours", tone: "emerald" };
    if (cgpa >= 3.5) return { label: "Second Class Upper", tone: "indigo" };
    if (cgpa >= 2.4) return { label: "Second Class Lower", tone: "sky" };
    if (cgpa >= 1.5) return { label: "Third Class", tone: "amber" };
    return { label: "Academic Probation", tone: "rose" };
  }
  if (cgpa >= 3.7) return { label: "First Class / Dean's List", tone: "emerald" };
  if (cgpa >= 3.0) return { label: "Second Class Upper", tone: "indigo" };
  if (cgpa >= 2.0) return { label: "Good Standing", tone: "sky" };
  return { label: "Academic Probation", tone: "rose" };
}

export function findScheduleConflicts(candidateCourse, registeredCourses) {
  const conflicts = [];
  for (const slot of candidateCourse.sessions ?? []) {
    for (const existing of registeredCourses) {
      if (existing.code === candidateCourse.code) continue;
      for (const exSlot of existing.sessions ?? []) {
        if (slot.day === exSlot.day && slot.startHour < exSlot.endHour && exSlot.startHour < slot.endHour) {
          conflicts.push({
            withCode: existing.code,
            withTitle: existing.title,
            day: slot.day,
            time: `${formatHour(slot.startHour)}–${formatHour(slot.endHour)}`,
          });
        }
      }
    }
  }
  return conflicts;
}

export function formatHour(hour) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${h12}:00 ${suffix}`;
}
