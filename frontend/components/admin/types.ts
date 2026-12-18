export type AppointmentStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export type AdminAppointment = {
  id: number;
  prestationName: string;
  priceCents: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string | null;
  nailShape: string | null;
  modelTitle: string | null;
  modelUrl: string | null;
  inspirationUrl: string | null;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  createdAt: string;
};

export type GalleryEntry = {
  id: number;
  title: string;
  mediaUrl: string;
  mediaType: "PHOTO" | "VIDEO";
  category: string;
  shape: string;
};