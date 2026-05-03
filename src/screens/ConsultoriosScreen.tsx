import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator,
  TouchableOpacity, FlatList, Linking
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import {
  MapPin, Star, Clock, ExternalLink,
  RefreshCw, Navigation, AlertCircle
} from 'lucide-react-native';
import { Colors } from '../constants/colors';
import Header from '../components/Header';
import { GOOGLE_MAPS_KEY } from '../config/keys';

type Consultorio = {
  id: string;
  nombre: string;
  direccion: string;
  lat: number;
  lng: number;
  rating?: number;
  abierto?: boolean;
};

export default function ConsultoriosScreen() {
  const [ubicacion, setUbicacion] = useState<any>(null);
  const [consultorios, setConsultorios] = useState<Consultorio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState<Consultorio | null>(null);

  useEffect(() => {
    obtenerUbicacionYConsultorios();
  }, []);

  const obtenerUbicacionYConsultorios = async () => {
    setCargando(true);
    setError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Necesitamos acceso a tu ubicación para encontrar consultorios cercanos.');
        setCargando(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = loc.coords;
      setUbicacion({ latitude, longitude });

      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=5000&type=dentist&language=es&key=${GOOGLE_MAPS_KEY}`;
      const respuesta = await fetch(url);
      const datos = await respuesta.json();

      if (datos.status === 'OK') {
        const lugares: Consultorio[] = datos.results.map((lugar: any) => ({
          id: lugar.place_id,
          nombre: lugar.name,
          direccion: lugar.vicinity,
          lat: lugar.geometry.location.lat,
          lng: lugar.geometry.location.lng,
          rating: lugar.rating,
          abierto: lugar.opening_hours?.open_now,
        }));
        setConsultorios(lugares);
      } else {
        setError('No se encontraron consultorios cercanos.');
      }
    } catch {
      setError('Error al obtener tu ubicación. Verifica que el GPS esté activado.');
    } finally {
      setCargando(false);
    }
  };

  const abrirEnMaps = (c: Consultorio) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}&query_place_id=${c.id}`;
    Linking.openURL(url);
  };

  if (cargando) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.centrado}>
          <ActivityIndicator size="large" color={Colors.azulPrimario} />
          <Text style={styles.cargandoTitulo}>Buscando consultorios</Text>
          <Text style={styles.cargandoSubtitulo}>Encontrando dentistas cerca de ti...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.centrado}>
          <View style={styles.errorIconoContainer}>
            <AlertCircle color={Colors.textoGris} size={32} strokeWidth={1.5} />
          </View>
          <Text style={styles.errorTitulo}>No pudimos ubicarte</Text>
          <Text style={styles.errorSubtitulo}>{error}</Text>
          <TouchableOpacity style={styles.botonReintentar} onPress={obtenerUbicacionYConsultorios}>
            <RefreshCw color={Colors.textoBlanco} size={16} strokeWidth={2} />
            <Text style={styles.botonReintentarTexto}>Intentar de nuevo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />

      {/* Mapa */}
      {ubicacion && (
        <MapView
          style={styles.mapa}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: ubicacion.latitude,
            longitude: ubicacion.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker
            coordinate={ubicacion}
            title="Tu ubicación"
            pinColor={Colors.azulPrimario}
          />
          {consultorios.map(c => (
            <Marker
              key={c.id}
              coordinate={{ latitude: c.lat, longitude: c.lng }}
              title={c.nombre}
              description={c.direccion}
              pinColor={seleccionado?.id === c.id ? Colors.azulPrimario : '#e63946'}
              onPress={() => setSeleccionado(c)}
            />
          ))}
        </MapView>
      )}

      {/* Panel inferior */}
      <View style={styles.panel}>

        {/* Encabezado panel */}
        <View style={styles.panelHeader}>
          <View>
            <Text style={styles.panelTitulo}>Consultorios cercanos</Text>
            <Text style={styles.panelSubtitulo}>{consultorios.length} resultados en 5 km</Text>
          </View>
          <TouchableOpacity style={styles.botonRefrescar} onPress={obtenerUbicacionYConsultorios}>
            <RefreshCw color={Colors.textoGris} size={15} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Lista horizontal */}
        <FlatList
          data={consultorios}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listaContenido}
          renderItem={({ item }) => {
            const esSeleccionado = seleccionado?.id === item.id;
            return (
              <TouchableOpacity
                style={[styles.tarjeta, esSeleccionado && styles.tarjetaSeleccionada]}
                onPress={() => setSeleccionado(item)}
                activeOpacity={0.8}
              >
                {/* Header tarjeta */}
                <View style={styles.tarjetaHeader}>
                  <View style={[styles.tarjetaIcono, esSeleccionado && styles.tarjetaIconoActivo]}>
                    <MapPin
                      color={esSeleccionado ? Colors.textoBlanco : Colors.azulPrimario}
                      size={14}
                      strokeWidth={2}
                    />
                  </View>
                  {item.abierto !== undefined && (
                    <View style={[
                      styles.badgeEstado,
                      { backgroundColor: item.abierto ? '#0a2a1a' : '#1a0a0a' }
                    ]}>
                      <View style={[
                        styles.badgePunto,
                        { backgroundColor: item.abierto ? Colors.exito : Colors.peligro }
                      ]} />
                      <Text style={[
                        styles.badgeTexto,
                        { color: item.abierto ? Colors.exito : Colors.peligro }
                      ]}>
                        {item.abierto ? 'Abierto' : 'Cerrado'}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Nombre */}
                <Text style={styles.tarjetaNombre} numberOfLines={2}>
                  {item.nombre}
                </Text>

                {/* Dirección */}
                <Text style={styles.tarjetaDireccion} numberOfLines={2}>
                  {item.direccion}
                </Text>

                {/* Footer tarjeta */}
                <View style={styles.tarjetaFooter}>
                  {item.rating ? (
                    <View style={styles.ratingContainer}>
                      <Star color="#f4a261" size={12} strokeWidth={2} fill="#f4a261" />
                      <Text style={styles.ratingTexto}>{item.rating}</Text>
                    </View>
                  ) : null}
                  <TouchableOpacity
                    style={styles.botonMaps}
                    onPress={() => abrirEnMaps(item)}
                  >
                    <ExternalLink color={Colors.azulPrimario} size={12} strokeWidth={2} />
                    <Text style={styles.botonMapsTexto}>Ver en Maps</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },

  centrado: {
    flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  cargandoTitulo: {
    color: Colors.textoBlanco, fontSize: 16, fontWeight: '700', marginTop: 16,
  },
  cargandoSubtitulo: {
    color: Colors.textoGris, fontSize: 13, marginTop: 6, textAlign: 'center',
  },
  errorIconoContainer: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.fondoTarjeta,
    borderWidth: 1, borderColor: Colors.borde,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  errorTitulo: {
    color: Colors.textoBlanco, fontSize: 18, fontWeight: '700', marginBottom: 8,
  },
  errorSubtitulo: {
    color: Colors.textoGris, fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 24,
  },
  botonReintentar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.azulSecundario,
    borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24,
  },
  botonReintentarTexto: { color: Colors.textoBlanco, fontSize: 14, fontWeight: '700' },

  mapa: { flex: 1 },

  panel: {
    backgroundColor: Colors.fondoTarjeta,
    borderTopWidth: 1,
    borderTopColor: Colors.borde,
    paddingTop: 14,
    paddingBottom: 8,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  panelTitulo: { color: Colors.textoBlanco, fontSize: 14, fontWeight: '700' },
  panelSubtitulo: { color: Colors.textoGris, fontSize: 11, marginTop: 2 },
  botonRefrescar: {
    padding: 8, borderRadius: 8,
    backgroundColor: Colors.fondoInput,
    borderWidth: 1, borderColor: Colors.borde,
  },

  listaContenido: { paddingHorizontal: 12, paddingBottom: 12, gap: 8 },

  tarjeta: {
    width: 200,
    backgroundColor: Colors.fondoInput,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  tarjetaSeleccionada: {
    borderColor: Colors.azulPrimario,
    backgroundColor: '#0a1f35',
  },
  tarjetaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tarjetaIcono: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: '#0a1f35',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.azulOscuro,
  },
  tarjetaIconoActivo: {
    backgroundColor: Colors.azulSecundario,
    borderColor: Colors.azulSecundario,
  },
  badgeEstado: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
  },
  badgePunto: { width: 6, height: 6, borderRadius: 3 },
  badgeTexto: { fontSize: 10, fontWeight: '700' },

  tarjetaNombre: {
    color: Colors.textoBlanco, fontSize: 13, fontWeight: '700',
    marginBottom: 4, lineHeight: 18,
  },
  tarjetaDireccion: {
    color: Colors.textoGris, fontSize: 11, lineHeight: 16, marginBottom: 12,
  },
  tarjetaFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingTexto: { color: '#f4a261', fontSize: 12, fontWeight: '600' },
  botonMaps: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#0a1f35',
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4,
    borderWidth: 1, borderColor: Colors.azulOscuro,
  },
  botonMapsTexto: { color: Colors.azulPrimario, fontSize: 10, fontWeight: '600' },
});