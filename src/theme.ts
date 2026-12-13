import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

export const SERIF = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const SANS = loadInter('normal', {weights: ['500', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const C = {
  emerald: '#064E3B',
  deep: '#032B21',
  cream: '#F5F1E6',
  gold: '#D4AF37',
};
