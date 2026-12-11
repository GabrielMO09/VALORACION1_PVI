export type Modalidad = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export const MODALIDADES: Modalidad[] = ['PRESENCIAL', 'REMOTA', 'HIBRIDA'];
export const ESTADOS: EstadoSolicitud[] = [
  'PENDIENTE',
  'APROBADA',
  'RECHAZADA',
];
// Estados que impiden una nueva solicitud de la misma matrícula (RN07).
export const ESTADOS_BLOQUEANTES: EstadoSolicitud[] = ['PENDIENTE', 'APROBADA'];

export interface Internship {
  id: number;
  matricula: string;
  empresa: string;
  area: string;
  horas: number;
  modalidad: Modalidad;
  estado: EstadoSolicitud;
  fechaSolicitud: Date;
}
