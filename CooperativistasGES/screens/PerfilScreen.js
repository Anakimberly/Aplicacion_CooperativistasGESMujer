import React, { useState } from 'react';
import {
  View, Text, StyleSheet, StatusBar,
  ScrollView, TouchableOpacity, Image, Alert,
  Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { auth, db } from '../firebaseConfig';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  deleteUser,
  signOut,
} from 'firebase/auth';
import {
  collection, doc, setDoc, deleteDoc, getDocs,
  query, where, serverTimestamp,
} from 'firebase/firestore';

const PURPLE = '#5b1378';
const LIGHT_PURPLE = '#f3e8fb';
const GREEN = '#27ae60';

export default function PerfilScreen({ onNavigate, userEmail, profileData, onSaveProfile, onResetSession }) {
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [passwordConfirmar, setPasswordConfirmar] = useState('');
  const [verPasswordEliminar, setVerPasswordEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  // Datos del perfil 
  const nombreCompleto = profileData?.nombre
    ? `${profileData.nombre} ${profileData.apellidoPaterno || ''} ${profileData.apellidoMaterno || ''}`.trim()
    : 'Nombre no registrado';

  const correoMostrar = userEmail || 'cooperativista@gesmujer.org';
  const comunidadMostrar = profileData?.comunidad || 'No especificada';
  const telefonoMostrar = profileData?.telefono || 'No especificado';
  const cooperativaMostrar = profileData?.cooperativa || 'No seleccionada';
  const fotoUri = profileData?.fotoUri || null;
  const tieneDatos = profileData?.nombre ? true : false;

  const handleSeleccionarFoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permiso requerido', 'Necesitamos permiso para acceder a tus fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.35,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const base64Photo = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
        if (onSaveProfile) {
          onSaveProfile({ ...profileData, fotoUri: base64Photo });
        }
        if (userEmail) {
          try {
            await setDoc(doc(db, 'cooperativistas', userEmail.toLowerCase()), {
              fotoUri: base64Photo,
              fechaActualizacion: serverTimestamp(),
            }, { merge: true });
          } catch (e) {
            console.log('Aviso guardando foto en Firestore:', e);
          }
        }
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cambiar la foto.');
    }
  };

  const handleOpcionesFoto = () => {
    if (fotoUri) {
      Alert.alert(
        'Foto de Perfil',
        '¿Qué deseas hacer con tu foto?',
        [
          { text: 'Cambiar Foto', onPress: handleSeleccionarFoto },
          {
            text: 'Quitar Foto (Usar Avatar)',
            style: 'destructive',
            onPress: async () => {
              if (onSaveProfile) {
                onSaveProfile({ ...profileData, fotoUri: null });
              }
              if (userEmail) {
                try {
                  await setDoc(doc(db, 'cooperativistas', userEmail.toLowerCase()), {
                    fotoUri: null,
                    fechaActualizacion: serverTimestamp(),
                  }, { merge: true });
                } catch (e) {
                  console.log('Aviso quitando foto en Firestore:', e);
                }
              }
            },
          },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
    } else {
      handleSeleccionarFoto();
    }
  };

  const handleCerrarSesion = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás segura de que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (e) {}
            if (onResetSession) {
              onResetSession();
            } else {
              onNavigate('Login');
            }
          },
        },
      ]
    );
  };

  const handleAbrirEliminarCuenta = () => {
    setPasswordConfirmar('');
    setVerPasswordEliminar(false);
    setModalEliminarVisible(true);
  };

  const handleConfirmarEliminarCuenta = async () => {
    const passClean = passwordConfirmar.trim();
    const emailNormalizado = (userEmail || auth.currentUser?.email || '').toLowerCase().trim();

    if (!passClean) {
      Alert.alert(
        'Contraseña requerida',
        'Por tu seguridad, escribe tu contraseña actual para confirmar que deseas eliminar tu cuenta.'
      );
      return;
    }

    setEliminando(true);

    try {
      let usuarioAuth = auth.currentUser;
      let soloFirestore = false;

      if (usuarioAuth) {
        const credential = EmailAuthProvider.credential(
          usuarioAuth.email || emailNormalizado,
          passClean
        );
        await reauthenticateWithCredential(usuarioAuth, credential);
      } else if (emailNormalizado) {
        try {
          const res = await signInWithEmailAndPassword(auth, emailNormalizado, passClean);
          usuarioAuth = res.user;
        } catch (authErr) {
          if (authErr.code === 'auth/user-not-found') {
            soloFirestore = true;
          } else {
            throw authErr;
          }
        }
      }

      if (emailNormalizado) {
        const q = query(
          collection(db, 'productosCosteados'),
          where('userEmail', '==', emailNormalizado)
        );
        const snapshot = await getDocs(q);
        await Promise.all(snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref)));
        await deleteDoc(doc(db, 'cooperativistas', emailNormalizado));
      }

      if (usuarioAuth && !soloFirestore) {
        await deleteUser(usuarioAuth);
      }

      setModalEliminarVisible(false);
      setPasswordConfirmar('');

      if (onResetSession) {
        onResetSession();
      } else {
        onNavigate('Login');
      }

      Alert.alert(
        'Cuenta Eliminada',
        'Tu cuenta y todos tus datos han sido eliminados de forma permanente de la base de datos.'
      );
    } catch (error) {
      if (
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/invalid-credential'
      ) {
        Alert.alert(
          'Contraseña incorrecta',
          'La contraseña que ingresaste no es correcta. Tu cuenta no fue eliminada.'
        );
      } else if (error.code === 'auth/too-many-requests') {
        Alert.alert(
          'Demasiados intentos',
          'Por seguridad espera unos minutos antes de volver a intentarlo.'
        );
      } else if (error.code === 'auth/network-request-failed') {
        Alert.alert(
          'Sin conexión',
          'Necesitas conexión a internet para eliminar tu cuenta de la base de datos.'
        );
      } else if (error.code === 'permission-denied') {
        Alert.alert(
          'Permiso denegado',
          'Firebase no permitió borrar los registros. Revisa las reglas de seguridad en Firestore.'
        );
      } else {
        Alert.alert(
          'No se pudo eliminar',
          'Ocurrió un problema al eliminar tu cuenta. Verifica tu conexión e intenta de nuevo.'
        );
      }
    } finally {
      setEliminando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle='light-content' backgroundColor={PURPLE} />

      {/* ── Cabecera ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onNavigate('Home')} style={styles.backBtn}>
          <Ionicons name='arrow-back' size={24} color='white' />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mi Perfil</Text>
        <TouchableOpacity onPress={handleCerrarSesion} style={styles.logoutBtn}>
          <Ionicons name='log-out-outline' size={22} color='white' />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Tarjeta de Presentación ── */}
        <View style={styles.profileHeaderCard}>
          <TouchableOpacity
            style={styles.avatarTouchable}
            onPress={handleOpcionesFoto}
            activeOpacity={0.8}
          >
            {fotoUri ? (
              <Image source={{ uri: fotoUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarContainer}>
                <MaterialCommunityIcons name='account-heart' size={54} color={PURPLE} />
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Ionicons name='camera' size={14} color='white' />
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleOpcionesFoto}>
            <Text style={styles.changePhotoText}>
              {fotoUri ? 'Cambiar foto de perfil' : '+ Agregar foto de perfil'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.userName}>{nombreCompleto}</Text>

          <View style={styles.emailBadge}>
            <Ionicons name='mail-outline' size={13} color={PURPLE} />
            <Text style={styles.emailText}>{correoMostrar}</Text>
          </View>

          <View style={styles.statusBadge}>
            <Ionicons
              name={tieneDatos ? 'checkmark-circle' : 'alert-circle'}
              size={14}
              color={tieneDatos ? GREEN : '#e67e22'}
            />
            <Text style={[styles.statusText, { color: tieneDatos ? GREEN : '#e67e22' }]}>
              {tieneDatos ? 'Cooperativista Registrada' : 'Registro Incompleto'}
            </Text>
          </View>
        </View>

        {/* ── Información de la Cooperativa ── */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Información de Cooperativa</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <MaterialCommunityIcons name='storefront-outline' size={20} color={PURPLE} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Cooperativa Afiliada</Text>
              <Text style={styles.infoValue}>{cooperativaMostrar}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <Ionicons name='location-outline' size={20} color={PURPLE} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Comunidad</Text>
              <Text style={styles.infoValue}>{comunidadMostrar}</Text>
            </View>
          </View>
        </View>

        {/* ── Datos de Contacto ── */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Datos de Contacto</Text>

          <View style={styles.infoRow}>                     
            <View style={styles.infoIconBox}>
              <Ionicons name='call-outline' size={20} color={PURPLE} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Teléfono de contacto</Text>
              <Text style={styles.infoValue}>{telefonoMostrar}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <Ionicons name='mail-unread-outline' size={20} color={PURPLE} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Correo de inicio de sesión</Text>
              <Text style={styles.infoValue}>{correoMostrar}</Text>
            </View>
          </View>
        </View>

        {/* ── Botones de Acción ── */}
        <TouchableOpacity
          style={styles.btnEditar}
          onPress={() => onNavigate('Cooperativistas')}
          activeOpacity={0.8}
        >
          <Ionicons name='create-outline' size={20} color='white' />
          <Text style={styles.btnEditarText}>
            {tieneDatos ? 'Actualizar mis Datos' : 'Registrar mis Datos'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCerrarSesion}
          onPress={handleCerrarSesion}
          activeOpacity={0.8}
        >
          <Ionicons name='log-out-outline' size={20} color='#e74c3c' />
          <Text style={styles.btnCerrarSesionText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnEliminarCuenta}
          onPress={handleAbrirEliminarCuenta}
          activeOpacity={0.7}
        >
          <Ionicons name='trash-outline' size={18} color='#b91c1c' />
          <Text style={styles.btnEliminarCuentaText}>Eliminar mi cuenta y mis datos</Text>
        </TouchableOpacity>

      </ScrollView>

      <Modal
        visible={modalEliminarVisible}
        transparent
        animationType='fade'
        onRequestClose={() => !eliminando && setModalEliminarVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalWarningIcon}>
              <Ionicons name='warning-outline' size={32} color='#b91c1c' />
            </View>

            <Text style={styles.modalTitle}>¿Eliminar tu cuenta?</Text>
            <Text style={styles.modalDesc}>
              Esta acción borrará de forma permanente tu usuario, tus datos personales y todos los productos que hayas guardado en Costeo. No se puede deshacer.
            </Text>

            <Text style={styles.modalInputLabel}>
              Escribe tu contraseña actual para confirmar:
            </Text>
            <View style={styles.modalPasswordRow}>
              <TextInput
                style={styles.modalPasswordInput}
                value={passwordConfirmar}
                onChangeText={setPasswordConfirmar}
                secureTextEntry={!verPasswordEliminar}
                placeholder='Tu contraseña'
                placeholderTextColor='#999'
                editable={!eliminando}
              />
              <TouchableOpacity
                onPress={() => setVerPasswordEliminar(!verPasswordEliminar)}
                style={styles.modalEyeBtn}
              >
                <Ionicons
                  name={verPasswordEliminar ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color='#666'
                />
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtonsCol}>
              <TouchableOpacity
                style={[styles.modalBtnConfirm, eliminando && { opacity: 0.7 }]}
                onPress={handleConfirmarEliminarCuenta}
                disabled={eliminando}
                activeOpacity={0.8}
              >
                <Text style={styles.modalBtnConfirmText}>
                  {eliminando ? 'Eliminando datos...' : 'Sí, eliminar mi cuenta'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalBtnCancel}
                onPress={() => setModalEliminarVisible(false)}
                disabled={eliminando}
                activeOpacity={0.8}
              >
                <Text style={styles.modalBtnCancelText}>Cancelar y mantener mi cuenta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PURPLE },

  header: {
    backgroundColor: PURPLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
  },
  backBtn: { padding: 4 },
  logoutBtn: { padding: 4 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },

  scrollContent: {
    backgroundColor: '#F5F5F5',
    padding: 18,
    paddingBottom: 30,
    flexGrow: 1,
  },

  // Tarjeta de Presentación
  profileHeaderCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  avatarTouchable: {
    position: 'relative',
    marginBottom: 8,
  },
  avatarContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: LIGHT_PURPLE,
    borderWidth: 3,
    borderColor: PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: PURPLE,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: PURPLE,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  changePhotoText: {
    fontSize: 12.5,
    color: PURPLE,
    fontWeight: '600',
    marginTop: 4,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#222',
    marginTop: 10,
    textAlign: 'center',
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: LIGHT_PURPLE,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  emailText: {
    fontSize: 12.5,
    color: PURPLE,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Tarjeta de Información General
  card: {
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: PURPLE,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: LIGHT_PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11.5,
    color: '#888',
    fontWeight: '500',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },

  // Botones
  btnEditar: {
    backgroundColor: PURPLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  btnEditarText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
  },
  btnCerrarSesion: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#fadbd8',
    marginBottom: 14,
  },
  btnCerrarSesionText: {
    color: '#e74c3c',
    fontSize: 15,
    fontWeight: '700',
  },
  btnEliminarCuenta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    marginBottom: 20,
  },
  btnEliminarCuentaText: {
    color: '#b91c1c',
    fontSize: 13.5,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 22,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  modalWarningIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13.5,
    color: '#4b5563',
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalInputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
  },
  modalPasswordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 18,
    backgroundColor: '#f9fafb',
  },
  modalPasswordInput: {
    flex: 1,
    fontSize: 14.5,
    color: '#111827',
  },
  modalEyeBtn: {
    padding: 4,
  },
  modalButtonsCol: {
    gap: 10,
  },
  modalBtnConfirm: {
    backgroundColor: '#dc2626',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnConfirmText: {
    color: '#ffffff',
    fontSize: 14.5,
    fontWeight: '700',
  },
  modalBtnCancel: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancelText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
});
