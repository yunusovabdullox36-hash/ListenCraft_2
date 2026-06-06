import { useState, useEffect, useRef } from 'react';
import { useAudioPlayer } from 'expo-audio';

export const useTestAudioPlayer = (audioUri) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const hasValidUri = audioUri && typeof audioUri === 'string' && audioUri.length > 0;
  const player = useAudioPlayer(hasValidUri ? audioUri : '');
  const readyRef = useRef(false);

  useEffect(() => {
    if (!hasValidUri) {
      setIsPlaying(false);
      return;
    }
    readyRef.current = true;
    const subscription = player.addListener('playbackStateChange', ({ playbackState }) => {
      setIsPlaying(playbackState === 'playing');
    });
    return () => {
      readyRef.current = false;
      subscription.remove();
    };
  }, [player, audioUri, hasValidUri]);

  const togglePlay = async () => {
    if (!hasValidUri || !readyRef.current) return;
    try {
      if (player.playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch (error) {
      console.error('Audio playback error:', error);
    }
  };

  const stop = async () => {
    if (!hasValidUri || !readyRef.current) return;
    try {
      player.pause();
      player.seekTo(0);
      setIsPlaying(false);
    } catch (error) {
      console.error('Audio stop error:', error);
    }
  };

  return {
    isPlaying,
    togglePlay,
    stop,
  };
};
