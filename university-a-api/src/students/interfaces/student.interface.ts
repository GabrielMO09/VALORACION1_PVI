export interface student {
    id: number;
    nombres:string;
    apellidos:string;
    matricula:string;
    carrera:string;
    semestre:number;
    promedio:number;
    email:string;
    documento:string;
    estado: 'ACTIVO'|'INACTIVO'|'GRADUADO'
}

