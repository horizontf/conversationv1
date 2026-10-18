import type { BackgroundItem } from './types';

export const BACKGROUNDS: BackgroundItem[] = [
  // Cartoon / drawn styles (gradients + shapes)
  { id: 'bg_c1', name: 'Éjszakai ég', kind: 'cartoon', price: 10, css: 'linear-gradient(160deg,#0f172a,#1e3a5f 60%,#3b82f6)' },
  { id: 'bg_c2', name: 'Naplemente', kind: 'cartoon', price: 20, css: 'linear-gradient(160deg,#7c2d12,#f97316 60%,#fbbf24)' },
  { id: 'bg_c3', name: 'Rózsakert', kind: 'cartoon', price: 30, css: 'linear-gradient(160deg,#831843,#ec4899 60%,#fbcfe8)' },
  { id: 'bg_c4', name: 'Éjfekete', kind: 'cartoon', price: 40, css: 'linear-gradient(160deg,#020617,#1e293b 60%,#475569)' },
  { id: 'bg_c5', name: 'Zsenge levél', kind: 'cartoon', price: 50, css: 'linear-gradient(160deg,#14532d,#22c55e 60%,#bbf7d0)' },
  { id: 'bg_c6', name: 'Csillagpor', kind: 'cartoon', price: 60, css: 'linear-gradient(160deg,#312e81,#6366f1 60%,#c7d2fe)' },
  { id: 'bg_c7', name: 'Mézlágy', kind: 'cartoon', price: 70, css: 'linear-gradient(160deg,#78350f,#f59e0b 60%,#fde68a)' },
  { id: 'bg_c8', name: 'Oceanus', kind: 'cartoon', price: 80, css: 'linear-gradient(160deg,#134e4a,#14b8a6 60%,#99f6e4)' },
  { id: 'bg_c9', name: 'Vegabont', kind: 'cartoon', price: 90, css: 'linear-gradient(160deg,#4c1d95,#a855f7 60%,#e9d5ff)' },
  { id: 'bg_c10', name: 'Hajnalpír', kind: 'cartoon', price: 100, css: 'linear-gradient(160deg,#450a0a,#ef4444 60%,#fecaca)' },
  // Nature photos
  { id: 'bg_p1', name: 'Ködös hegyek', kind: 'photo', price: 10, css: 'url(https://images.pexels.com/photos/2088167/pexels-photo-2088167.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p2', name: 'Hegyi út', kind: 'photo', price: 20, css: 'url(https://images.pexels.com/photos/39329857/pexels-photo-39329857.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p3', name: 'Zöld rengeteg', kind: 'photo', price: 30, css: 'url(https://images.pexels.com/photos/33966207/pexels-photo-33966207.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p4', name: 'Vulkán hajnal', kind: 'photo', price: 40, css: 'url(https://images.pexels.com/photos/39604076/pexels-photo-39604076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p5', name: 'Fenyőliget', kind: 'photo', price: 50, css: 'url(https://images.pexels.com/photos/35778303/pexels-photo-35778303.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p6', name: 'Őszi napfény', kind: 'photo', price: 60, css: 'url(https://images.pexels.com/photos/663317/pexels-photo-663317.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p7', name: 'Óceánpart', kind: 'photo', price: 70, css: 'url(https://images.pexels.com/photos/6638792/pexels-photo-6638792.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p8', name: 'Hullámok', kind: 'photo', price: 80, css: 'url(https://images.pexels.com/photos/36952051/pexels-photo-36952051.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p9', name: 'Sarki fény', kind: 'photo', price: 90, css: 'url(https://images.pexels.com/photos/35069882/pexels-photo-35069882.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p10', name: 'Csillagos ég', kind: 'photo', price: 100, css: 'url(https://images.pexels.com/photos/31585091/pexels-photo-31585091.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p11', name: 'Levendulamező', kind: 'photo', price: 55, css: 'url(https://images.pexels.com/photos/4936400/pexels-photo-4936400.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p12', name: 'Téli erdő', kind: 'photo', price: 65, css: 'url(https://images.pexels.com/photos/35476194/pexels-photo-35476194.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p13', name: 'Hófédte ösvény', kind: 'photo', price: 75, css: 'url(https://images.pexels.com/photos/19784906/pexels-photo-19784906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p14', name: 'Sivatagi dűnék', kind: 'photo', price: 85, css: 'url(https://images.pexels.com/photos/7611347/pexels-photo-7611347.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
  { id: 'bg_p15', name: 'Napnyugta dűnék', kind: 'photo', price: 95, css: 'url(https://images.pexels.com/photos/33775045/pexels-photo-33775045.jpeg?auto=compress&cs=tinysrgb&h=650&w=940)' },
];
