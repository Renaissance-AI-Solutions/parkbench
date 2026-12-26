// Every number of the ParkBench economy in one place. H/M/L = strength of the source in data/SOURCES.md, A = our own assumption.
export const STOPS = ['winter', 'opening', 'june', 'july', 'august', 'halloween'];
export const MONTHS = [['Apr', 'opening', .02, 6, 15], ['May', 'opening', .10, 18, 20], ['Jun', 'june', .20, 30, 25], ['Jul', 'july', .25, 31, 28], ['Aug', 'august', .21, 29, 27], ['Sep', 'halloween', .08, 10, 23], ['Oct', 'halloween', .12, 14, 16], ['Nov', 'halloween', .01, 4, 10], ['Dec', 'halloween', .01, 4, 6]];   // name, stop, share of the year (H by quarter, M by month), opening days (M), usual temperature
export const POOL = 9.0e6;                       // possible visits a year in the region, for five parks (A)
export const SEG = {                             // share of guests (A) · what they come for (A) · price weight · minutes they stay · wallet for food and souvenirs, dollars
  families: { share: .46, want: { thrill: .34, family: 1.1, calm: .38, spectacle: .30 }, price: .030, stay: 400, wallet: 34, short: .45 },
  teens:    { share: .32, want: { thrill: 1.35, family: .15, calm: .05, spectacle: .35 }, price: .027, stay: 470, wallet: 28, short: .03 },
  others:   { share: .22, want: { thrill: .6, family: .4, calm: .85, spectacle: .55 }, price: .021, stay: 380, wallet: 43, short: 0 } };
export const NET_TICKET = .63;                   // passes, discounts and taxes: what is left of the gate price (M)
export const TICKET_MAX = 250, ADS_MAX = 2.5e7;
export const RAIN = { chance: .25, wet: .76, dry: 1.08 }, WEEKEND = 1.5, WEEKDAY = .8;       // (A)
export const GOODS = {                           // usual price, cost of goods, minutes per customer and window, what it answers
  burgers: { ref: 14, cost: 4.4, min: .8, hunger: 1 }, pizza: { ref: 13, cost: 3.8, min: .75, hunger: 1 }, snacks: { ref: 8, cost: 2.1, min: .5, hunger: .45, treat: .6 }, icecream: { ref: 7, cost: 1.7, min: .5, treat: 1 }, drinks: { ref: 5.5, cost: 1.1, min: .35, thirst: 1 }, coffee: { ref: 6, cost: 1.2, min: .5, thirst: .6, treat: .4 },
  gifts: { ref: 24, cost: 10, min: .9, gift: 1 }, games: { ref: 10, cost: 3.2, min: 1, play: 1 }, photos: { ref: 18, cost: 2.2, min: .6, photo: 1 }, toilets: { ref: 1, cost: .15, min: .22, bladder: 1 }, firstaid: { ref: 1, cost: 0, min: 5, sick: 1 } };
export const COST = { base: 17.5e6, perGuest: 8.5, perWindow: 62000, insurance: .013, crewBase: 95000, crewPerM: 5200, mechanic: 78000, cleaner: 41000, host: 43000, removeRide: .04, overhaul: .16 };      // a season, in dollars; base = office, power, water, security (M: cost shares), the rest A
export const KEEP = { base: .034, perM: .0004, age: .05, type: { wood: 1.45, hybrid: 1.25, launch: 1.2, water: 1.15 } };           // upkeep the maker recommends, share of the price a year (M)
export const LOAN = { rate: [.08, .11, .15, .20], most: .6, emergency: .06 };                 // yearly interest by share of value owed; an automatic loan costs 6 points more (A)
export const MULTIPLE = 8, SEASONS = 20;
// Only in games started with `words`: what a dollar of adverts is worth at a judged score of 0 and of 10; 1 at a score of 5. Our own assumption.
export const WORDS = { none: .4, best: 1.6 };
