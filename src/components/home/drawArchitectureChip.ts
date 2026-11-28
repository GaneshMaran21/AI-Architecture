export const chipWidth = 110;
export const chipHeight = 90;

type Point = [number, number];
const board: Point[] = [[55, 22], [101, 45], [55, 68], [9, 45]];
const processor: Point[] = [[55, 25], [76, 36], [55, 47], [34, 36]];

export function drawArchitectureChip(context: CanvasRenderingContext2D) {
  function polygon(points: Point[], fill: string, outline?: string) {
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (outline) {
      context.strokeStyle = outline;
      context.lineWidth = 1;
      context.stroke();
    }
  }

  function line(points: Point[], color: string, width = 1) {
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }

  function layer(points: Point[], drop: number, base: string, lit: string) {
    const [top, right, front, left] = points;
    const below = ([x, y]: Point): Point => [x, y + drop];
    polygon([left, front, below(front), below(left)], base, "#607984");
    polygon([front, right, below(right), below(front)], lit, "#607984");
    polygon([top, right, front, left], "#18272d", "#84999c");
  }

  layer(board.map(([x, y]) => [x, y + 11]), 4, "#172830", "#37474b");
  layer(board.map(([x, y]) => [x, y + 5]), 4, "#25373e", "#4b5050");
  layer(board, 4, "#28433d", "#425d51");

  polygon([[55, 24], [97, 45], [55, 66], [13, 45]], "#24483e", "#739087");
  polygon([[55, 30], [85, 45], [55, 60], [25, 45]], "#1a352d", "#3b564e");

  const tracks: Point[][] = [
    [[20, 45], [33, 39], [40, 42], [44, 40]],
    [[27, 50], [41, 43], [47, 46]],
    [[35, 54], [49, 47], [53, 49]],
    [[45, 59], [54, 54], [54, 49]],
    [[55, 63], [61, 60], [61, 52], [57, 50]],
    [[64, 60], [70, 57], [70, 50], [66, 48]],
    [[75, 55], [77, 54], [77, 46], [71, 43]],
    [[84, 51], [88, 49], [88, 45], [79, 40]],
    [[91, 44], [84, 40], [80, 41], [75, 38]],
    [[75, 34], [69, 31], [65, 33]],
    [[38, 34], [43, 31], [49, 34]],
  ];

  tracks.forEach((track, index) => {
    const color = index % 3 === 0 ? "#c58d58" : "#cbaa70";
    line(track, color);
    const [x, y] = track[0];
    context.fillStyle = "#efd49a";
    context.fillRect(x - 1, y - 1, 2, 2);
  });

  layer(processor, 7, "#394247", "#666b6d");
  polygon([[55, 27], [72, 36], [55, 45], [38, 36]], "#2d373c", "#a6b4b5");
  polygon([[55, 30], [67, 36], [55, 42], [43, 36]], "#696f71", "#9ba7a8");
  polygon([[55, 32], [63, 36], [55, 40], [47, 36]], "#b3bcbc", "#dce3de");
  line([[50, 36], [55, 33.5], [57, 34.5]], "#e9edeb");
  line([[55, 39], [60, 36.5]], "#79878a");

  for (let pin = 0; pin < 6; pin++) {
    const offset = pin * 2.5;
    line([[40 + offset, 44 + offset * 0.5], [38 + offset, 45 + offset * 0.5]], "#c6aa73");
    line([[58 + offset, 51 - offset * 0.5], [60 + offset, 52 - offset * 0.5]], "#c6aa73");
  }

  line([[18, 56], [29, 62], [36, 66]], "#8b6751");
  line([[60, 75], [72, 69], [83, 64]], "#a28e69");
  line([[69, 65], [76, 61], [84, 57]], "#ccaa72");

  const sparks: Point[] = [[27, 27], [34, 20], [73, 20], [85, 31], [10, 61], [98, 60], [86, 70], [33, 75]];
  sparks.forEach(([x, y], index) => {
    context.fillStyle = index % 2 ? "#bbae88" : "#c8d8da";
    context.fillRect(x, y, 2, 2);
    context.fillStyle = "#48676c";
    context.fillRect(x + 1, y + 4, 1, 1);
  });
}
