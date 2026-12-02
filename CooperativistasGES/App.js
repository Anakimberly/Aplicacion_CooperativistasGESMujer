import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import LoginScreen           from './screens/LoginScreen';
import HomeScreen            from './screens/HomeScreen';
import CooperativistasScreen from './screens/CooperativistasScreen';
import GESMujerScreen        from './screens/GESMujerScreen';
import CosteoScreen          from './screens/CosteoScreen';
import PerfilScreen          from './screens/PerfilScreen';
import InformacionScreen     from './screens/InformacionScreen';
import GuiaEconomiaScreen    from './screens/GuiaEconomiaScreen';
import YoAprendoScreen        from './screens/YoAprendoScreen';
import PlaylistScreen         from './screens/PlaylistScreen';
import BottomNav             from './components/BottomNav';

import { db } from './firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [userEmail, setUserEmail] = useState('');
  const [profileData, setProfileData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    comunidad: '',
    telefono: '',
    cooperativa: '',
  });

 
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userEmail) return;
      try {
        const docRef = doc(db, 'cooperativistas', userEmail.toLowerCase());
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfileData(docSnap.data());
        }
      } catch (e) {
        console.log('Aviso al cargar perfil en App:', e);
      }
    };
    fetchProfile();
  }, [userEmail]);

  const handleNavigate = (screen, email = null) => {
    if (email) {
      setUserEmail(email);
    }
    setCurrentScreen(screen);
  };

  const handleSaveProfile = (newProfile) => {
    setProfileData((prev) => ({ ...prev, ...newProfile }));
  };

  const handleResetSession = () => {
    setUserEmail('');
    setProfileData({
      nombre: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      comunidad: '',
      telefono: '',
      cooperativa: '',
      fotoUri: null,
    });
    setCurrentScreen('Login');
  };

  if (currentScreen === 'Login') {
    return (
      <SafeAreaProvider>
        <LoginScreen onNavigate={handleNavigate} onSaveProfile={handleSaveProfile} />
      </SafeAreaProvider>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Cooperativistas':
        return (
          <CooperativistasScreen
            onNavigate={handleNavigate}
            userEmail={userEmail}
            profileData={profileData}
            onSaveProfile={handleSaveProfile}
          />
        );
      case 'GESMujer':
        return <GESMujerScreen onNavigate={handleNavigate} />;
      case 'Costeo':
        return <CosteoScreen onNavigate={handleNavigate} userEmail={userEmail} />;
      case 'GuiaEconomia':
        return <GuiaEconomiaScreen onNavigate={handleNavigate} />;
      case 'Perfil':
        return (
          <PerfilScreen
            onNavigate={handleNavigate}
            userEmail={userEmail}
            profileData={profileData}
            onSaveProfile={handleSaveProfile}
            onResetSession={handleResetSession}
          />
        );
      case 'Informacion':
        return (
          <InformacionScreen
            onNavigate={handleNavigate}
          />
        );
      case 'YoAprendo':
        return <YoAprendoScreen onNavigate={handleNavigate} />;
      case 'Playlist':
        return <PlaylistScreen onNavigate={handleNavigate} />;
      case 'Home':
      default:
        return <HomeScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <View style={styles.screenContainer}>
          {renderScreen()}
        </View>
        <BottomNav currentScreen={currentScreen} onNavigate={handleNavigate} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  screenContainer: {
    flex: 1,
  },
});