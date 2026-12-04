// Data 15 tahap evolusi. Semakin tinggi: lebih besar, lebih lambat, tapi jangkauan & magnet lebih luas.
const EVOS = [
  ['Kacang Goreng','🥜'],['Cilok Kuah','🍢'],['Cireng Isi','🥟'],['Sosis Bakar','🌭'],
  ['Pisang Goreng','🍌'],['Seblak Pedas','🌶️'],['Takoyaki Panas','🐙'],['Burger Klasik','🍔'],
  ['Ayam Geprek','🍗'],['Ramen Bowl','🍜'],['Pizza Slice Jumbo','🍕'],['Bebek Peking','🦆'],
  ['Hotpot Mendidih','🥘'],['Platter Pesta','🍱'],['Raja Kuliner','👑']
].map(([name, emo], i) => ({
  name, emo, i,
  need: Math.round(16 * Math.pow(1.3, i)),   // energi untuk naik ke tahap berikutnya
  r: 12 + i * 2.6,                            // radius badan
  spd: 250 - i * 10.5,                        // kecepatan dasar
  turn: 14 - i * 0.65,                        // ketajaman belok
  reach: 18 + i * 4.5,                        // jangkauan serangan
  mag: 34 + i * 6 + i * i * 0.9,              // jarak magnet orb
  dcd: 1.1 + i * 0.12,                        // cooldown dash (detik)
  perk: i < 4 ? 'Lincah: dash cepat, belok tajam'
      : i < 7 ? 'Besar: magnet & jangkauan lebih luas'
      : i < 14 ? 'Skill Hantaman Dapur aktif (E)'
      : 'Raja: jangkauan & magnet maksimal'
}));
