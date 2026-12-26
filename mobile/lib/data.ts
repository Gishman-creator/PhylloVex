/** Sample data for the design. Nothing here is a real farmer, report or warning. */
import type { ImageSourcePropType } from 'react-native';

export const PHOTO = {
  'coffee-rust': require('@/assets/photos/coffee-rust.webp'),
  'coffee-rust-2': require('@/assets/photos/coffee-rust-2.webp'),
  'coffee-rust-3': require('@/assets/photos/coffee-rust-3.webp'),
  'armyworm-leaf': require('@/assets/photos/armyworm-leaf.webp'),
  'armyworm-maize': require('@/assets/photos/armyworm-maize.webp'),
  'armyworm-ear': require('@/assets/photos/armyworm-ear.webp'),
  'bean-rust': require('@/assets/photos/bean-rust.webp'),
  'bean-rust-2': require('@/assets/photos/bean-rust-2.webp'),
  cassava: require('@/assets/photos/cassava.webp'),
  'cassava-2': require('@/assets/photos/cassava-2.webp'),
  maize: require('@/assets/photos/maize.webp'),
  coffee: require('@/assets/photos/coffee.webp'),
  beans: require('@/assets/photos/beans.webp'),
  'farmer-hoeing': require('@/assets/photos/farmer-hoeing.webp'),
} satisfies Record<string, ImageSourcePropType>;
export type PhotoName = keyof typeof PHOTO;

export type Crop = 'Maize' | 'Beans' | 'Cassava' | 'Coffee';
export const CROPS: { name: Crop; photo: PhotoName; problem: string }[] = [
  { name: 'Maize', photo: 'maize', problem: 'faw' },
  { name: 'Beans', photo: 'beans', problem: 'br' },
  { name: 'Cassava', photo: 'cassava-2', problem: 'cmd' },
  { name: 'Coffee', photo: 'coffee', problem: 'clr' },
];

export type Kind = 'pest' | 'disease';
export type Problem = { id: string; kind: Kind; name: string; crop: Crop; photo: PhotoName; what: string; harm: string; spread: string; signs: string[]; steps: [string, string, string] };

const CHEMICAL = 'Only when the damage is past a set level. Wear gloves, a mask and boots, and follow the waiting time before harvest. Ask an agronomist which product is allowed.';
/** General background only. An agronomist must check all advice before launch. */
export const PROBLEMS: Problem[] = [
  { id: 'faw', kind: 'pest', name: 'Fall armyworm', crop: 'Maize', photo: 'armyworm-leaf', what: 'The caterpillar of a moth.', harm: 'It eats maize leaves and the growing centre of the plant.', spread: 'The moths fly, and can travel far.', signs: ['Ragged holes in young leaves', 'Damp, sawdust-like droppings in the centre'], steps: ['Look inside the curled young leaves. Crush any eggs and caterpillars by hand, and put ash or soil in the centre of the plant.', 'Try neem extract, or plant trap crops between the rows.', CHEMICAL] },
  { id: 'clr', kind: 'disease', name: 'Coffee leaf rust', crop: 'Coffee', photo: 'coffee-rust-2', what: 'An illness caused by a fungus.', harm: 'Leaves fall early, so the tree gives less coffee.', spread: 'Wind and rain carry its orange powder.', signs: ['Orange powder under the leaf', 'Pale yellow spots on top'], steps: ['Remove badly affected leaves, and prune so air can move through the tree.', 'Keep the trees strong and not too shaded. Ask about local plants that resist rust.', CHEMICAL] },
  { id: 'cmd', kind: 'disease', name: 'Cassava mosaic disease', crop: 'Cassava', photo: 'cassava', what: 'An illness caused by a virus.', harm: 'Leaves twist and shrink, and the roots stay small.', spread: 'Whiteflies carry it, and so do cuttings from sick plants.', signs: ['Yellow and green patches', 'Twisted or smaller leaves'], steps: ['Pull out sick plants, and take cuttings only from healthy ones.', 'Ask for cuttings of a kind that resists the disease.', 'Chemicals do not cure this disease. Ask an agronomist before you spend money.'] },
  { id: 'br', kind: 'disease', name: 'Bean rust', crop: 'Beans', photo: 'bean-rust', what: 'An illness caused by a fungus.', harm: 'Leaves dry up and drop, so plants give fewer beans.', spread: 'Wind carries its powder, and wet leaves help it grow.', signs: ['Small rust-brown raised spots', 'Yellow rings around the spots'], steps: ['Remove infected plants, and stay out of the field while leaves are wet.', 'Leave more space between plants, and change crops next season.', CHEMICAL] },
];
export const problem = (id: string) => PROBLEMS.find((p) => p.id === id) ?? PROBLEMS[0];

/** The pictures the pretend camera can take. */
export type Shot = { id: string; label: string; photo: PhotoName; result: 'sure' | 'unsure' | 'blurry'; sure?: number };
export const SHOTS: Record<Crop, Shot[]> = {
  Maize: [{ id: 'm1', label: 'Clear', photo: 'armyworm-leaf', result: 'sure', sure: 88 }, { id: 'm2', label: 'Hard to tell', photo: 'armyworm-ear', result: 'unsure', sure: 61 }, { id: 'm3', label: 'Blurry', photo: 'armyworm-maize', result: 'blurry' }],
  Coffee: [{ id: 'c1', label: 'Clear', photo: 'coffee-rust', result: 'sure', sure: 84 }, { id: 'c2', label: 'Hard to tell', photo: 'coffee-rust-3', result: 'unsure', sure: 58 }, { id: 'c3', label: 'Blurry', photo: 'coffee-rust-2', result: 'blurry' }],
  Beans: [{ id: 'b1', label: 'Clear', photo: 'bean-rust', result: 'sure', sure: 86 }, { id: 'b2', label: 'Hard to tell', photo: 'bean-rust-2', result: 'unsure', sure: 64 }, { id: 'b3', label: 'Blurry', photo: 'beans', result: 'blurry' }],
  // We have no openly licensed photo of cassava mosaic disease, so cassava is always sent to a person.
  Cassava: [{ id: 'k1', label: 'Hard to tell', photo: 'cassava', result: 'unsure', sure: 41 }, { id: 'k2', label: 'Blurry', photo: 'cassava-2', result: 'blurry' }],
};

export type ReportState = 'saved' | 'sent' | 'confirmed' | 'dismissed';
export type Report = { id: string; crop: Crop; photo: PhotoName; problemId: string; sure: boolean; percent: number; when: string; area: string; state: ReportState; note?: string };
export const REPORTS: Report[] = [
  { id: 'R-1042', crop: 'Coffee', photo: 'coffee-rust-3', problemId: 'clr', sure: true, percent: 82, when: 'Yesterday', area: 'Mbazi', state: 'sent' },
  { id: 'R-1031', crop: 'Maize', photo: 'armyworm-maize', problemId: 'faw', sure: true, percent: 91, when: '7 days ago', area: 'Mbazi', state: 'confirmed', note: 'Yes, this is fall armyworm. Start with step 1 today.' },
  { id: 'R-1009', crop: 'Beans', photo: 'beans', problemId: 'br', sure: false, percent: 47, when: '19 days ago', area: 'Mbazi', state: 'dismissed', note: 'Good news: your beans look healthy. Dry soil can make leaves pale.' },
];

export type Warning = { id: string; problemId: string; area: string; km: number; when: string; text: string };
export const WARNINGS: Warning[] = [
  { id: 'W-31', problemId: 'faw', area: 'Mbazi', km: 2, when: 'Today', text: 'Fall armyworm is confirmed near you. Check your maize today, inside the curled young leaves.' },
  { id: 'W-24', problemId: 'br', area: 'Simbi', km: 4, when: '16 days ago', text: 'Bean rust is confirmed near you. Check under the leaves, and stay out of the field while leaves are wet.' },
];

/** Shown as open or getting ready, like the sample countries on the website. */
export const COUNTRIES = [
  { code: 'RW', name: 'Rwanda', level: 'District', open: true, places: ['Huye', 'Gisagara', 'Nyanza', 'Nyamagabe'] },
  { code: 'KE', name: 'Kenya', level: 'County', open: false, places: [] },
  { code: 'UG', name: 'Uganda', level: 'District', open: false, places: [] },
];
export const LANGUAGES = [
  { code: 'en', name: 'English', note: 'Ready', ready: true },
  { code: 'rw', name: 'Kinyarwanda', note: 'Being translated', ready: false },
  { code: 'fr', name: 'Français', note: 'Being translated', ready: false },
];
