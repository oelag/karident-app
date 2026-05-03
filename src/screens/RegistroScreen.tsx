import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform,
  Image, StatusBar, ScrollView
} from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../config/firebase';
import { Colors } from '../constants/colors';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react-native';

export default function RegistroScreen({ navigation }: any) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const registrar = async () => {
    if (!nombre || !email || !password) { setError('Completa todos los campos'); return; }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return; }
    setCargando(true); setError('');
    try {
      const resultado = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(resultado.user, { displayName: nombre });
    } catch (e: any) {
      if (e.code === 'auth/email-already-in-use') setError('Este correo ya está registrado');
      else setError('Error al crear la cuenta. Intenta de nuevo');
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
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <TouchableOpacity style={styles.botonAtras} onPress={() => navigation.goBack()}>
            <ArrowLeft color={Colors.azulPrimario} size={20} strokeWidth={2} />
            <Text style={styles.botonAtrasTexto}>Atrás</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.logoArea}>
          <View style={styles.logoSombra}>
            <Image source={require('../../assets/logo.png')} style={styles.logo} />
          </View>
          <Text style={styles.appNombre}>KariDent</Text>
          <Text style={styles.appSlogan}>CREA TU CUENTA</Text>
        </View>

        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>Registro</Text>
          <Text style={styles.subtitulo}>Únete a la detección inteligente</Text>

          <View style={styles.campoContainer}>
            <User color={Colors.textoGris} size={18} strokeWidth={1.5} style={styles.campoIcono} />
            <TextInput
              style={styles.campo} placeholder="Nombre completo"
              placeholderTextColor={Colors.textoGris} value={nombre} onChangeText={setNombre}
            />
          </View>

          <View style={styles.campoContainer}>
            <Mail color={Colors.textoGris} size={18} strokeWidth={1.5} style={styles.campoIcono} />
            <TextInput
              style={styles.campo} placeholder="Correo electrónico"
              placeholderTextColor={Colors.textoGris} value={email} onChangeText={setEmail}
              keyboardType="email-address" autoCapitalize="none"
            />
          </View>

          <View style={styles.campoContainer}>
            <Lock color={Colors.textoGris} size={18} strokeWidth={1.5} style={styles.campoIcono} />
            <TextInput
              style={styles.campo} placeholder="Contraseña (mín. 6 caracteres)"
              placeholderTextColor={Colors.textoGris} value={password} onChangeText={setPassword}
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

          <TouchableOpacity style={styles.botonPrincipal} onPress={registrar} disabled={cargando}>
            {cargando
              ? <ActivityIndicator color="#fff" />
              : <>
                  <Text style={styles.botonPrincipalTexto}>Crear cuenta</Text>
                  <ArrowRight color={Colors.textoBlanco} size={18} strokeWidth={2.5} />
                </>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.enlaceLogin} onPress={() => navigation.goBack()}>
            <Text style={styles.enlaceLoginTexto}>
              ¿Ya tienes cuenta? <Text style={styles.enlaceLoginAzul}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  header: { paddingTop: 60, marginBottom: 8 },
  botonAtras: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  botonAtrasTexto: { color: Colors.azulPrimario, fontSize: 15, fontWeight: '600' },
  logoArea: { alignItems: 'center', marginBottom: 28 },
  logoSombra: {
    shadowColor: Colors.azulPrimario, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 20, elevation: 10, marginBottom: 14,
  },
  logo: { width: 76, height: 76, borderRadius: 18 },
  appNombre: { color: Colors.textoBlanco, fontSize: 28, fontWeight: '800', letterSpacing: 1 },
  appSlogan: { color: Colors.azulPrimario, fontSize: 10, fontWeight: '600', letterSpacing: 3, marginTop: 4 },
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
    backgroundColor: Colors.azulSecundario, borderRadius: 12, paddingVertical: 16, marginTop: 4,
    shadowColor: Colors.azulPrimario, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  botonPrincipalTexto: { color: Colors.textoBlanco, fontSize: 16, fontWeight: '700' },
  enlaceLogin: { marginTop: 20, alignItems: 'center' },
  enlaceLoginTexto: { color: Colors.textoGris, fontSize: 14 },
  enlaceLoginAzul: { color: Colors.azulPrimario, fontWeight: '600' },
});