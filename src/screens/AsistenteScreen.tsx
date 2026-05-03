import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { Send, MessageCircle, RotateCcw } from 'lucide-react-native';
import { Colors } from '../constants/colors';
import Header from '../components/Header';
import { enviarMensaje, Mensaje } from '../services/chatbot';

const SUGERENCIAS = [
  '¿Qué es la caries dental?',
  '¿Cómo prevengo las caries?',
  '¿Qué es la escala ICDAS?',
  '¿Cuándo debo ir al dentista?',
  '¿Qué es la gingivitis?',
];

const MENSAJE_INICIAL: Mensaje = {
  rol: 'asistente',
  contenido: 'Hola, soy KariBot, tu asistente dental. Puedo ayudarte con preguntas sobre enfermedades bucales, higiene dental y más. ¿En qué te puedo ayudar hoy?',
};

export default function AsistenteScreen() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([MENSAJE_INICIAL]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const scrollAbajo = () => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const enviar = async (texto?: string) => {
    const mensajeTexto = texto || input.trim();
    if (!mensajeTexto || cargando) return;

    const nuevoUsuario: Mensaje = { rol: 'usuario', contenido: mensajeTexto };
    const nuevosMensajes = [...mensajes, nuevoUsuario];
    setMensajes(nuevosMensajes);
    setInput('');
    setCargando(true);
    scrollAbajo();

    try {
      const respuesta = await enviarMensaje(mensajes, mensajeTexto);
      setMensajes(prev => [...prev, { rol: 'asistente', contenido: respuesta }]);
    } catch {
      setMensajes(prev => [...prev, {
        rol: 'asistente',
        contenido: 'Lo siento, tuve un problema al responder. Por favor intenta de nuevo.',
      }]);
    } finally {
      setCargando(false);
      scrollAbajo();
    }
  };

  const reiniciar = () => {
    setMensajes([MENSAJE_INICIAL]);
    setInput('');
  };

  const renderMensaje = ({ item, index }: { item: Mensaje; index: number }) => {
    const esUsuario = item.rol === 'usuario';
    return (
      <View style={[
        styles.mensajeWrapper,
        esUsuario ? styles.mensajeWrapperUsuario : styles.mensajeWrapperBot
      ]}>
        {!esUsuario && (
          <View style={styles.avatar}>
            <MessageCircle color={Colors.azulPrimario} size={14} strokeWidth={2} />
          </View>
        )}
        <View style={[
          styles.burbuja,
          esUsuario ? styles.burbujaUsuario : styles.burbujaBot
        ]}>
          {!esUsuario && index === 0 && (
            <Text style={styles.botLabel}>KariBot</Text>
          )}
          {!esUsuario && index !== 0 && (
            <Text style={styles.botLabel}>KariBot</Text>
          )}
          <Text style={[
            styles.burbujaTexto,
            esUsuario ? styles.textoUsuario : styles.textoBot
          ]}>
            {item.contenido}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <Header />

      {/* Barra de título */}
      <View style={styles.barraTitulo}>
        <View style={styles.barraTituloIzq}>
          <View style={styles.indicadorActivo} />
          <Text style={styles.barraTituloTexto}>Asistente Dental</Text>
        </View>
        <TouchableOpacity style={styles.botonReiniciar} onPress={reiniciar}>
          <RotateCcw color={Colors.textoGris} size={15} strokeWidth={2} />
          <Text style={styles.botonReiniciarTexto}>Nueva conversación</Text>
        </TouchableOpacity>
      </View>

      {/* Sugerencias */}
      {mensajes.length === 1 && (
        <View style={styles.sugerencias}>
          <Text style={styles.sugerenciasTitulo}>PREGUNTAS FRECUENTES</Text>
          {SUGERENCIAS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.sugerenciaBoton}
              onPress={() => enviar(s)}
            >
              <Text style={styles.sugerenciaTexto}>{s}</Text>
              <Text style={styles.sugerenciaFlecha}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Mensajes */}
      <FlatList
        ref={flatListRef}
        data={mensajes}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderMensaje}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollAbajo}
      />

      {/* Indicador escribiendo */}
      {cargando && (
        <View style={styles.escribiendo}>
          <ActivityIndicator size="small" color={Colors.azulPrimario} />
          <Text style={styles.escribiendoTexto}>KariBot está escribiendo...</Text>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputArea}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Escribe tu pregunta..."
            placeholderTextColor={Colors.textoGris}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.botonEnviar,
              (!input.trim() || cargando) && styles.botonEnviarDeshabilitado
            ]}
            onPress={() => enviar()}
            disabled={!input.trim() || cargando}
          >
            <Send color={Colors.textoBlanco} size={16} strokeWidth={2} />
          </TouchableOpacity>
        </View>
        <Text style={styles.disclaimer}>
          KariBot puede cometer errores. Consulta siempre a un dentista.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.fondo },

  barraTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borde,
    backgroundColor: Colors.fondo,
  },
  barraTituloIzq: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  indicadorActivo: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.exito,
  },
  barraTituloTexto: { color: Colors.textoBlanco, fontSize: 13, fontWeight: '600' },
  botonReiniciar: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: Colors.borde,
  },
  botonReiniciarTexto: { color: Colors.textoGris, fontSize: 11, fontWeight: '500' },

  sugerencias: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borde,
  },
  sugerenciasTitulo: {
    color: Colors.textoGris,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  sugerenciaBoton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.fondoTarjeta,
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  sugerenciaTexto: { color: Colors.textoBlanco, fontSize: 13, flex: 1 },
  sugerenciaFlecha: { color: Colors.textoGris, fontSize: 18, marginLeft: 8 },

  lista: { padding: 16, paddingBottom: 8 },

  mensajeWrapper: {
    flexDirection: 'row',
    marginBottom: 14,
    alignItems: 'flex-end',
    gap: 8,
  },
  mensajeWrapperUsuario: { justifyContent: 'flex-end' },
  mensajeWrapperBot: { justifyContent: 'flex-start' },

  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.fondoTarjeta,
    borderWidth: 1, borderColor: Colors.borde,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 2,
  },

  burbuja: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
  },
  burbujaUsuario: {
    backgroundColor: Colors.azulSecundario,
    borderBottomRightRadius: 4,
  },
  burbujaBot: {
    backgroundColor: Colors.fondoTarjeta,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  botLabel: {
    color: Colors.azulPrimario,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  burbujaTexto: { fontSize: 14, lineHeight: 21 },
  textoUsuario: { color: Colors.textoBlanco },
  textoBot: { color: Colors.textoBlanco },

  escribiendo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  escribiendoTexto: { color: Colors.textoGris, fontSize: 12 },

  inputArea: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.borde,
    backgroundColor: Colors.fondoTarjeta,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.fondoInput,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: Colors.textoBlanco,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  botonEnviar: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.azulSecundario,
    justifyContent: 'center', alignItems: 'center',
  },
  botonEnviarDeshabilitado: { opacity: 0.35 },
  disclaimer: {
    color: Colors.textoGris,
    fontSize: 10,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});