export class BookingService {
  private cache = new Map<string, number>();

  constructor(private now: () => number = () => Date.now()) {}

  reserve(seat: string): boolean {
    const expiry = this.cache.get(seat);
    if (expiry !== undefined && this.now() < expiry) {
      return false;
    }

    this.cache.set(seat, this.now() + 60000);
    return true;
  }

  clear(): void {
    this.cache.clear();
  }
}
