import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform,
  Image, StatusBar, Dimensions
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import { Colors } from '../constants/colors';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react-native';

const { height } = Dimensions.get('window');

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const iniciarSesion = async () => {
    if (!email || !password) { setError('Completa todos los campos'); return; }
    setCargando(true); setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError('Correo o contraseña incorrectos');
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.fondo} />
      <View style={styles.fondoSuperior} />

      <View style={styles.contenido}>
        <View style={styles.logoArea}>
          <View style={styles.logoSombra}>
            <Image source={require('../../assets/logo.png')} style={styles.logo} />
          </View>
          <Text style={styles.appNombre}>KariDent</Text>
          <Text style={styles.appSlogan}>DETECCIÓN INTELIGENTE</Text>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Iniciar sesión</Text>
          <Text style={styles.subtitulo}>Bienvenido de vuelta</Text>

          <View style={styles.campoContainer}>
            <Mail color={Colors.textoGris} size={18} strokeWidth={1.5} style={styles.campoIcono} />
            <TextInput
              style={styles.campo}
              placeholder="Correo electrónico"
              placeholderTextColor={Colors.textoGris}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.campoContainer}>
            <Lock color={Colors.textoGris} size={18} strokeWidth={1.5} style={styles.campoIcono} />
            <TextInput
              style={styles.campo}
              placeholder="Contraseña"
              placeholderTextColor={Colors.textoGris}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.ojito}>
              {showPass
                ? <EyeOff color={Colors.textoGris} size={18} strokeWidth={1.5} />
                : <Eye color={Colors.textoGris} size={18} strokeWidth={1.5} />
              }
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorCaja}>
              <AlertCircle color={Colors.peligro} size={16} strokeWidth={2} />
              <Text style={styles.errorTexto}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity style={styles.botonPrincipal} onPress={iniciarSesion} disabled={cargando}>
            {cargando
              ? <ActivityIndicator color="#fff" />
              : <>
                <Text style={styles.botonPrincipalTexto}>Entrar</Text>
                <ArrowRight color={Colors.textoBlanco} size={18} strokeWidth={2.5} />
              </>
            }
          </TouchableOpacity>

          <View style={styles.divisor}>
            <View style={styles.divisorLinea} />
            <Text style={styles.divisorTexto}>¿Nuevo en KariDent?</Text>
            <View style={styles.divisorLinea} />
          </View>

          <TouchableOpacity style={styles.botonSecundario} onPress={() => navigation.navigate('Registro')}>
            <Text style={styles.botonSecundarioTexto}>Crear cuenta gratis</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },
  fondoSuperior: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: height * 0.45, backgroundColor: '#030d1a',
  },
  contenido: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, paddingTop: 20 },
  logoArea: { alignItems: 'center', marginBottom: 32 },
  logoSombra: {
    shadowColor: Colors.azulPrimario,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 20, elevation: 10, marginBottom: 16,
  },
  logo: { width: 90, height: 90, borderRadius: 22 },
  appNombre: { color: Colors.textoBlanco, fontSize: 32, fontWeight: '800', letterSpacing: 1 },
  appSlogan: { color: Colors.azulPrimario, fontSize: 11, fontWeight: '600', letterSpacing: 3, marginTop: 4 },
  tarjeta: {
    backgroundColor: Colors.fondoTarjeta, borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: Colors.borde,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  titulo: { color: Colors.textoBlanco, fontSize: 22, fontWeight: '700', marginBottom: 4, textAlign: 'center' },
  subtitulo: { color: Colors.textoGris, fontSize: 13, marginBottom: 24, textAlign: 'center' },
  campoContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.fondoInput, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.borde, marginBottom: 14, paddingHorizontal: 14,
  },
  campoIcono: { marginRight: 10 },
  campo: { flex: 1, color: Colors.textoBlanco, fontSize: 15, paddingVertical: 14 },
  ojito: { padding: 4 },
  errorCaja: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1a0505', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: Colors.peligro, marginBottom: 14,
  },
  errorTexto: { color: Colors.peligro, fontSize: 13, flex: 1 },
  botonPrincipal: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.azulSecundario, borderRadius: 12,
    paddingVertical: 16, marginTop: 4,
    shadowColor: Colors.azulPrimario, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  botonPrincipalTexto: { color: Colors.textoBlanco, fontSize: 16, fontWeight: '700' },
  divisor: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 10 },
  divisorLinea: { flex: 1, height: 1, backgroundColor: Colors.borde },
  divisorTexto: { color: Colors.textoGris, fontSize: 12 },
  botonSecundario: {
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.azulPrimario,
  },
  botonSecundarioTexto: { color: Colors.azulPrimario, fontSize: 15, fontWeight: '600' },
});