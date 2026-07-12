import * as Matter from 'matter-js';

export function rigidRect(x: number, y: number, w: number, h: number, options?: Matter.IBodyDefinition): Matter.Body {
  return Matter.Bodies.rectangle(x, y, w, h, options);
}

export function rigidCircle(x: number, y: number, r: number, options?: Matter.IBodyDefinition): Matter.Body {
  return Matter.Bodies.circle(x, y, r, options);
}

export function rigidPolygon(x: number, y: number, sides: number, radius: number, options?: Matter.IBodyDefinition): Matter.Body {
  return Matter.Bodies.polygon(x, y, sides, radius, options);
}

export function softBody(
  x: number, y: number, 
  columns: number, rows: number, 
  columnGap: number, rowGap: number, 
  crossBrace: boolean = true, 
  particleRadius: number = 5, 
  particleOptions?: Matter.IBodyDefinition, 
  constraintOptions?: Matter.IConstraintDefinition
): Matter.Composite {
  return Matter.Composites.softBody(
    x, y, columns, rows, columnGap, rowGap, crossBrace, particleRadius, particleOptions, constraintOptions
  );
}

export function chain(bodies: Matter.Body[], xOffsetA: number = 0, yOffsetA: number = 0, xOffsetB: number = 0, yOffsetB: number = 0, options?: Matter.IConstraintDefinition): Matter.Composite {
  const composite = Matter.Composite.create();
  Matter.Composite.add(composite, bodies);
  return Matter.Composites.chain(composite, xOffsetA, yOffsetA, xOffsetB, yOffsetB, options);
}

export function stack(x: number, y: number, columns: number, rows: number, columnGap: number, rowGap: number, bodyFactory: (x: number, y: number) => Matter.Body): Matter.Composite {
  return Matter.Composites.stack(x, y, columns, rows, columnGap, rowGap, bodyFactory);
}
