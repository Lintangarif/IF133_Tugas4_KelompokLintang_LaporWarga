export type ReportStatus = 'Baru' | 'Diproses' | 'Selesai' | 'Ditolak';

export interface Report {
  id: number;
  ticketCode: string;
  title: string;
  description: string;
  location: string;
  status: ReportStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string | null;
  categoryId: number;
  categoryName: string;
  userId: number;
  reporterName: string;
  reporterBlock: string;
}

export interface CreateReportRequest {
  title: string;
  description: string;
  location: string;
  categoryId: number;
}

export interface UpdateReportRequest {
  title: string;
  description: string;
  location: string;
  categoryId: number;
}

export interface UpdateReportStatusRequest {
  status: ReportStatus;
  adminNote: string;
}
