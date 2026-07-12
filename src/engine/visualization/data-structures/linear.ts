import * as d3 from 'd3';

export class StackViz {
  constructor(public container: SVGSVGElement, public config?: any) {}
  async push(value: string | number): Promise<void> {}
  async pop(): Promise<string | number | undefined> { return undefined; }
  peek(): void {}
  highlight(index: number): void {}
  render(): void {}
}

export class QueueViz {
  constructor(public container: SVGSVGElement, public config?: any) {}
  async enqueue(value: any): Promise<void> {}
  async dequeue(): Promise<any> {}
  render(): void {}
}

export class ArrayViz {
  constructor(public container: SVGSVGElement, public data: (number|string)[], public config?: any) {}
  highlight(indices: number[], color?: string): void {}
  async swap(i: number, j: number): Promise<void> {}
  async set(index: number, value: any): Promise<void> {}
  async insert(index: number, value: any): Promise<void> {}
  async remove(index: number): Promise<void> {}
  render(): void {}
}

export class LinkedListViz {
  constructor(public container: SVGSVGElement, public config?: any) {}
  async append(value: any): Promise<void> {}
  async prepend(value: any): Promise<void> {}
  async delete(value: any): Promise<void> {}
  async search(value: any): Promise<boolean> { return false; }
  render(): void {}
}

export class MatrixViz {
  constructor(public container: SVGSVGElement, public matrix: number[][], public config?: any) {}
  highlight(row: number, col: number, color?: string): void {}
  async set(row: number, col: number, value: any): Promise<void> {}
  render(): void {}
}
