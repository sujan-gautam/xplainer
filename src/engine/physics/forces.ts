import * as Matter from 'matter-js';
import type { PhysicsWorld } from './world';

export function applyGravityField(world: PhysicsWorld, bodies: Matter.Body[], strength: number = 0.001) {
  const handler = () => {
    for (const body of bodies) {
      if (!body.isStatic) {
        Matter.Body.applyForce(body, body.position, {
          x: world.engine.gravity.x * strength * body.mass,
          y: world.engine.gravity.y * strength * body.mass
        });
      }
    }
  };
  Matter.Events.on(world.engine, 'beforeUpdate', handler);
  return () => Matter.Events.off(world.engine, 'beforeUpdate', handler);
}

export function applyWind(world: PhysicsWorld, bodies: Matter.Body[], angle: number, strength: number) {
  const radians = angle * (Math.PI / 180);
  const fx = Math.cos(radians) * strength;
  const fy = Math.sin(radians) * strength;
  
  const handler = () => {
    for (const body of bodies) {
      if (!body.isStatic) {
        Matter.Body.applyForce(body, body.position, {
          x: fx * body.mass * (1 + (Math.random() * 0.5 - 0.25)), // subtle turbulence
          y: fy * body.mass * (1 + (Math.random() * 0.5 - 0.25))
        });
      }
    }
  };
  Matter.Events.on(world.engine, 'beforeUpdate', handler);
  return () => Matter.Events.off(world.engine, 'beforeUpdate', handler);
}

export function applyMagneticForce(world: PhysicsWorld, bodies: Matter.Body[], center: {x: number, y: number}, strength: number, attract: boolean = true) {
  const handler = () => {
    for (const body of bodies) {
      if (!body.isStatic) {
        const dx = center.x - body.position.x;
        const dy = center.y - body.position.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);
        
        if (dist > 0) {
          const force = (strength * body.mass) / (distSq + 100);
          const dir = attract ? 1 : -1;
          Matter.Body.applyForce(body, body.position, {
            x: (dx / dist) * force * dir,
            y: (dy / dist) * force * dir
          });
        }
      }
    }
  };
  Matter.Events.on(world.engine, 'beforeUpdate', handler);
  return () => Matter.Events.off(world.engine, 'beforeUpdate', handler);
}

export function applyExplosion(world: PhysicsWorld, bodies: Matter.Body[], center: {x: number, y: number}, force: number, radius: number) {
  for (const body of bodies) {
    if (!body.isStatic) {
      const dx = body.position.x - center.x;
      const dy = body.position.y - center.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);
      
      if (dist < radius && dist > 0) {
        const f = force * (1 - dist / radius);
        Matter.Body.applyForce(body, body.position, {
          x: (dx / dist) * f,
          y: (dy / dist) * f
        });
      }
    }
  }
}

export function applyFriction(bodies: Matter.Body[], friction: number) {
  for (const body of bodies) {
    Matter.Body.set(body, 'friction', friction);
    Matter.Body.set(body, 'frictionAir', friction * 0.1);
  }
}
