// Atlantic 2023. Each row is one matched storm and UTC time where the forecasts split.
// File, YYYYMMDDHH, three NHC OFCL forecasts (72, 48, 24 h), HURDAT2 wind. All in knots.
export const observations = [
  ["AL03", "2023062212", 70, 55, 55, 60],
  ["AL03", "2023062218", 70, 55, 55, 55],
  ["AL08", "2023082606", 65, 60, 55, 55],
  ["AL08", "2023082612", 65, 65, 50, 65],
  ["AL08", "2023082618", 65, 70, 50, 70],
  ["AL08", "2023082700", 70, 65, 55, 75],
  ["AL08", "2023082718", 95, 60, 95, 80],
  ["AL08", "2023090200", 60, 65, 70, 70],
  ["AL08", "2023090206", 60, 65, 70, 70],
  ["AL08", "2023090212", 60, 65, 65, 65],
  ["AL10", "2023083018", 50, 80, 75, 60],
  ["AL10", "2023083100", 55, 50, 70, 50],
  ["AL13", "2023091618", 65, 60, 60, 55],
  ["AL14", "2023091012", 65, 60, 50, 45],
  ["AL14", "2023091018", 70, 55, 50, 50],
  ["AL14", "2023091100", 65, 55, 50, 55],
  ["AL14", "2023091106", 65, 60, 55, 55],
  ["AL14", "2023091112", 70, 60, 55, 60],
  ["AL14", "2023091118", 70, 55, 65, 65],
  ["AL14", "2023091200", 65, 60, 65, 70],
  ["AL14", "2023091506", 75, 65, 55, 60],
  ["AL17", "2023100306", 65, 50, 45, 45],
  ["AL17", "2023100312", 70, 50, 50, 40],
  ["AL17", "2023100318", 70, 50, 45, 40],
  ["AL17", "2023100400", 65, 50, 45, 40],
  ["AL20", "2023102118", 55, 65, 70, 75],
  ["AL20", "2023102200", 60, 70, 80, 80],
  ["AL20", "2023102612", 60, 65, 75, 70],
  ["AL20", "2023102618", 60, 55, 70, 65],
];

export const order = ['AL14','AL20','AL08','AL03','AL10','AL13','AL17'];
const comparisons = [[72,48],[48,24],[72,24]];
const crosses = wind => wind >= 64;

// Equal classifications contribute zero, regardless of the reference wind.
export function compareStorms(files, stress) {
  return comparisons.map(([early, late]) => {
    const marks = [];
    for (const [file, , h72, h48, h24, wind] of observations) {
      const forecast = {72:h72, 48:h48, 24:h24};
      if (crosses(forecast[early]) === crosses(forecast[late])) continue;
      if (!files.has(file)) marks.push('unopened');
      else if (stress && crosses(wind - 5) !== crosses(wind + 5)) marks.push('uncertain');
      else marks.push(crosses(forecast[late]) === crosses(wind) ? 'later' : 'earlier');
    }
    const wins = marks.filter(mark => mark === 'later').length;
    const need = Math.floor(marks.length / 2) + 1;
    return {early, late, marks, wins, need, settled:wins >= need};
  });
}
