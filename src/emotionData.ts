import type { CardCategory } from './types';
import { MOVEMENT_CATEGORY } from './movementData';

export const EMOTIONS_MENU_ID = 'erzelemek_menu';

// 16 emotion-face cards + 16 behaviour cards, all photo-first.
// Images (faces/behaviour) sit on the CARD BACK so they show first.
// The CARD FRONT carries only the emotion/behaviour label + shell value.

export const EMOTION_FACES_CATEGORY: CardCategory = {
  id: 'emotion_faces',
  name: 'Arckifejezések',
  color: '#f43f5e',
  gameType: 'emotions',
  menuId: EMOTIONS_MENU_ID,
  questionPoints: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  images: [
    'https://images.pexels.com/photos/6314132/pexels-photo-6314132.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/12924085/pexels-photo-12924085.png?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6028545/pexels-photo-6028545.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8316664/pexels-photo-8316664.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8727473/pexels-photo-8727473.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/11883295/pexels-photo-11883295.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/12644729/pexels-photo-12644729.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8458964/pexels-photo-8458964.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6471727/pexels-photo-6471727.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/16865660/pexels-photo-16865660.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/9032520/pexels-photo-9032520.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/31295146/pexels-photo-31295146.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/19879509/pexels-photo-19879509.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8727492/pexels-photo-8727492.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/18392646/pexels-photo-18392646.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/15756413/pexels-photo-15756413.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  questions: [
    'Öröm',
    'Vágyakozás',
    'Szomorúság',
    'Sebezhetőség',
    'Határozottság',
    'Düh',
    'Meglepetés',
    'Félelem',
    'Aggodalom',
    'Elmélkedés',
    'Nyugalom',
    'Bölcsesség',
    'Felszabadultság',
    'Kifeszített indulat',
    'Mosolygó melegség',
    'Örömöt színlelő fájdalom',
  ],
};

export const EMOTION_BEHAVIOURS_CATEGORY: CardCategory = {
  id: 'emotion_behaviours',
  name: 'Viselkedések',
  color: '#0ea5e9',
  gameType: 'emotions',
  menuId: EMOTIONS_MENU_ID,
  questionPoints: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  images: [
    'https://images.pexels.com/photos/8602107/pexels-photo-8602107.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/13771115/pexels-photo-13771115.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7640485/pexels-photo-7640485.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/35329741/pexels-photo-35329741.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6565242/pexels-photo-6565242.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/14448225/pexels-photo-14448225.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/33647896/pexels-photo-33647896.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7696848/pexels-photo-7696848.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/4933842/pexels-photo-4933842.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8910368/pexels-photo-8910368.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8420409/pexels-photo-8420409.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/8560352/pexels-photo-8560352.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6113245/pexels-photo-6113245.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/6898150/pexels-photo-6898150.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/3692608/pexels-photo-3692608.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/30680377/pexels-photo-30680377.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ],
  questions: [
    'Ölelés',
    'Csók',
    'Veszekedés',
    'Ünneplés',
    'Vigasztalás',
    'Kézfogás',
    'Tánc',
    'Anyai ölelés',
    'Gyermekeket emelgető játék',
    'Baráti nevetés',
    'Idős pár együtt',
    'Hallgatag feszültség',
    'Buli és pezsgő',
    'Gyász és megoszodás',
    'Romantikus összeborulás',
    'Családi játék a szabadban',
  ],
};

export const EMOTION_CATEGORIES: CardCategory[] = [
  EMOTION_FACES_CATEGORY,
  EMOTION_BEHAVIOURS_CATEGORY,
  MOVEMENT_CATEGORY,
];

export function getEmotionsMenu(): {
  id: string;
  name: string;
  color: string;
  categoryIds: string[];
} {
  return {
    id: EMOTIONS_MENU_ID,
    name: 'Érzelmek',
    color: '#f43f5e',
    categoryIds: EMOTION_CATEGORIES.map((c) => c.id),
  };
}
