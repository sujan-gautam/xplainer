import * as Matter from 'matter-js';

export function springConstraint(bodyA: Matter.Body, bodyB: Matter.Body, config?: { stiffness?: number, damping?: number, length?: number, pointA?: {x: number, y: number}, pointB?: {x: number, y: number} }): Matter.Constraint {
  return Matter.Constraint.create({
    bodyA,
    bodyB,
    pointA: config?.pointA,
    pointB: config?.pointB,
    stiffness: config?.stiffness ?? 0.1,
    damping: config?.damping ?? 0.05,
    length: config?.length,
  });
}

export function ropeSegments(x: number, y: number, columns: number, rows: number, columnGap: number, rowGap: number, crossBrace: boolean = false, options?: Matter.IBodyDefinition): Matter.Composite {
  // A rope is just a 1D soft body or chain
  const group = Matter.Body.nextGroup(true);
  const rope = Matter.Composites.stack(x, y, columns, rows, columnGap, rowGap, (x: number, y: number) => {
    return Matter.Bodies.rectangle(x, y, 20, 5, { collisionFilter: { group }, ...options });
  });
  
  Matter.Composites.chain(rope, 0.5, 0, -0.5, 0, { stiffness: 0.8, length: 2, render: { type: 'line' } });
  return rope;
}

export function clothGrid(x: number, y: number, columns: number, rows: number, columnGap: number, rowGap: number, crossBrace: boolean = true, particleRadius: number = 5, options?: Matter.IBodyDefinition): Matter.Composite {
  const group = Matter.Body.nextGroup(true);
  const particleOptions = { friction: 0.00001, collisionFilter: { group }, render: { visible: false }, ...options };
  const constraintOptions = { stiffness: 0.06 };
  
  return Matter.Composites.softBody(
    x, y, columns, rows, columnGap, rowGap, crossBrace, particleRadius, particleOptions, constraintOptions
  );
}

export function pinBody(body: Matter.Body, x: number = body.position.x, y: number = body.position.y): Matter.Constraint {
  return Matter.Constraint.create({
    bodyB: body,
    pointB: { x: x - body.position.x, y: y - body.position.y },
    pointA: { x, y },
    stiffness: 1,
  });
}
