export class FocusSystem {
  public focalDistance: number = 0;
  public aperture: number = 0.5;

  pullFocus(fromDist: number, toDist: number, duration: number, easing?: string) {
    // animate focus pull using spring or timeline
  }

  rackFocus(subjectADepth: number, subjectBDepth: number, duration: number) {
    this.pullFocus(subjectADepth, subjectBDepth, duration);
  }

  getBlurAmount(objectDepth: number): number {
    const distance = Math.abs(this.focalDistance - objectDepth);
    return distance * (1 - this.aperture) * 10;
  }

  getCSSFilter(objectDepth: number): string {
    const blur = this.getBlurAmount(objectDepth);
    return blur > 0.5 ? `blur(${blur}px)` : 'none';
  }
}
