import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, Dimensions, Image
} from 'react-native';
import { ScanLine, MessageCircle, MapPin, ArrowRight, ChevronRight } from 'lucide-react-native';
import { Colors } from '../constants/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    icono: null,
    usaLogo: true,
    titulo: 'Bienvenido a KariDent',
    subtitulo: 'Detección inteligente de caries dental con inteligencia artificial',
    color: Colors.azulPrimario,
  },
  {
    id: '2',
    Icono: ScanLine,
    titulo: 'Analiza en segundos',
    subtitulo: 'Toma o sube una foto dental y nuestro modelo IA detecta caries según la escala ICDAS internacional',
    color: Colors.azulPrimario,
  },
  {
    id: '3',
    Icono: MessageCircle,
    titulo: 'Asistente dental 24/7',
    subtitulo: 'Pregunta a KariBot sobre enfermedades bucales, higiene dental y cuándo visitar al dentista',
    color: Colors.exito,
  },
  {
    id: '4',
    Icono: MapPin,
    titulo: 'Encuentra tu dentista',
    subtitulo: 'Localiza consultorios dentales cerca de ti y agenda tu cita con un profesional certificado',
    color: Colors.advertencia,
  },
];

type Props = {
  onTerminar: () => void;
};

export default function OnboardingScreen({ onTerminar }: Props) {
  const [indiceActual, setIndiceActual] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const siguiente = async () => {
    if (indiceActual < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: indiceActual + 1, animated: true });
      setIndiceActual(indiceActual + 1);
    } else {
      await AsyncStorage.setItem('onboarding_completado', 'true');
      onTerminar();
    }
  };

  const saltar = async () => {
    await AsyncStorage.setItem('onboarding_completado', 'true');
    onTerminar();
  };

  const renderSlide = ({ item }: { item: typeof SLIDES[0] }) => {
    const IconoComponente = (item as any).Icono;
    return (
      <View style={styles.slide}>
        <View style={[styles.iconoContainer, { borderColor: item.color + '44', backgroundColor: item.color + '15' }]}>
          {item.usaLogo ? (
            <Image source={require('../../assets/logo.png')} style={styles.logoSlide} />
          ) : IconoComponente ? (
            <IconoComponente color={item.color} size={52} strokeWidth={1.2} />
          ) : null}
        </View>
        <Text style={styles.slideTitulo}>{item.titulo}</Text>
        <Text style={styles.slideSubtitulo}>{item.subtitulo}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* Botón saltar */}
      {indiceActual < SLIDES.length - 1 && (
        <TouchableOpacity style={styles.botonSaltar} onPress={saltar}>
          <Text style={styles.botonSaltarTexto}>Saltar</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={item => item.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={styles.flatList}
      />

      {/* Indicadores */}
      <View style={styles.indicadores}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.punto,
              i === indiceActual ? styles.puntoActivo : styles.puntoInactivo
            ]}
          />
        ))}
      </View>

      {/* Botón siguiente / comenzar */}
      <TouchableOpacity style={styles.botonSiguiente} onPress={siguiente}>
        {indiceActual < SLIDES.length - 1 ? (
          <>
            <Text style={styles.botonSiguienteTexto}>Siguiente</Text>
            <ChevronRight color={Colors.textoBlanco} size={20} strokeWidth={2.5} />
          </>
        ) : (
          <>
            <Text style={styles.botonSiguienteTexto}>Comenzar</Text>
            <ArrowRight color={Colors.textoBlanco} size={20} strokeWidth={2.5} />
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Solo para referencia orientativa · No reemplaza diagnóstico médico
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.fondo,
    alignItems: 'center',
    paddingBottom: 48,
  },
  botonSaltar: {
    alignSelf: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 12,
  },
  botonSaltarTexto: {
    color: Colors.textoGris,
    fontSize: 15,
    fontWeight: '500',
  },
  flatList: { flex: 1, width },
  slide: {
    width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  logoSlide: {
    width: 90,
    height: 90,
    borderRadius: 22,
  },
  slideTitulo: {
    color: Colors.textoBlanco,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  slideSubtitulo: {
    color: Colors.textoGris,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
  },
  indicadores: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
  },
  punto: {
    height: 6,
    borderRadius: 3,
  },
  puntoActivo: {
    width: 24,
    backgroundColor: Colors.azulPrimario,
  },
  puntoInactivo: {
    width: 6,
    backgroundColor: Colors.borde,
  },
  botonSiguiente: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.azulSecundario,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 48,
    marginBottom: 16,
    shadowColor: Colors.azulPrimario,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  botonSiguienteTexto: {
    color: Colors.textoBlanco,
    fontSize: 16,
    fontWeight: '700',
  },
  disclaimer: {
    color: Colors.borde,
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});