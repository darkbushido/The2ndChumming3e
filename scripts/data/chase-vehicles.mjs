/**
 * The chase's vehicle rows · SR3 p.140, Vehicle Points Table. Pure.
 *
 * `score` is the row's Vehicle Points; `skills` are the words that pick the driver's skill. The chase window offers every row;
 * `defaultKey` only chooses where an actor starts, and the GM changes it (no actor type says tracked, ultralight, train or
 * tractor trailer).
 */
import { VehicleTypes } from './vehicle-types.mjs';

const row = (key, label, score, skills) => Object.freeze({ key, label, score, skills });
const BOAT = ['boat', 'motorboat', 'watercraft'];
const PLANE = ['fixed-wing', 'aircraft'];

export const CHASE_VEHICLES = Object.freeze([
  row('car',             'Car / Pickup Truck',            0,   ['car', 'automobile']),
  row('sports_car',      'Sports Car',                    3,   ['car', 'automobile']),
  row('limousine',       'Limousine / Light Truck / Van', -3,  ['car', 'automobile', 'van']),
  row('motorcycle',      'Motorcycle / Motorbike',        5,   ['motorcycle', 'bike', 'cycle']),
  row('heavy_truck',     'Heavy Truck',                   -5,  ['truck']),
  row('tractor_trailer', 'Tractor Trailer',               -7,  ['truck']),
  row('tracked',         'Tracked Vehicle',               -3,  ['tracked', 'tracks']),
  row('train',           'Train / Monorail',              -10, ['monorail', 'locomotive']),
  row('lav',             'LAV / T-bird',                  10,  ['walker', 'lav', 'tracks', 'vectored', 'vector thrust']),
  row('hovercraft',      'Hovercraft',                    2,   ['hovercraft']),
  row('small_motorboat', 'Small Motorboat',               0,   BOAT),
  row('racing_boat',     'Racing Boat',                   5,   BOAT),
  row('yacht',           'Yacht',                         -10, BOAT),
  row('helicopter',      'Helicopter',                    5,   ['rotor', 'helicopter']),
  row('lta',             'LTA / Zeppelin',                -10, ['lta', 'airship']),
  row('ultralight',      'Ultra-light Aircraft',          10,  ['ultralight', 'ultra-light', ...PLANE]),
  row('small_airplane',  'Small Airplane',                0,   PLANE),
  row('large_airplane',  'Large Airplane',                -5,  PLANE),
  row('hsct',            'HSCT / Suborbital',             -15, ['suborbital', 'semiballistic']),
  row('semiballistic',   'Semiballistic',                 -25, ['semiballistic', 'suborbital']),
  row('fighter_jet',     'Fighter Jet',                   20,  ['fixed-wing', 'aircraft', 'vectored']),
]);

/** Vehicle actor `vehicleType` (normalised by `VehicleTypes`) → the row it starts on. */
const DEFAULTS = Object.freeze({
  car: 'car', motorcycle: 'motorcycle', military: 'heavy_truck', truck: 'heavy_truck', van: 'limousine', drone: 'car',
  boat: 'small_motorboat', ship: 'yacht', submarine: 'yacht', hovercraft: 'hovercraft', helicopter: 'helicopter',
  fixedwing: 'large_airplane', airship: 'lta', aircraft: 'helicopter', other: 'car',
});

export const ChaseVehicles = {
  defaultKey(vehicleType) { return DEFAULTS[VehicleTypes.norm(vehicleType)] ?? 'car'; },
  score(key) { return CHASE_VEHICLES.find(v => v.key === key)?.score ?? 0; },
  skills(key) { return CHASE_VEHICLES.find(v => v.key === key)?.skills ?? []; },
};
