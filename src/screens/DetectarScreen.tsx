import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, ScrollView, ActivityIndicator, Alert
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Upload, Camera, ImageIcon, Trash2, ScanLine,
  AlertTriangle, CheckCircle, Clock, Zap, FileDown
} from 'lucide-react-native';
import { Colors } from '../constants/colors';
import Header from '../components/Header';
import { analizarImagen } from '../services/api';
import { exportarAnalisisPDF } from '../services/exportarPDF';
import { guardarAnalisis } from '../services/historial';

const COLORES_URGENCIA: Record<string, string> = {
  'Sin urgencia': Colors.exito,
  'Baja':         '#90e0ef',
  'Baja-Media':   Colors.azulPrimario,
  'Media':        Colors.advertencia,
  'Media-Alta':   '#f77f00',
  'Alta':         Colors.peligro,
  'Urgente':      '#9d0208',
};

const ICONOS_URGENCIA: Record<string, any> = {
  'Sin urgencia': CheckCircle,
  'Baja':         Clock,
  'Baja-Media':   Clock,
  'Media':        AlertTriangle,
  'Media-Alta':   AlertTriangle,
  'Alta':         Zap,
  'Urgente':      Zap,
};

export default function DetectarScreen() {
  const [imagen, setImagen] = useState<string | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [resultados, setResultados] = useState<any>(null);
  const [imagenAnotada, setImagenAnotada] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [exportando, setExportando] = useState(false);

  const pedirPermisosGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.');
      return false;
    }
    return true;
  };

  const pedirPermisosCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a tu cámara.');
      return false;
    }
    return true;
  };

  const seleccionarDeGaleria = async () => {
    if (!await pedirPermisosGaleria()) return;
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!resultado.canceled) {
      setImagen(resultado.assets[0].uri);
      setResultados(null);
      setImagenAnotada(null);
      setError('');
    }
  };

  const tomarFoto = async () => {
    if (!await pedirPermisosCamera()) return;
    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!resultado.canceled) {
      setImagen(resultado.assets[0].uri);
      setResultados(null);
      setImagenAnotada(null);
      setError('');
    }
  };

  const analizar = async () => {
    if (!imagen) return;
    setAnalizando(true);
    setError('');
    setResultados(null);
    setImagenAnotada(null);

    try {
      const datos = await analizarImagen(imagen);
      if (datos.error) {
        setError(datos.error);
      } else {
        setResultados(datos);
        if (datos.imagen_anotada) {
          setImagenAnotada(`data:image/jpeg;base64,${datos.imagen_anotada}`);
        }
        await guardarAnalisis(datos);
      }
    } catch (e: any) {
      setError(e.message || 'No se pudo conectar con el servidor.');
    } finally {
      setAnalizando(false);
    }
  };

  const limpiar = () => {
    setImagen(null);
    setResultados(null);
    setImagenAnotada(null);
    setError('');
  };

  const exportarPDF = async () => {
    if (!resultados) return;
    setExportando(true);
    try {
      await exportarAnalisisPDF(resultados);
    } catch {
      Alert.alert('Error', 'No se pudo generar el PDF. Intenta de nuevo.');
    } finally {
      setExportando(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Título */}
        <View style={styles.tituloArea}>
          <Text style={styles.titulo}>Análisis de Caries</Text>
          <Text style={styles.subtitulo}>
            Sube una imagen radiográfica o fotográfica de la zona dental
          </Text>
        </View>

        {/* Zona sin imagen */}
        {!imagen ? (
          <View style={styles.zonaSubida}>
            <View style={styles.zonaIcono}>
              <Upload color={Colors.azulPrimario} size={36} strokeWidth={1.5} />
            </View>
            <Text style={styles.zonaTexto}>Arrastra tu imagen aquí</Text>
            <Text style={styles.zonaFormatos}>o selecciona una opción · JPG, PNG</Text>
            <View style={styles.botonesSubida}>
              <TouchableOpacity style={styles.botonSubida} onPress={seleccionarDeGaleria}>
                <View style={styles.botonSubidaIcono}>
                  <ImageIcon color={Colors.azulPrimario} size={24} strokeWidth={1.5} />
                </View>
                <Text style={styles.botonSubidaTexto}>Galería</Text>
              </TouchableOpacity>
              <View style={styles.separadorVertical} />
              <TouchableOpacity style={styles.botonSubida} onPress={tomarFoto}>
                <View style={styles.botonSubidaIcono}>
                  <Camera color={Colors.azulPrimario} size={24} strokeWidth={1.5} />
                </View>
                <Text style={styles.botonSubidaTexto}>Cámara</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.imagenContainer}>
            {/* Imagen original */}
            <View style={styles.imagenWrapper}>
              <Text style={styles.imagenLabel}>Imagen original</Text>
              <Image source={{ uri: imagen }} style={styles.imagenPrevia} resizeMode="cover" />
              <View style={styles.imagenOverlay}>
                <TouchableOpacity style={styles.botonOverlay} onPress={limpiar}>
                  <Trash2 color={Colors.textoBlanco} size={14} />
                  <Text style={styles.botonOverlayTexto}>Limpiar</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Imagen anotada */}
            {imagenAnotada && (
              <View style={styles.imagenWrapper}>
                <Text style={styles.imagenLabel}>Detecciones del modelo</Text>
                <Image
                  source={{ uri: imagenAnotada }}
                  style={styles.imagenPrevia}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Botón analizar */}
            <TouchableOpacity
              style={[styles.botonAnalizar, analizando && styles.botonAnalizarCargando]}
              onPress={analizar}
              disabled={analizando}
            >
              {analizando ? (
                <>
                  <ActivityIndicator color={Colors.textoBlanco} size="small" />
                  <Text style={styles.botonAnalizarTexto}>Analizando...</Text>
                </>
              ) : (
                <>
                  <ScanLine color={Colors.textoBlanco} size={20} strokeWidth={2} />
                  <Text style={styles.botonAnalizarTexto}>
                    {resultados ? 'Analizar de nuevo' : 'Analizar imagen'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Error */}
        {error ? (
          <View style={styles.errorCaja}>
            <AlertTriangle color={Colors.peligro} size={18} />
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        ) : null}

        {/* Resultados */}
        {resultados && (
          <View style={styles.resultados}>

            {/* Banner resumen */}
            <View style={styles.resumenBanner}>
              <View style={styles.resumenItem}>
                <Text style={styles.resumenLabel}>Dientes{'\n'}detectados</Text>
                <Text style={styles.resumenNumero}>{resultados.total_dientes}</Text>
              </View>
              <View style={styles.resumenDivisor} />
              <View style={styles.resumenItem}>
                <Text style={styles.resumenLabel}>Urgencia{'\n'}máxima</Text>
                <Text style={[
                  styles.resumenUrgencia,
                  { color: COLORES_URGENCIA[resultados.resumen.urgencia_maxima] || Colors.textoGris }
                ]}>
                  {resultados.resumen.urgencia_maxima}
                </Text>
              </View>
            </View>

            {/* Botón exportar PDF */}
            <TouchableOpacity
              style={[styles.botonExportar, exportando && styles.botonExportarCargando]}
              onPress={exportarPDF}
              disabled={exportando}
            >
              {exportando ? (
                <>
                  <ActivityIndicator color={Colors.azulPrimario} size="small" />
                  <Text style={styles.botonExportarTexto}>Generando PDF...</Text>
                </>
              ) : (
                <>
                  <FileDown color={Colors.azulPrimario} size={18} strokeWidth={2} />
                  <Text style={styles.botonExportarTexto}>Exportar reporte PDF</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Sin resultados */}
            {resultados.total_dientes === 0 ? (
              <View style={styles.sinResultados}>
                <ScanLine color={Colors.textoGris} size={40} strokeWidth={1} />
                <Text style={styles.sinResultadosTexto}>
                  No se detectaron dientes con suficiente confianza.
                  {'\n'}Intenta con una foto más clara y bien iluminada.
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.listaLabel}>Detalle por diente</Text>
                {resultados.detecciones.map((det: any, i: number) => {
                  const colorUrgencia = COLORES_URGENCIA[det.urgencia] || Colors.textoGris;
                  const IconoUrgencia = ICONOS_URGENCIA[det.urgencia] || CheckCircle;
                  return (
                    <View key={i} style={styles.tarjetaDiente}>
                      <View style={[styles.barraSeveridad, { backgroundColor: colorUrgencia }]} />
                      <View style={styles.tarjetaContenido}>
                        <View style={styles.tarjetaHeader}>
                          <Text style={styles.tarjetaClase}>{det.clase}</Text>
                          <View style={[styles.badgeUrgencia, { borderColor: colorUrgencia }]}>
                            <IconoUrgencia color={colorUrgencia} size={11} strokeWidth={2.5} />
                            <Text style={[styles.badgeTexto, { color: colorUrgencia }]}>
                              {det.urgencia}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.tarjetaDesc}>{det.descripcion}</Text>
                        <View style={styles.confianzaArea}>
                          <Text style={styles.confianzaLabel}>
                            Confianza: {Math.round(det.confianza * 100)}%
                          </Text>
                          <View style={styles.barraFondo}>
                            <View style={[
                              styles.barraRelleno,
                              {
                                width: `${Math.round(det.confianza * 100)}%` as any,
                                backgroundColor: colorUrgencia,
                              }
                            ]} />
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },
  scroll: { padding: 20, paddingBottom: 48 },

  tituloArea: { marginBottom: 20 },
  titulo: { color: Colors.textoBlanco, fontSize: 26, fontWeight: '800', marginBottom: 6 },
  subtitulo: { color: Colors.textoGris, fontSize: 13, lineHeight: 20 },

  zonaSubida: {
    borderWidth: 1.5,
    borderColor: Colors.borde,
    borderStyle: 'dashed',
    borderRadius: 20,
    padding: 36,
    alignItems: 'center',
    backgroundColor: Colors.fondoTarjeta,
    marginBottom: 20,
  },
  zonaIcono: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.fondoInput,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1, borderColor: Colors.azulOscuro,
  },
  zonaTexto: { color: Colors.textoBlanco, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  zonaFormatos: { color: Colors.textoGris, fontSize: 12, marginBottom: 28 },
  botonesSubida: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.fondoInput,
    borderRadius: 14, borderWidth: 1, borderColor: Colors.borde,
    overflow: 'hidden',
  },
  botonSubida: { flex: 1, alignItems: 'center', paddingVertical: 16, gap: 8 },
  botonSubidaIcono: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.fondoTarjeta,
    justifyContent: 'center', alignItems: 'center',
  },
  botonSubidaTexto: { color: Colors.azulPrimario, fontSize: 13, fontWeight: '600' },
  separadorVertical: { width: 1, height: 60, backgroundColor: Colors.borde },

  imagenContainer: { marginBottom: 20, gap: 12 },
  imagenWrapper: { position: 'relative' },
  imagenLabel: {
    color: Colors.textoGris,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  imagenPrevia: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    backgroundColor: Colors.fondoTarjeta,
  },
  imagenOverlay: { position: 'absolute', top: 30, right: 10 },
  botonOverlay: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
  },
  botonOverlayTexto: { color: Colors.textoBlanco, fontSize: 12 },

  botonAnalizar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: Colors.azulSecundario,
    borderRadius: 14, paddingVertical: 16,
    shadowColor: Colors.azulPrimario,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  botonAnalizarCargando: { opacity: 0.7 },
  botonAnalizarTexto: { color: Colors.textoBlanco, fontSize: 16, fontWeight: '700' },

  errorCaja: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#1a0505', borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: Colors.peligro, marginBottom: 16,
  },
  errorTexto: { color: Colors.peligro, fontSize: 13, flex: 1 },

  resultados: { marginTop: 4 },

  resumenBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16, padding: 20,
    marginBottom: 12, borderWidth: 1, borderColor: Colors.borde,
    alignItems: 'center',
  },
  resumenItem: { flex: 1, alignItems: 'center' },
  resumenLabel: {
    color: Colors.textoGris, fontSize: 11,
    fontWeight: '600', letterSpacing: 0.5,
    marginBottom: 6, textAlign: 'center',
  },
  resumenNumero: { color: Colors.azulPrimario, fontSize: 36, fontWeight: '800' },
  resumenDivisor: { width: 1, height: 50, backgroundColor: Colors.borde, marginHorizontal: 16 },
  resumenUrgencia: { fontSize: 14, fontWeight: '700', textAlign: 'center' },

  botonExportar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: Colors.fondoTarjeta,
    borderRadius: 12, paddingVertical: 14,
    marginBottom: 20, borderWidth: 1, borderColor: Colors.azulPrimario,
  },
  botonExportarCargando: { opacity: 0.6 },
  botonExportarTexto: { color: Colors.azulPrimario, fontSize: 14, fontWeight: '700' },

  sinResultados: {
    alignItems: 'center', padding: 32,
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 16, gap: 12,
  },
  sinResultadosTexto: {
    color: Colors.textoGris, fontSize: 14,
    textAlign: 'center', lineHeight: 22,
  },

  listaLabel: {
    color: Colors.textoGris, fontSize: 11,
    fontWeight: '600', letterSpacing: 1, marginBottom: 12,
  },
  tarjetaDiente: {
    flexDirection: 'row',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 14, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.borde, overflow: 'hidden',
  },
  barraSeveridad: { width: 4 },
  tarjetaContenido: { flex: 1, padding: 14 },
  tarjetaHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 6,
  },
  tarjetaClase: { color: Colors.textoBlanco, fontSize: 15, fontWeight: '700' },
  badgeUrgencia: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  badgeTexto: { fontSize: 10, fontWeight: '700' },
  tarjetaDesc: { color: Colors.textoGris, fontSize: 12, marginBottom: 10 },
  confianzaArea: { gap: 6 },
  confianzaLabel: { color: Colors.textoGris, fontSize: 11 },
  barraFondo: { height: 4, backgroundColor: Colors.fondoInput, borderRadius: 2 },
  barraRelleno: { height: 4, borderRadius: 2 },
});