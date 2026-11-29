// Type alias + union type
export type Status = "Belum Selesai" | "Selesai";
export type Filter = Status | "Semua";

// Interface
export interface Task {
  id: number;
  title: string;      // primitive: string
  course: string;
  deadline: string;
  done: boolean;      // primitive: boolean
  status: Status;
}
