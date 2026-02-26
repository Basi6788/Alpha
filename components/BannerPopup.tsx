import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, Modal } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface BannerPopupProps {
  banners: any[];
  onCloseAll: () => void;
}

export default function BannerPopup({ banners, onCloseAll }: BannerPopupProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  const currentBanner = banners[currentIndex];

  const handleNext = () => {
    if (currentIndex < banners.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setVisible(false);
      onCloseAll();
    }
  };

  if (!currentBanner || !visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        {/* SlideInDown use kiya hai taake slowly neche aaye */}
        <Animated.View 
          entering={SlideInDown.duration(800).delay(500)} 
          exiting={FadeOutDown}
          style={styles.container}
        >
          {/* Main Image with Cover Crop */}
          <Image 
            source={{ uri: currentBanner.image_url }} 
            style={styles.fullImage} 
            resizeMode="cover" 
          />
          
          {/* Text Content Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.contentOverlay}
          >
            <Text style={styles.title}>{currentBanner.title}</Text>
            <Text style={styles.message}>{currentBanner.message}</Text>
            
            <TouchableOpacity style={styles.actionBtn} onPress={handleNext}>
              <Text style={styles.actionText}>
                {currentIndex < banners.length - 1 ? "Next" : "Got it!"}
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Close Icon */}
          <TouchableOpacity style={styles.closeIcon} onPress={handleNext}>
            <Ionicons name="close-circle" size={32} color="white" />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  container: { width: width * 0.85, height: height * 0.6, borderRadius: 25, overflow: 'hidden', backgroundColor: '#FFF' },
  fullImage: { width: '100%', height: '100%' },
  contentOverlay: { position: 'absolute', bottom: 0, width: '100%', padding: 20, paddingTop: 40 },
  title: { color: '#FFF', fontSize: 24, fontWeight: '900', marginBottom: 5 },
  message: { color: 'rgba(255,255,255,0.9)', fontSize: 16, marginBottom: 20 },
  actionBtn: { backgroundColor: '#FF6B00', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  actionText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  closeIcon: { position: 'absolute', top: 15, right: 15, zIndex: 10 }
});

