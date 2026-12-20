import {loadFont as loadDisplay} from '@remotion/google-fonts/ArchivoBlack';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {useVideoConfig} from 'remotion';

// Mismas fuentes y paleta que la web (app/globals.css y landing.css).
export const display = loadDisplay('normal', {subsets: ['latin']}).fontFamily;
export const body = loadInter('normal', {weights: ['400', '600', '800'], subsets: ['latin']}).fontFamily;

export const C = {
  bg: '#0A0A0A',
  surface: '#141414',
  surface2: '#1C1C1C',
  border: '#262626',
  ink: '#FAFAFA',
  muted: '#8C8C8C',
  lime: '#B6FF3C',
  limeInk: '#0A0A0A',
};

/** Unidad de escala: 1 = lado corto de 1080 px. Todo se mide en `u`. */
export const useUnit = () => {
  const {width, height} = useVideoConfig();
  return {u: Math.min(width, height) / 1080, vertical: height > width, width, height};
};
