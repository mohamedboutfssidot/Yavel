// Active market (country). Chosen at build time with VITE_MARKET=ma|us.
import * as ma from '../markets/ma.js';
import * as us from '../markets/us.js';

const MARKETS={ma,us};
export const MARKET_ID=import.meta.env.VITE_MARKET||'ma';
export const MK=MARKETS[MARKET_ID];

// Kept for the legacy code that reads YCC.cur / YCC.list
export const YCC={cur:MARKET_ID,list:[[MARKET_ID,MK.label]]};

// Demo catalogue, generator config, notifications and initial state of the active market
export const S=MK.services;
export const GEN=MK.gen;
export const NCUR=MK.ncur;
export const N=MK.notifications;
export const freshAdd=MK.freshAdd;
export const st=MK.initialState;
