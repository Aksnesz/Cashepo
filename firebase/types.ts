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
  username?: string; // Nombre del usuario que creó el ingreso
  userId?: string; // ID del usuario que creó el ingreso
  createdBy?: string; // Campo adicional para identificar quién creó el registro
}

export interface Egreso {
  uid: string;
  fecha: Date;
  monto: number;
  categoria: string;
  descripcion?: string;
  username?: string; // Nombre del usuario que creó el egreso
  userId?: string; // ID del usuario que creó el egreso
  createdBy?: string; // Campo adicional para identificar quién creó el registro
}

export interface Categoria {
  nombre: string;
  tipo: "ingreso" | "egreso";
}
