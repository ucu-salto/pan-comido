export interface Produccion {
  id_produccion: number;
  fecha: string;
  numero: number;
  inicio: number;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  abierta: boolean;
  elaborado: boolean;
}

export interface ProduccionInput {
  fecha: string;
  numero?: number;
  inicio?: number;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  abierta?: boolean;
}
