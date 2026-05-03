import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { Colors } from '../constants/colors';

export default function Header() {
  const cerrarSesion = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (e) {
              console.log('Error cerrando sesión:', e);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/logo.png')} style={styles.logo} />
      <View style={styles.textos}>
        <Text style={styles.nombre}>KariDent</Text>
        <Text style={styles.subtitulo}>DETECCIÓN INTELIGENTE</Text>
      </View>
      <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
        <LogOut color={Colors.textoGris} size={20} strokeWidth={1.8} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingTop: 54,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borde,
    backgroundColor: Colors.fondo,
    gap: 12,
  },
  logo: { width: 40, height: 40, borderRadius: 10 },
  textos: { flex: 1 },
  nombre: { color: Colors.textoBlanco, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  subtitulo: { color: Colors.azulPrimario, fontSize: 10, fontWeight: '600', letterSpacing: 1.5 },
  botonSalir: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: Colors.fondoTarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
});