import { db, auth } from '../config/firebase';
import {
  collection, addDoc, getDocs, query,
  orderBy, limit, Timestamp
} from 'firebase/firestore';

export type AnalisisGuardado = {
  id?: string;
  fecha: Date;
  total_dientes: number;
  urgencia_maxima: string;
  detecciones: any[];
  resumen: any;
};

export async function guardarAnalisis(resultados: any): Promise<void> {
  const usuario = auth.currentUser;
  console.log('Usuario al guardar:', usuario?.uid);

  if (!usuario) {
    console.log('ERROR: No hay usuario autenticado');
    return;
  }

  try {
    const docRef = await addDoc(
      collection(db, 'usuarios', usuario.uid, 'analisis'),
      {
        fecha: Timestamp.now(),
        total_dientes: resultados.total_dientes,
        urgencia_maxima: resultados.resumen.urgencia_maxima,
        detecciones: resultados.detecciones,
        resumen: resultados.resumen,
      }
    );
    console.log('Análisis guardado con ID:', docRef.id);
  } catch (e: any) {
    console.log('ERROR al guardar análisis:', e.message, e.code);
  }
}

export async function obtenerHistorial(): Promise<AnalisisGuardado[]> {
  const usuario = auth.currentUser;
  console.log('Usuario al obtener historial:', usuario?.uid);

  if (!usuario) {
    console.log('ERROR: No hay usuario autenticado');
    return [];
  }

  try {
    const q = query(
      collection(db, 'usuarios', usuario.uid, 'analisis'),
      orderBy('fecha', 'desc'),
      limit(20)
    );

    const snapshot = await getDocs(q);
    console.log('Documentos encontrados:', snapshot.docs.length);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      fecha: doc.data().fecha.toDate(),
    })) as AnalisisGuardado[];

  } catch (e: any) {
    console.log('ERROR al obtener historial:', e.message, e.code);
    throw e;
  }
}