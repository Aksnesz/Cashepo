// firebase/types.ts
export interface Usuario {
  uid: string;
  usuario: string;
  correo: string;
  rol: "patron" | "lacayo";
  fechaCreacion: Date;
}

export interface Ingreso {
  uid: string;
  fecha: Date;
  monto_total: number;
  tipo: string;
  descripcion?: string;
}

export interface Egreso {
  uid: string;
  fecha: Date;
  monto: number;
  categoria: string;
  descripcion?: string;
}

export interface Categoria {
  nombre: string;
  tipo: "ingreso" | "egreso";
}
