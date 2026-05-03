import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert
} from 'react-native';
import { User, Clock, ChevronRight, FileText, AlertTriangle, CheckCircle, Zap } from 'lucide-react-native';
import { Colors } from '../constants/colors';
import Header from '../components/Header';
import { auth } from '../config/firebase';
import { obtenerHistorial, AnalisisGuardado } from '../services/historial';
import { exportarAnalisisPDF } from '../services/exportarPDF';

const COLORES_URGENCIA: Record<string, string> = {
  'Sin urgencia': Colors.exito,
  'Baja':         '#90e0ef',
  'Baja-Media':   Colors.azulPrimario,
  'Media':        Colors.advertencia,
  'Media-Alta':   '#f77f00',
  'Alta':         Colors.peligro,
  'Urgente':      '#9d0208',
  'Sin detecciones': Colors.textoGris,
};

export default function PerfilScreen() {
  const [historial, setHistorial] = useState<AnalisisGuardado[]>([]);
  const [cargando, setCargando] = useState(true);
  const usuario = auth.currentUser;

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    setCargando(true);
    try {
      const datos = await obtenerHistorial();
      setHistorial(datos);
    } catch {
      Alert.alert('Error', 'No se pudo cargar el historial.');
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fecha: Date) => {
    return fecha.toLocaleDateString('es-MX', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const iniciales = () => {
    const nombre = usuario?.displayName || usuario?.email || 'U';
    return nombre.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Tarjeta de perfil */}
        <View style={styles.tarjetaPerfil}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>{iniciales()}</Text>
          </View>
          <View style={styles.perfilInfo}>
            <Text style={styles.perfilNombre}>
              {usuario?.displayName || 'Usuario'}
            </Text>
            <Text style={styles.perfilEmail}>{usuario?.email}</Text>
            <View style={styles.badgeCuenta}>
              <User color={Colors.azulPrimario} size={10} strokeWidth={2.5} />
              <Text style={styles.badgeCuentaTexto}>Cuenta estándar</Text>
            </View>
          </View>
        </View>

        {/* Estadísticas */}
        <View style={styles.statsRow}>
          <View style={styles.statCaja}>
            <Text style={styles.statNumero}>{historial.length}</Text>
            <Text style={styles.statLabel}>Análisis</Text>
          </View>
          <View style={styles.statDivisor} />
          <View style={styles.statCaja}>
            <Text style={styles.statNumero}>
              {historial.reduce((acc, h) => acc + h.total_dientes, 0)}
            </Text>
            <Text style={styles.statLabel}>Dientes detectados</Text>
          </View>
          <View style={styles.statDivisor} />
          <View style={styles.statCaja}>
            <Text style={styles.statNumero}>
              {historial.filter(h =>
                ['Alta', 'Urgente', 'Media-Alta'].includes(h.urgencia_maxima)
              ).length}
            </Text>
            <Text style={styles.statLabel}>Alta urgencia</Text>
          </View>
        </View>

        {/* Historial */}
        <View style={styles.seccion}>
          <View style={styles.seccionHeader}>
            <Text style={styles.seccionTitulo}>Historial de análisis</Text>
            <TouchableOpacity onPress={cargarHistorial}>
              <Text style={styles.seccionAccion}>Actualizar</Text>
            </TouchableOpacity>
          </View>

          {cargando ? (
            <View style={styles.cargando}>
              <ActivityIndicator color={Colors.azulPrimario} />
              <Text style={styles.cargandoTexto}>Cargando historial...</Text>
            </View>
          ) : historial.length === 0 ? (
            <View style={styles.vacio}>
              <Clock color={Colors.textoGris} size={36} strokeWidth={1.2} />
              <Text style={styles.vacioTitulo}>Sin análisis aún</Text>
              <Text style={styles.vacioSubtitulo}>
                Tus análisis dentales aparecerán aquí después de realizar tu primera detección.
              </Text>
            </View>
          ) : (
            historial.map((item, i) => {
              const colorUrgencia = COLORES_URGENCIA[item.urgencia_maxima] || Colors.textoGris;
              return (
                <View key={item.id || i} style={styles.tarjetaHistorial}>
                  <View style={[styles.historialBarra, { backgroundColor: colorUrgencia }]} />
                  <View style={styles.historialContenido}>
                    <View style={styles.historialHeader}>
                      <Text style={styles.historialFecha}>{formatearFecha(item.fecha)}</Text>
                      <View style={[styles.historialBadge, { borderColor: colorUrgencia }]}>
                        <Text style={[styles.historialBadgeTexto, { color: colorUrgencia }]}>
                          {item.urgencia_maxima}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.historialStats}>
                      <Text style={styles.historialStatTexto}>
                        {item.total_dientes} dientes detectados
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.botonExportarHistorial}
                      onPress={() => exportarAnalisisPDF({
                        total_dientes: item.total_dientes,
                        detecciones: item.detecciones,
                        resumen: item.resumen,
                      })}
                    >
                      <FileText color={Colors.azulPrimario} size={13} strokeWidth={2} />
                      <Text style={styles.botonExportarHistorialTexto}>Exportar PDF</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },
  scroll: { padding: 20, paddingBottom: 48 },

  tarjetaPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.borde,
    gap: 16,
  },
  avatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: Colors.azulOscuro,
    borderWidth: 2, borderColor: Colors.azulPrimario,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarTexto: { color: Colors.textoBlanco, fontSize: 22, fontWeight: '800' },
  perfilInfo: { flex: 1 },
  perfilNombre: { color: Colors.textoBlanco, fontSize: 18, fontWeight: '700', marginBottom: 2 },
  perfilEmail: { color: Colors.textoGris, fontSize: 12, marginBottom: 8 },
  badgeCuenta: {
    flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start',
    backgroundColor: Colors.azulOscuro + '44',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: Colors.azulOscuro,
  },
  badgeCuentaTexto: { color: Colors.azulPrimario, fontSize: 10, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.borde,
    alignItems: 'center',
  },
  statCaja: { flex: 1, alignItems: 'center' },
  statNumero: { color: Colors.azulPrimario, fontSize: 28, fontWeight: '800', marginBottom: 4 },
  statLabel: { color: Colors.textoGris, fontSize: 11, textAlign: 'center' },
  statDivisor: { width: 1, height: 36, backgroundColor: Colors.borde },

  seccion: { marginBottom: 20 },
  seccionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  seccionTitulo: { color: Colors.textoBlanco, fontSize: 15, fontWeight: '700' },
  seccionAccion: { color: Colors.azulPrimario, fontSize: 13, fontWeight: '600' },

  cargando: { alignItems: 'center', padding: 32, gap: 12 },
  cargandoTexto: { color: Colors.textoGris, fontSize: 13 },

  vacio: {
    alignItems: 'center', padding: 36,
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16, borderWidth: 1, borderColor: Colors.borde, gap: 10,
  },
  vacioTitulo: { color: Colors.textoBlanco, fontSize: 16, fontWeight: '700' },
  vacioSubtitulo: { color: Colors.textoGris, fontSize: 13, textAlign: 'center', lineHeight: 20 },

  tarjetaHistorial: {
    flexDirection: 'row',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.borde,
    overflow: 'hidden',
  },
  historialBarra: { width: 4 },
  historialContenido: { flex: 1, padding: 14 },
  historialHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 6,
  },
  historialFecha: { color: Colors.textoGris, fontSize: 11 },
  historialBadge: {
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  historialBadgeTexto: { fontSize: 10, fontWeight: '700' },
  historialStats: { marginBottom: 10 },
  historialStatTexto: { color: Colors.textoBlanco, fontSize: 13, fontWeight: '600' },
  botonExportarHistorial: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.fondoInput,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: Colors.borde,
  },
  botonExportarHistorialTexto: { color: Colors.azulPrimario, fontSize: 11, fontWeight: '600' },
});