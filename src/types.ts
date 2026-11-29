// Daftar mata kuliah: array konstan, lalu dijadikan union type
export const COURSES = [
  "Manajemen Basis Data",
  "Manajemen Proyek Perangkat Lunak",
  "ICT dan Islam",
  "Pengembangan Aplikasi Mobile",
  "Jaringan Komputer",
  "Interaksi Manusia dan Komputer",
  "Pengembangan Aplikasi Web",
  "Intelegensia Buatan",
] as const;

// Type alias + union type
export type Course = (typeof COURSES)[number];
export type Status = "Belum Selesai" | "Selesai";
export type Filter = Status | "Semua";

// Interface
export interface Task {
  id: number;
  title: string;      // primitive: string
  course: Course;
  deadline: string;
  done: boolean;      // primitive: boolean
  status: Status;
}