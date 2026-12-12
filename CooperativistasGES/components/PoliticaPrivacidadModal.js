import React from 'react';
import {
  View, Text, StyleSheet, Modal,
  ScrollView, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const PURPLE = '#5b1378';

export default function PoliticaPrivacidadModal({
  visible,
  onClose,
  onAccept,
  loading = false,
  acceptButtonText = 'Acepto y Crear mi Cuenta',
  cancelButtonText = 'No acepto / Regresar',
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

        <View style={styles.navBar}>
          <TouchableOpacity
            onPress={onClose}
            disabled={loading}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </TouchableOpacity>

          <Text style={styles.navTitle} numberOfLines={1}>
            Política de Privacidad
          </Text>

          <View style={{ width: 40 }} />
        </View>

        {/* Documento en texto plano formal */}
        <ScrollView
          style={styles.documentScrollView}
          contentContainerStyle={styles.documentContent}
          showsVerticalScrollIndicator={true}
        >
          <Text style={styles.docMainTitle}>
            Aviso de Privacidad y Responsabilidad de Uso
          </Text>
          <Text style={styles.docSubtitle}>
            Red de Mujeres Cooperativistas por una cultura de paz • GESMujer Oaxaca{'\n'}
            Última actualización: Diciembre de 2026
          </Text>

          <View style={styles.divider} />

          <Text style={styles.heading}>1. Alcance y Responsabilidad Compartida</Text>
          <Text style={styles.paragraph}>
            Esta aplicación es una herramienta comunitaria facilitada con apoyo del Grupo de estudios sobre la mujer “Rosario Castellanos” A.C. (GESMujer) para fortalecer la autonomía económica de la Red de Mujeres Cooperativistas en Oaxaca. El cuidado y buen uso de la información registrada es una responsabilidad compartida: la plataforma resguarda los registros técnicos, mientras que cada usuaria es responsable de los datos que decide ingresar, su veracidad y la seguridad de su propio acceso.
          </Text>

          <Text style={styles.heading}>2. Información que Ingresas de Forma Voluntaria</Text>
          <Text style={styles.paragraph}>
            Para el funcionamiento de la aplicación, ingresas los siguientes datos bajo tu consentimiento:
          </Text>
          <Text style={styles.bulletPoint}>
            • <Text style={styles.bold}>Datos de acceso e identificación:</Text> Nombre de usuario, nombre y dirección de correo electrónico.
          </Text>
          <Text style={styles.bulletPoint}>
            • <Text style={styles.bold}>Datos opcionales:</Text> Número telefónico, comunidad y fotografía de perfil. No es obligatorio llenarlos; tú decides libremente si deseas incluirlos o dejarlos en blanco.
          </Text>
          <Text style={styles.bulletPoint}>
            • <Text style={styles.bold}>Registros de productos:</Text> Costos, materiales, horas de trabajo y precios que calcules en la herramienta de costeo.
          </Text>

          <Text style={styles.heading}>3. Finalidades del Uso de tus Datos</Text>
          <Text style={styles.paragraph}>
            La información que decidas guardar se utiliza únicamente para:
          </Text>
          <Text style={styles.bulletPoint}>
            • Crear y mantener tu sesión personal dentro de la aplicación.
          </Text>
          <Text style={styles.bulletPoint}>
            • Conservar tus cálculos de costeo para que puedas consultarlos o editarlos cuando los necesites.
          </Text>
          <Text style={styles.bulletPoint}>
            • Facilitar la organización y acompañamiento comunitario dentro de la red.
          </Text>

          <Text style={styles.heading}>4. Responsabilidad de la Usuaria</Text>
          <Text style={styles.paragraph}>
            Al crear una cuenta, la usuaria acepta su responsabilidad directa sobre los siguientes puntos:
          </Text>
          <Text style={styles.bulletPoint}>
            • Mantener en secreto su contraseña y no compartir sus datos de acceso con terceras personas.
          </Text>
          <Text style={styles.bulletPoint}>
            • Cerrar su sesión si utiliza un teléfono prestado o compartido.
          </Text>
          <Text style={styles.bulletPoint}>
            • Decidir de manera consciente qué información personal u opcional desea capturar.
          </Text>
          <Text style={styles.paragraph}>
            GESMujer no se hace responsable por accesos no autorizados, pérdida o mal uso de información derivados de compartir la contraseña, descuidar el dispositivo personal o utilizar enlaces externos (como Spotify, YouTube o Google Drive), los cuales cuentan con sus propias políticas ajenas a esta aplicación.
          </Text>

          <Text style={styles.heading}>5. Confidencialidad y Seguridad Técnica</Text>
          <Text style={styles.paragraph}>
            La información registrada no se vende, renta ni comercializa con empresas privadas, bancos ni terceros con fines de lucro.
          </Text>

          <Text style={styles.heading}>6. Libertad de Retiro y Eliminación de Cuenta</Text>
          <Text style={styles.paragraph}>
            El uso de esta aplicación es completamente voluntario. Si en algún momento ya no deseas continuar, o no te sientes cómoda o segura manteniendo tus datos en la plataforma, puedes eliminar tu cuenta directamente desde el apartado «Mi Perfil» en la opción «Eliminar mi cuenta y mis datos».
          </Text>
          <Text style={styles.paragraph}>
            Al confirmar la eliminación con tu contraseña, se borrarán automáticamente y de forma permanente tu usuario de acceso, tu perfil personal y todos tus productos guardados en la base de datos.
          </Text>

          <Text style={styles.heading}>7. Cambios a esta Política</Text>
          <Text style={styles.paragraph}>
            Esta política puede actualizarse ocasionalmente para adaptarla a mejoras de la aplicación. Cualquier cambio será visible dentro de este mismo apartado.
          </Text>

        
          {/* Consentimiento final */}
          <View style={styles.consentBox}>
            <Text style={styles.consentBoxText}>
              Al presionar «{onAccept ? acceptButtonText : 'Entendido'}», confirmas que has leído o recibido la explicación de este Aviso de Privacidad y otorgas tu consentimiento para el tratamiento de tus datos personales conforme a los términos aquí descritos.
            </Text>
          </View>

          {/* Botón principal al final del documento */}
          <View style={styles.bottomActionsArea}>
            {onAccept ? (
              <TouchableOpacity
                style={styles.primaryActionButton}
                onPress={onAccept}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.primaryActionText}>
                  {loading ? 'Creando cuenta...' : acceptButtonText}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={[styles.secondaryActionButton, !onAccept && styles.singleCloseBtn]}
              onPress={onClose}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={[styles.secondaryActionText, !onAccept && styles.singleCloseBtnText]}>
                {onAccept ? cancelButtonText : 'Cerrar documento'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.copyrightText}>
            © Grupo de estudios sobre la mujer “Rosario Castellanos” A.C. (GESMujer) (GESMujer){'\n'}
            Red de Mujeres Cooperativistas por una Cultura de Paz
          </Text>

          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PURPLE,
  },
  navBar: {
    height: 54,
    backgroundColor: PURPLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },

  documentScrollView: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  documentContent: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 40,
  },

  docMainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1c1c1e',
    lineHeight: 28,
    marginBottom: 8,
  },
  docSubtitle: {
    fontSize: 13,
    color: '#6c6c70',
    lineHeight: 18,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5ea',
    marginBottom: 20,
  },

  heading: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1c1c1e',
    marginTop: 18,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 14.5,
    color: '#3a3a3c',
    lineHeight: 22,
    marginBottom: 10,
    textAlign: 'justify',
  },
  bulletPoint: {
    fontSize: 14.5,
    color: '#3a3a3c',
    lineHeight: 22,
    marginBottom: 8,
    paddingLeft: 6,
    textAlign: 'justify',
  },
  bold: {
    fontWeight: '700',
    color: '#1c1c1e',
  },

  consentBox: {
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e5ea',
  },
  consentBoxText: {
    fontSize: 13.5,
    color: '#48484a',
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'justify',
  },

  bottomActionsArea: {
    gap: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  primaryActionButton: {
    backgroundColor: PURPLE,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  primaryActionText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActionButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#d1d1d6',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: {
    color: '#636366',
    fontSize: 15,
    fontWeight: '600',
  },
  singleCloseBtn: {
    backgroundColor: PURPLE,
    borderColor: PURPLE,
  },
  singleCloseBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },

  copyrightText: {
    fontSize: 12,
    color: '#8e8e93',
    textAlign: 'center',
    lineHeight: 17,
  },
});
