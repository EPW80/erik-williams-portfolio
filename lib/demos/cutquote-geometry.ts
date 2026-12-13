import DxfParser, {
  type IArcEntity,
  type ICircleEntity,
  type IEllipseEntity,
  type ILineEntity,
  type ILwpolylineEntity,
  type IPolylineEntity,
  type ISplineEntity,
} from "dxf-parser";

export interface DxfGeometry {
  cutLengthMm: number;
  areaCm2: number;
  pierceCount: number;
}

interface Point { x: number; y: number; bulge?: number }

const turn = 2 * Math.PI;
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

function segmentLength(a: Point, b: Point) {
  const chord = distance(a, b);
  if (!a.bulge) return chord;
  const sweep = 4 * Math.atan(Math.abs(a.bulge));
  return chord * sweep / (2 * Math.sin(sweep / 2));
}

function angleSweep(start: number, end: number) {
  return ((end - start) % turn + turn) % turn || turn;
}

function curvePoints(start: number, sweep: number, pointAt: (angle: number) => Point) {
  const segments = 64;
  return Array.from({ length: segments + 1 }, (_, index) => pointAt(start + sweep * index / segments));
}

function ellipsePoints(entity: IEllipseEntity) {
  const { center, majorAxisEndPoint: axis, axisRatio, startAngle, endAngle } = entity;
  return curvePoints(startAngle, angleSweep(startAngle, endAngle), (angle) => ({
    x: center.x + axis.x * Math.cos(angle) - axis.y * axisRatio * Math.sin(angle),
    y: center.y + axis.y * Math.cos(angle) + axis.x * axisRatio * Math.sin(angle),
  }));
}

function splinePoints(entity: ISplineEntity): Point[] {
  const control = entity.controlPoints ?? [];
  const knots = entity.knotValues ?? [];
  const degree = entity.degreeOfSplineCurve ?? 3;
  if (!Number.isInteger(degree) || degree < 1 || degree > 10 ||
      control.length <= degree || knots.length !== control.length + degree + 1) {
    return entity.fitPoints?.length ? entity.fitPoints : control;
  }
  const start = knots[degree];
  const end = knots[control.length];
  return curvePoints(start, end - start, (value) => {
    const firstGreater = knots.findIndex((knot) => knot > value);
    const span = firstGreater < 0 ? control.length - 1 : Math.min(firstGreater - 1, control.length - 1);
    const points: Point[] = control.slice(span - degree, span + 1);
    for (let level = 1; level <= degree; level++) {
      for (let index = degree; index >= level; index--) {
        const knotIndex = index + span - degree;
        const width = knots[knotIndex + degree - level + 1] - knots[knotIndex];
        const t = width === 0 ? 0 : (value - knots[knotIndex]) / width;
        points[index] = {
          x: (1 - t) * points[index - 1].x + t * points[index].x,
          y: (1 - t) * points[index - 1].y + t * points[index].y,
        };
      }
    }
    return points[degree];
  });
}

// Based on CutQuote's DXF estimator. Areas are the enclosing stock rectangle.
export function analyzeDxf(text: string): DxfGeometry {
  const drawing = new DxfParser().parseSync(text);
  if (!drawing?.entities?.length) throw new Error("This DXF contains no drawing geometry.");
  const units = drawing.header?.$INSUNITS;
  if (units !== undefined && units !== 0 && units !== 4) {
    throw new Error("Export the drawing in millimeters to use this demo.");
  }
  if (drawing.entities.some((entity) => entity.type === "INSERT")) {
    throw new Error("Explode blocks into individual 2D paths before exporting the DXF.");
  }

  let cutLengthMm = 0;
  let pierceCount = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  function track(points: Point[]) {
    for (const { x, y } of points) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
    pierceCount++;
  }

  function measurePath(points: Point[], closed = false) {
    if (points.length < 2) return;
    const end = closed ? points.length : points.length - 1;
    for (let index = 0; index < end; index++) {
      cutLengthMm += segmentLength(points[index], points[(index + 1) % points.length]);
    }
    track(points);
  }

  for (const entity of drawing.entities) {
    switch (entity.type) {
      case "LINE":
        measurePath((entity as ILineEntity).vertices);
        break;
      case "LWPOLYLINE":
      case "POLYLINE": {
        const { vertices, shape } = entity as ILwpolylineEntity | IPolylineEntity;
        measurePath(vertices, shape);
        break;
      }
      case "CIRCLE": {
        const { center, radius } = entity as ICircleEntity;
        cutLengthMm += turn * radius;
        track([
          { x: center.x - radius, y: center.y - radius },
          { x: center.x + radius, y: center.y + radius },
        ]);
        break;
      }
      case "ARC": {
        const { center, radius, startAngle, endAngle } = entity as IArcEntity;
        const sweep = angleSweep(startAngle, endAngle);
        cutLengthMm += radius * sweep;
        track(curvePoints(startAngle, sweep, (angle) => ({
          x: center.x + radius * Math.cos(angle),
          y: center.y + radius * Math.sin(angle),
        })));
        break;
      }
      case "ELLIPSE":
        measurePath(ellipsePoints(entity as IEllipseEntity));
        break;
      case "SPLINE":
        measurePath(splinePoints(entity as ISplineEntity));
        break;
    }
  }
  const areaCm2 = (maxX - minX) * (maxY - minY) / 100;
  if (!Number.isFinite(areaCm2) || !Number.isFinite(cutLengthMm) || cutLengthMm <= 0 || areaCm2 < 0) {
    throw new Error("This DXF contains no supported 2D cutting paths.");
  }
  if (Math.max(maxX - minX, maxY - minY) > 100_000 || cutLengthMm > 1_000_000) {
    throw new Error("The drawing exceeds the size limits for this estimator.");
  }
  return { cutLengthMm, areaCm2, pierceCount };
}
