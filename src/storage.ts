// Generics: kelas ini bisa menyimpan array bertipe apa saja (T)
export class Storage<T> {
  constructor(private key: string) {}

  load(): T[] {
    try {
      return JSON.parse(localStorage.getItem(this.key) ?? "[]") as T[];
    } catch {
      return [];
    }
  }

  save(data: T[]): void {
    localStorage.setItem(this.key, JSON.stringify(data));
  }
}