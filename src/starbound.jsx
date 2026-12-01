import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import * as THREE from "three";
import * as Tone from "tone";
let _id = Date.now();
const uid = () => `sb${_id++}`;
const rand = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const chance = (p) => Math.random() * 100 < p;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function darken(hex, amt) { const n = parseInt(hex.replace("#",""),16); return `#${(Math.max(0,(n>>16)-amt)<<16|Math.max(0,((n>>8)&0xFF)-amt)<<8|Math.max(0,(n&0xFF)-amt)).toString(16).padStart(6,"0")}`; }

// ============ BREEDS ============
const BREEDS = [
  // COMMON (8)
  { name:"Thoroughbred", body:"lean", baseSpeed:82, baseStamina:60, baseJump:72, baseTemper:55, rarity:"common" },
  { name:"Arabian", body:"refined", baseSpeed:70, baseStamina:85, baseJump:58, baseTemper:65, rarity:"common" },
  { name:"Quarter Horse", body:"stocky", baseSpeed:88, baseStamina:55, baseJump:50, baseTemper:75, rarity:"common" },
  { name:"Appaloosa", body:"stocky", baseSpeed:74, baseStamina:68, baseJump:56, baseTemper:72, rarity:"common" },
  { name:"Paint Horse", body:"stocky", baseSpeed:76, baseStamina:62, baseJump:54, baseTemper:70, rarity:"common" },
  { name:"Morgan", body:"stocky", baseSpeed:68, baseStamina:72, baseJump:60, baseTemper:80, rarity:"common" },
  { name:"Mustang", body:"lean", baseSpeed:78, baseStamina:80, baseJump:55, baseTemper:45, rarity:"common" },
  { name:"Clydesdale", body:"heavy", baseSpeed:48, baseStamina:88, baseJump:42, baseTemper:85, rarity:"common" },
  // RARE (8)
  { name:"Andalusian", body:"baroque", baseSpeed:65, baseStamina:72, baseJump:70, baseTemper:70, rarity:"rare" },
  { name:"Friesian", body:"heavy", baseSpeed:58, baseStamina:78, baseJump:62, baseTemper:80, rarity:"rare" },
  { name:"Hanoverian", body:"athletic", baseSpeed:68, baseStamina:68, baseJump:88, baseTemper:70, rarity:"rare" },
  { name:"Trakehner", body:"athletic", baseSpeed:72, baseStamina:65, baseJump:84, baseTemper:62, rarity:"rare" },
  { name:"Dutch Warmblood", body:"athletic", baseSpeed:70, baseStamina:70, baseJump:86, baseTemper:68, rarity:"rare" },
  { name:"Percheron", body:"heavy", baseSpeed:52, baseStamina:90, baseJump:40, baseTemper:82, rarity:"rare" },
  { name:"Irish Sport Horse", body:"athletic", baseSpeed:74, baseStamina:66, baseJump:82, baseTemper:65, rarity:"rare" },
  { name:"Connemara", body:"stocky", baseSpeed:72, baseStamina:78, baseJump:76, baseTemper:74, rarity:"rare" },
  // ELITE (7)
  { name:"Akhal-Teke", body:"lean", baseSpeed:86, baseStamina:75, baseJump:65, baseTemper:50, rarity:"elite" },
  { name:"Lusitano", body:"baroque", baseSpeed:72, baseStamina:76, baseJump:78, baseTemper:75, rarity:"elite" },
  { name:"Lipizzaner", body:"baroque", baseSpeed:60, baseStamina:82, baseJump:74, baseTemper:85, rarity:"elite" },
  { name:"Holsteiner", body:"athletic", baseSpeed:75, baseStamina:72, baseJump:90, baseTemper:68, rarity:"elite" },
  { name:"Oldenburg", body:"athletic", baseSpeed:70, baseStamina:74, baseJump:88, baseTemper:72, rarity:"elite" },
  { name:"Selle Français", body:"athletic", baseSpeed:78, baseStamina:70, baseJump:88, baseTemper:60, rarity:"elite" },
  { name:"Gypsy Vanner", body:"heavy", baseSpeed:55, baseStamina:82, baseJump:58, baseTemper:90, rarity:"elite" },
  // LEGENDARY (7)
  { name:"Marwari", body:"refined", baseSpeed:78, baseStamina:80, baseJump:72, baseTemper:65, rarity:"legendary" },
  { name:"Knabstrupper", body:"athletic", baseSpeed:74, baseStamina:78, baseJump:80, baseTemper:72, rarity:"legendary" },
  { name:"Fjord", body:"heavy", baseSpeed:60, baseStamina:92, baseJump:58, baseTemper:92, rarity:"legendary" },
  { name:"Paso Fino", body:"refined", baseSpeed:80, baseStamina:76, baseJump:60, baseTemper:78, rarity:"legendary" },
  { name:"Haflinger", body:"stocky", baseSpeed:62, baseStamina:86, baseJump:64, baseTemper:88, rarity:"legendary" },
  { name:"Shire", body:"heavy", baseSpeed:45, baseStamina:95, baseJump:38, baseTemper:90, rarity:"legendary" },
  { name:"Black Forest", body:"heavy", baseSpeed:56, baseStamina:88, baseJump:52, baseTemper:86, rarity:"legendary" },
  // MYTHIC (5)
  { name:"Celestial Warmblood", body:"athletic", baseSpeed:90, baseStamina:88, baseJump:92, baseTemper:60, rarity:"mythic" },
  { name:"Shadowmere", body:"lean", baseSpeed:95, baseStamina:82, baseJump:85, baseTemper:40, rarity:"mythic" },
  { name:"Starweaver", body:"refined", baseSpeed:88, baseStamina:90, baseJump:88, baseTemper:70, rarity:"mythic" },
  { name:"Frostmane", body:"heavy", baseSpeed:72, baseStamina:95, baseJump:70, baseTemper:92, rarity:"mythic" },
  { name:"Phoenix Charger", body:"lean", baseSpeed:92, baseStamina:85, baseJump:90, baseTemper:55, rarity:"mythic" },
  // NEW COMMON
  { name:"Welsh Pony", body:"stocky", baseSpeed:72, baseStamina:70, baseJump:66, baseTemper:78, rarity:"common" },
  { name:"Standardbred", body:"lean", baseSpeed:80, baseStamina:74, baseJump:48, baseTemper:72, rarity:"common" },
  { name:"Tennessee Walker", body:"stocky", baseSpeed:70, baseStamina:76, baseJump:50, baseTemper:82, rarity:"common" },
  { name:"Shetland Pony", body:"stocky", baseSpeed:58, baseStamina:74, baseJump:52, baseTemper:68, rarity:"common" },
  { name:"Pinto", body:"stocky", baseSpeed:75, baseStamina:64, baseJump:56, baseTemper:73, rarity:"common" },
  // NEW RARE
  { name:"Cleveland Bay", body:"athletic", baseSpeed:66, baseStamina:74, baseJump:80, baseTemper:74, rarity:"rare" },
  { name:"Westphalian", body:"athletic", baseSpeed:70, baseStamina:68, baseJump:85, baseTemper:69, rarity:"rare" },
  { name:"Belgian Draft", body:"heavy", baseSpeed:50, baseStamina:92, baseJump:38, baseTemper:84, rarity:"rare" },
  { name:"Swedish Warmblood", body:"athletic", baseSpeed:72, baseStamina:70, baseJump:84, baseTemper:66, rarity:"rare" },
  { name:"Anglo-Arabian", body:"refined", baseSpeed:80, baseStamina:82, baseJump:68, baseTemper:60, rarity:"rare" },
  // NEW ELITE
  { name:"Orlov Trotter", body:"lean", baseSpeed:84, baseStamina:78, baseJump:62, baseTemper:58, rarity:"elite" },
  { name:"Kladruber", body:"baroque", baseSpeed:64, baseStamina:80, baseJump:76, baseTemper:80, rarity:"elite" },
  { name:"Hackney", body:"refined", baseSpeed:82, baseStamina:72, baseJump:70, baseTemper:64, rarity:"elite" },
  { name:"Kinsky Horse", body:"athletic", baseSpeed:80, baseStamina:74, baseJump:82, baseTemper:62, rarity:"elite" },
  // NEW LEGENDARY
  { name:"Sunfire Galloper", body:"lean", baseSpeed:88, baseStamina:80, baseJump:78, baseTemper:58, rarity:"legendary" },
  { name:"Moonlight Dancer", body:"baroque", baseSpeed:76, baseStamina:84, baseJump:82, baseTemper:80, rarity:"legendary" },
  { name:"Emerald Steed", body:"athletic", baseSpeed:82, baseStamina:82, baseJump:84, baseTemper:70, rarity:"legendary" },
  { name:"Thunderhoof", body:"heavy", baseSpeed:68, baseStamina:90, baseJump:66, baseTemper:84, rarity:"legendary" },
  // NEW MYTHIC
  { name:"Auroravale", body:"refined", baseSpeed:90, baseStamina:92, baseJump:86, baseTemper:75, rarity:"mythic" },
  { name:"Stormcrest", body:"athletic", baseSpeed:94, baseStamina:86, baseJump:94, baseTemper:62, rarity:"mythic" },
  { name:"Goldenmane", body:"baroque", baseSpeed:86, baseStamina:90, baseJump:90, baseTemper:82, rarity:"mythic" },
  { name:"Eclipse Runner", body:"lean", baseSpeed:97, baseStamina:84, baseJump:88, baseTemper:45, rarity:"mythic" },
];

// ============ COATS ============
const COAT_GENETICS = {
  common: [
    { name:"Bay", base:"#8B4513", highlight:"#A0522D", mane:"#1a1008" },
    { name:"Dark Bay", base:"#5C3317", highlight:"#704020", mane:"#0f0a04" },
    { name:"Chestnut", base:"#CD853F", highlight:"#D2996C", mane:"#B8742A" },
    { name:"Black", base:"#1a1a1e", highlight:"#2d2d35", mane:"#0a0a0e" },
    { name:"Seal Brown", base:"#3D2B1F", highlight:"#5C3D28", mane:"#1A1008" },
    { name:"Liver Chestnut", base:"#6B3A2A", highlight:"#804828", mane:"#4A2A18" },
    { name:"Flea-Bitten Gray", base:"#C0B8B0", highlight:"#D0C8C0", mane:"#888078" },
    { name:"Light Bay", base:"#A06030", highlight:"#B87040", mane:"#2A1808" },
    { name:"Sorrel", base:"#C07840", highlight:"#D09050", mane:"#A06030" },
  ],
  rare: [
    { name:"Buckskin", base:"#C8A95E", highlight:"#D4B870", mane:"#1A1008" },
    { name:"Palomino", base:"#DAA520", highlight:"#E8C040", mane:"#F5E6C8" },
    { name:"Dun", base:"#C4A35A", highlight:"#D0B068", mane:"#5C4030", dorsal:true },
    { name:"Red Roan", base:"#B87C6A", highlight:"#C89080", mane:"#8B4513" },
    { name:"Blue Roan", base:"#5A6068", highlight:"#6E7580", mane:"#1A1820" },
    { name:"Strawberry Roan", base:"#C08878", highlight:"#D09888", mane:"#A06848" },
    { name:"Grullo", base:"#7A7570", highlight:"#8A8580", mane:"#3A3835" },
    { name:"Dapple Gray", base:"#9A9590", highlight:"#B0ABA5", mane:"#605858" },
    { name:"Mahogany Bay", base:"#5A2010", highlight:"#703018", mane:"#1A0808" },
    { name:"Amber Champagne", base:"#C8A068", highlight:"#D8B078", mane:"#705838" },
  ],
  elite: [
    { name:"Cremello", base:"#F5E6CA", highlight:"#FFF0D8", mane:"#FFF8E8" },
    { name:"Silver Dapple", base:"#6B6075", highlight:"#807088", mane:"#E0D8E8" },
    { name:"Champagne", base:"#B89878", highlight:"#C8A888", mane:"#8B7060" },
    { name:"Grulla", base:"#6B6860", highlight:"#787570", mane:"#2A2825", dorsal:true },
    { name:"Perlino", base:"#F0DCC0", highlight:"#FBE8D0", mane:"#F0E8D8" },
    { name:"Smoky Black", base:"#2A2428", highlight:"#3A3438", mane:"#151218" },
    { name:"Gold Champagne", base:"#D0A850", highlight:"#E0B860", mane:"#F0D890" },
    { name:"Silver Bay", base:"#7A5040", highlight:"#8A6050", mane:"#D0C0B0" },
    { name:"Chocolate Palomino", base:"#7A5030", highlight:"#8A6038", mane:"#F0D8B0" },
  ],
  legendary: [
    { name:"Brindle", base:"#8B6848", highlight:"#A07858", mane:"#2A1808" },
    { name:"Tovero", base:"#F8F0E8", highlight:"#FFFFFF", mane:"#1A1008" },
    { name:"Leopard Appaloosa", base:"#F0E8E0", highlight:"#FFFFFF", mane:"#2A2020" },
    { name:"Snowflake Appaloosa", base:"#4A3828", highlight:"#5A4838", mane:"#1A1008", marking:"leopard", markColor:"#F0E8E0" },
    { name:"Rabicano", base:"#8B4513", highlight:"#A0522D", mane:"#1A1008", marking:"roan" },
    { name:"Pearl", base:"#E8D8C8", highlight:"#F0E0D0", mane:"#C0A890" },
    { name:"Sabino White", base:"#F8F4F0", highlight:"#FFFFFF", mane:"#F0E8E0" },
    { name:"Sooty Buckskin", base:"#8A7840", highlight:"#9A8850", mane:"#1A1008" },
  ],
  mythic: [
    { name:"Starfire", base:"#C84020", highlight:"#E85830", mane:"#FFD040" },
    { name:"Moonveil", base:"#B0A8D0", highlight:"#D0C8F0", mane:"#F0E8FF" },
    { name:"Aurora Shimmer", base:"#40A878", highlight:"#60C890", mane:"#80E8B0" },
    { name:"Obsidian Eclipse", base:"#0E0A14", highlight:"#1E1A28", mane:"#3020A0" },
    { name:"Golden Hour", base:"#E0A020", highlight:"#F0C040", mane:"#FFFFFF" },
    { name:"Phantom Frost", base:"#C0D0E8", highlight:"#E0E8F8", mane:"#F8FCFF" },
    { name:"Nebula Dust", base:"#6838A0", highlight:"#8050C0", mane:"#E0A0F0" },
    { name:"Ember Heart", base:"#A02010", highlight:"#C03018", mane:"#F06020" },
  ],
};

const ALL_COATS = Object.values(COAT_GENETICS).flat();

// ===== SVG ICON LIBRARY =====
const IC={
  horse:(s=16)=><svg width={s} height={s} viewBox="0 0 24 24" style={{display:"inline-block",verticalAlign:"middle"}}><ellipse cx="12" cy="14" rx="7" ry="4.5" fill="#8B6840"/><path d="M16 10Q19 4 17.5 2Q16.5 1 15 2Q13 4 14 10Z" fill="#8B6840"/><ellipse cx="19" cy="3.5" rx="3" ry="2" fill="#8B6840" transform="rotate(-10,19,3.5)"/><circle cx="19.5" cy="2.8" r=".6" fill="#1a1018"/><path d="M5 15Q2 17 2 20Q3 18.5 5 15Z" fill="#2A1808"/><rect x="7" y="17" width="1.5" height="5" rx=".5" fill="#6B4826"/><rect x="10" y="17" width="1.5" height="5" rx=".5" fill="#6B4826"/><rect x="13" y="17" width="1.5" height="5" rx=".5" fill="#6B4826"/><rect x="16" y="17" width="1.5" height="5" rx=".5" fill="#6B4826"/></svg>,
  star:(s=16,c="#D4A030")=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1L10 6 15 6.5 11 10 12 15 8 12.5 4 15 5 10 1 6.5 6 6Z" fill={c}/></svg>,
  heart:(s=16,c="#E85080")=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 14Q1 8 1 5 1 2 4 2 6 2 8 5 10 2 12 2 15 2 15 5 15 8 8 14Z" fill={c}/></svg>,
  coin:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="7" fill="#D4A030"/><circle cx="8" cy="8" r="5" fill="#E8C040"/><text x="8" y="11" textAnchor="middle" fontSize="8" fill="#B88010" fontWeight="bold">$</text></svg>,
  gem:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><polygon points="8,1 14,6 8,15 2,6" fill="#9B6DD7"/><polygon points="8,1 11,6 8,10 5,6" fill="#B088E8" opacity=".6"/></svg>,
  key:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="5" cy="5" r="3.5" fill="none" stroke="#8B9DAF" strokeWidth="1.8"/><rect x="7" y="4" width="7" height="2" rx="1" fill="#8B9DAF"/><rect x="12" y="4" width="1.5" height="4" rx=".5" fill="#8B9DAF"/></svg>,
  fire:(s=16,c="#D94040")=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1Q12 5 12 9Q12 13 8 15Q4 13 4 9Q4 5 8 1Z" fill={c}/><path d="M8 6Q10 8 10 10Q10 12.5 8 14Q6 12.5 6 10Q6 8 8 6Z" fill="#E8B830" opacity=".7"/></svg>,
  trophy:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M4 2H12V7Q12 11 8 12Q4 11 4 7Z" fill="#D4A030"/><rect x="7" y="12" width="2" height="2" fill="#B88010"/><rect x="5" y="14" width="6" height="1.5" rx=".5" fill="#D4A030"/><path d="M4 3Q1 3 1 6Q1 8 4 7Z" fill="#E8C040"/><path d="M12 3Q15 3 15 6Q15 8 12 7Z" fill="#E8C040"/></svg>,
  home:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1L1 7H3V14H6V10H10V14H13V7H15Z" fill="#8B6840"/><rect x="7" y="6" width="2" height="2" fill="#E8C040"/></svg>,
  globe:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="7" fill="none" stroke="#B8860B" strokeWidth="1.5"/><ellipse cx="8" cy="8" rx="3.5" ry="7" fill="none" stroke="#B8860B" strokeWidth="1"/><line x1="1" y1="8" x2="15" y2="8" stroke="#B8860B" strokeWidth="1"/></svg>,
  food:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="6" fill="#ff3030"/><path d="M6 4Q8 2 10 4" fill="none" stroke="#B8860B" strokeWidth="1.5"/><circle cx="9" cy="3" r="1" fill="#B8860B"/></svg>,
  mood:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="7" fill="#E8C040"/><circle cx="5.5" cy="6.5" r="1" fill="#3B2F20"/><circle cx="10.5" cy="6.5" r="1" fill="#3B2F20"/><path d="M5 10Q8 13 11 10" fill="none" stroke="#3B2F20" strokeWidth="1.2"/></svg>,
  gift:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="2" y="6" width="12" height="9" rx="1.5" fill="#D94040"/><rect x="1" y="4" width="14" height="3" rx="1" fill="#E85050"/><rect x="7" y="4" width="2" height="11" fill="#E8C040"/><path d="M8 4Q5 1 3 3Q5 3 8 4Z" fill="#E8C040"/><path d="M8 4Q11 1 13 3Q11 3 8 4Z" fill="#E8C040"/></svg>,
  gear:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="3" fill="none" stroke="#9a8568" strokeWidth="1.5"/><path d="M7 1H9V3H7ZM7 13H9V15H7ZM1 7H3V9H1ZM13 7H15V9H13ZM2.5 2.5L4 4 3 5 1.5 3.5ZM12 11L13.5 12.5 12.5 13.5 11 12ZM2.5 13.5L4 12 5 13 3.5 14.5ZM11 4L12.5 2.5 13.5 3.5 12 5Z" fill="#9a8568"/></svg>,
  scroll:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="3" y="2" width="10" height="12" rx="1" fill="#f0e0b0"/><rect x="3" y="2" width="10" height="2" rx="1" fill="#d4b880"/><line x1="5" y1="6" x2="11" y2="6" stroke="#B8A070" strokeWidth=".8"/><line x1="5" y1="8" x2="11" y2="8" stroke="#B8A070" strokeWidth=".8"/><line x1="5" y1="10" x2="9" y2="10" stroke="#B8A070" strokeWidth=".8"/></svg>,
  shop:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="2" y="6" width="12" height="9" rx="1" fill="#d4a060"/><path d="M1 4H15L13 7H3Z" fill="#c89050"/><rect x="6" y="9" width="4" height="4" rx=".5" fill="#8B6840"/></svg>,
  back:()=><svg width="12" height="12" viewBox="0 0 12 12" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1L3 6L8 11" fill="none" stroke="#9a8568" strokeWidth="2" strokeLinecap="round"/></svg>,
  clover:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="6" cy="5" r="3" fill="#B8860B"/><circle cx="10" cy="5" r="3" fill="#B8860B"/><circle cx="8" cy="9" r="3" fill="#B8860B"/><rect x="7.5" y="10" width="1" height="4" fill="#B8860B"/></svg>,
  paw:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><ellipse cx="8" cy="10" rx="4" ry="3" fill="#8B6840"/><circle cx="4" cy="5.5" r="2" fill="#8B6840"/><circle cx="8" cy="4" r="2" fill="#8B6840"/><circle cx="12" cy="5.5" r="2" fill="#8B6840"/></svg>,
  hammer:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="7" y="6" width="2" height="9" rx=".5" fill="#8B6840"/><rect x="3" y="2" width="10" height="5" rx="1.5" fill="#8B9DAF"/></svg>,
  chart:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="2" y="9" width="3" height="5" fill="#4A90D9"/><rect x="6.5" y="5" width="3" height="9" fill="#D4A030"/><rect x="11" y="2" width="3" height="12" fill="#B8860B"/></svg>,
  sparkle:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1L9.5 6 15 8 9.5 10 8 15 6.5 10 1 8 6.5 6Z" fill="#E8C040"/></svg>,
  ribbon:(s=16,c="#D4A030")=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="6" r="5" fill={c}/><path d="M5 10L3 15L8 12L13 15L11 10Z" fill={c} opacity=".8"/></svg>,
  heal:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="6" y="2" width="4" height="12" rx="1" fill="#B8860B"/><rect x="2" y="6" width="12" height="4" rx="1" fill="#B8860B"/></svg>,
  dice:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="1" width="14" height="14" rx="2.5" fill="#D4A030"/><circle cx="5" cy="5" r="1.2" fill="white"/><circle cx="8" cy="8" r="1.2" fill="white"/><circle cx="11" cy="11" r="1.2" fill="white"/></svg>,
  dragon:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 2Q12 4 13 8Q13 12 8 14Q3 12 3 8Q4 4 8 2Z" fill="#D94040"/><path d="M4 4L2 1M12 4L14 1" stroke="#D94040" strokeWidth="1.5"/><circle cx="6" cy="7" r="1" fill="#E8C040"/><circle cx="10" cy="7" r="1" fill="#E8C040"/></svg>,
  book:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="2" y="1" width="12" height="14" rx="1" fill="#5A3E28"/><rect x="3.5" y="2" width="10" height="12" rx=".5" fill="#f0e0b0"/><line x1="5" y1="5" x2="12" y2="5" stroke="#B8A070" strokeWidth=".7"/><line x1="5" y1="7" x2="12" y2="7" stroke="#B8A070" strokeWidth=".7"/><line x1="5" y1="9" x2="10" y2="9" stroke="#B8A070" strokeWidth=".7"/></svg>,
  keyboard:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="4" width="14" height="9" rx="1.5" fill="#5A4A38"/><rect x="3" y="6" width="2" height="1.5" rx=".3" fill="#B8A890"/><rect x="7" y="6" width="2" height="1.5" rx=".3" fill="#B8A890"/><rect x="11" y="6" width="2" height="1.5" rx=".3" fill="#B8A890"/><rect x="4" y="9" width="8" height="1.5" rx=".3" fill="#B8A890"/></svg>,
  farmer:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="5" r="3.5" fill="#F5DEB3"/><rect x="5" y="8" width="6" height="6" rx="1" fill="#6B8E4E"/><rect x="4" y="3" width="8" height="2" rx="1" fill="#8B6840"/><circle cx="6.5" cy="5" r=".5" fill="#3B2F20"/><circle cx="9.5" cy="5" r=".5" fill="#3B2F20"/></svg>,
  info:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><circle cx="8" cy="8" r="7" fill="#4A90D9"/><circle cx="8" cy="4.5" r="1" fill="white"/><rect x="7" y="6.5" width="2" height="5" rx=".5" fill="white"/></svg>,
  display:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="2" width="14" height="10" rx="1.5" fill="#5A4A38"/><rect x="2" y="3" width="12" height="8" fill="#87CEEB"/><rect x="6" y="13" width="4" height="1.5" rx=".5" fill="#5A4A38"/></svg>,
  gamepad:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="4" width="14" height="9" rx="4" fill="#5A3E28"/><circle cx="5" cy="8" r="1.5" fill="#D4A030"/><circle cx="11" cy="7" r="1" fill="#D94040"/><circle cx="11" cy="10" r="1" fill="#B8860B"/></svg>,
  mail:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="3" width="14" height="10" rx="1.5" fill="#8B9DAF"/><path d="M1 4L8 9L15 4" fill="none" stroke="white" strokeWidth="1.2"/></svg>,
  lock:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="3" y="7" width="10" height="7" rx="1.5" fill="#D4A030"/><path d="M5 7V5Q5 2 8 2Q11 2 11 5V7" fill="none" stroke="#D4A030" strokeWidth="1.5"/><circle cx="8" cy="10.5" r="1" fill="#8B6840"/></svg>,
  credits:(s=16)=><svg width={s} height={s} viewBox="0 0 16 16" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M8 1L10 6 15 6.5 11 10 12 15 8 12.5 4 15 5 10 1 6.5 6 6Z" fill="#D4A030"/></svg>,
};


// Render emoji/icon codes as styled badges instead of emojis
const renderBadge=(code,size=16)=>{
  const map={
    "fi":["#D94040","F"],"ch":["#4A90D9","C"],"sp":["#E8C040","S"],"wi":["#5A3E28","W"],
    "ht":["#E85080","H"],"sa":["#B87333","S"],"lol":["#D4A030","L"],"pf":["#4A90D9","P"],
    "nb":["#9a8568","N"],"vt":["#5A3E28","V"],"lt":["#E8C040","Z"],"lv":["#E85080","L"],
    "fl":["#E85080","F"],"A":["#ff3030","A"],"C":["#ff8820","C"],"P":["#c8a060","P"],
    "S":["#E8C040","S"],"O":["#d4b880","O"],"Sp":["#B8860B","S"],"B":["#6060cc","B"],
    "Pk":["#D4A030","P"],"ct":["#8B6840","C"],"dg":["#8B6840","D"],"rb":["#B8A890","R"],
    "ow":["#5A3E28","O"],"dk":["#B8860B","D"],
  };
  const m=map[code];
  if(!m)return <span style={{display:"inline-flex",width:size,height:size,borderRadius:size/2,background:"#B8A890",color:"white",alignItems:"center",justifyContent:"center",fontSize:size*0.55,fontWeight:700,fontFamily:"Georgia,serif"}}>{code?.charAt(0)||"?"}</span>;
  return <span style={{display:"inline-flex",width:size,height:size,borderRadius:size/2,background:m[0],color:"white",alignItems:"center",justifyContent:"center",fontSize:size*0.55,fontWeight:700,fontFamily:"Georgia,serif"}}>{m[1]}</span>;
};

const RARITY_CONFIG = {
  common:{color:"#8a7a68",weight:60,stars:1},rare:{color:"#4A90D9",weight:25,stars:2},
  elite:{color:"#9B6DD7",weight:10,stars:3},legendary:{color:"#D4A030",weight:4,stars:4},mythic:{color:"#D94040",weight:1,stars:5},
};
const TRAITS = {
  positive:[{name:"Iron Lungs",stat:"stamina",bonus:8},{name:"Lightning Reflexes",stat:"speed",bonus:8},{name:"Cloud Jumper",stat:"jump",bonus:8},{name:"Brave Heart",stat:"temperament",bonus:10},{name:"Quick Learner",stat:"trainability",bonus:12},{name:"Showstopper",stat:"charisma",bonus:8}],
  negative:[{name:"Spooky",stat:"temperament",penalty:-6},{name:"Lazy",stat:"speed",penalty:-5},{name:"Glass Legs",stat:"health",penalty:-8},{name:"Barn Sour",stat:"trainability",penalty:-7}],
  hidden:[{name:"Pegasus Carrier",gene:"pegasus",inheritChance:15},{name:"Golden Gene",gene:"golden",inheritChance:10}],
};

// ============ TACK ============
const ALL_TACK = [
  // SADDLES (14)
  {id:"basic_saddle",name:"Basic Saddle",rarity:"common",type:"saddle",bonus:{stamina:3}},
  {id:"trail_saddle",name:"Trail Saddle",rarity:"common",type:"saddle",bonus:{stamina:4,health:2}},
  {id:"western_saddle",name:"Western Saddle",rarity:"common",type:"saddle",bonus:{temperament:4,stamina:3}},
  {id:"racing_saddle",name:"Racing Saddle",rarity:"rare",type:"saddle",bonus:{speed:8}},
  {id:"jumping_saddle",name:"Jumping Saddle",rarity:"rare",type:"saddle",bonus:{jump:8}},
  {id:"endurance_saddle",name:"Endurance Saddle",rarity:"rare",type:"saddle",bonus:{stamina:8,health:3}},
  {id:"cross_country_saddle",name:"Cross-Country Saddle",rarity:"rare",type:"saddle",bonus:{speed:5,jump:5}},
  {id:"dressage_saddle",name:"Dressage Saddle",rarity:"elite",type:"saddle",bonus:{charisma:10,temperament:5}},
  {id:"show_saddle",name:"Show Saddle",rarity:"elite",type:"saddle",bonus:{charisma:8,jump:6}},
  {id:"royal_saddle",name:"Royal Saddle",rarity:"elite",type:"saddle",bonus:{charisma:12,speed:3}},
  {id:"enchanted_saddle",name:"Enchanted Saddle",rarity:"legendary",type:"saddle",bonus:{speed:6,stamina:6,jump:6}},
  {id:"phoenix_saddle",name:"Phoenix Saddle",rarity:"legendary",type:"saddle",bonus:{speed:10,stamina:5,charisma:5}},
  {id:"celestial_saddle",name:"Celestial Saddle",rarity:"mythic",type:"saddle",bonus:{speed:10,stamina:10,jump:10}},
  {id:"starburst_saddle",name:"Starburst Saddle",rarity:"mythic",type:"saddle",bonus:{speed:12,jump:12,charisma:8}},
  // BRIDLES (12)
  {id:"basic_bridle",name:"Basic Bridle",rarity:"common",type:"bridle",bonus:{temperament:3}},
  {id:"leather_bridle",name:"Leather Bridle",rarity:"common",type:"bridle",bonus:{temperament:4}},
  {id:"hackamore",name:"Hackamore",rarity:"common",type:"bridle",bonus:{temperament:5,speed:1}},
  {id:"silver_bridle",name:"Silver Snaffle",rarity:"rare",type:"bridle",bonus:{temperament:6,charisma:3}},
  {id:"bitless_bridle",name:"Bitless Bridle",rarity:"rare",type:"bridle",bonus:{temperament:8}},
  {id:"western_bridle",name:"Western Headstall",rarity:"rare",type:"bridle",bonus:{temperament:5,stamina:4}},
  {id:"golden_bridle",name:"Golden Bridle",rarity:"elite",type:"bridle",bonus:{charisma:8,temperament:5}},
  {id:"crystal_bridle",name:"Crystal Bridle",rarity:"elite",type:"bridle",bonus:{charisma:10,temperament:4}},
  {id:"moonstone_bridle",name:"Moonstone Bridle",rarity:"elite",type:"bridle",bonus:{temperament:8,speed:5}},
  {id:"phantom_bridle",name:"Phantom Bridle",rarity:"legendary",type:"bridle",bonus:{speed:8,temperament:8}},
  {id:"dragonscale_bridle",name:"Dragonscale Bridle",rarity:"legendary",type:"bridle",bonus:{speed:6,temperament:10,charisma:4}},
  {id:"stardust_bridle",name:"Stardust Bridle",rarity:"mythic",type:"bridle",bonus:{speed:8,temperament:10,charisma:8}},
  // BLANKETS (10)
  {id:"wool_blanket",name:"Wool Blanket",rarity:"common",type:"blanket",bonus:{health:3}},
  {id:"cotton_blanket",name:"Cotton Sheet",rarity:"common",type:"blanket",bonus:{health:2,stamina:2}},
  {id:"stable_rug",name:"Stable Rug",rarity:"common",type:"blanket",bonus:{health:4}},
  {id:"fleece_cooler",name:"Fleece Cooler",rarity:"rare",type:"blanket",bonus:{health:5,stamina:3}},
  {id:"turnout_blanket",name:"Turnout Rug",rarity:"rare",type:"blanket",bonus:{health:6,temperament:2}},
  {id:"quilted_blanket",name:"Quilted Blanket",rarity:"rare",type:"blanket",bonus:{health:4,stamina:4}},
  {id:"silk_blanket",name:"Silk Drape",rarity:"elite",type:"blanket",bonus:{charisma:10}},
  {id:"velvet_caparison",name:"Velvet Caparison",rarity:"elite",type:"blanket",bonus:{charisma:8,health:5}},
  {id:"aurora_blanket",name:"Aurora Cloak",rarity:"legendary",type:"blanket",bonus:{charisma:8,health:8}},
  {id:"starweave_blanket",name:"Starweave Mantle",rarity:"mythic",type:"blanket",bonus:{charisma:12,health:10,stamina:5}},
  // HORSESHOES (10)
  {id:"iron_shoes",name:"Iron Shoes",rarity:"common",type:"horseshoes",bonus:{speed:2}},
  {id:"aluminum_shoes",name:"Aluminum Plates",rarity:"common",type:"horseshoes",bonus:{speed:3}},
  {id:"steel_shoes",name:"Steel Shoes",rarity:"rare",type:"horseshoes",bonus:{speed:5}},
  {id:"rubber_shoes",name:"Rubber Grip Shoes",rarity:"rare",type:"horseshoes",bonus:{speed:4,jump:3}},
  {id:"titanium_shoes",name:"Titanium Shoes",rarity:"rare",type:"horseshoes",bonus:{speed:6,stamina:2}},
  {id:"silver_shoes",name:"Silver Shoes",rarity:"elite",type:"horseshoes",bonus:{speed:7,charisma:4}},
  {id:"mithril_shoes",name:"Mithril Shoes",rarity:"elite",type:"horseshoes",bonus:{speed:8,jump:4}},
  {id:"golden_shoes",name:"Golden Shoes",rarity:"legendary",type:"horseshoes",bonus:{speed:10,jump:5}},
  {id:"diamond_shoes",name:"Diamond Shoes",rarity:"legendary",type:"horseshoes",bonus:{speed:8,jump:8,charisma:4}},
  {id:"starfall_shoes",name:"Starfall Shoes",rarity:"mythic",type:"horseshoes",bonus:{speed:12,jump:8,stamina:5}},
  // LEG WRAPS (8)
  {id:"cotton_wraps",name:"Cotton Wraps",rarity:"common",type:"leg_wraps",bonus:{health:2,stamina:2}},
  {id:"polo_wraps",name:"Polo Wraps",rarity:"common",type:"leg_wraps",bonus:{health:3,stamina:1}},
  {id:"sport_boots",name:"Sport Boots",rarity:"rare",type:"leg_wraps",bonus:{health:4,jump:3}},
  {id:"bell_boots",name:"Bell Boots",rarity:"rare",type:"leg_wraps",bonus:{health:5,speed:2}},
  {id:"brushing_boots",name:"Brushing Boots",rarity:"rare",type:"leg_wraps",bonus:{health:4,speed:3}},
  {id:"tendon_boots",name:"Tendon Boots",rarity:"elite",type:"leg_wraps",bonus:{health:6,jump:5,speed:2}},
  {id:"crystal_wraps",name:"Crystal Wraps",rarity:"elite",type:"leg_wraps",bonus:{health:5,speed:5,charisma:3}},
  {id:"phoenix_wraps",name:"Phoenix Wraps",rarity:"legendary",type:"leg_wraps",bonus:{stamina:10,health:8}},
  // HEADPIECES (10)
  {id:"flower_crown",name:"Flower Crown",rarity:"common",type:"headpiece",bonus:{charisma:4}},
  {id:"browband",name:"Beaded Browband",rarity:"common",type:"headpiece",bonus:{charisma:3,temperament:2}},
  {id:"ear_bonnet",name:"Ear Bonnet",rarity:"common",type:"headpiece",bonus:{temperament:4,charisma:2}},
  {id:"ribbon_rosette",name:"Ribbon Rosette",rarity:"rare",type:"headpiece",bonus:{charisma:6}},
  {id:"silver_brow",name:"Silver Browband",rarity:"rare",type:"headpiece",bonus:{charisma:6,temperament:3}},
  {id:"feather_plume",name:"Feather Plume",rarity:"rare",type:"headpiece",bonus:{charisma:7,speed:2}},
  {id:"jeweled_crest",name:"Jeweled Crest",rarity:"elite",type:"headpiece",bonus:{charisma:10,temperament:4}},
  {id:"sapphire_tiara",name:"Sapphire Tiara",rarity:"elite",type:"headpiece",bonus:{charisma:12}},
  {id:"dragon_horn",name:"Dragon Horn",rarity:"legendary",type:"headpiece",bonus:{charisma:10,speed:5,temperament:5}},
  {id:"astral_crown",name:"Astral Crown",rarity:"mythic",type:"headpiece",bonus:{charisma:15,speed:5,temperament:8}},
  // BREAST COLLARS (NEW TYPE - 6)
  {id:"leather_collar",name:"Leather Breast Collar",rarity:"common",type:"breast_collar",bonus:{stamina:3,health:1}},
  {id:"hunting_collar",name:"Hunting Breast Collar",rarity:"rare",type:"breast_collar",bonus:{stamina:5,speed:3}},
  {id:"silver_collar",name:"Silver Breast Plate",rarity:"rare",type:"breast_collar",bonus:{stamina:4,charisma:4}},
  {id:"crystal_collar",name:"Crystal Breast Plate",rarity:"elite",type:"breast_collar",bonus:{stamina:6,charisma:6,speed:2}},
  {id:"dragon_collar",name:"Dragonhide Plate",rarity:"legendary",type:"breast_collar",bonus:{stamina:8,speed:6,health:4}},
  {id:"starforged_collar",name:"Starforged Plate",rarity:"mythic",type:"breast_collar",bonus:{stamina:10,speed:8,health:6,charisma:5}},
  // GIRTHS (NEW TYPE - 5)
  {id:"leather_girth",name:"Leather Girth",rarity:"common",type:"girth",bonus:{stamina:2}},
  {id:"padded_girth",name:"Padded Girth",rarity:"rare",type:"girth",bonus:{stamina:4,health:3}},
  {id:"elastic_girth",name:"Elastic Girth",rarity:"rare",type:"girth",bonus:{stamina:5,speed:2}},
  {id:"sheepskin_girth",name:"Sheepskin Girth",rarity:"elite",type:"girth",bonus:{stamina:6,health:4,temperament:2}},
  {id:"celestial_girth",name:"Celestial Girth",rarity:"legendary",type:"girth",bonus:{stamina:8,health:6,speed:4}},
];
const TACK_TYPES = ["saddle","bridle","blanket","horseshoes","leg_wraps","headpiece","breast_collar","girth"];

const TACK_BANNERS = [
  {id:"basic_tack",name:"Basic Chest",icon:IC.gift(),color:"#6b7280",keyCost:1,pool:["common","rare"]},
  {id:"premium_tack",name:"Premium Chest",icon:IC.gift(),color:"#4A90D9",keyCost:3,pool:["rare","elite"]},
  {id:"elite_tack",name:"Elite Vault",icon:IC.trophy(),color:"#9B6DD7",keyCost:5,pool:["elite","legendary"]},
  {id:"mythic_tack",name:"Celestial Armory",icon:"\u26A1",color:"#D94040",keyCost:10,pool:["legendary","mythic"],vipOnly:true},
];
function summonTack(pool){const w={common:55,rare:30,elite:10,legendary:4,mythic:1};const items=ALL_TACK.filter(t=>pool.includes(t.rarity));if(!items.length)return{...ALL_TACK[0],uid:uid()};const tot=items.reduce((s,t)=>s+(w[t.rarity]||1),0);let r=Math.random()*tot;for(const i of items){r-=(w[i.rarity]||1);if(r<=0)return{...i,uid:uid()};}return{...items[0],uid:uid()};}

// ============ BANNERS ============
const BANNERS = [
  {id:"standard",name:"Standard Bloodline",icon:IC.horse(),color:"#6b7280",breeds:["common","rare"],gemCost:100},
  {id:"champion",name:"National Champion",icon:IC.trophy(),color:"#D4A030",breeds:["rare","elite"],gemCost:250},
  {id:"jumper",name:"Elite Jumper",icon:IC.horse(),color:"#22c55e",breeds:["rare","elite","legendary"],gemCost:400},
  {id:"seasonal",name:"Winter Solstice",icon:"\u2744",color:"#38bdf8",breeds:["elite","legendary"],gemCost:500,limited:true},
  {id:"celestial",name:"Celestial Line",icon:"\u2728",color:"#9B6DD7",breeds:["legendary","mythic"],gemCost:800,vipOnly:true},
  {id:"skybound",name:"Skybound Convergence",icon:IC.sparkle(),color:"#60A0E0",breeds:["mythic"],gemCost:1200,wingedBanner:true,regionReq:4},
];

const NPC_BUYERS=["RanchQueen99","HorseLord_X","EquiStar","MidnightRider","PegasusHunter","GoldenHooves","StableMaster7","WildSpirit","DiamondTrail","FoalWhisperer"];
const MARKET_CONFIG={priceFloors:{common:200,rare:800,elite:3000,legendary:10000,mythic:50000},priceCaps:{common:5000,rare:20000,elite:80000,legendary:300000,mythic:1000000}};

// ============ REGIONS ============
const REGIONS = [
  {id:1,name:"Cloverdale",icon:IC.home(),color:"#6B8E4E",unlockCost:0,winsRequired:0,desc:"A cozy small town where your journey begins. Your family ranch awaits."},
  {id:2,name:"Pinecrest Woods",icon:IC.clover(20),color:"#4A6B3A",unlockCost:2000,winsRequired:5,desc:"Ancient forest trails with hidden paths and wild horses."},
  {id:3,name:"Goldfields",icon:IC.clover(12),color:"#C8960A",unlockCost:8000,winsRequired:15,desc:"Rolling farmland with challenging courses and coastal cliffs."},
  {id:4,name:"Dusthaven",icon:IC.horse(),color:"#B87333",unlockCost:25000,winsRequired:30,desc:"Wild western outpost with desert terrain and barrel racing."},
  {id:5,name:"Stormridge",icon:"\u26F0",color:"#9B6DD7",unlockCost:80000,winsRequired:60,desc:"Mountain peaks and home of the legendary Grand Championship."},
];

// ============ DRAGONS ============
const DRAGON_TYPES = [
  {id:"storm",name:"Storm Dragon",color:"#4A90D9",icon:"\u26C8",affinity:"storm",statBoost:{speed:5,stamina:3},desc:"Channels lightning for explosive speed"},
  {id:"frost",name:"Frost Dragon",color:"#60C8E8",icon:"\u2744",affinity:"frost",statBoost:{stamina:5,health:4},desc:"Arctic endurance, reduces injury risk"},
  {id:"ember",name:"Ember Dragon",color:"#D94040",icon:IC.fire(),affinity:"ember",statBoost:{speed:4,jump:4},desc:"Volcanic power for raw athletic ability"},
  {id:"solar",name:"Solar Dragon",color:"#D4A030",icon:"\u2600",affinity:"solar",statBoost:{charisma:6,temperament:3},desc:"Radiant presence, boosts bond and show performance"},
  {id:"lunar",name:"Lunar Dragon",color:"#9B6DD7",icon:IC.star(12,"#9B6DD7"),affinity:"lunar",statBoost:{trainability:5,jump:3},desc:"Mystic insight, enhances breeding mutations"},
];

const DRAGON_TIERS = ["shard","young","ancient","elder"];
const DRAGON_TIER_CONFIG = {
  shard:{label:"Shard",multiplier:0,energyCap:0,color:"#8a7a68"},
  young:{label:"Young",multiplier:1,energyCap:50,color:"#4A90D9"},
  ancient:{label:"Ancient",multiplier:1.5,energyCap:80,color:"#D4A030"},
  elder:{label:"Elder",multiplier:2.0,energyCap:120,color:"#D94040"},
};

function generateDragon(type,tier){
  const dt=DRAGON_TYPES.find(d=>d.id===type)||pick(DRAGON_TYPES);
  const tc=DRAGON_TIER_CONFIG[tier]||DRAGON_TIER_CONFIG.young;
  return{id:uid(),type:dt.id,name:`${dt.name}`,dragonData:dt,tier,
    energy:tc.energyCap,maxEnergy:tc.energyCap,level:1,essences:0,
    obtainedAt:Date.now(),tradeable:true,tradeCooldown:0,lastTraded:0};
}

// Shards needed to forge a full dragon
const SHARDS_TO_FORGE = 3;

// ===== GRAND REWARD CEREMONY: every Monday 5PM Central Time =====
// CT is UTC-6 (CST) / UTC-5 (CDT). We approximate using UTC-5 offset for simplicity (handles most of the year);
// the exact minute isn't critical for a game timer. Monday 5PM CT = Monday 22:00 UTC (CDT) / 23:00 UTC (CST).
function getLastCeremony(now=Date.now()){
  const d=new Date(now);
  // Work in UTC. Target: Monday 22:00 UTC.
  const day=d.getUTCDay(); // 0=Sun,1=Mon...
  const target=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),22,0,0));
  // Move target back to the most recent Monday
  let diff=day-1; if(diff<0)diff+=7; // days since Monday
  target.setUTCDate(target.getUTCDate()-diff);
  // If that computed Monday-22:00 is still in the future (e.g. it's Monday morning), go back a week
  if(target.getTime()>now)target.setUTCDate(target.getUTCDate()-7);
  return target.getTime();
}
function getNextCeremony(now=Date.now()){return getLastCeremony(now)+7*86400000;}
function ceremonyId(now=Date.now()){return Math.floor(getLastCeremony(now)/86400000);}
function formatCountdown(ms){
  if(ms<=0)return "now";
  const d=Math.floor(ms/86400000),h=Math.floor((ms%86400000)/3600000),m=Math.floor((ms%3600000)/60000);
  if(d>0)return d+"d "+h+"h";
  if(h>0)return h+"h "+m+"m";
  return m+"m";
}

// ============ RIDING WORLD ============
const BIOMES=[
  {id:"meadow",name:"Starlight Meadow",ground:"#3D7A32",x:0,y:0,w:600,h:600,speedMod:1.0},
  {id:"forest",name:"Whispering Woods",ground:"#2A5C20",x:600,y:0,w:500,h:400,speedMod:0.8},
  {id:"beach",name:"Crystal Cove",ground:"#D4B896",x:0,y:600,w:500,h:400,speedMod:0.85},
  {id:"mountains",name:"Frostpeak Range",ground:"#7A8A7A",x:600,y:400,w:500,h:500,speedMod:0.7},
  {id:"desert",name:"Golden Dunes",ground:"#C8A860",x:500,y:600,w:400,h:300,speedMod:0.75},
  {id:"lake",name:"Mirror Lake",ground:"#3A6B8A",x:300,y:300,w:300,h:300,speedMod:0.5},
];
const WORLD_W=1100,WORLD_H=900;
// CUSTOMIZATION
const DYE_COLORS=[{id:"natural",name:"Natural",hex:null},{id:"snow",name:"Snow White",hex:"#F8F4F0"},{id:"midnight",name:"Midnight",hex:"#1A1A2E"},{id:"rose",name:"Rose Gold",hex:"#D4A080"},{id:"steel",name:"Steel Blue",hex:"#6080A0"},{id:"forest",name:"Forest",hex:"#2A6030"},{id:"amber",name:"Amber",hex:"#D4A030"},{id:"violet",name:"Violet",hex:"#7A40A0"},{id:"crimson",name:"Crimson",hex:"#B02030"},{id:"pink",name:"Bubblegum",hex:"#E888A0"},{id:"teal",name:"Teal",hex:"#308888"},{id:"lavender",name:"Lavender",hex:"#B8A8D8"},{id:"copper",name:"Copper",hex:"#B87333"},{id:"galaxy",name:"Galaxy",hex:"#2A1A4A"},{id:"sunset",name:"Sunset",hex:"#D4603A"},{id:"ocean",name:"Ocean",hex:"#1A6090"},{id:"champagne",name:"Champagne",hex:"#E8D8B0"},{id:"charcoal",name:"Charcoal",hex:"#3A3A3A"},{id:"sage",name:"Sage",hex:"#8AAA7A"}];
const MANE_STYLES=[{id:"natural",name:"Natural"},{id:"braided",name:"Braided"},{id:"flowing",name:"Flowing"},{id:"cropped",name:"Cropped"},{id:"wavy",name:"Wavy"},{id:"mohawk",name:"Mohawk"},{id:"double_braid",name:"Double Braid"},{id:"wild",name:"Wild & Free"},{id:"french_braid",name:"French Braid"},{id:"banded",name:"Banded"},{id:"roached",name:"Roached"},{id:"liberty",name:"Liberty Curl"}];
const TAIL_STYLES=[{id:"natural",name:"Natural"},{id:"braided",name:"Braided"},{id:"banged",name:"Banged"},{id:"long",name:"Extra Long"},{id:"ribboned",name:"Ribboned"},{id:"wrapped",name:"Wrapped"},{id:"feathered",name:"Feathered"},{id:"docked",name:"Docked"},{id:"fishtail",name:"Fishtail Braid"},{id:"knotted",name:"Knotted"},{id:"wavy_tail",name:"Wavy Cascade"},{id:"pinned",name:"Pinned Up"}];
const TACK_COLORS=[{id:"brown",name:"Classic Brown",hex:"#6B4226"},{id:"black",name:"Black",hex:"#1A1A1E"},{id:"white",name:"White",hex:"#F0EDE8"},{id:"red",name:"Ruby Red",hex:"#8B2020"},{id:"blue",name:"Royal Navy",hex:"#1A3060"},{id:"green",name:"Forest Green",hex:"#1A4020"},{id:"pink",name:"Rose Pink",hex:"#C06080"},{id:"purple",name:"Imperial Purple",hex:"#5A2080"},{id:"gold",name:"Champion Gold",hex:"#B8960A"},{id:"silver",name:"Silver",hex:"#A0A8B0"},{id:"turquoise",name:"Turquoise",hex:"#208888"}];
const HORSE_MARKINGS=["none","star","stripe","blaze","bald","snip","socks","stockings","tobiano","overo","blanket","leopard","roan","dapple","splash","frame","sabino","ermine"];
const HORSE_ACCESSORIES=[{id:"none",name:"None",cost:0},{id:"flower_wreath",name:"Flower Wreath",cost:300},{id:"feathers",name:"Feather Plume",cost:250},{id:"ribbons",name:"Mane Ribbons",cost:200},{id:"armor",name:"Light Armor",cost:500},{id:"blanket_rose",name:"Rose Blanket",cost:350},{id:"crown",name:"Royal Crown",cost:1000},{id:"necklace",name:"Bead Necklace",cost:150},{id:"leg_wraps",name:"Leg Wraps",cost:100},{id:"bells",name:"Jingle Bells",cost:200},{id:"war_paint",name:"War Paint",cost:400},{id:"tail_bow",name:"Tail Bow",cost:175},{id:"saddle_pad",name:"Fancy Saddle Pad",cost:450},{id:"bridle_charm",name:"Bridle Charm",cost:225},{id:"fly_veil",name:"Fly Veil",cost:275},{id:"neck_garland",name:"Garland",cost:325}];
// EVENTS (Willowmere Champion style)
const EVENT_TYPES=[{id:"xc_heartside",name:"Cloverdale Cross Country",stat:"stamina",region:1,entryFee:100,type:"xc",ribbon:"bronze"},{id:"sj_heartside",name:"Cloverdale Show Jumping",stat:"jump",region:1,entryFee:100,type:"sj",ribbon:"bronze"},{id:"xc_redwood",name:"Pinecrest Trail XC",stat:"stamina",region:2,entryFee:200,type:"xc",ribbon:"silver"},{id:"sj_redwood",name:"Pinecrest Arena Jumping",stat:"jump",region:2,entryFee:200,type:"sj",ribbon:"silver"},{id:"xc_agricola",name:"Goldfields Cross Country",stat:"stamina",region:3,entryFee:350,type:"xc",ribbon:"gold"},{id:"sj_agricola",name:"Goldfields Grand Jumping",stat:"jump",region:3,entryFee:350,type:"sj",ribbon:"gold"},{id:"barrel_bronco",name:"Dusthaven Barrel Racing",stat:"speed",region:4,entryFee:500,type:"barrel",ribbon:"gold"},{id:"xc_bronco",name:"Dusthaven Desert XC",stat:"stamina",region:4,entryFee:600,type:"xc",ribbon:"gold"},{id:"sj_witberg",name:"Stormridge Championship Jumping",stat:"jump",region:5,entryFee:1000,type:"sj",ribbon:"star"},{id:"grand_championship",name:"Grand Championship",stat:"stamina",region:5,entryFee:1500,type:"xc",ribbon:"star"},{id:"sky",name:"Sky Invitational",stat:"stamina",region:5,entryFee:1500,requiresFlying:true,type:"xc",ribbon:"star"},{id:"dragonTrial",name:"Dragon Trial",stat:"speed",region:4,entryFee:500,requiresDragon:true,type:"xc",ribbon:"gold"}];
const BOT_NAMES=["Shadowfax","Seabiscuit","Black Beauty","Spirit","Secretariat","War Admiral","Zenyatta","Ruffian","Phar Lap","Cigar","Winx","Frankel"];
// CLUBS
const CLUB_PERKS=[{level:1,name:"Gathering",coinMult:1.05,xpMult:1},{level:2,name:"Fellowship",coinMult:1.08,xpMult:1.02},{level:3,name:"Brigade",coinMult:1.10,xpMult:1.05},{level:4,name:"Guild",coinMult:1.12,xpMult:1.08},{level:5,name:"Dynasty",coinMult:1.15,xpMult:1.10}];
const CLUB_NAMES=["Starlight Riders","Thunderhooves","Celestial Stables","Shadow Racers","Golden Bridle","Diamond Trails","Moonlit Ranch","Phoenix Stable"];
function generateClub(){const lv=randInt(1,4);return{id:uid(),name:pick(CLUB_NAMES)+" "+pick(["Alpha","Beta","Prime","Elite","United"]),level:lv,members:randInt(3,25),maxMembers:30,perk:CLUB_PERKS.find(p=>p.level===lv),xp:0,xpToNext:lv*200,emblem:pick(["#D4A030","#4A90D9","#D94040","#9B6DD7","#B8860B","#E85080"])};}

function genCollectibles(){return Array.from({length:35},(_,i)=>({id:`c${i}`,type:pick(["apple","carrot","gem","silverkey","silverkey","coin","coin","coin","dragonEssence"]),x:randInt(40,WORLD_W-40),y:randInt(40,WORLD_H-40),collected:false}));}

// NPC personality-driven chat replies
const NPC_REPLIES={
  competitive:["Let's GO ","I bet I can beat that","Race me rn","No cap that's impressive","💪💪💪","First place or nothing","Speedrun any%","I've been training ALL day for this","My horse just hit a new PR!!","You think you can keep up? ","Already planning my victory lap","I don't do participation trophies","Wake up babe new competition just dropped","My win streak is INSANE rn","Losing is not in my vocabulary","That ribbon is MINE","Watch and learn 👀","I eat gold ribbons for breakfast"],
  chill:["nice vibes 😎","that's cool","sounds chill","my horse and I approve","going with the flow~","love that energy","honestly just happy to be here","*pets horse contentedly*","no rush, we're just enjoying the ride","the ranch looks beautiful today ngl","just fed my horse and now we're cloud watching","some days you just gotta take it slow 🌿","vibing in Cloverdale rn, life is good","my horse fell asleep on me lol can't move now","trail rides > everything tbh","today's plan: nothing. and it's beautiful","hot cocoa + stable sounds = perfection"],
  dramatic:["I'm LITERALLY crying rn 😭","This is the most beautiful moment","*gasps dramatically*","My heart can't take this","I need a moment...","Spectacular!","The EMOTION of it all!!","I wrote a poem about my horse at 2am","*stares into distance poetically*","You don't understand... my horse and I have a CONNECTION","The sunset over the ranch... I can't... 😭✨","If anything happened to my horse I would END everything","Every race is a JOURNEY of the soul","*collapses dramatically onto hay bale*","This bond we share transcends WORDS","The WAY my horse looked at me just now... cinema","I'm not crying YOU'RE crying 😭"],
  wild:["YOOOOO 🤪","LET'S GOOOOO","CHAOS MODE ACTIVATED","wait what lol","hahaha amazing","*runs in circles*","WOOOO","I just jumped my horse over the ranch fence LMAOOO","BET I can ride backwards through the forest","my horse and I just crashed into a fence ","WHO NEEDS A SADDLE *immediately falls off*","I gave my horse energy drinks was that bad??","just taught my horse to moonwalk no joke","accidentally entered 5 races at once YOLO","my horse ate my competition entry form ","I think my horse just judged me... RUDE","SPEEDRUN THE ENTIRE MAP LETS GOOOO","*yeets self onto horse* ADVENTURE TIME"],
  wise:["Indeed 🧐","A wise observation","This tracks with my research","Patience, grasshopper","Well said, well said","The data supports this","Remember: Rome wasn't built in a day, and neither is a champion horse","The bond between rider and horse mirrors the bond between student and teacher","Every loss carries a lesson worth more than any ribbon","I've been studying breed genetics and the results are fascinating","In 500 races I've learned this: preparation beats luck every time","The ancient riders of Willowmere knew something we've forgotten","A horse reflects the heart of its rider 🌱","Interesting... I'll need to contemplate this further","There's wisdom in the rhythm of hoofbeats","Statistical analysis suggests stamina training before competitions","Knowledge is the rider's true advantage"],
  supportive:["You're AMAZING!!","SO proud of you!!","Keep going bestie!!","Ugh you're literally goals","I BELIEVE IN YOU","yasss 🥰","sending love!!","Don't worry about losing, you're still learning!! ","Your horse is SO lucky to have you!!","I made friendship bracelets for the whole club 🥹","You matter and your horse knows it!!","Everyone starts somewhere and you're doing GREAT","GROUP HUG 🫂🫂🫂","I literally teared up at your last race YOU WERE SO GOOD","Whoever said you can't do this was WRONG","Your bond with your horse is SO beautiful","I'm your biggest fan and I don't care who knows it!!","Here have some positive energy✨✨"],
  sarcastic:["Oh wow ","Groundbreaking","Truly shocking development","No way, really?","I'm shooketh","Alert the press","Revolutionary","Another day another common horse summon... thrilling","Oh cool you won a race? I've won like a hundred but go off","My excitement is barely containable as you can see","Sorry I can't hear you over the sound of my legendary horse","Oh you got a bronze ribbon? I'll alert the committee","How original, another player asking for tips","Let me just add that to my list of things I care about","My horse has better fashion sense than half this server","Wow congrats on discovering something I knew last week ","Fascinating. Truly. I'm riveted. Can you tell?"],
  helpful:["Oh! I can help with that 🍎","Here's a tip:","Want me to explain?","I have resources for that!","Great question actually!","Let me know if you need anything!","So basically what you wanna do is train stamina first","Save your gems for the legendary banners trust me!!","If you forage in Pinecrest you get better food items!","Always groom before a race — mood boost is HUGE","The bond system is lowkey the most important thing in the game","I made a spreadsheet of all the breed stats want it?","Hot tip: join a club ASAP, the bonuses are worth it","Feed spinach for stamina and pumpkin for agility!!","Don't sell rare horses even if you need coins — you'll regret it","The Charm Exchange is actually really good value at 50 clovers","Here's my complete guide to winning gold ribbons..."],
  memer:["lmaooo ","bruh","this is the way","skill issue","W take","based","mood fr fr","","no cap","my horse: *exists* me: I would die for you","nobody: ... absolutely nobody: ... me at 3am: lets summon horses","when you get a common from a 10-pull: 🤡","me pretending my common horse is legendary","POV: you spent all your gems and got nothing","this game really said 'you WILL get attached to virtual horses'","horse girls stay winning fr fr","\"just one more race\" i say at 2am for the 5th time","new breed just dropped and I'm literally broke 😭","when the pity counter hits and you FINALLY get something good"],
  perfectionist:["That's only 94% optimal though ","Let me check my spreadsheet...","Could be more efficient","*adjusts everything*","Almost perfect","The numbers must be EXACT","My stable organization system has color-coded zones","I reorganized my horses by stat tier AND rarity AND breed","Why is my win rate 98.7% and not 99%?? Unacceptable","I have a 47-page document on optimal feeding schedules","My ranch layout is mathematically perfect for efficiency","If ONE pixel on my horse's marking is off I'm restarting","Tracked my RNG over 1000 summons. The data is beautiful","Every. Single. Item. In my ranch. Is symmetrical.","I spent 3 hours deciding which tack matches my horse's coat","My daily routine is optimized to the MINUTE ","Acceptable. Barely."],
  newbie:["wait really?? ","omg how do you do that","I'm learning so much rn","is that good?","teach me sensei!","I just discovered this!!","guys I just found out horses need WATER too??","HOW LONG HAVE DRAGONS BEEN IN THIS GAME","I accidentally sold my favorite horse 😭 can I get it back??","why is everyone's horse so pretty and mine looks like a potato","ok I just entered a race and came last BUT I had fun so","is it bad that I named all my horses after snacks?","I've been playing for 3 hours and I JUST realized you can groom","what's a charmed clover?? are those important??","how do people have SO many gems I literally have 4","everyone's talking about Stormridge and I can't even leave Cloverdale ","this game is so much deeper than I expected wow"],
  veteran:["Ah yes, I remember ","Back in my day...","Classic move","Seen it all before","The youngsters are alright","*nods approvingly*","Been playing since day one and the Goldfields update was peak","Remember when there were only 3 breeds? Pepperidge Farm remembers","500 wins and honestly I still love every race","The new players remind me why I started. Wholesome.","I've seen every breed, every rarity. Still chasing that perfect mythic","Advice from someone who's been here forever: enjoy the journey","Watched the entire meta shift three times now","My original starter horse? Still in my stable. Always will be.","The Stormridge region was worth the wait. Trust the grind.","Some of y'all aren't ready for what Willowmere has in store","I've trained 200+ horses. Each one special. No I won't elaborate."]
};
function getNPCReply(personas){const n=pick(personas||[{name:"Someone",personality:"chill"}]);const replies=NPC_REPLIES[n.personality]||NPC_REPLIES.chill;return{name:n.name,msg:pick(replies)};}

const INJURY_TYPES=["Strained tendon","Bruised hoof","Sore back","Pulled muscle","Splint","Stone bruise"];

// ============ HELPERS ============
function weightedRarity(){let r=Math.random()*100,c=0;for(const[k,v]of Object.entries(RARITY_CONFIG)){c+=v.weight;if(r<c)return k;}return"common";}
function horseName(g){const s=["Thunder","Storm","Shadow","Blaze","Iron","Night","Silver","Frost","Ember","Crimson","Valor","Eclipse","Phoenix","Noble","Onyx"];const m=["Misty","Crystal","Luna","Star","Dawn","Willow","Rose","Aurora","Velvet","Ivy","Sage","Pearl","Seren","Bella","Grace"];const sf=["runner","wind","strike","heart","born","crest","fury","reign","song","dance","whisper","dream","light","spirit"];return pick(g==="Stallion"?s:m)+pick(sf);}

function generateHorse(ro,no){
  const rarity=ro||weightedRarity();const pool=BREEDS.filter(b=>b.rarity===rarity);const breed=pool.length?pick(pool):pick(BREEDS);
  const coatPool=COAT_GENETICS[rarity]||COAT_GENETICS.common;const coat=pick(coatPool);const age=randInt(2,14);const gender=chance(50)?"Stallion":"Mare";
  const am=age<3?0.75:age<6?0.9:age<=10?1.0:0.92;const v=()=>randInt(-4,8);
  const traits=[];if(chance(55))traits.push(pick(TRAITS.positive));if(chance(18))traits.push(pick(TRAITS.negative));if(chance(5))traits.push(pick(TRAITS.hidden));
  return{id:uid(),name:no||horseName(gender),breed:breed.name,breedData:breed,rarity,coat,gender,age,classType:"standard",
    stats:{speed:clamp(Math.round((breed.baseSpeed+v())*am),1,100),stamina:clamp(Math.round((breed.baseStamina+v())*am),1,100),jump:clamp(Math.round((breed.baseJump+v())*am),1,100),health:randInt(65,100),temperament:clamp(breed.baseTemper+randInt(-8,8),1,100),trainability:randInt(40,88),charisma:randInt(30,85)},
    traits,isPegasus:false,pegasusGene:traits.some(t=>t.gene==="pegasus"),isWinged:false,specialTrait:rollTrait(rarity),
    level:1,xp:0,bond:0,fitness:randInt(50,80),injured:false,injurySeverity:0,injuryType:"",wins:0,losses:0,source:"generated",obtainedAt:Date.now(),
    weight:breed.body==="heavy"?randInt(1300,1600):breed.body==="stocky"?randInt(1100,1300):randInt(900,1150),conditionScore:randInt(5,7),
    dragonAffinity:null,ascendedLineage:false,customCoatDye:null,customManeDye:null,customTailDye:null,maneStyle:"natural",tailStyle:"natural",tackColor:"brown",hunger:70,thirst:70,grooming:60,mood:70,lastFed:Date.now(),lastWatered:Date.now(),lastGroomed:Date.now(),vetVisit:0,farrierVisit:0,retired:false};
}

function generateWingedHorse(){
  const h=generateHorse("mythic");h.classType="winged";h.isWinged=true;h.source="winged_summon";
  // Winged horses are strong but stat-capped at 90
  for(const k of Object.keys(h.stats))h.stats[k]=Math.min(90,h.stats[k]);
  h.name=pick(["Zephyr","Tempest","Skyfall","Cirrus","Nimbus","Aether","Stratos","Gale"])+pick(["wing","soar","drift","glide","flight","cloud"]);
  return h;
}

function generateNPCListing(){const r=weightedRarity();const h=generateHorse(r);h.source="market";const fl=MARKET_CONFIG.priceFloors[r]||200;const cp=MARKET_CONFIG.priceCaps[r]||5000;
  return{id:`l-${uid()}`,horse:h,seller:pick(NPC_BUYERS),price:randInt(Math.round(fl*1.2),Math.round(cp*0.6)),currency:"coins",listedAt:Date.now()-randInt(0,86400000),expiresAt:Date.now()+randInt(6,48)*3600000,isNPC:true};}

function breedHorses(sire,dam,pegU,dragon){
  const fg=chance(50)?"Stallion":"Mare";const fn=horseName(fg);const inh=k=>clamp(Math.round((sire.stats[k]+dam.stats[k])/2+rand(-6,6)+(chance(15)?randInt(2,6):0)),1,100);
  const ro=["common","rare","elite","legendary","mythic"];let fi=Math.floor((ro.indexOf(sire.rarity)+ro.indexOf(dam.rarity))/2);if(chance(12))fi=Math.min(4,fi+1);const fr=ro[fi];
  const ft=[];for(const t of[...sire.traits,...dam.traits]){if(t.gene&&chance(t.inheritChance||15))ft.push({...t});else if(!t.gene&&chance(35))ft.push({...t});}if(chance(18))ft.push(pick(TRAITS.positive));
  // Dragon mutation bonus
  let mutBonus=0;if(dragon&&dragon.tier!=="shard"){const tc=DRAGON_TIER_CONFIG[dragon.tier];mutBonus=chance(10*tc.multiplier)?randInt(2,5):0;}
  let isPeg=false,pegGene=false;
  let pegBonus=0;
  if(pegU){
    // Ascended lineage bonus
    if(dragon&&(sire.ascendedLineage||dam.ascendedLineage))pegBonus=2;
    if(sire.isPegasus&&dam.isPegasus){isPeg=chance(25+pegBonus);pegGene=!isPeg&&chance(50);}
    else if(sire.isPegasus||dam.isPegasus){isPeg=chance(5+pegBonus);pegGene=!isPeg&&chance(30);}
    else if(sire.pegasusGene&&dam.pegasusGene){isPeg=chance(2+pegBonus);pegGene=!isPeg&&chance(40);}
  }
  const cp=COAT_GENETICS[fr]||COAT_GENETICS.common;const coat=chance(70)?pick([sire.coat,dam.coat]):pick(cp);const breed=chance(50)?sire.breed:dam.breed;const bd=BREEDS.find(b=>b.name===breed)||BREEDS[0];
  return{id:uid(),name:fn,breed,breedData:bd,rarity:fr,coat,gender:fg,age:0,classType:"standard",
    stats:{speed:clamp(inh("speed")+mutBonus,1,100),stamina:clamp(inh("stamina")+mutBonus,1,100),jump:clamp(inh("jump")+mutBonus,1,100),health:inh("health"),temperament:inh("temperament"),trainability:inh("trainability"),charisma:inh("charisma")},
    traits:ft,isPegasus:isPeg,pegasusGene:pegGene||ft.some(t=>t.gene==="pegasus"),isWinged:false,specialTrait:(()=>{
      const parentTraits=[sire.specialTrait,dam.specialTrait].filter(t=>t&&t!=="none");
      const mysticBoost=(sire.specialTrait==="mystic"||dam.specialTrait==="mystic")?0.2:0;
      // Higher chance to inherit a parent's special trait
      if(parentTraits.length>0&&Math.random()<(0.45+mysticBoost))return pick(parentTraits);
      // Otherwise small chance of a fresh trait (mystic parents help)
      if(Math.random()<(0.12+mysticBoost))return pick(HORSE_TRAITS.filter(t=>t.rare)).id;
      return "none";
    })(),
    level:1,xp:0,bond:0,fitness:60,injured:false,injurySeverity:0,injuryType:"",wins:0,losses:0,sireId:sire.id,damId:dam.id,source:"bred",obtainedAt:Date.now(),
    weight:bd.body==="heavy"?randInt(1300,1600):randInt(900,1150),conditionScore:5,dragonAffinity:null,ascendedLineage:isPeg&&dragon?true:false,customCoatDye:null,customManeDye:null,customTailDye:null,maneStyle:"natural",tailStyle:"natural",tackColor:"brown",hunger:80,thirst:80,grooming:70,mood:80,lastFed:Date.now(),lastWatered:Date.now(),lastGroomed:Date.now(),vetVisit:0,farrierVisit:0,retired:false};
}

function runCompetition(horse,diff,dragon){
  const mult={local:1,regional:1.5,national:2,international:2.5,sky:3,dragonTrial:3.5}[diff]||1;const fm=horse.fitness/100;
  let dragonBoost=0;if(dragon&&dragon.tier!=="shard"){const tc=DRAGON_TIER_CONFIG[dragon.tier];dragonBoost=5*tc.multiplier;}
  const bondBonus=getBondBonus(horse.bond);
  const power=((horse.stats.speed*0.3+horse.stats.stamina*0.2+horse.stats.jump*0.25+horse.stats.temperament*0.1+horse.stats.charisma*0.15+(horse.isPegasus?10:0)+(horse.isWinged?8:0)+horse.level*2+dragonBoost)*(1+bondBonus))*fm;
  const threshold=50*mult+rand(-10,10);const score=power+rand(-15,15);const won=score>threshold;
  let injChance=diff==="dragonTrial"?12:diff==="sky"?10:diff==="international"?8:diff==="national"?4:2;
  // Dragon frost reduces injury
  if(dragon?.dragonData?.affinity==="frost")injChance=Math.max(1,injChance-3);
  // Ascended lineage reduces injury
  if(horse.ascendedLineage)injChance=Math.max(1,injChance-2);
  let injury=false,severity=0,injuryType="",recoveryDays=0;
  if(chance(injChance)){injury=true;severity=randInt(1,3);injuryType=pick(INJURY_TYPES);recoveryDays=severity*randInt(2,5);}
  const energyCost=diff==="dragonTrial"?15:0;
  return{won,score:Math.round(score),threshold:Math.round(threshold),injury,severity,injuryType,recoveryDays,
    xpGain:won?Math.round(20*mult):Math.round(8*mult),coinGain:Math.round((won?100:20)*mult),
    gemGain:won&&chance(30)?Math.round(randInt(1,5)*mult):0,placement:won?randInt(1,3):randInt(4,10),
    fitnessGain:won?3:1,energyCost,dragonEssenceReward:diff==="dragonTrial"&&won?randInt(1,3):0};
}

// ============ HORSE SVG ============
function HorseSVG({horse,size=120,animate=false}){
  const rc=RARITY_CONFIG[horse.rarity];const coat=horse.coat||ALL_COATS[0];
  const dyeC=horse.customCoatDye&&DYE_COLORS.find(d=>d.id===horse.customCoatDye);
  const dyeM=horse.customManeDye&&DYE_COLORS.find(d=>d.id===horse.customManeDye);
  const base=dyeC?.hex||coat.base||"#8B6840";
  const hi=dyeC?.hex?darken(dyeC.hex,-25):coat.highlight||"#A08060";
  const shd=darken(base,25);const mane=dyeM?.hex||coat.mane||"#2A1808";
  const mnHi=darken(mane,-30);const isPeg=horse.isPegasus;const isW=horse.isWinged;
  const bd=horse.breedData||BREEDS[0];const heavy=bd.body==="heavy"||bd.body==="baroque";
  const marking=coat.marking||"none";const markCol=coat.markColor||"#fff";
  const wingC=isW?"#A0D8F8":isPeg?"#D8C8F8":"#D8C8F8";
  const id=horse.id;const rc2=rc?.color||"#888";
  const hi2=darken(hi,-15);const shd2=darken(base,40);const shd3=darken(base,55);
  const skinPink=darken(base,-30);
  // Body width adjustment for heavy breeds
  const bw=heavy?6:0;const bh=heavy?4:0;
  return(
    <svg width={size} height={size} viewBox="0 0 200 200" style={{filter:horse.injured?"saturate(0.3) brightness(0.7)":"drop-shadow(0 4px 14px rgba(0,0,0,0.3))"}}>
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="45%" r="50%"><stop offset="0%" stopColor={rc2} stopOpacity="0.15"/><stop offset="100%" stopColor={rc2} stopOpacity="0"/></radialGradient>
        <linearGradient id={`ct-${id}`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={hi2}/><stop offset="25%" stopColor={hi}/>
          <stop offset="50%" stopColor={base}/><stop offset="75%" stopColor={shd}/>
          <stop offset="100%" stopColor={shd2}/>
        </linearGradient>
        <radialGradient id={`gl-${id}`} cx="35%" cy="25%" r="55%">
          <stop offset="0%" stopColor="white" stopOpacity="0.2"/>
          <stop offset="35%" stopColor="white" stopOpacity="0.05"/>
          <stop offset="100%" stopColor="black" stopOpacity="0.08"/>
        </radialGradient>
        <linearGradient id={`mn-${id}`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={mnHi}/><stop offset="100%" stopColor={mane}/></linearGradient>
        <linearGradient id={`lg-${id}`} x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stopColor={base}/><stop offset="40%" stopColor={shd}/><stop offset="100%" stopColor={shd3}/></linearGradient>
        {(isPeg||isW)&&<linearGradient id={`wg-${id}`} x1="0%" y1="30%" x2="100%" y2="70%"><stop offset="0%" stopColor={wingC} stopOpacity="0.95"/><stop offset="50%" stopColor={darken(wingC,-15)} stopOpacity="0.8"/><stop offset="100%" stopColor={wingC} stopOpacity="0.6"/></linearGradient>}
      </defs>
      <circle cx="100" cy="100" r="90" fill={`url(#bg-${id})`}/>
      <ellipse cx="100" cy="184" rx="48" ry="6" fill="rgba(0,0,0,0.18)"/>

      {/* WINGS - elegant layered feather fan */}
      {(isPeg||isW)&&<g opacity="0.97">
        {animate&&<animateTransform attributeName="transform" type="rotate" values="-4 78 58;5 78 58;-4 78 58" dur="3s" repeatCount="indefinite"/>}
        {(()=>{
          // Build a fan of distinct feathers from the shoulder (78,58) sweeping up-and-back
          const ox=78, oy=58;
          const feathers=[];
          const N=7;
          for(let i=0;i<N;i++){
            const t=i/(N-1);
            const ang=(-30-t*95)*Math.PI/180;   // spread from nearly-horizontal-back to up
            const len=20+t*26;                    // longer toward the back/top
            const wid=5+t*2;
            const tipX=ox+Math.cos(ang)*len, tipY=oy+Math.sin(ang)*len;
            // perpendicular for feather width
            const px=Math.cos(ang+Math.PI/2), py=Math.sin(ang+Math.PI/2);
            const baseX=ox-Math.cos(ang)*3, baseY=oy-Math.sin(ang)*3;
            const c1x=baseX+px*wid, c1y=baseY+py*wid;
            const c2x=tipX+px*wid*0.3, c2y=tipY+py*wid*0.3;
            const c3x=tipX-px*wid*0.3, c3y=tipY-py*wid*0.3;
            const c4x=baseX-px*wid, c4y=baseY-py*wid;
            const fill = i%2===0 ? wingC : darken(wingC,-14);
            feathers.push(
              <path key={i}
                d={`M${baseX.toFixed(1)} ${baseY.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)},${c2x.toFixed(1)} ${c2y.toFixed(1)},${tipX.toFixed(1)} ${tipY.toFixed(1)} C${c3x.toFixed(1)} ${c3y.toFixed(1)},${c4x.toFixed(1)} ${c4y.toFixed(1)},${baseX.toFixed(1)} ${baseY.toFixed(1)} Z`}
                fill={fill} stroke={darken(wingC,18)} strokeWidth="0.5" opacity="0.95"/>
            );
          }
          return feathers;
        })()}
        {/* shoulder cover */}
        <ellipse cx="76" cy="58" rx="8" ry="6" fill={darken(wingC,-6)} opacity="0.9"/>
      </g>}

      {/* === FAR HIND LEG (behind body) === */}
      <g>{animate&&<animateTransform attributeName="transform" type="rotate" values="3 128 98;-3 128 98;3 128 98" dur="0.65s" repeatCount="indefinite" begin="0.15s"/>}
        <path d={`M${128+bw} 100 C${132+bw} 108,${134+bw} 114,${132+bw} 124 C${130+bw} 132,${126+bw} 140,${124+bw} 148 L${122+bw} 154 C${121+bw} 158,${120+bw} 162,${118+bw} 168 L${116+bw} 172 L${126+bw} 174 L${128+bw} 168 C${129+bw} 164,${128+bw} 158,${128+bw} 154 C${130+bw} 146,${132+bw} 138,${134+bw} 128 C${136+bw} 116,${134+bw} 106,${130+bw} 100`} fill={`url(#lg-${id})`} opacity="0.6"/>
        <ellipse cx={122+bw} cy={173} rx="5.5" ry="3" fill={shd3} opacity="0.55"/>
      </g>
      {/* === FAR FRONT LEG (behind body) === */}
      <g>{animate&&<animateTransform attributeName="transform" type="rotate" values="4 78 104;-4 78 104;4 78 104" dur="0.6s" repeatCount="indefinite"/>}
        <path d={`M80 100 C78 108,76 120,74 130 C73 136,72 142,70 150 L68 156 C67 160,66 164,64 168 L62 172 L72 174 L74 168 C75 164,74 158,74 154 C76 146,78 138,79 130 C80 120,80 108,80 100`} fill={`url(#lg-${id})`} opacity="0.6"/>
        <ellipse cx="67" cy="173" rx="5.5" ry="3" fill={shd3} opacity="0.55"/>
      </g>

      {/* === TAIL === */}
      {(horse.tailStyle||"natural")==="braided"?
        <g><path d="M144 56 C154 50,158 58,156 70" stroke={`url(#mn-${id})`} strokeWidth="7" fill="none" strokeLinecap="round"/>
        {[72,80,88].map((y,i)=><ellipse key={"tb"+i} cx={156-i*0.5} cy={y} rx="5" ry="4" fill={mane} opacity={0.8-i*0.15}/>)}
        <circle cx="155" cy="94" r="4" fill="#D4A030"/></g>
      :(horse.tailStyle||"natural")==="long"?
        <path d="M144 56 C158 48,168 56,164 80 C162 98,158 118,170 140" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.92">
          {animate&&<animate attributeName="d" values="M144 56 C158 48,168 56,164 80 C162 98,158 118,170 140;M144 56 C160 44,172 52,166 76 C164 94,162 114,176 134;M144 56 C158 48,168 56,164 80 C162 98,158 118,170 140" dur="2.2s" repeatCount="indefinite"/>}
        </path>
      :(horse.tailStyle||"natural")==="banged"?
        <path d="M144 56 C154 50,160 58,158 74 C156 82,154 86,156 92" stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round"/>
      :(horse.tailStyle||"natural")==="docked"?
        <path d="M144 56 C152 50,156 58,154 72" stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round"/>
      :(horse.tailStyle||"natural")==="ribboned"?
        <g><path d="M144 56 C158 48,164 58,160 80 C158 96,156 108,162 122" stroke={`url(#mn-${id})`} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.9"/>
        <circle cx="162" cy="122" r="4.5" fill="#D4A030" opacity="0.8"/><circle cx="159" cy="102" r="3.5" fill="#D4A030" opacity="0.6"/></g>
      :(horse.tailStyle||"natural")==="wrapped"?
        <g><path d="M144 56 C158 48,164 58,160 80 C158 96,156 106,160 116" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9"/>
        {[64,72,80,88,96,104].map((y,i)=><line key={"tw"+i} x1={152-i*0.5} y1={y} x2={164-i*0.3} y2={y+2} stroke="#D4A030" strokeWidth="1.2" opacity="0.6"/>)}</g>
      :(horse.tailStyle||"natural")==="feathered"?
        <g><path d="M144 56 C158 48,164 58,160 80 C158 96,156 108,162 122" stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.85"/>
        <path d="M160 106 C167 101,172 106,167 114" stroke={mnHi} strokeWidth="2.5" fill="none" opacity="0.5"/>
        <path d="M158 114 C165 109,170 114,165 122" stroke={mnHi} strokeWidth="2.5" fill="none" opacity="0.4"/></g>
      :(horse.tailStyle||"natural")==="fishtail"?
        <g><path d="M144 56 C158 48,164 58,160 76" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9"/>
        {[0,1,2,3,4,5].map(i=><path key={"ft"+i} d={`M${159-i*0.3} ${78+i*7} C${163-i*0.3} ${80+i*7},${157-i*0.3} ${84+i*7},${161-i*0.3} ${86+i*7}`} stroke={i%2===0?`url(#mn-${id})`:mnHi} strokeWidth={4-i*0.3} fill="none" strokeLinecap="round" opacity={0.85-i*0.08}/>)}</g>
      :(horse.tailStyle||"natural")==="knotted"?
        <g><path d="M144 56 C158 48,164 58,160 72" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9"/>
        <circle cx="160" cy="80" r="6" fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.8"/>
        <path d="M158 86 C160 92,162 98,164 106 C166 114,164 120,168 128" stroke={`url(#mn-${id})`} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.85">
          {animate&&<animate attributeName="d" values="M158 86 C160 92,162 98,164 106 C166 114,164 120,168 128;M158 86 C162 90,166 96,168 104 C170 112,168 118,174 124;M158 86 C160 92,162 98,164 106 C166 114,164 120,168 128" dur="2s" repeatCount="indefinite"/>}
        </path></g>
      :(horse.tailStyle||"natural")==="wavy_tail"?
        <g><path d="M144 56 C158 48,164 58,160 76 C156 88,164 94,158 108 C152 122,162 128,156 142" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9">
          {animate&&<animate attributeName="d" values="M144 56 C158 48,164 58,160 76 C156 88,164 94,158 108 C152 122,162 128,156 142;M144 56 C160 44,168 54,162 72 C158 84,168 90,162 104 C156 118,166 124,160 138;M144 56 C158 48,164 58,160 76 C156 88,164 94,158 108 C152 122,162 128,156 142" dur="2.5s" repeatCount="indefinite"/>}
        </path>
        <path d="M146 58 C160 50,162 60,158 78" stroke={mnHi} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.25"/></g>
      :(horse.tailStyle||"natural")==="pinned"?
        <g><path d="M144 56 C154 50,158 56,156 66" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9"/>
        <ellipse cx="156" cy="70" rx="7" ry="8" fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.5" opacity="0.85"/>
        <circle cx="156" cy="68" r="3.5" fill="#D4A030" opacity="0.7"/></g>
      :<g>
        <path d="M144 56 C158 48,164 58,160 80 C158 96,156 108,162 122" stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.92">
          {animate&&<animate attributeName="d" values="M144 56 C158 48,164 58,160 80 C158 96,156 108,162 122;M144 56 C160 44,168 54,162 76 C160 92,158 104,168 118;M144 56 C158 48,164 58,160 80 C158 96,156 108,162 122" dur="2.2s" repeatCount="indefinite"/>}
        </path>
        <path d="M146 58 C160 50,162 60,158 82 C156 96,154 106,160 118" stroke={mnHi} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.25"/>
      </g>}

      {/* === BODY — anatomically traced horse silhouette === */}
      {/* This path traces: chest -> shoulder -> withers -> back -> croup -> hip -> buttock -> thigh -> belly -> chest */}
      <path d={heavy
        ?`M62 74 C58 66,62 56,70 52 C78 48,90 48,104 50 L130 50 C140 50,150 52,156 58 C162 64,162 72,158 80 C154 88,150 94,146 100 C140 106,130 108,118 108 C104 108,88 108,78 106 C68 104,62 98,60 90 C58 84,58 78,62 74 Z`
        :`M64 72 C60 64,64 56,72 52 C80 48,92 48,106 50 L128 50 C138 50,148 52,154 58 C160 64,160 72,156 80 C152 88,148 94,144 100 C138 106,128 108,116 108 C102 108,86 108,76 106 C66 104,62 98,60 90 C58 84,60 78,64 72 Z`
      } fill={`url(#ct-${id})`}/>
      <path d={heavy
        ?`M62 74 C58 66,62 56,70 52 C78 48,90 48,104 50 L130 50 C140 50,150 52,156 58 C162 64,162 72,158 80 C154 88,150 94,146 100 C140 106,130 108,118 108 C104 108,88 108,78 106 C68 104,62 98,60 90 C58 84,58 78,62 74 Z`
        :`M64 72 C60 64,64 56,72 52 C80 48,92 48,106 50 L128 50 C138 50,148 52,154 58 C160 64,160 72,156 80 C152 88,148 94,144 100 C138 106,128 108,116 108 C102 108,86 108,76 106 C66 104,62 98,60 90 C58 84,60 78,64 72 Z`
      } fill={`url(#gl-${id})`}/>
      {/* Shoulder line */}
      <path d={heavy?"M70 58 Q66 66,64 72 Q62 80,64 88":"M72 58 Q68 64,66 72 Q64 80,66 88"} stroke={shd} strokeWidth="1.5" fill="none" opacity="0.12"/>
      {/* Barrel contour */}
      <path d={heavy?"M82 106 Q104 112,130 100":"M80 106 Q102 112,128 100"} stroke={shd} strokeWidth="1" fill="none" opacity="0.1"/>
      {/* Withers definition */}
      <path d={heavy?"M76 54 Q84 48,94 50":"M78 54 Q86 48,96 50"} stroke={hi} strokeWidth="1.5" fill="none" opacity="0.15"/>
      {/* Shoulder highlight */}
      <ellipse cx={heavy?78:80} cy={heavy?68:66} rx="10" ry="12" fill="white" opacity="0.06"/>
      {/* Hip highlight */}
      <ellipse cx={heavy?148:146} cy={heavy?66:64} rx="8" ry="9" fill="white" opacity="0.04"/>
      {/* Specular spot */}
      <ellipse cx={heavy?98:100} cy={heavy?56:54} rx="16" ry="7" fill="white" opacity="0.09"/>
      {/* Top contour rim light */}
      <path d={heavy
        ?"M70 52 C78 48,90 48,104 50 L130 50 C140 50,150 52,156 58"
        :"M72 52 C80 48,92 48,106 50 L128 50 C138 50,148 52,154 58"
      } stroke={hi2} strokeWidth="1.5" fill="none" opacity="0.15"/>
      {/* Belly shadow */}
      <ellipse cx={heavy?110:108} cy={heavy?108:108} rx="24" ry="3" fill="black" opacity="0.05"/>

      {/* === NECK === */}
      <path d={`M${70+bw} 70 C${66+bw} 58,${60+bw} 42,${54+bw} 30 C${50+bw} 22,${52+bw} 16,${58+bw} 14 C${64+bw} 12,${70+bw} 18,${72+bw} 28 C${74+bw} 38,${74+bw} 52,${74+bw} 66 Z`} fill={`url(#ct-${id})`}/>
      <path d={`M${70+bw} 70 C${66+bw} 58,${60+bw} 42,${54+bw} 30 C${50+bw} 22,${52+bw} 16,${58+bw} 14 C${64+bw} 12,${70+bw} 18,${72+bw} 28 C${74+bw} 38,${74+bw} 52,${74+bw} 66 Z`} fill={`url(#gl-${id})`}/>
      {/* Neck crest rim */}
      <path d={`M${54+bw} 30 C${52+bw} 20,${56+bw} 14,${62+bw} 14`} stroke={hi2} strokeWidth="1.5" fill="none" opacity="0.15"/>
      {/* Jugular groove */}
      <path d={`M${70+bw} 62 Q${66+bw} 48,${62+bw} 36`} stroke={shd} strokeWidth="0.8" fill="none" opacity="0.08"/>

      {/* === HEAD — long narrow horse head with dish face === */}
      <path d={`M${54+bw} 30 C${50+bw} 22,${42+bw} 14,${36+bw} 12 C${32+bw} 11,${26+bw} 12,${22+bw} 16 C${18+bw} 20,${18+bw} 26,${20+bw} 30 C${22+bw} 34,${26+bw} 36,${30+bw} 38 C${36+bw} 40,${46+bw} 38,${54+bw} 32 Z`} fill={`url(#ct-${id})`}/>
      <path d={`M${54+bw} 30 C${50+bw} 22,${42+bw} 14,${36+bw} 12 C${32+bw} 11,${26+bw} 12,${22+bw} 16 C${18+bw} 20,${18+bw} 26,${20+bw} 30 C${22+bw} 34,${26+bw} 36,${30+bw} 38 C${36+bw} 40,${46+bw} 38,${54+bw} 32 Z`} fill={`url(#gl-${id})`}/>
      {/* Jaw contour */}
      <path d={`M${28+bw} 36 C${26+bw} 30,${24+bw} 24,${26+bw} 18`} stroke={shd} strokeWidth="0.8" fill="none" opacity="0.15"/>
      {/* Muzzle highlight */}
      <ellipse cx={22+bw} cy={24} rx="5" ry="5.5" fill={hi} opacity="0.2"/>
      {/* Nostrils */}
      <ellipse cx={20+bw} cy="27" rx="2" ry="1.4" fill={shd3} opacity="0.4"/>
      <ellipse cx={20.5+bw} cy="26.5" rx="0.8" ry="0.5" fill={shd2} opacity="0.2"/>
      {/* Mouth */}
      <path d={`M${19+bw} 29 Q${22+bw} 30.5,${26+bw} 29`} stroke={shd2} strokeWidth="0.4" fill="none" opacity="0.2"/>
      {/* EYE — large, soulful */}
      <ellipse cx={38+bw} cy="18" rx="4.5" ry="5" fill="#080610"/>
      <ellipse cx={38+bw} cy="18" rx="3.8" ry="4.2" fill="#1C1008"/>
      <ellipse cx={38+bw} cy="17.2" rx="2.5" ry="3" fill="#2C1810" opacity="0.5"/>
      <ellipse cx={38+bw} cy="18" rx="2" ry="2.5" fill="#080610"/>
      <ellipse cx={39.5+bw} cy="16" rx="1.8" ry="2.2" fill="white" opacity="0.88"/>
      <circle cx={36.5+bw} cy="20.5" r="0.8" fill="white" opacity="0.35"/>
      {/* Eyelid */}
      <path d={`M${33.5+bw} 14 Q${38+bw} 12,${42.5+bw} 14`} stroke={shd2} strokeWidth="1" fill="none" opacity="0.3"/>
      <path d={`M${34+bw} 14.5 L${33+bw} 12.5`} stroke={shd2} strokeWidth="0.7" strokeLinecap="round" opacity="0.2"/>
      {/* Ears */}
      <path d={`M${48+bw} 14 C${46+bw} 4,${42+bw} -2,${44+bw} -4 C${46+bw} -6,${52+bw} -2,${54+bw} 8 Z`} fill={base} stroke={shd} strokeWidth="0.4"/>
      <path d={`M${49+bw} 12 C${47+bw} 6,${45+bw} 1,${46+bw} -1`} fill={hi} opacity="0.2"/>
      <path d={`M${47+bw} 8 C${46+bw} 4,${46+bw} 1,${47+bw} -1`} stroke={skinPink} strokeWidth="1.5" fill="none" opacity="0.2"/>

      {/* === MANE === */}
      {(horse.maneStyle||"natural")==="braided"?
        <g>{[{x:50+bw,y:12,r:5},{x:52+bw,y:22,r:5.5},{x:54+bw,y:32,r:5.5},{x:56+bw,y:42,r:5},{x:60+bw,y:52,r:4.5}].map((p,i)=>
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.5" opacity={1-i*0.05}/>
        )}</g>
      :(horse.maneStyle||"natural")==="cropped"?
        <path d={`M${48+bw} 10 C${52+bw} 14,${54+bw} 22,${56+bw} 30`} stroke={`url(#mn-${id})`} strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.9"/>
      :(horse.maneStyle||"natural")==="wavy"?
        <g><path d={`M${46+bw} 8 C${54+bw} 14,${48+bw} 24,${56+bw} 30 C${48+bw} 36,${54+bw} 44,${46+bw} 52 C${52+bw} 58,${48+bw} 64,${54+bw} 70`} stroke={`url(#mn-${id})`} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9"/>
        <path d={`M${44+bw} 10 C${52+bw} 16,${46+bw} 26,${54+bw} 32`} stroke={mnHi} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.25"/></g>
      :(horse.maneStyle||"natural")==="flowing"?
        <g><path d={`M${46+bw} 8 C${52+bw} 12,${56+bw} 24,${60+bw} 38 C${64+bw} 52,${68+bw} 64,${74+bw} 78`} stroke={`url(#mn-${id})`} strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.92">
          {animate&&<animate attributeName="d" values={`M${46+bw} 8 C${52+bw} 12,${56+bw} 24,${60+bw} 38 C${64+bw} 52,${68+bw} 64,${74+bw} 78;M${46+bw} 8 C${54+bw} 10,${60+bw} 22,${64+bw} 36 C${68+bw} 50,${74+bw} 62,${82+bw} 74;M${46+bw} 8 C${52+bw} 12,${56+bw} 24,${60+bw} 38 C${64+bw} 52,${68+bw} 64,${74+bw} 78`} dur="2.5s" repeatCount="indefinite"/>}
        </path>
        <path d={`M${44+bw} 10 C${50+bw} 14,${54+bw} 26,${58+bw} 40`} stroke={mnHi} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.25"/></g>
      :(horse.maneStyle||"natural")==="mohawk"?
        <path d={`M${48+bw} 8 L${44+bw} -2 L${52+bw} 6 L${48+bw} -6 L${56+bw} 4 L${52+bw} -8 L${60+bw} 2 L${58+bw} -10 L${64+bw} 0`} fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.5" opacity="0.9"/>
      :(horse.maneStyle||"natural")==="double_braid"?
        <g>{[{x:48+bw,y:10},{x:50+bw,y:20},{x:52+bw,y:30},{x:56+bw,y:40},{x:60+bw,y:50}].map((p,i)=>
          <circle key={"db"+i} cx={p.x} cy={p.y} r={4} fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.5"/>)}
        {[{x:54+bw,y:12},{x:56+bw,y:22},{x:58+bw,y:32},{x:62+bw,y:42},{x:66+bw,y:52}].map((p,i)=>
          <circle key={"db2"+i} cx={p.x} cy={p.y} r={3.5} fill={mnHi} stroke={mane} strokeWidth="0.5" opacity="0.7"/>)}</g>
      :(horse.maneStyle||"natural")==="wild"?
        <g><path d={`M${44+bw} 6 C${50+bw} 0,${40+bw} 14,${54+bw} 8 C${46+bw} 22,${58+bw} 16,${52+bw} 30 C${60+bw} 24,${54+bw} 38,${64+bw} 32`} stroke={`url(#mn-${id})`} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.9">
          {animate&&<animate attributeName="d" values={`M${44+bw} 6 C${50+bw} 0,${40+bw} 14,${54+bw} 8 C${46+bw} 22,${58+bw} 16,${52+bw} 30;M${42+bw} 8 C${48+bw} 2,${38+bw} 16,${52+bw} 10 C${44+bw} 24,${56+bw} 18,${50+bw} 32;M${44+bw} 6 C${50+bw} 0,${40+bw} 14,${54+bw} 8 C${46+bw} 22,${58+bw} 16,${52+bw} 30`} dur="2s" repeatCount="indefinite"/>}
        </path></g>
      :(horse.maneStyle||"natural")==="french_braid"?
        <g>{[0,1,2,3,4,5,6].map(i=><path key={"fb"+i} d={`M${48+bw+i*1.2} ${8+i*8} C${52+bw+i*1.2} ${10+i*8},${46+bw+i*1.2} ${14+i*8},${50+bw+i*1.2} ${16+i*8}`} stroke={i%2===0?`url(#mn-${id})`:mnHi} strokeWidth={5-i*0.3} fill="none" strokeLinecap="round" opacity={0.9-i*0.05}/>)}
        <circle cx={52+bw+7*1.2} cy={64} r={3} fill={`url(#mn-${id})`} stroke={mane} strokeWidth="0.5"/></g>
      :(horse.maneStyle||"natural")==="banded"?
        <g><path d={`M${46+bw} 8 C${51+bw} 14,${54+bw} 26,${56+bw} 38 C${58+bw} 50,${60+bw} 60,${62+bw} 68`} stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.9"/>
        {[0,1,2,3,4,5].map(i=>{const py=14+i*10;const px=48+bw+i*2.5;return <rect key={"bd"+i} x={px-5} y={py} width="10" height="2.5" rx="1" fill={mane} opacity="0.6"/>;})}</g>
      :(horse.maneStyle||"natural")==="roached"?
        <g><path d={`M${48+bw} 6 C${52+bw} 8,${54+bw} 14,${56+bw} 22 C${58+bw} 30,${60+bw} 36,${62+bw} 42`} stroke={`url(#mn-${id})`} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.85"/>
        <path d={`M${50+bw} 8 C${52+bw} 4,${54+bw} 2,${56+bw} 6`} stroke={`url(#mn-${id})`} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7"/></g>
      :(horse.maneStyle||"natural")==="liberty"?
        <g><path d={`M${46+bw} 8 C${52+bw} 4,${56+bw} 12,${50+bw} 22 C${44+bw} 32,${58+bw} 28,${54+bw} 40 C${50+bw} 52,${62+bw} 48,${58+bw} 62 C${54+bw} 76,${68+bw} 72,${64+bw} 82`} stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.92">
          {animate&&<animate attributeName="d" values={`M${46+bw} 8 C${52+bw} 4,${56+bw} 12,${50+bw} 22 C${44+bw} 32,${58+bw} 28,${54+bw} 40 C${50+bw} 52,${62+bw} 48,${58+bw} 62;M${46+bw} 8 C${54+bw} 2,${60+bw} 10,${54+bw} 20 C${48+bw} 30,${62+bw} 26,${58+bw} 38 C${54+bw} 50,${66+bw} 46,${62+bw} 58;M${46+bw} 8 C${52+bw} 4,${56+bw} 12,${50+bw} 22 C${44+bw} 32,${58+bw} 28,${54+bw} 40 C${50+bw} 52,${62+bw} 48,${58+bw} 62`} dur="2.5s" repeatCount="indefinite"/>}
        </path>
        <path d={`M${44+bw} 10 C${50+bw} 6,${54+bw} 14,${48+bw} 24`} stroke={mnHi} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.25"/></g>
      :<g>
        <path d={`M${46+bw} 8 C${51+bw} 14,${54+bw} 26,${56+bw} 38 C${58+bw} 50,${60+bw} 60,${62+bw} 70`} stroke={`url(#mn-${id})`} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.92">
          {animate&&<animate attributeName="d" values={`M${46+bw} 8 C${51+bw} 14,${54+bw} 26,${56+bw} 38 C${58+bw} 50,${60+bw} 60,${62+bw} 70;M${46+bw} 8 C${53+bw} 12,${58+bw} 24,${58+bw} 36 C${58+bw} 48,${62+bw} 58,${66+bw} 68;M${46+bw} 8 C${51+bw} 14,${54+bw} 26,${56+bw} 38 C${58+bw} 50,${60+bw} 60,${62+bw} 70`} dur="3s" repeatCount="indefinite"/>}
        </path>
        <path d={`M${44+bw} 10 C${49+bw} 16,${52+bw} 28,${54+bw} 40 C${56+bw} 52,${58+bw} 62,${60+bw} 72`} stroke={mnHi} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.25"/>
        <path d={`M${48+bw} 6 C${50+bw} 8,${52+bw} 12,${54+bw} 18`} stroke={mane} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.65"/>
      </g>}

      {/* === MARKINGS === */}
      {marking==="star"&&<circle cx={36+bw} cy="16" r="4" fill={markCol} opacity="0.8"/>}
      {marking==="stripe"&&<rect x={34+bw} y="12" width="4" height="16" rx="2" fill={markCol} opacity="0.75"/>}
      {marking==="blaze"&&<path d={`M${34+bw} 10 Q${38+bw} 12,${40+bw} 16 Q${42+bw} 22,${40+bw} 28 Q${38+bw} 30,${34+bw} 28 Q${32+bw} 22,${34+bw} 16 Z`} fill={markCol} opacity="0.75"/>}
      {marking==="bald"&&<path d={`M${30+bw} 10 Q${36+bw} 6,${42+bw} 10 Q${46+bw} 18,${44+bw} 28 Q${40+bw} 32,${32+bw} 32 Q${26+bw} 28,${26+bw} 18 Z`} fill={markCol} opacity="0.7"/>}
      {marking==="snip"&&<ellipse cx={22+bw} cy="26" rx="3" ry="2.5" fill={markCol} opacity="0.7"/>}
      {marking==="socks"&&<g>{[{x:68,y:160},{x:76,y:160},{x:122,y:162},{x:130,y:162}].map((p,i)=>
        <rect key={"sk"+i} x={p.x-4+bw} y={p.y} width="8" height="12" rx="3" fill={markCol} opacity="0.6"/>)}</g>}
      {marking==="stockings"&&<g>{[{x:68,y:144},{x:76,y:144},{x:122,y:146},{x:130,y:146}].map((p,i)=>
        <rect key={"st"+i} x={p.x-5+bw} y={p.y} width="10" height="26" rx="4" fill={markCol} opacity="0.55"/>)}</g>}
      {marking==="tobiano"&&<g opacity="0.55">
        <ellipse cx={100+bw} cy="60" rx="18" ry="14" fill={markCol}/>
        <ellipse cx={124+bw} cy="78" rx="14" ry="12" fill={markCol}/>
        <ellipse cx={88+bw} cy="94" rx="12" ry="10" fill={markCol}/>
      </g>}
      {marking==="overo"&&<g opacity="0.5">
        <ellipse cx={106+bw} cy="72" rx="16" ry="10" fill={markCol}/>
        <ellipse cx={90+bw} cy="88" rx="10" ry="8" fill={markCol}/>
      </g>}
      {marking==="blanket"&&<ellipse cx={134+bw} cy="76" rx="18" ry="18" fill={markCol} opacity="0.5"/>}
      {marking==="leopard"&&<g opacity="0.45">
        {[{x:86,y:60},{x:102,y:54},{x:118,y:64},{x:94,y:80},{x:110,y:82},{x:124,y:96},{x:88,y:96},{x:102,y:106},{x:76,y:82},{x:130,y:78}].map((d,i)=>
          <circle key={"lp"+i} cx={d.x+bw} cy={d.y} r={2.5+Math.sin(i)*0.8} fill={markCol}/>)}
      </g>}
      {marking==="roan"&&<g opacity="0.25">
        {Array.from({length:35}).map((_,i)=>{const x=70+bw+Math.sin(i*7.3)*32;const y=54+Math.cos(i*5.1)*26;
          return <circle key={"rn"+i} cx={x} cy={y} r="1.3" fill={markCol}/>;})}
      </g>}
      {marking==="dapple"&&<g opacity="0.2">
        {[{x:88,y:64},{x:104,y:58},{x:120,y:66},{x:96,y:80},{x:112,y:78},{x:84,y:94},{x:102,y:96},{x:122,y:86},{x:132,y:74}].map((d,i)=>
          <circle key={"dp"+i} cx={d.x+bw} cy={d.y} r={5+Math.sin(i)*1.5} fill={markCol}/>)}
      </g>}
      {marking==="splash"&&<g opacity="0.55">
        <path d={`M${66+bw} 100 Q${80+bw} 110,${106+bw} 108 Q${130+bw} 106,${144+bw} 100`} fill={markCol}/>
        <ellipse cx={22+bw} cy="28" rx="6" ry="5" fill={markCol}/>
      </g>}
      {marking==="frame"&&<g opacity="0.5">
        <ellipse cx={106+bw} cy="76" rx="20" ry="14" fill={markCol}/>
        <ellipse cx={84+bw} cy="88" rx="12" ry="10" fill={markCol}/>
        <ellipse cx={122+bw} cy="90" rx="10" ry="8" fill={markCol}/>
      </g>}
      {marking==="sabino"&&<g opacity="0.5">
        <ellipse cx={22+bw} cy="26" rx="5" ry="4.5" fill={markCol}/>
        {[{x:68,y:160},{x:76,y:160},{x:124,y:162},{x:132,y:162}].map((p,i)=>
          <rect key={"sb"+i} x={p.x-5+bw} y={p.y-4} width="10" height="18" rx="4" fill={markCol} opacity="0.6"/>)}
        <ellipse cx={100+bw} cy="106" rx="14" ry="6" fill={markCol} opacity="0.3"/>
      </g>}
      {marking==="ermine"&&<g opacity="0.6">
        {[{x:68,y:168},{x:76,y:168},{x:124,y:170},{x:132,y:170}].map((p,i)=>
          <g key={"er"+i}><rect x={p.x-4+bw} y={p.y} width="8" height="6" rx="3" fill={markCol}/><circle cx={p.x+bw} cy={p.y+2} r="1.5" fill={shd3}/></g>)}
      </g>}

      {/* === NEAR HIND LEG === */}
      <g>{animate&&<animateTransform attributeName="transform" type="rotate" values="-3 134 98;3 134 98;-3 134 98" dur="0.65s" repeatCount="indefinite" begin="0.15s"/>}
        <path d={`M${134+bw} 100 C${138+bw} 108,${140+bw} 114,${138+bw} 124 C${136+bw} 132,${132+bw} 140,${130+bw} 148 L${128+bw} 154 C${127+bw} 158,${126+bw} 162,${124+bw} 168 L${122+bw} 172 L${132+bw} 174 L${134+bw} 168 C${135+bw} 164,${134+bw} 158,${134+bw} 154 C${136+bw} 146,${138+bw} 138,${140+bw} 128 C${142+bw} 116,${140+bw} 106,${136+bw} 100`} fill={`url(#lg-${id})`}/>
        <path d={`M${136+bw} 140 Q${140+bw} 144,${136+bw} 150`} stroke={shd2} strokeWidth="1" fill="none" opacity="0.25"/>
        {heavy&&<ellipse cx={129+bw} cy="170" rx="7" ry="5.5" fill={mane} opacity="0.2"/>}
        <ellipse cx={127+bw} cy="173" rx="6" ry="3.5" fill={shd3}/>
        <ellipse cx={126+bw} cy="172.5" rx="3.5" ry="2" fill={shd2} opacity="0.5"/>
      </g>

      {/* === NEAR FRONT LEG === */}
      <g>{animate&&<animateTransform attributeName="transform" type="rotate" values="-4 82 104;4 82 104;-4 82 104" dur="0.6s" repeatCount="indefinite"/>}
        <path d={`M84 100 C82 108,80 120,78 130 C77 136,76 142,74 150 L72 156 C71 160,70 164,68 168 L66 172 L76 174 L78 168 C79 164,78 158,78 154 C80 146,82 138,83 130 C84 120,84 108,84 100`} fill={`url(#lg-${id})`}/>
        <path d="M80 128 Q78 132,80 136" stroke={shd2} strokeWidth="0.8" fill="none" opacity="0.2"/>
        {heavy&&<ellipse cx="71" cy="170" rx="7" ry="5.5" fill={mane} opacity="0.2"/>}
        <ellipse cx="71" cy="173" rx="6" ry="3.5" fill={shd3}/>
        <ellipse cx="70" cy="172.5" rx="3.5" ry="2" fill={shd2} opacity="0.5"/>
      </g>

      {/* Sparkles for pegasus/winged */}
      {(isPeg||isW)&&[{x:30,y:44,r:2,d:1.8},{x:50,y:20,r:1.5,d:2.2},{x:20,y:34,r:1.2,d:2.6},{x:40,y:54,r:1,d:3}].map((sp,i)=>
        <circle key={i} cx={sp.x} cy={sp.y} r={sp.r} fill={isW?"#60D0F0":"#F0D060"} opacity="0.7">
          <animate attributeName="opacity" values="0.8;0.1;0.8" dur={`${sp.d}s`} repeatCount="indefinite"/>
          <animate attributeName="r" values={`${sp.r};${sp.r*1.5};${sp.r}`} dur={`${sp.d}s`} repeatCount="indefinite"/>
        </circle>
      )}
      {horse.ascendedLineage&&<g>
        <circle cx="54" cy="-8" r="6" fill="#D4A030" opacity="0.3"/>
        <text x="54" y="-4" textAnchor="middle" fontSize="14" fill="#D4A030" opacity="0.8">{"\u2605"}</text>
      </g>}

      {/* === ACCESSORIES === */}
      {horse.horseAccessory==="flower_wreath"&&<g>
        {[{x:44+bw,y:16,c:"#E85080"},{x:50+bw,y:12,c:"#D4A030"},{x:56+bw,y:14,c:"#9B6DD7"},{x:62+bw,y:18,c:"#E85080"},{x:48+bw,y:20,c:"#B8860B"}].map((f,i)=>
          <g key={"fw"+i}><circle cx={f.x} cy={f.y} r="3.5" fill={f.c} opacity="0.85"/><circle cx={f.x} cy={f.y} r="1.5" fill="#D4A030" opacity="0.7"/></g>)}
      </g>}
      {horse.horseAccessory==="feathers"&&<g>
        <path d={`M${44+bw} 4 C${40+bw} -6,${42+bw} -14,${48+bw} -16 C${50+bw} -14,${46+bw} -6,${46+bw} 2`} fill="#D94040" opacity="0.8"/>
        <path d={`M${48+bw} 2 C${46+bw} -8,${50+bw} -16,${54+bw} -18 C${56+bw} -16,${52+bw} -8,${50+bw} 0`} fill="#D4A030" opacity="0.7"/>
      </g>}
      {horse.horseAccessory==="ribbons"&&<g>
        {[{x:52+bw,y:21,c:"#E85080"},{x:54+bw,y:34,c:"#9B6DD7"},{x:58+bw,y:48,c:"#E85080"},{x:62+bw,y:62,c:"#D4A030"}].map((r,i)=>
          <g key={"rb"+i}><circle cx={r.x} cy={r.y} r="2.5" fill={r.c}/><path d={`M${r.x} ${r.y+2.5} L${r.x-3} ${r.y+8} M${r.x} ${r.y+2.5} L${r.x+3} ${r.y+8}`} stroke={r.c} strokeWidth="1.5" strokeLinecap="round"/></g>)}
      </g>}
      {horse.horseAccessory==="armor"&&<g>
        <path d={`M${72+bw} 66 C${68+bw} 52,${76+bw} 44,${94+bw} 40 C${112+bw} 36,${128+bw} 42,${134+bw} 52 C${140+bw} 64,${136+bw} 84,${128+bw} 92 Z`} fill="none" stroke="#A0A8B0" strokeWidth="2" opacity="0.6"/>
        <path d={`M${36+bw} 18 Q${32+bw} 12,${34+bw} 8 L${42+bw} 6 Q${40+bw} 12,${38+bw} 18 Z`} fill="#A0A8B0" opacity="0.5"/>
      </g>}
      {horse.horseAccessory==="blanket_rose"&&<g>
        <rect x={84+bw} y="54" width="44" height="30" rx="4" fill="#D94040" opacity="0.3"/>
        <circle cx={106+bw} cy="69" r="5.5" fill="#E85080" opacity="0.6"/><circle cx={106+bw} cy="69" r="2.5" fill="#D4A030" opacity="0.5"/>
      </g>}
      {horse.horseAccessory==="crown"&&<g>
        <path d={`M${36+bw} 10 L${38+bw} 0 L${42+bw} 6 L${46+bw} -2 L${50+bw} 6 L${54+bw} 2 L${56+bw} 10`} fill="#D4A030" stroke="#B8960A" strokeWidth="0.6"/>
        <circle cx={46+bw} cy="2" r="2" fill="#D94040" opacity="0.7"/>
      </g>}
      {horse.horseAccessory==="necklace"&&<g>
        <path d={`M${58+bw} 34 Q${62+bw} 38,${70+bw} 40 Q${78+bw} 41,${82+bw} 38`} stroke="#D4A030" strokeWidth="1.5" fill="none"/>
        {[60,64,68,72,76,80].map((x,i)=><circle key={"nk"+i} cx={x+bw} cy={36+Math.sin(i*0.8)*2} r="2" fill={i%2===0?"#4A90D9":"#D4A030"} opacity="0.7"/>)}
      </g>}
      {horse.horseAccessory==="leg_wraps"&&<g>
        {[{x:70,y:148},{x:78,y:148},{x:124,y:150},{x:132,y:150}].map((l,i)=>
          <g key={"lw"+i}><rect x={l.x-3+bw} y={l.y} width="6" height="16" rx="2" fill="white" opacity="0.4"/>
          {[4,8,12].map(dy=><line key={dy} x1={l.x-3+bw} y1={l.y+dy} x2={l.x+3+bw} y2={l.y+dy} stroke="white" strokeWidth="0.8" opacity="0.3"/>)}</g>)}
      </g>}
      {horse.horseAccessory==="bells"&&<g>
        <path d={`M${58+bw} 34 Q${64+bw} 38,${72+bw} 40 Q${80+bw} 41,${86+bw} 38`} stroke="#D4A030" strokeWidth="1" fill="none"/>
        {[62,70,78].map((x,i)=><g key={"bl"+i}><circle cx={x+bw} cy={39+Math.sin(i)*1.5} r="3.5" fill="#D4A030" opacity="0.7"/>
          <circle cx={x+bw} cy={40.5+Math.sin(i)*1.5} r="1.2" fill="#B8960A"/>
          {animate&&<animateTransform attributeName="transform" type="rotate" values={`-3 ${x+bw} 39;3 ${x+bw} 39;-3 ${x+bw} 39`} dur="0.5s" repeatCount="indefinite" begin={`${i*0.15}s`}/>}
        </g>)}
      </g>}
      {horse.horseAccessory==="war_paint"&&<g>
        <path d={`M${30+bw} 22 L${26+bw} 18 L${34+bw} 14 L${28+bw} 26`} stroke="#D94040" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7"/>
        <path d={`M${38+bw} 28 Q${42+bw} 32,${46+bw} 28`} stroke="#D94040" strokeWidth="2" fill="none" opacity="0.6"/>
        <path d={`M${88+bw} 70 L${96+bw} 62 L${104+bw} 68`} stroke="#D94040" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5"/>
        <circle cx={82+bw} cy="76" r="4" fill="none" stroke="#D94040" strokeWidth="2" opacity="0.5"/>
      </g>}
      {horse.horseAccessory==="tail_bow"&&<g>
        <ellipse cx="162" cy="60" rx="8" ry="5" fill="#E85080" opacity="0.8"/>
        <ellipse cx="150" cy="60" rx="6" ry="4" fill="#E85080" opacity="0.7"/>
        <circle cx="156" cy="60" r="3.5" fill="#D4A030" opacity="0.7"/>
        <path d="M156 65 L150 78 M156 65 L162 78" stroke="#E85080" strokeWidth="2.5" strokeLinecap="round" opacity="0.6"/>
      </g>}
      {horse.horseAccessory==="saddle_pad"&&<g>
        <path d={`M${86+bw} 48 Q${100+bw} 42,${128+bw} 46 L${132+bw} 74 Q${110+bw} 80,${82+bw} 76 Z`} fill="#6B3FA0" opacity="0.4"/>
        <path d={`M${86+bw} 48 Q${100+bw} 42,${128+bw} 46`} stroke="#D4A030" strokeWidth="1.5" fill="none" opacity="0.6"/>
        <path d={`M${82+bw} 76 Q${110+bw} 80,${132+bw} 74`} stroke="#D4A030" strokeWidth="1.5" fill="none" opacity="0.6"/>
      </g>}
      {horse.horseAccessory==="bridle_charm"&&<g>
        <path d={`M${30+bw} 16 Q${26+bw} 22,${28+bw} 28`} stroke="#D4A030" strokeWidth="1.2" fill="none"/>
        <circle cx={28+bw} cy="30" r="4" fill="#9B6DD7" opacity="0.7"/>
        <circle cx={28+bw} cy="30" r="2" fill="#D4A030" opacity="0.6"/>
        <path d={`M${36+bw} 22 L${24+bw} 22`} stroke="#D4A030" strokeWidth="1" fill="none" opacity="0.5"/>
      </g>}
      {horse.horseAccessory==="fly_veil"&&<g>
        <path d={`M${38+bw} 4 Q${44+bw} -2,${50+bw} 0 Q${56+bw} -2,${62+bw} 4`} fill="#D4A030" opacity="0.3"/>
        <path d={`M${40+bw} 6 Q${50+bw} 0,${60+bw} 6`} stroke="#D4A030" strokeWidth="0.8" fill="none" opacity="0.5"/>
        {[42,46,50,54,58].map((x,i)=><circle key={"fv"+i} cx={x+bw} cy={4+Math.sin(i)*1.5} r="1.5" fill={i%2===0?"#D4A030":"#E85080"} opacity="0.6"/>)}
        <path d={`M${38+bw} 4 L${36+bw} 8 M${62+bw} 4 L${64+bw} 8`} stroke="#D4A030" strokeWidth="0.8" opacity="0.4"/>
      </g>}
      {horse.horseAccessory==="neck_garland"&&<g>
        <path d={`M${56+bw} 34 Q${64+bw} 40,${74+bw} 42 Q${82+bw} 43,${88+bw} 40`} stroke="#22c55e" strokeWidth="2" fill="none" opacity="0.5"/>
        {[58,64,70,76,82,86].map((x,i)=><g key={"gl"+i}>
          <circle cx={x+bw} cy={36+Math.sin(i*1.1)*3} r="3" fill={["#E85080","#D4A030","#9B6DD7","#E85080","#22c55e","#D4A030"][i]} opacity="0.7"/>
          <circle cx={x+bw} cy={36+Math.sin(i*1.1)*3} r="1.2" fill="#D4A030" opacity="0.5"/>
        </g>)}
      </g>}

      {/* Injury */}
      {horse.injured&&<g>
        <rect x="30" y="184" width="140" height="16" rx="8" fill="rgba(184,64,64,0.9)"/>
        <text x="100" y="195" textAnchor="middle" fontSize="10" fill="white" fontFamily="Georgia,serif" fontWeight="600">{horse.injuryType||"Injured"}</text>
      </g>}

      {/* Rarity badge */}
      <circle cx="178" cy="18" r="12" fill={rc2} opacity="0.2"/>
      <text x="178" y="22" textAnchor="middle" fontSize="11" fill={rc2} fontWeight="bold" opacity="0.9">{"\u2605"}</text>
    </svg>
  );
}


// ============ DRAGON SVG ============
function DragonSVG({dragon,size=80}){
  const dt=dragon.dragonData||DRAGON_TYPES[0];const tc=DRAGON_TIER_CONFIG[dragon.tier]||DRAGON_TIER_CONFIG.shard;
  if(dragon.tier==="shard")return(<svg width={size} height={size} viewBox="0 0 80 80"><polygon points="40,8 52,35 75,35 56,52 64,78 40,62 16,78 24,52 5,35 28,35" fill={dt.color} opacity="0.6"/><polygon points="40,16 48,33 65,33 52,46 58,68 40,56 22,68 28,46 15,33 32,33" fill={dt.color} opacity="0.3"/><text x="40" y="44" textAnchor="middle" fontSize="14" fill="white" fontFamily="sans-serif">S</text></svg>);
  return(
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs><radialGradient id={`dg-${dragon.id}`} cx="40%" cy="35%" r="60%"><stop offset="0%" stopColor={dt.color}/><stop offset="100%" stopColor={darken(dt.color,40)}/></radialGradient></defs>
      <ellipse cx="50" cy="55" rx="22" ry="18" fill={`url(#dg-${dragon.id})`}/>
      <ellipse cx="50" cy="55" rx="14" ry="10" fill={dt.color} opacity="0.3"/>
      <path d="M35 45 Q38 28 45 25" stroke={`url(#dg-${dragon.id})`} strokeWidth="8" fill="none" strokeLinecap="round"/>
      <ellipse cx="42" cy="24" rx="8" ry="6" fill={dt.color}/>
      <ellipse cx="39" cy="22" rx="1.5" ry="1.5" fill="#FFD040"/>
      <path d="M35 22 L30 18" stroke={dt.color} strokeWidth="2" fill="none"/>
      <path d="M35 25 L28 24" stroke={dt.color} strokeWidth="1.5" fill="none"/>
      <path d="M30 48 Q15 30 20 45 Q10 35 25 50 Z" fill={dt.color} opacity="0.7"><animateTransform attributeName="transform" type="rotate" values="-4 30 48;4 30 48;-4 30 48" dur="2s" repeatCount="indefinite"/></path>
      <path d="M70 48 Q85 30 80 45 Q90 35 75 50 Z" fill={dt.color} opacity="0.7"><animateTransform attributeName="transform" type="rotate" values="4 70 48;-4 70 48;4 70 48" dur="2s" repeatCount="indefinite"/></path>
      <path d="M68 60 Q82 58 78 70 Q85 75 70 72" stroke={dt.color} strokeWidth="3" fill="none" strokeLinecap="round"/>
      <line x1="38" y1="72" x2="36" y2="82" stroke={dt.color} strokeWidth="3" strokeLinecap="round"/>
      <line x1="48" y1="72" x2="46" y2="82" stroke={dt.color} strokeWidth="3" strokeLinecap="round"/>
      <line x1="55" y1="72" x2="57" y2="82" stroke={dt.color} strokeWidth="3" strokeLinecap="round"/>
      <line x1="63" y1="70" x2="65" y2="80" stroke={dt.color} strokeWidth="3" strokeLinecap="round"/>
      <text x="50" y="96" textAnchor="middle" fontSize="8" fill={tc.color} fontFamily="sans-serif" fontWeight="bold">{tc.label}</text>
    </svg>
  );
}

function RarityStars({rarity,size=14}){const c=RARITY_CONFIG[rarity];return c?<span style={{display:"inline-flex",gap:1}}>{Array.from({length:c.stars}).map((_,i)=><span key={i} style={{color:c.color,fontSize:size}}>{"\u2605"}</span>)}</span>:null;}
function StatBar({label,value,max=100,color="#4A90D9"}){return(<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}><span style={{width:80,fontSize:10.5,color:"#8a7a68",textTransform:"uppercase",letterSpacing:0.8,fontFamily:"monospace"}}>{label}</span><div style={{flex:1,height:7,background:"rgba(60,55,90,0.35)",borderRadius:4,overflow:"hidden"}}><div style={{width:`${(value/max)*100}%`,height:"100%",borderRadius:4,transition:"width 0.5s",background:value>80?"linear-gradient(90deg,#2A9D5C,#34D058)":value>50?`linear-gradient(90deg,${color},${color}CC)`:"linear-gradient(90deg,#D94040,#E85050)"}}/></div><span style={{width:26,fontSize:11,color:"#3a2e1c",textAlign:"right",fontFamily:"monospace",fontWeight:600}}>{value}</span></div>);}
function EnergyBar({current,max}){return(<div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:10,color:"#8a7a68"}}>{"\u26A1"}</span><div style={{flex:1,height:6,background:"rgba(60,55,90,0.35)",borderRadius:3,overflow:"hidden"}}><div style={{width:`${max>0?(current/max)*100:0}%`,height:"100%",borderRadius:3,background:"linear-gradient(90deg,#D4A030,#E8C040)"}}/></div><span style={{fontSize:10,color:"#8a7a68"}}>{current}/{max}</span></div>);}

function DragonFlyMiniGame({game,setGame,onEnd}){
  const [state,setState]=React.useState({y:50,vy:0,t:0,rings:0,gems:0,items:[],over:false,started:false,timeLeft:30});
  const raf=React.useRef(null);
  const stateRef=React.useRef(state);stateRef.current=state;
  const dragonColor=game.dragon.dragonData?.color||"#D94040";
  const flap=()=>{if(stateRef.current.over)return;setState(s=>({...s,started:true,vy:-2.2}));};
  React.useEffect(()=>{
    let last=performance.now();let acc=0;let spawn=0;let secAcc=0;
    const loop=(now)=>{
      const dt=Math.min(50,now-last);last=now;
      setState(s=>{
        if(s.over||!s.started)return s;
        let y=s.y+s.vy;let vy=s.vy+0.12*(dt/16);
        let items=s.items.map(it=>({...it,x:it.x-1.6*(dt/16)})).filter(it=>it.x>-10);
        spawn+=dt;
        if(spawn>900){spawn=0;const ry=20+Math.random()*55;items.push({x:105,y:ry,type:Math.random()<0.4?"gem":"ring",hit:false});}
        let rings=s.rings,gems=s.gems;
        items.forEach(it=>{if(!it.hit&&it.x<14&&it.x>2&&Math.abs(it.y-y)<11){it.hit=true;if(it.type==="gem")gems+=2;else rings+=1;}});
        items=items.filter(it=>!it.hit);
        secAcc+=dt;let tl=s.timeLeft;if(secAcc>=1000){secAcc-=1000;tl=s.timeLeft-1;}
        if(y>96||y<2||tl<=0){return{...s,y:Math.max(2,Math.min(96,y)),vy,items,rings,gems,over:true,timeLeft:Math.max(0,tl)};}
        return{...s,y,vy,items,rings,gems,timeLeft:tl};
      });
      raf.current=requestAnimationFrame(loop);
    };
    raf.current=requestAnimationFrame(loop);
    return()=>cancelAnimationFrame(raf.current);
  },[]);
  React.useEffect(()=>{if(state.over&&state.started){const tm=setTimeout(()=>onEnd(state.rings,state.gems),50);return()=>clearTimeout(tm);}},[state.over]);
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:12,fontWeight:700}}>
      <span style={{color:"#4A90D9"}}>🔵 Rings: {state.rings}</span>
      <span style={{color:"#9B6DD7"}}>💎 {state.gems}</span>
      <span style={{color:"#D94040"}}>⏱️ {state.timeLeft}s</span>
    </div>
    <div onClick={flap} onTouchStart={(e)=>{e.preventDefault();flap();}} style={{position:"relative",width:"100%",height:300,borderRadius:16,overflow:"hidden",cursor:"pointer",background:"linear-gradient(180deg,#7ec0ee,#bce0f5 60%,#e8f4d4)",userSelect:"none"}}>
      {/* clouds */}
      <div style={{position:"absolute",top:"15%",left:"20%",fontSize:30,opacity:0.7}}>☁️</div>
      <div style={{position:"absolute",top:"60%",left:"70%",fontSize:24,opacity:0.6}}>☁️</div>
      {/* items */}
      {state.items.map((it,i)=><div key={i} style={{position:"absolute",left:`${it.x}%`,top:`${it.y}%`,transform:"translate(-50%,-50%)",fontSize:it.type==="gem"?20:26}}>{it.type==="gem"?"\uD83D\uDC8E":"\u2B55"}</div>)}
      {/* dragon */}
      <div style={{position:"absolute",left:"10%",top:`${state.y}%`,transform:`translate(-50%,-50%) rotate(${Math.max(-25,Math.min(35,state.vy*8))}deg)`}}>
        <DragonSVG dragon={game.dragon} size={48}/>
      </div>
      {!state.started&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"rgba(0,0,0,0.25)",color:"white",fontWeight:700}}>
        <div style={{fontSize:16}}>Tap to flap!</div><div style={{fontSize:11,marginTop:4}}>Fly through ⭕ rings & grab 💎 gems</div>
      </div>}
      {state.over&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",background:"rgba(0,0,0,0.45)",color:"white",fontWeight:700}}>
        <div style={{fontSize:18}}>🌟 Flight Complete!</div>
        <div style={{fontSize:12,marginTop:6}}>Rings: {state.rings} · Gems: {state.gems}</div>
      </div>}
    </div>
    <div style={{display:"flex",gap:6,marginTop:8}}>
      <button onClick={flap} disabled={state.over} style={{flex:1,padding:"12px",borderRadius:12,border:"none",background:state.over?"#bbb":dragonColor,color:"white",fontWeight:700,fontSize:13,cursor:state.over?"default":"pointer",fontFamily:"inherit"}}>🦅 FLAP</button>
      <button onClick={()=>setGame(null)} style={{padding:"12px 18px",borderRadius:12,border:"none",background:"rgba(120,105,85,0.6)",color:"white",fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>Exit</button>
    </div>
  </div>;
}



// ============ 3D RIDE VIEW (THREE.JS) ============
function AvatarSVG({avatar,bootStyles,darkenFn}){
  const canvasRef=React.useRef(null);
  const skin=avatar.skin;const outfit=avatar.outfit;const hc=avatar.hairColor;
  const bc=(bootStyles.find(b=>b.id===avatar.boots)||bootStyles[0]).color;
  const eyeColor=avatar.eyes;const es=avatar.eyeShape;
  const expr=avatar.expression;const hairStyle=avatar.hair;const hat=avatar.hat;

  React.useEffect(()=>{
    const c=canvasRef.current;if(!c)return;const ctx=c.getContext("2d");
    const W=200,H=280;c.width=W*2;c.height=H*2;ctx.scale(2,2);
    ctx.clearRect(0,0,W,H);

    const hex2rgb=h=>{try{const r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return[r,g,b];}catch(e){return[128,128,128];}};
    const rgb2hex=(r,g,b)=>"#"+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,"0")).join("");
    const dk=(hex,amt)=>{const[r,g,b]=hex2rgb(hex);return rgb2hex(r-amt,g-amt,b-amt);};
    const lt=(hex,amt)=>{const[r,g,b]=hex2rgb(hex);return rgb2hex(r+amt,g+amt,b+amt);};
    const sd=dk(skin,20);const sl=lt(skin,15);const od=dk(outfit,30);const ol=lt(outfit,12);
    const hd=dk(hc,25);const hl=lt(hc,35);const bd=dk(bc,25);const bl=lt(bc,15);

    const ell=(x,y,rx,ry,fill,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,Math.PI*2);ctx.fill();ctx.restore();};
    const rr=(x,y,w,h2,r2,fill,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h2,r2);ctx.fill();ctx.restore();};

    // Ground shadow
    ell(100,272,40,5,"rgba(0,0,0,0.12)");

    // === LEGS ===
    [[74,82,70,86],[118,128,122,136]].forEach(([l1,l2,b1,b2])=>{
      ctx.fillStyle=outfit;ctx.beginPath();ctx.moveTo(l1,180);ctx.quadraticCurveTo(l1-1,214,b1,248);ctx.lineTo(b2,248);ctx.quadraticCurveTo(l2+1,214,l2,180);ctx.closePath();ctx.fill();
      ctx.fillStyle=od;ctx.globalAlpha=0.1;ctx.fill();ctx.globalAlpha=1;
    });

    // === BOOTS ===
    [[66,90],[118,142]].forEach(([lx,rx])=>{
      const bgrd=ctx.createLinearGradient(lx,244,lx,270);bgrd.addColorStop(0,bl);bgrd.addColorStop(1,bd);
      ctx.fillStyle=bgrd;ctx.beginPath();ctx.moveTo(lx,244);ctx.quadraticCurveTo(lx-3,258,lx+2,268);ctx.lineTo(rx-2,268);ctx.quadraticCurveTo(rx+3,258,rx,244);ctx.closePath();ctx.fill();
      rr(lx-1,265,rx-lx+2,4,2,dk(bc,30));
      rr(lx,264,8,5,1.5,dk(bc,35));
      ctx.strokeStyle=dk(bc,15);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(lx+1,246);ctx.quadraticCurveTo((lx+rx)/2,243,rx-1,246);ctx.stroke();
      rr((lx+rx)/2-3,249,6,3.5,1.5,dk(bc,10));rr((lx+rx)/2-1.5,249.5,3,2.5,"#D4A030",0.5);
    });

    // === BELT ===
    rr(62,174,76,8,3,od);rr(93,173,14,10,3,"#C8A820");ell(100,178,3.5,2.5,"#D4A030",0.8);

    // === TORSO ===
    ctx.fillStyle=outfit;ctx.beginPath();ctx.moveTo(90,100);ctx.quadraticCurveTo(100,97,110,100);ctx.quadraticCurveTo(138,112,142,124);ctx.lineTo(143,175);ctx.lineTo(57,175);ctx.lineTo(58,124);ctx.quadraticCurveTo(62,112,90,100);ctx.closePath();ctx.fill();
    const tg=ctx.createLinearGradient(57,100,143,175);tg.addColorStop(0,ol);tg.addColorStop(0.5,"transparent");tg.addColorStop(1,od);
    ctx.fillStyle=tg;ctx.globalAlpha=0.18;ctx.fill();ctx.globalAlpha=1;
    // V-neck
    ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(86,102);ctx.lineTo(100,117);ctx.lineTo(114,102);ctx.quadraticCurveTo(107,98,100,97);ctx.quadraticCurveTo(93,98,86,102);ctx.closePath();ctx.fill();
    ctx.strokeStyle=od;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(86,102);ctx.lineTo(100,117);ctx.lineTo(114,102);ctx.stroke();
    // Buttons
    for(let y=126;y<=168;y+=10){ell(100,y,2,2,od,0.3);}
    // Seam
    ctx.strokeStyle=od;ctx.lineWidth=0.5;ctx.globalAlpha=0.1;ctx.beginPath();ctx.moveTo(100,120);ctx.lineTo(100,174);ctx.stroke();ctx.globalAlpha=1;

    // === ARMS + HANDS ===
    [[66,40,-1],[134,160,1]].forEach(([sx,ex,dir])=>{
      ctx.strokeStyle=outfit;ctx.lineWidth=20;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(sx,110);ctx.quadraticCurveTo(sx+dir*-18,132,ex,168);ctx.stroke();
      ctx.strokeStyle=od;ctx.lineWidth=20;ctx.globalAlpha=0.08;ctx.beginPath();ctx.moveTo(sx,110);ctx.quadraticCurveTo(sx+dir*-18,132,ex,168);ctx.stroke();ctx.globalAlpha=1;
      ell(ex,168,10,3.5,od,0.45);
      // Hand
      const hx=ex+dir*-2;
      ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(hx-7*dir,168);ctx.quadraticCurveTo(hx-9*dir,174,hx-7*dir,182);ctx.quadraticCurveTo(hx-3*dir,186,hx+1*dir,186);ctx.quadraticCurveTo(hx+7*dir,184,hx+9*dir,176);ctx.quadraticCurveTo(hx+9*dir,170,hx+5*dir,168);ctx.closePath();ctx.fill();
      ctx.strokeStyle=sd;ctx.lineWidth=0.4;ctx.globalAlpha=0.2;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(hx+(-3+i*3)*dir,185);ctx.lineTo(hx+(-3+i*3)*dir,181);ctx.stroke();}
      ctx.globalAlpha=1;
    });

    // === NECK ===
    rr(89,84,22,18,8,skin);ell(100,86,14,3,sd,0.06);

    // === HEAD ===
    ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(66,42);ctx.quadraticCurveTo(66,12,100,6);ctx.quadraticCurveTo(134,12,134,42);ctx.quadraticCurveTo(134,64,124,76);ctx.quadraticCurveTo(116,84,100,88);ctx.quadraticCurveTo(84,84,76,76);ctx.quadraticCurveTo(66,64,66,42);ctx.closePath();ctx.fill();
    const fg=ctx.createRadialGradient(100,40,5,100,50,50);fg.addColorStop(0,sl);fg.addColorStop(0.5,"transparent");fg.addColorStop(1,sd);
    ctx.fillStyle=fg;ctx.globalAlpha=0.12;ctx.fill();ctx.globalAlpha=1;
    // Ears
    ell(64,50,5,8,skin);ell(64,50,3,5,sd,0.08);
    ell(136,50,5,8,skin);ell(136,50,3,5,sd,0.08);

    // === NOSE ===
    ctx.strokeStyle=sd;ctx.lineWidth=0.8;ctx.globalAlpha=0.18;
    ctx.beginPath();ctx.moveTo(99,52);ctx.quadraticCurveTo(100,58,100,64);ctx.stroke();
    ctx.beginPath();ctx.moveTo(97,66);ctx.quadraticCurveTo(95,67.5,94,66);ctx.stroke();
    ctx.beginPath();ctx.moveTo(103,66);ctx.quadraticCurveTo(105,67.5,106,66);ctx.stroke();
    ctx.globalAlpha=1;

    // === EYEBROWS ===
    const byy=expr==="determined"?37:expr==="serious"?38:39;const brc=expr==="determined"?-5:-3;
    ctx.strokeStyle=hc;ctx.lineWidth=expr==="determined"?2.5:2;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(76,byy);ctx.quadraticCurveTo(83,byy+brc,90,byy+1);ctx.stroke();
    ctx.beginPath();ctx.moveTo(110,byy+1);ctx.quadraticCurveTo(117,byy+brc,124,byy);ctx.stroke();

    // === EYES ===
    const ew2=es==="wide"?8.5:es==="narrow"?5.5:es==="almond"?7.5:6.5;
    const eh2=es==="wide"?7:es==="narrow"?4.5:es==="almond"?5.5:6;
    const drawEye=(cx,cy,wk)=>{
      if(wk){ctx.strokeStyle=dk(eyeColor,10);ctx.lineWidth=2.5;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(cx-ew2,cy);ctx.quadraticCurveTo(cx,cy-5,cx+ew2,cy);ctx.stroke();return;}
      // White
      ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(cx,cy,ew2+1,eh2+0.5,0,0,Math.PI*2);ctx.fill();
      // Iris gradient
      const ir=ew2*0.6;const ig=ctx.createRadialGradient(cx,cy+0.5,ir*0.15,cx,cy+0.5,ir);
      ig.addColorStop(0,"#080610");ig.addColorStop(0.38,"#080610");ig.addColorStop(0.39,dk(eyeColor,15));ig.addColorStop(0.65,eyeColor);ig.addColorStop(0.9,lt(eyeColor,15));ig.addColorStop(1,dk(eyeColor,10));
      ctx.fillStyle=ig;ctx.beginPath();ctx.arc(cx,cy+0.5,ir,0,Math.PI*2);ctx.fill();
      // Iris edge
      ctx.strokeStyle=dk(eyeColor,25);ctx.lineWidth=0.4;ctx.globalAlpha=0.25;ctx.beginPath();ctx.arc(cx,cy+0.5,ir*0.88,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
      // Highlights
      ctx.fillStyle="#fff";ctx.globalAlpha=0.9;ctx.beginPath();ctx.ellipse(cx+2,cy-2,2.5,3,-0.3,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=0.45;ctx.beginPath();ctx.arc(cx-2,cy+2.5,1.2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      // Upper lid
      ctx.strokeStyle="#1a1018";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-ew2-1,cy-eh2*0.2);ctx.quadraticCurveTo(cx,cy-eh2-2,cx+ew2+1,cy-eh2*0.2);ctx.stroke();
      // Lashes
      ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx-ew2-1,cy-eh2*0.2);ctx.lineTo(cx-ew2-3,cy-eh2-2);ctx.stroke();
      ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(cx+ew2,cy-eh2*0.3);ctx.lineTo(cx+ew2+2,cy-eh2-1);ctx.stroke();
      // Crease
      ctx.strokeStyle=sd;ctx.lineWidth=0.4;ctx.globalAlpha=0.08;ctx.beginPath();ctx.moveTo(cx-ew2,cy-eh2-1);ctx.quadraticCurveTo(cx,cy-eh2-4,cx+ew2,cy-eh2-1);ctx.stroke();ctx.globalAlpha=1;
    };
    drawEye(84,48,false);drawEye(116,48,expr==="wink");

    // Blush
    if(expr==="smile"||expr==="blush"||expr==="grin"){
      [76,124].forEach(bx=>{const bg=ctx.createRadialGradient(bx,60,0,bx,60,10);bg.addColorStop(0,"rgba(220,100,100,0.16)");bg.addColorStop(1,"transparent");ctx.fillStyle=bg;ctx.fillRect(bx-12,48,24,24);});
    }

    // === MOUTH ===
    ctx.strokeStyle="#8a5a4a";ctx.lineCap="round";
    if(expr==="smile"||expr==="blush"||expr==="wink"){ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(92,73);ctx.quadraticCurveTo(100,79,108,73);ctx.stroke();}
    else if(expr==="grin"){ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(89,72);ctx.quadraticCurveTo(100,80,111,72);ctx.stroke();ctx.fillStyle="#fff";ctx.globalAlpha=0.8;ctx.beginPath();ctx.moveTo(90,72);ctx.quadraticCurveTo(100,80,110,72);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
    else if(expr==="serious"){ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(93,75);ctx.lineTo(107,75);ctx.stroke();}
    else if(expr==="determined"){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(93,75);ctx.quadraticCurveTo(100,72,107,75);ctx.stroke();}

    // === HAIR ===
    const drawTop=(ext)=>{const e=ext?4:0;ctx.fillStyle=hc;ctx.beginPath();ctx.moveTo(64-e,44);ctx.quadraticCurveTo(64-e,8-e,100,2-e);ctx.quadraticCurveTo(136+e,8-e,136+e,44);ctx.quadraticCurveTo(130,20,100,14);ctx.quadraticCurveTo(70,20,64-e,44);ctx.closePath();ctx.fill();ctx.strokeStyle=hl;ctx.lineWidth=2;ctx.globalAlpha=0.2;ctx.beginPath();ctx.moveTo(78,12-e);ctx.quadraticCurveTo(96,6-e,114,10-e);ctx.stroke();ctx.globalAlpha=1;};
    const drawSide=(sx,dir,len)=>{ctx.strokeStyle=hc;ctx.lineWidth=16;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(sx,44);ctx.quadraticCurveTo(sx+dir*-10,44+len*0.5,sx+dir*-4,44+len);ctx.stroke();ctx.strokeStyle=hl;ctx.lineWidth=2.5;ctx.globalAlpha=0.18;ctx.beginPath();ctx.moveTo(sx+dir*2,46);ctx.quadraticCurveTo(sx+dir*-8,44+len*0.45,sx+dir*-2,44+len-8);ctx.stroke();ctx.globalAlpha=1;};

    if(hairStyle==="short"){drawTop(false);}
    else if(hairStyle==="long"){drawTop(false);drawSide(62,-1,92);drawSide(138,1,92);}
    else if(hairStyle==="wavy"){drawTop(false);[[62,-1],[138,1]].forEach(([sx,dir])=>{ctx.strokeStyle=hc;ctx.lineWidth=16;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(sx,44);ctx.bezierCurveTo(sx+dir*-12,62,sx+dir*4,82,sx+dir*-8,118);ctx.stroke();ctx.strokeStyle=hl;ctx.lineWidth=2.5;ctx.globalAlpha=0.18;ctx.beginPath();ctx.moveTo(sx+dir*2,46);ctx.bezierCurveTo(sx+dir*-10,64,sx+dir*6,84,sx+dir*-6,114);ctx.stroke();ctx.globalAlpha=1;});}
    else if(hairStyle==="ponytail"){drawTop(false);ell(128,24,5,4,hc);ell(128,24,3.5,2.5,"#D4A030",0.6);ctx.strokeStyle=hc;ctx.lineWidth=14;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(128,24);ctx.quadraticCurveTo(152,36,146,80);ctx.quadraticCurveTo(144,100,140,118);ctx.stroke();ctx.strokeStyle=hl;ctx.lineWidth=2.5;ctx.globalAlpha=0.2;ctx.beginPath();ctx.moveTo(130,28);ctx.quadraticCurveTo(148,40,144,76);ctx.stroke();ctx.globalAlpha=1;}
    else if(hairStyle==="braided"){drawTop(false);ctx.strokeStyle=hc;ctx.lineWidth=13;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(76,36);ctx.quadraticCurveTo(72,70,72,104);ctx.stroke();for(let i=0;i<8;i++){const y=38+i*8.5;const lr=i%2===0;ell(74+(lr?-2:2),y,6.5,4,lr?hc:hd,0.85);}ell(72,112,4,3,"#D4A030",0.7);}
    else if(hairStyle==="bun"){drawTop(false);ell(100,4,16,14,hc);ell(100,2,10,8,hd,0.15);ell(96,0,4,5,hl,0.12);}
    else if(hairStyle==="messy"){drawTop(true);[[62,14,52,-2,7],[134,12,146,-4,7],[90,6,84,-10,5.5],[112,8,120,-6,5],[76,10,68,-2,4],[124,10,132,0,4]].forEach(([x1,y1,x2,y2,w])=>{ctx.strokeStyle=hc;ctx.lineWidth=w;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();});}
    else if(hairStyle==="curly"){ctx.fillStyle=hc;ctx.beginPath();ctx.moveTo(52,48);ctx.quadraticCurveTo(50,4,100,-2);ctx.quadraticCurveTo(150,4,148,48);ctx.closePath();ctx.fill();[[56,18,12],[70,10,11],[86,6,12],[102,4,11],[118,8,12],[132,14,11],[144,22,10],[62,32,8],[78,24,8],[94,20,8],[110,22,8],[126,28,8],[140,36,8]].forEach(([x,y,r])=>{ell(x,y,r,r,hc);ell(x-1,y-1,r*0.35,r*0.35,hl,0.1);});}
    else if(hairStyle==="pigtails"){drawTop(false);ell(72,30,5,3.5,hc);ell(72,30,3.5,2.5,"#D4A030",0.55);ell(128,30,5,3.5,hc);ell(128,30,3.5,2.5,"#D4A030",0.55);[[72,34,48,50,52,92,54,112],[128,34,152,50,148,92,146,112]].forEach(([x1,y1,cx,cy,cx2,cy2,ex,ey])=>{ctx.strokeStyle=hc;ctx.lineWidth=14;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(cx,cy,cx2,cy2);ctx.quadraticCurveTo(cx2-1,ey-8,ex,ey);ctx.stroke();ell(ex,ey+2,8,8,hc);});ctx.strokeStyle=hl;ctx.lineWidth=2.5;ctx.globalAlpha=0.18;ctx.beginPath();ctx.moveTo(70,38);ctx.quadraticCurveTo(50,54,54,90);ctx.stroke();ctx.beginPath();ctx.moveTo(130,38);ctx.quadraticCurveTo(150,54,146,90);ctx.stroke();ctx.globalAlpha=1;}
    else if(hairStyle==="spiky"){ctx.fillStyle=hc;ctx.globalAlpha=0.6;ctx.beginPath();ctx.moveTo(64,40);ctx.quadraticCurveTo(66,18,100,10);ctx.quadraticCurveTo(134,18,136,40);ctx.closePath();ctx.fill();ctx.globalAlpha=1;[[66,38,74,0,82,28],[80,26,88,-10,96,22],[94,20,100,-14,106,20],[104,22,112,-10,120,26],[118,28,126,0,134,38]].forEach(([x1,y1,x2,y2,x3,y3])=>{ctx.fillStyle=hc;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();});}
    else if(hairStyle==="buzz"){drawTop(false);ctx.globalAlpha=0.25;for(let i=0;i<45;i++){const x=72+(i%9)*7+Math.sin(i)*1.5;const y=18+Math.floor(i/9)*6;if(x>66&&x<134&&y>12&&y<44)ell(x,y,0.7,0.7,hc);}ctx.globalAlpha=1;}
    else if(hairStyle==="mohawk"){ctx.fillStyle=hc;ctx.globalAlpha=0.1;ctx.beginPath();ctx.moveTo(67,46);ctx.quadraticCurveTo(69,20,100,14);ctx.quadraticCurveTo(131,20,133,46);ctx.closePath();ctx.fill();ctx.globalAlpha=1;[[88,14,86,-10,8],[94,12,93,-16,9],[100,10,100,-18,10],[106,12,107,-16,9],[112,14,114,-10,8]].forEach(([x1,y1,x2,y2,w])=>{ctx.strokeStyle=hc;ctx.lineWidth=w;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();});}

    // === HATS ===
    if(hat==="cowboy"){ell(100,18,48,9,"#8B6B4A");ctx.fillStyle="#8B6B4A";ctx.beginPath();ctx.moveTo(66,2);ctx.quadraticCurveTo(68,-10,100,-12);ctx.quadraticCurveTo(132,-10,134,2);ctx.lineTo(134,18);ctx.lineTo(66,18);ctx.closePath();ctx.fill();rr(68,11,64,5,2,dk("#8B6B4A",20));}
    else if(hat==="tiara"){ctx.fillStyle="#D4A030";ctx.beginPath();ctx.moveTo(72,18);ctx.lineTo(78,0);ctx.lineTo(86,14);ctx.lineTo(92,-6);ctx.lineTo(100,10);ctx.lineTo(108,-6);ctx.lineTo(114,14);ctx.lineTo(122,0);ctx.lineTo(128,18);ctx.closePath();ctx.fill();ell(100,-4,3,3,"#4A90D9",0.8);}
    else if(hat==="flower_crown"){ctx.strokeStyle="#22c55e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(66,16);ctx.quadraticCurveTo(100,8,134,16);ctx.stroke();[[68,"#E85080"],[80,"#D4A030"],[92,"#9B6DD7"],[104,"#E85080"],[116,"#22c55e"],[128,"#D4A030"]].forEach(([x,c])=>{ell(x,13,7,7,c);ell(x,13,2.8,2.8,"rgba(255,255,255,0.2)");});}
    else if(hat==="glasses"){ctx.strokeStyle="#6a5a42";ctx.lineWidth=2;ctx.strokeRect(72,42,19,13);ctx.strokeRect(109,42,19,13);ctx.beginPath();ctx.moveTo(91,48);ctx.lineTo(109,48);ctx.moveTo(72,48);ctx.lineTo(64,46);ctx.moveTo(128,48);ctx.lineTo(136,46);ctx.stroke();}
    else if(hat==="sunglasses"){rr(70,41,22,14,6,"rgba(10,8,16,0.9)");rr(108,41,22,14,6,"rgba(10,8,16,0.9)");ctx.strokeStyle="#B0A080";ctx.lineWidth=1.8;ctx.strokeRect(70,41,22,14);ctx.strokeRect(108,41,22,14);ctx.beginPath();ctx.moveTo(92,48);ctx.lineTo(108,48);ctx.stroke();}
    else if(hat==="cap"){ctx.fillStyle="#3B6B8A";ctx.beginPath();ctx.moveTo(68,10);ctx.quadraticCurveTo(70,-2,100,-6);ctx.quadraticCurveTo(120,-4,130,6);ctx.lineTo(130,20);ctx.lineTo(68,20);ctx.closePath();ctx.fill();ell(88,22,32,5,"#3B6B8A");}
    else if(hat==="beret"){ell(86,12,28,15,"#D94040");ell(88,0,3.5,3.5,dk("#D94040",15));}
    else if(hat==="ribbon"){ell(134,28,11,7,"#E85080");ell(148,28,8,5.5,"#E85080",0.8);ell(141,28,5,5,dk("#E85080",15));}
    else if(hat==="bow"){ell(76,18,13,7.5,"#E85080");ell(56,18,10,6,"#E85080",0.85);ell(66,18,5.5,5.5,dk("#E85080",18));}
    else if(hat==="helmet"){ctx.fillStyle="#2a2a3e";ctx.beginPath();ctx.moveTo(62,42);ctx.quadraticCurveTo(64,2,100,-4);ctx.quadraticCurveTo(136,2,138,42);ctx.closePath();ctx.fill();rr(60,36,80,5,2.5,"#4a4a5e");}
    else if(hat==="top_hat"){ctx.fillStyle="#1A1018";ctx.beginPath();ctx.moveTo(72,-14);ctx.quadraticCurveTo(74,-24,100,-26);ctx.quadraticCurveTo(126,-24,128,-14);ctx.lineTo(128,20);ctx.lineTo(72,20);ctx.closePath();ctx.fill();ell(100,20,34,7,"#1A1018");rr(74,10,52,5,2,"#D4A030");}
    else if(hat==="headband"){rr(62,26,76,7,3.5,outfit);}
    else if(hat==="bandana"){ctx.fillStyle="#D94040";ctx.beginPath();ctx.moveTo(64,32);ctx.quadraticCurveTo(68,20,100,16);ctx.quadraticCurveTo(132,20,136,32);ctx.closePath();ctx.fill();ctx.strokeStyle="#D94040";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(64,32);ctx.lineTo(52,48);ctx.moveTo(136,32);ctx.lineTo(148,48);ctx.stroke();}
    else if(hat==="backwards_cap"){ctx.fillStyle="#D4A030";ctx.beginPath();ctx.moveTo(70,12);ctx.quadraticCurveTo(72,0,100,-4);ctx.quadraticCurveTo(128,0,130,12);ctx.lineTo(130,22);ctx.lineTo(70,22);ctx.closePath();ctx.fill();}

  },[avatar,bootStyles,darkenFn]);
  return <canvas ref={canvasRef} style={{width:200,height:280,imageRendering:"auto"}}/>;
}

// ===== REAL 3D HORSE MODEL =====
// "Horse" from Quaternius' Lowpoly Animated Farm Animal Pack — CC0 public domain (free for any use, no credit required).
// Source: https://opengameart.org/content/lowpoly-animated-farm-animal-pack (also used in the official three.js game tutorial).
// Packed into this file because the game can't download files while it runs.
const HORSE_MODEL_DATA={"src":"Horse by Quaternius (CC0 public domain) - opengameart.org/content/lowpoly-animated-farm-animal-pack","pos":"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","nrm":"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","ji":"FwIPAAIXDxgCFw8ADxcNAg8XDQIXDxgCAhcPGA8XDRAPFw0QFw8YEBcPGAIPFxAADxcQABcYDxAXDxgQFw8QABcPGBAYFBcAGBcUABcYDxAYFBcAFBgVCRgXFAAUFRgAFw8YAhgXFAAYAhcJFw8YEAIXDxgYAhcJAgkYChcPGAICFw8AAgkYCgIYCQMCFw8YDxcQAA8XDRAPEBcADQAAABcCDwAXAAAADxcNAg0AAAANDgAADQAAABAPFw0XDxAADxcQABAPFwAQDxEAEA8XDRAPDQAQDxcAEA8XABAAAAANAAAADQAAAA0QAAAUFRgAFBUAABQYFQkUFQAAFBUAAA8XDQINDgAADQ4AAA0AAAAQDw0AEA8XDRAXAAAYFxQAGAkUABgCFwkUGBUJGAIXCQkCGAACCRgKGAkUAAIJGAoCCRgDAhgJAwkCGAAQDQAADQ8XAA0AAAAPFw0QEAAAAA0QAAAQAAAAEA0AAA8QAAANAAAADwAAABAAAAAPEAAAEAAAAA8QAAAQAAAADwAAAA0AAAAXAAAADQAAABQYFQkUCRUYGAkUABQVAAAJFAMACQMUBAkDFAIJFAMAFRQWABUUFgAUFQkKFRQWABQVCQoUFRYJCRQVFhUUFgAVFBYAFRQWABUUFgAVFhQACRQVFhQVFgkUCQMVFBUWCRQVFgkWFBUAFBUWCRYVFAAVFBYAFhUAABUUFgAWFQAAFRYUABYVAAAVFBYAFhUAABUUFgAWFRQAFBUWCRYVAAAWFBUAFhUAABYUAAAWFRQAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVFAAWFQAAFhUAABYVAAAWFQAAFhUAABYAAAAWFQAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABAXAAAPFw0QEA0AAA8QFwAPFwcCBwgAAAcIAAAHDxcADRAAABANAAAQDQAADQAAAA0QAAAQDQAAEA0AABANAAAQFwAAEAAAABAXAAAQDQAAEA8NAA0PFwAPFw0QDxcNAg8XDRANDgAADxcNAg0OAAANDxcADQ4AAA0AAAANAAAADQ4AAA0PFwANDgAADQAAAA0AAAANDgAADQ4AAA0OAAANAAAADQ4AAA0OAAAODQAADgAAAA4AAAAODQAADQ4AAA0OAAAODQAADQ4AAA0OAAAODQAADQ4AAA4NAAAODQAADQ4AAA4AAAAODQAADgAAAA4NAAAODQAADgAAAA4AAAAODQAADg0AAA4AAAAOAAAADg0AAA4AAAAOGwAADhsAAA4AAAAPEBcAEA8XDQ8XEAAOAAAADhsAAA4bAAAOAAAADgAAAA4bAAAOGwAADgAAAA4bAAAOAAAADhsAAA4AAAAOGwAADhsAAA4bAAAOGwAADhsAABsOAAAOGwAADhsAAA4bAAAbDgAAGw4AAA4bAAAbDgAADhsAAA4bAAAOGwAAGAkUAAoJAAAJAhgACRgUAAkCGAAJAwIAAgkYAwkDAAAJGBQACgkAAAoJAAAJFBgVCgkAABQJFRgJFAMACRQYFRgJFAAJFBgVCRgUABQJFRgLCgAACgsAAAsKAAAKCwAACwoAAAsKAAALAAAACwoAAAsAAAALCgAACwoAAAsKAAALCgAACwoAAAsKAAALAAAACwAAAAsKAAALCgAACxoAAAsAAAALCgAACwoAAAsaAAALGgAACwAAAAsaAAALCgAACwAAAAsAAAALAAAACxoAAAsaAAALAAAACwAAABoLAAALGgAACxoAAAsaAAAaCwAAGgsAAAsaAAAaCwAACwAAAAsaAAALGgAAEBcAABAPFw0PEBcACgAAAAkDAAAKCwkACRQDAAoJAAAKAAAACgsAAAoJAAAJAhgACgsAAAoLCQAKCQAACQIYAAoLCQAJAwAACgAAAAkUAwAKAAAACgkAAAoLAAALCgAACwoAAA8QAAAQDw0AEAAAABAPEQAQDxEAFgAAABYVAAAWAAAAFgAAABYAAAAWAAAAFgAAABYVAAAWFQAAFgAAABYAAAAWAAAAFhUAABYUAAAWAAAAFgAAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYAAAAWAAAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAUFRgAGBQXABQVGAACFw8YFwIPAAIXDwAPFwcCFw8YAg8XBwICFw8YDxcHEBcPGBAPFwcQFw8YAg8XEAAXGA8QDxcQABcPGBAXDxAAGBQXABcPGBAYFxQAFxgPEBQYFQQYFBcAGBcUABQVGAAYFxQAFw8YAhgXAgAXDxgQGBcCAAIXDxgCAxgEFw8YAgIDGAQCFw8AAhgJAwIXDxgPFwcQDxAXBw8XBxAPFxAAFwIPAAcAAAAXAAAADxcHAgcIAAAHAAAABwAAABcPEAAQDxcADxcQABAPFwAQDxcAEA8AABAPBwAQDxcAEA8XAAcAAAAPBxAABwAAAAcPEAAUFQAAFBUYABQYFQQUFQAAFBUAAAcIAAAPFwcCBwgAAAcAAAAQDwcAEA8HFxAPFwAYFAMAGBcUABgXAgAUGBUEAwIYCRgXAgACAxgEGBQDAAIJGAMCAxgEAhgJAwMCGAkHDxcABw8QAAcAAAAPFwcQBw8QAA8QBwAPBxAADxAHAAcAAAAPEAAADwAAAA8HEAAPBxAADxAAAA8QAAAPEAcABwAAAA8AAAAXAAAABwAAABQDFRgUGBUEGBQDABQVAAAJAxQEAwkUAAkDFAIDCRQAFRQWABUUFgAUFQMWFRQWABQVFgMUFQMWAxQVCRUUFgAVFBYAFRQWABUUFgAVFhQAFBUWCQMUFQkUCQMVFBUWAxYUFQAUFRYDFBUWCRYVFAAWFQAAFRQWABUUFgAWFQAAFhUAABUWFAAVFBYAFhUAABYVFAAVFBYAFBUWAxYVAAAWFQAAFhQVABYUAAAWFRQAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFRQAFhUAABYVAAAWFQAAFhUAABYAAAAWFQAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAAA8XBxAQDwcXBw8QAA8QFwcHDxAABw8QAA8QBwAHAAAABw8QAAcPEAAHDxAAEA8HFw8QBwAQDwcXDxAHAA8QBwAQDwcADxcHEAcPFwAPFwcCDxcHEAcIAAAHCAAABwAAAAcPFwAHCAAABwgAAAcAAAAHAAAABwgAAAcIAAAHCAAABwAAAAcIAAAHAAAABwAAAAcAAAAHAAAABwgAAAgHAAAIAAAACAAAAAgHAAAHCAAACAcAAAcIAAAHCAAACAcAAAcIAAAHCAAACAcAAAgHAAAHCAAACAcAAAgAAAAIAAAACAcAAAgHAAAIAAAACAAAAAgHAAAIAAAACAcAAAgAAAAIBwAACAAAAAgAAAAIGQAACAAAAA8QFwcPFxAAEA8XAAgZAAAIAAAACBkAAAgAAAAIAAAACBkAAAgZAAAIAAAACAAAAAgZAAAIAAAACAAAAAgZAAAIGQAAGQgAAAgAAAAZCAAACBkAABkIAAAIGQAACBkAABkIAAAIGQAACBkAAAgAAAAIGQAACBkAAAgZAAAEAwAAGBQDAAMCGAkDGBQACQMCAAMCGAkCCRgDAwkAAAQDAAADGBQABAMAABQDGBUUAxUYBAMAAAMJFAAUAxgVFAMYFRgUAwADGBQAFAMVGAQFAAAFBAAABQQAAAQFAAAFBAAABQAAAAUEAAAFBAAABQQAAAUAAAAFBAAABQQAAAUEAAAFBAAABQQAAAUAAAAFAAAABQQAAAUBAAAFBAAABQAAAAUEAAAFAAAABQEAAAUBAAAFBAAABQQAAAUBAAAFAAAABQAAAAUAAAAFAQAABQEAAAUAAAABBQAABQAAAAUBAAAFAQAABQEAAAEFAAABBQAABQEAAAUAAAABBQAABQEAAAUBAAAQDwcXDxAXBxAPFwADCQAABAAAAAQFAwADCRQABAAAAAQDAAAEBQAABAMAAAQFAAADAhgJBAUDAAQDAAADAhgJAwkAAAQFAwADCRQABAAAAAQAAAAEAwAABAUAAAUEAAAFBAAAEA8HAA8QAAAPEAcAEA8RABAPAAAWAAAAFgAAABYVAAAWAAAAFgAAABYAAAAWAAAAFhUAABYAAAAWFQAAFgAAABYVAAAWAAAAFgAAABYUAAAWAAAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWAAAAFhUAABYAAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABYVAAAWFQAAFhUAABQVGAANDgAADg0AAA4NAAAODQAADQ4AAA4NAAANDgAADg0AAA4NAAANDgAABwgAAAgHAAAIBwAACAcAAAgHAAAHCAAABwgAAAgHAAAIBwAABwgAAA8QFwAPFw0QDxcNEAoLCQALCgAACwoAAAoLAAAKCwAACgsAAAsKAAAKAAAACwoAAAsKAAAKCwAACgsAAAoAAAAKCwAACgAAAAQFAAAEBQAABQQAAAQAAAAFBAAABAUAAAUEAAAEAAAABAUAAAQFAAAEAAAABAUAAAUEAAAFBAAABAUDAA0AAAANAAAADQ4AAA0AAAAUCQMVAwkUAAkDFAQDFBUJFRQWABQVAAAUFQAAFRQWAAMUFQkUAxUYAwkUABQVAxYUFQMWFBUAABQDFRgVFBYACRQDABQJAxUJAxQECRQVFhQVAAAVFBYAFBUAABUUFgAUCRUYCRQVFgkUAwAUFQkKFBUAABQVCQoUCRUYFRQWAAMJFAAEAAAAAwkUAAQFAwAEBQAABQQAAAQAAAAJAxQCAwkAAAkDAgADCRQACRQDAAkUAwAKAAAACgsAAAoLCQALCgAACgAAAAkDAAAJAxQCCQMCAAkUAwAQEQAAEA8RABARAAAQDxEAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABsOAAAbDgAAGw4AABsOAAAbAAAAGw4AABsOAAAbDgAAGw4AABsOAAAbAAAAGw4AABsOAAAbAAAAGw4AABsOAAAbDgAAGw4AABsOAAAbDgAAGgAAABoLAAAaCwAAGgAAABoLAAAaCwAAGgsAABoAAAAaCwAAGgAAABoLAAAaAAAAGgsAABoLAAAaCwAAGgsAABoLAAAaCwAAGgsAABoLAAAREAAAEBEAABEQAAAQAAAAEAAAABAPEQAQEQAAEA8XABEQAAAQEQAAERAAABARAAAREAAAERAAABETEAAREAAAERMQABEQAAAREwAAERAAABMAAAATEQAAEwAAABMREAATEQAAExEQABMAAAARExAAEwAAABMAAAATAAAAExEAABMAAAATAAAACxoAABoLAAAaCwAACxoAAAsaAAAaCwAAGgsAABoLAAAaCwAAGgAAABoLAAAaCwAAGgAAAAsaAAAaCwAAGgsAAA4bAAAbDgAAGw4AAA4bAAAOGwAAGw4AABsOAAAbDgAAGw4AABsOAAAbDgAAGw4AABsOAAAOGwAAGw4AABsOAAAVFAAAFRQWABUUAAAVFBYAFRQAABUUFgAUFQAAFRQWABQVGAAUFQAAFBUYABUUAAAVFAAAFBUAABQVAAAVFAAAFRYUABYVAAAVFhQAFhUAABUWFAAWFQAAFRYUABYVAAAUFRgAFRQAABQVGAAVFAAAFRQAABYVAAAWFQAAFhUAABQVGAAUFRgAFBUYABYVAAAWFQAAFhUAABYVAAAUFRgAFBUYABQVGAAQDxEAEBEAABARAAAQDwAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABYAAAAWAAAAFgAAABkIAAAZCAAAGQgAABkIAAAZCAAAGQgAABkIAAAZAAAAGQgAABkAAAAZCAAAGQgAABkAAAAZCAAAGQgAABkIAAAZCAAAGQgAABkIAAAZCAAAAQUAAAEAAAABBQAAAQUAAAEAAAABBQAAAQUAAAEFAAABBQAAAQUAAAEAAAABBQAAAQUAAAEFAAABBQAAAQUAAAEFAAABBQAAAQUAAAEFAAAQEQAAERAAABEQAAAQAAAAEA8AABAAAAAQEQAAEA8XABARAAAREAAAERAAABARAAAREAAAERAAABETEAAREAAAERAAABETEAAREwAAERAAABMRAAATAAAAEwAAABMREAATERAAExEAABMAAAARExAAEwAAABMAAAATAAAAExEAABMAAAATAAAABQEAAAEFAAABBQAABQEAAAEFAAAFAQAAAQUAAAEFAAABBQAAAQUAAAEFAAABBQAABQEAAAEFAAABBQAAAQUAABkIAAAZCAAAGQgAAAgZAAAZCAAAGQgAABkIAAAZCAAACBkAABkIAAAZCAAAGQgAAAgZAAAZCAAAGQgAAAgZAAAVFBYAFRQAABUUAAAVFBYAFRQWABUUAAAUFQAAFRQWABQVAAAUFRgAFBUYABUUAAAUFQAAFRQAABQVAAAVFAAAFhUAABUWFAAVFhQAFhUAABYVAAAVFhQAFRYUABYVAAAVFAAAFBUYABQVGAAVFAAAFRQAABYVAAAWFQAAFhUAABQVGAAUFRgAFBUYABYVAAAWFQAAFhUAABYVAAAUFRgAERMQABETEAATERAAERAAABETAAATERAAExEAABETEAARExAAERMQABMREAAREAAAExEQABETAAATEQAAERMQABUWFAAVFBYAFRQWABUWFAAVFhQAFRQWABUUFgAVFhQAFRQWABUWFAAVFBYAFRYUABUUFgAVFhQAFRQWABUWFAA=","jw":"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","reg":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQE=","idx":"AAABAAIAAAADAAEABAAFAAYABwAFAAQACAAJAAoACwAJAAgADAANAA4ADAAPAA0AEAARABIAEwARABAAFAAVABYAFwAVABQAGAAZABoAGwAZABgAHAAdAB4AHwAdABwAIAAhACIAIAAjACEAJAAlACYAJwAoACkAKgAoACcAKwAsAC0ALgAvADAAMQAvAC4AMgAzADQANQAzADIANQA2ADMANwA4ADkANwA6ADgAOwA8AD0APgA8ADsAPgA/ADwAQABBAEIAQABDAEEARABFAEYARwBIAEkARwBKAEgASwBMAE0ASwBOAEwATwBQAFEATwBSAFAAUwBUAFUAUwBWAFQAVwBYAFkAVwBaAFgAWwBcAF0AWwBeAFwAXwBgAGEAXwBiAGAAYwBkAGUAZgBkAGMAZwBoAGkAZwBqAGgAawBsAG0AbgBsAGsAbwBwAHEAbwByAHAAcwB0AHUAdgB0AHMAdwB4AHkAegB4AHcAewB8AH0AfgB8AHsAfwCAAIEAggCAAH8AgwCEAIUAgwCGAIQAhwCIAIkAigCIAIcAiwCMAI0AjgCMAIsAjwCQAJEAjwCSAJAAkwCUAJUAlgCUAJMAlgCXAJQAmACZAJoAmACbAJkAmACcAJsAnQCeAJ8AoACeAJ0AoQCiAKMApACiAKEApQCmAKcAqACpAKoAqACrAKkArACtAK4ArACvAK0AsACxALIAsACzALEAtAC1ALYAtwC4ALkAugC7ALwAvQC+AL8AwAC+AL0AwQDCAMMAxADCAMEAxQDGAMcAyADGAMUAyQDKAMsAzADNAM4AzwDNAMwA0ADRANIA0ADTANEA1ADVANYA1wDYANkA1wDaANgA2wDcAN0A3gDfAOAA4QDiAOMA4QDkAOIA5QDmAOcA6ADmAOUA6QDqAOsA6QDsAOoA7QDuAO8A7QDwAO4A8QDyAPMA8QD0APIA9QD2APcA+AD5APoA+AD7APkA/AD9AP4A/AD/AP0AAAEBAQIBAwEBAQABBAEFAQYBBAEHAQUBCAEJAQoBCAELAQkBDAENAQ4BDAEPAQ0BEAERARIBEwERARABFAEVARYBFAEXARUBGAEZARoBGAEbARkBHAEdAR4BHAEfAR0BIAEhASIBIwEhASABJAElASYBJAEnASUBKAEpASoBKwEpASgBLAEtAS4BLwEwATEBLwEyATABMwE0ATUBNgE3ATgBNgE5ATcBOgE7ATwBOgE9ATsBPgE/AUABPgFBAT8BQgFDAUQBRQFDAUIBRgFHAUgBRgFJAUcBSgFLAUwBSgFNAUsBTgFPAVABTgFRAU8BUgFTAVQBVQFTAVIBVgFXAVgBWQFaAVsBXAFaAVkBXQFeAV8BXQFgAV4BYQFiAWMBYQFkAWIBZQFmAWcBaAFpAWoBawFpAWgBbAFtAW4BbwFwAXEBcgFwAW8BcwFwAXIBdAF1AXYBdwF4AXkBdwF6AXgBewF8AX0BfgF/AYABgQGCAYMBhAGCAYEBhQGGAYcBiAGGAYUBiQGKAYsBjAGKAYkBjQGOAY8BkAGOAY0BkQGSAZMBlAGSAZEBlQGWAZcBmAGWAZUBmQGaAZsBnAGaAZkBnQGeAZ8BnQGgAZ4BoQGiAaMBpAGlAaYBpwGlAaQBqAGpAaoBqwGpAagBrAGtAa4BrwGtAawBsAGxAbIBswG0AbUBswG2AbQBtgG3AbQBuAG5AboBuwG8Ab0BuwG+AbwBvwHAAcEBvwHCAcABwwHEAcUBwwHGAcQBxwHIAckBxwHKAcgBywHMAc0BywHOAcwBzwHQAdEBzwHSAdAB0wHUAdUB1gHXAdgB2QHaAdsB3AHaAdkB3QHeAd8B3QHgAd4B4QHiAeMB4QHkAeIB5QHmAecB6AHmAeUB6QHqAesB6QHsAeoB7QHuAe8B7QHwAe4B8QHyAfMB8QH0AfIB9QH2AfcB9QH4AfYB+QH6AfsB/AH6AfkB/QH+Af8BAAL+Af0BAQICAgMCAQIEAgICBQIGAgcCCAIJAgoCCAILAgkCDAINAg4CDAIPAg0CEAIPAgwCEQISAhMCFAISAhECFQIWAhcCFQIYAhYCGQIYAhUCGgIbAhwCHQIbAhoCHgIfAiACIQIiAiMCJAIiAiECJQImAicCKAImAiUCKQIqAisCLAIqAikCLQIuAi8CMAIuAi0CMQIyAjMCNAIyAjECNQI2AjcCOAI2AjUCOQI6AjsCPAI6AjkCPQI+Aj8CPQJAAj4CQQJCAkMCRAJCAkECRQJGAkcCRQJIAkYCSQJKAksCTAJKAkkCTQJOAk8CTQJQAk4CUQJSAlMCUQJUAlICVQJWAlcCVQJYAlYCWQJaAlsCWQJcAloCXQJeAl8CYAJeAl0CYQJiAmMCYQJkAmICZQJmAmcCZQJoAmYCaQJqAmsCbAJqAmkCbQJuAm8CbQJwAm4CcQJwAm0CcgJzAnQCdQJzAnICdgJzAnUCdwJ4AnkCdwJ6AngCewJ8An0CewJ+AnwCfwKAAoECggKDAoQChQKDAoIChgKHAogCiQKHAoYCigKLAowCjQKOAo8CkAKRApICkwKUApUCkwKWApQClwKYApkClwKaApgCmwKcAp0CngKfAqACngKhAp8CogKjAqQCogKlAqMCpgKnAqgCpgKpAqcCqgKrAqwCrQKuAq8CrQKwAq4CsQKyArMCtAK1ArYCtwK4ArkCtwK6ArgCuwK8Ar0CuwK+ArwCvwLAAsECvwLCAsACwwLEAsUCxgLEAsMCxwLIAskCxwLKAsgCywLMAs0CzgLPAtAC0QLPAs4C0gLTAtQC0gLVAtMC1gLXAtgC1gLZAtcC2gLbAtwC2gLdAtsC3gLfAuAC4QLfAt4C4gLjAuQC4gLlAuMC5gLnAugC5gLpAucC6gLrAuwC7QLrAuoC7gLvAvAC8QLvAu4C8gLzAvQC9QLzAvIC9gL3AvgC9gL5AvcC+gL7AvwC/QL7AvoC/gL/AgAD/gIBA/8CAgMDAwQDBQMGAwcDBQMIAwYDCQMKAwsDDAMNAw4DDAMPAw0DEAMRAxIDEwMRAxADFAMVAxYDFAMXAxUDGAMZAxoDGAMbAxkDHAMdAx4DHAMfAx0DIAMhAyIDIwMhAyADJAMlAyYDJAMnAyUDKAMpAyoDKAMrAykDLAMtAy4DLwMwAzEDLwMyAzADMwM0AzUDNgM0AzMDNwM4AzkDOgM4AzcDOwM8Az0DPgM/A0ADPgNBAz8DQgNDA0QDRQNGA0cDRQNIA0YDRQNJA0gDSgNLA0wDTQNOA08DUANOA00DUQNSA1MDVANVA1YDVwNYA1kDVwNaA1gDWwNcA10DWwNeA1wDXwNgA2EDXwNiA2ADYwNkA2UDYwNmA2QDZwNoA2kDZwNqA2gDawNsA20DawNuA2wDbwNwA3EDbwNyA3ADcwN0A3UDdgN0A3MDdwN4A3kDegN7A3wDegN9A3sDfgN/A4ADfgOBA38DggODA4QDggOFA4MDhgOHA4gDiQOKA4sDjAONA4kDjQOKA4kDjgOPA5ADkQOSA5MDlAOSA5EDlQOWA5cDmAOWA5UDmQOaA5sDnAOaA5kDnQOeA58DoAOeA50DoQOiA6MDpAOiA6EDpQOmA6cDqAOmA6UDqQOqA6sDrAPYAdcBrQOuA68DsAOxA7IDswO0A7UDswO2A7QDtwO4A7kDugO7A7wDvQO+A78DvQPAA74DwQPCA8MDxAPFA8YDxAPHA8UDyAPJA8oDyAPLA8kDzAPNA84DzwPQA9ED0gPQA88D0wPUA9UD1gPUA9MD1wPYA9kD2gPbA9wD2gPdA9sD3gPfA+AD3gPhA98D4gPjA+QD5QPjA+ID5gPnA+gD5gPpA+cD6gPrA+wD6gPtA+sD7gPvA/AD8QPvA+4D8gPzA/QD9QPzA/ID9gP3A/gD+QP3A/YD+gP7A/wD/QP7A/oD/gP/AwAE/gMBBP8DAgQDBAQEAgQFBAMEBgQHBAgECQQKBAsECQQMBAoEDQQOBA8EDQQQBA4EEQQSBBMEFAQVBBYEFwQVBBQEGAQZBBoEGwQZBBgEHAQdBB4EHAQfBB0EIAQhBCIEIwQhBCAEJAQlBCYEJwQlBCQEKAQpBCoEKwQpBCgELAQtBC4ELAQvBC0EMAQxBDIEMwQ0BDUENgQ3BDgEOQQ6BDsEPAQ6BDkEPQQ+BD8EPQRABD4EQQRCBEMEQQREBEIERQRGBEcERQRIBEYESQRKBEsESQRMBEoETQROBE8EUAROBE0EUQRSBFMEUQRUBFIEVQRWBFcEVQRYBFYEWQRaBFsEWQRcBFoEXQReBF8EXQRgBF4EYQRiBGMEYQRkBGIEZQRmBGcEZQRoBGYEaQRqBGsEaQRsBGoEbQRuBG8EcARuBG0EcQRyBHMEdARyBHEEdQR2BHcEeAR2BHUEeQR6BHsEfAR6BHkEfQR+BH8EgASBBIIEgwSEBIUEgwSGBIQEhwSIBIkEhwSKBIgEiwSMBI0EiwSOBIwEjwSQBJEEkgSQBI8EkwSUBJUEkwSWBJQElwSYBJkElwSaBJgEmwScBJ0EmwSeBJwEnwSgBKEEogSgBJ8EowSkBKUEpgSkBKMEpwSoBKkEqgSoBKcEqwSsBK0ErgSsBKsErwSwBLEErwSyBLAEswS0BLUEtgS0BLMEtwS4BLkEugS4BLcEuwS8BL0EvgS8BLsEvgS/BLwEwATBBMIEwwTEBMUExgTHBMgExgTJBMcEygTLBMwEzQTOBM8E0ATOBM0E0QTSBNME0QTUBNIE1QTWBNcE1QTYBNYE2QTaBNsE2QTcBNoE3QTeBN8E4ATeBN0E4QTiBOME5ATlBOYE5wToBOkE6gTrBOwE6gTtBOsE7gTvBPAE7gTxBO8E8gTzBPQE8gT1BPME9gT3BPgE+QT3BPYE+gT7BPwE+gT9BPsE/gT/BAAF/gQBBf8EAgUDBQQFAgUFBQMFBgUHBQgFBgUJBQcFCgULBQwFDQULBQoFDgUPBRAFDgURBQ8FEgUTBRQFFQUTBRIFFgUXBRgFGQUXBRYFGgUbBRwFHQUbBRoFHgUfBSAFHgUhBR8FIgUjBSQFIgUlBSMFJgUnBSgFJgUpBScFKgUrBSwFKgUtBSsFLgUvBTAFMQUyBTMFNAU1BTYFNAU3BTUFOAU5BToFOwU5BTgFPAU9BT4FPAU/BT0FQAVBBUIFQAVDBUEFRAVFBUYFRAVHBUUFSAVJBUoFSwVJBUgFTAVNBU4FTAVPBU0FUAVRBVIFUAVTBVEFVAVVBVYFVAVXBVUFWAVZBVoFWAVbBVkFXAVdBV4FXAVfBV0FYAVhBWIFYwVhBWAFZAVlBWYFZAVnBWUFaAVpBWoFaAVrBWkFbAVtBW4FbAVvBW0FcAVvBWwFcQVyBXMFdAV1BXYFdwV4BXkFegV4BXcFewXMBMsEfAV9BX4FfAV/BX0FgAWBBYIFgAWDBYEFhAWFBYYFhwWFBYQFiAWJBYoFiwWJBYgFjAWNBY4FjAWPBY0FkAWRBZIFkAWTBZEFlAWVBZYFlwWVBZQFmAWZBZoFmwWZBZgF","nodes":[{"n":"FrontFootR","p":27,"b":1,"t":[-0.91177,0.1,1.92702],"r":[0.707107,-1e-06,-1e-06,0.707107]},{"n":"FrontLowLegR","p":2,"b":1,"t":[-0.0,1.48046,0.0],"r":[0.132365,-0.018816,0.002513,0.991019],"s":[1,1.0,1]},{"n":"FrontUpLegR","p":3,"b":1,"t":[0.0,0.60256,0.0],"r":[0.705675,-0.70346,-0.04497,0.071724],"s":[1,1.0,1]},{"n":"FrontLegR","p":23,"b":1,"t":[-0.32468,0.838,1.87309],"r":[-0.0,-0.0,0.707107,0.707107]},{"n":"BackLowLegR","p":5,"b":1,"t":[0.0,1.08744,0.0],"r":[-0.359364,0.018058,0.006956,0.932997],"s":[1,1.0,1.0]},{"n":"BackUpLegR","p":6,"b":1,"t":[0.0,0.46958,-0.0],"r":[-0.676996,0.668589,-0.204148,0.230193],"s":[1,1.0,1.0]},{"n":"BackLegR","p":23,"b":1,"t":[-0.32468,0.838,-2.17853],"r":[-0.0,-0.0,0.707107,0.707107],"s":[1.0,1.0,1]},{"n":"FrontLowLegL","p":8,"b":1,"t":[0.0,1.48046,-0.0],"r":[0.132207,0.051827,-0.006922,0.989842],"s":[1.0,1.0,1.0]},{"n":"FrontUpLegL","p":9,"b":1,"t":[-0.0,0.60256,0.0],"r":[-0.021431,-0.095124,0.706782,0.700679],"s":[1,1.0,1]},{"n":"FrontLegL","p":23,"b":1,"t":[0.26305,0.838,1.87309],"r":[0.707107,0.707107,-0.0,-0.0]},{"n":"BackLowLegL","p":11,"b":1,"t":[-0.0,1.08744,0.0],"r":[-0.359415,-0.008868,-0.003416,0.933129]},{"n":"BackUpLegL","p":12,"b":1,"t":[0.0,0.46958,0.0],"r":[0.210806,0.223596,0.674952,0.670824]},{"n":"BackLegL","p":23,"b":1,"t":[0.26305,0.838,-2.17853],"r":[0.707107,0.707107,-0.0,-0.0]},{"n":"Tail4","p":14,"b":1,"t":[-0.0,0.69933,0.0],"r":[0.03904,0.0,0.0,0.999238],"s":[1,1.0,1.0]},{"n":"Tail3","p":15,"b":1,"t":[-0.0,0.87788,-0.0],"r":[-0.0,0.989195,-0.146608,0.0],"s":[1,1.0,1]},{"n":"Tail2","p":16,"b":1,"t":[0.0,0.83752,0.0],"r":[-0.616558,0.0,-0.0,0.78731]},{"n":"Tail1","p":17,"b":1,"t":[0.01117,0.04446,-1.11152],"r":[-0.99267,-0.0,-0.0,0.120855],"s":[1,1,1.0]},{"n":"Back","p":23,"b":1,"t":[-0.03228,1.40741,-2.40228],"r":[0.601064,-0.021428,0.028489,0.798405]},{"n":"Head","p":19,"b":1,"t":[-0.0,1.35733,0.0],"r":[-0.624537,-0.197814,0.166608,0.736929],"s":[1,1.0,1]},{"n":"Neck","p":20,"b":1,"t":[0.0,1.31372,0.0],"r":[-0.088685,-0.022489,-0.017818,0.995646],"s":[1.0,1.0,1.0]},{"n":"Shoulders","p":23,"b":1,"t":[-0.07365,1.80772,1.85199],"r":[-0.008421,-0.959734,-0.279442,0.027427],"s":[1,1.0,1.0]},{"n":"Torso","p":22,"b":1,"t":[0.0,1.46717,0.0],"r":[0.053752,0.000762,-0.013527,0.998462],"s":[1.0,1.0,1.0]},{"n":"Hips","p":23,"b":1,"t":[-0.03228,1.68982,-1.4742],"r":[3e-06,0.694421,0.719569,3e-06]},{"n":"Body","p":27,"b":1,"t":[0.00538,2.30208,-0.01735]},{"n":"BackFootR","p":27,"b":1,"t":[-0.83586,0.1,-2.60472],"r":[0.707107,-1e-06,-1e-06,0.707107]},{"n":"FrontFootL","p":27,"b":1,"t":[0.86089,0.1,1.92702],"r":[0.707107,-1e-06,-1e-06,0.707107]},{"n":"BackFootL","p":27,"b":1,"t":[0.78499,0.1,-2.60472],"r":[0.707107,-1e-06,-1e-06,0.707107]},{"n":"root","p":29,"b":1},{"n":"Horse","p":29,"b":0},{"n":"Armature","p":-1,"b":0}],"mesh":28,"joints":[27,0,23,3,2,1,6,5,4,9,8,7,12,11,10,17,16,15,14,13,20,19,18,22,21,24,25,26],"ibm":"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","times":["AAAAAJ/NKj0xmao9AAAAPmizKj6YTFU+AACAPrRZlT5Mpqo+AADAPrRZ1T5Mpuo+AAAAP9qsCj8mUxU/AAAgP9qsKj8mUzU/AABAP9qsSj8mU1U/AABgP9qsaj8mU3U/AACAP21WhT+TqYo/AACQP21WlT+TqZo/AACgP21WpT+Tqao/AACwP21WtT+Tqbo/AADAPw==","AAAAAJ/NKj0xmao9AAAAPmizKj6YTFU+AACAPrRZlT5Mpqo+AADAPrRZ1T5Mpuo+AAAAP9qsCj8mUxU/AAAgP9qsKj8mUzU/AABAP9qsSj8mU1U/AABgP9qsaj8mU3U/AACAP21WhT+TqYo/AACQP21WlT+TqZo/AACgP21WpT+Tqao/AACwP21WtT+Tqbo/AADAP21WxT+Tqco/AADQP21W1T+Tqdo/AADgP21W5T+Tqeo/AADwP21W9T+Tqfo/AAAAQA==","AAAAAJ/NKj0xmao9AAAAPmizKj6YTFU+AACAPrRZlT5Mpqo+AADAPrRZ1T5Mpuo+AAAAP9qsCj8mUxU/AAAgP9qsKj8mUzU/AABAP9qsSj8mU1U/AABgP9qsaj8mU3U/AACAP21WhT+TqYo/AACQP21WlT+TqZo/AACgP21WpT+Tqao/AACwP21WtT+Tqbo/AADAP21WxT+Tqco/AADQP21W1T+Tqdo/AADgP21W5T+Tqeo/AADwP21W9T+Tqfo/AAAAQDarAkDKVAVAAAAIQDarCkDKVA1AAAAQQDarEkDKVBVAAAAYQDarGkDKVB1AAAAgQDarIkDKVCVAAAAoQDarKkA=","AAAAAJ/NKj0xmao9AAAAPmizKj6YTFU+AACAPrRZlT5Mpqo+AADAPrRZ1T5Mpuo+AAAAP9qsCj8mUxU/AAAgP9qsKj8mUzU/AABAP9qsSj8mU1U/AABgP9qsaj8mU3U/AACAP21WhT+TqYo/AACQP21WlT+TqZo/AACgP21WpT+Tqao/AACwP21WtT+Tqbo/AADAP21WxT+Tqco/AADQP21W1T+Tqdo/AADgP21W5T+Tqeo/AADwP21W9T+Tqfo/AAAAQDarAkDKVAVAAAAIQDarCkDKVA1AAAAQQDarEkDKVBVAAAAYQDarGkDKVB1AAAAgQDarIkDKVCVAAAAoQDarKkDKVC1AAAAwQDarMkDKVDVAAAA4QDarOkDKVD1AAABAQDarQkDKVEVAAABIQDarSkDKVE1AAABQQDarUkDKVFVAAABYQDarWkDKVF1AAABgQDarYkDKVGVAAABoQDarakDKVG1AAABwQDarckDKVHVAAAB4QDarekDKVH1AAACAQJtVgUBlqoJAAACEQJtVhUBlqoZAAACIQJtViUBlqopAAACMQJtVjUBlqo5AAACQQJtVkUBlqpJAAACUQJtVlUBlqpZAAACYQJtVmUBlqppAAACcQJtVnUBlqp5AAACgQJtVoUBlqqJAAACkQJtVpUBlqqZAAACoQJtVqUBlqqpAAACsQJtVrUBlqq5AAACwQJtVsUBlqrJAAAC0QJtVtUBlqrZAAAC4QJtVuUBlqrpAAAC8QJtVvUBlqr5AAADAQJtVwUBlqsJAAADEQJtVxUBlqsZAAADIQA=="],"clips":[{"name":"Jump","d":1.5,"k":[{"n":"FrontFootR","p":"position","t":0,"v":"wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv83MzD2XqPY/wmlpv89rTD5zSwNAwmlpv8Ec/T7rHBtAwmlpv1GDcT/QCkBAwmlpv7bzuT85KGtAwmlpv4Nu8z8PnIlAwmlpvx2UDEAcX5hAwmlpv0n0EkAuHKBAwmlpvz5cEEAawKNAwmlpv/3ZB0DkSaZAwmlpvwZk8z/LnKdAwmlpv0jE0D9nCqhAwmlpv9OfrT8FF6hAwmlpv9FXgD9VE6hAwmlpv0SLFD9386dAwmlpv+6xpD4NpqdAwmlpv+ONTD6FzqVAwmlpv2nGAj5lwqBAwmlpv4mY0j0Ec5lAwmlpv83MzD1L5ZFAwmlpv83MzD3vG4pAwmlpv83MzD32KIFAwmlpv83MzD37y25Awmlpv83MzD3nHVtAwmlpv83MzD2GyUhAwmlpv83MzD3hlzhAwmlpv83MzD3JWShAwmlpv83MzD1TBRdAwmlpv83MzD1H5gdAwmlpv83MzD1LsPw/wmlpv83MzD2XqPY/"},{"n":"FrontFootR","p":"quaternion","t":0,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1P5bnMT8AAACAAAAAgPkUOD9vRyg/AAAAgAAAAIDu60A/+IgYPwAAAIAAAACA9pdNP4BlBT8AAACAAAAAgKJ/Wj+Vfec+AAAAgAAAAIDWVmQ/2uHPPgAAAIAAAACAu/JpP5Texz4AAACAAAAAgGCwaz+bctU+AAAAgAAAAICasWg/nS77PgAAAIAAAACAahNfPxu7FD8AAACAAAAAgBBdUD9McSU/AAAAgAAAAIDVW0M/mggrPwAAAIAAAACAX3s+P1pHJT8AAACAAAAAgDl/Qz8AdBg/AAAAgAAAAICxp00/uEASPwAAAIAAAACABBxSPzpYFz8AAACAAAAAgMB4Tj9rSCQ/AAAAgAAAAICGVUQ/8IowPwAAAIAAAACANWM5PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="},{"n":"Body","p":"position","t":0,"v":"tkqwO0dVE0CWIY68tkqwO6wcEEBHA7i9tkqwO5YJB0C5jZa+tkqwO8HF9j9mZg6/tkqwO+if5D/arEK/tkqwO14u3j82PFW/tkqwO7dF4T8Ij06/tkqwO0mA6j+BJjq/tkqwO3QH+T8H0xi/tkqwO9FcBUDp8du+tkqwOxE2DkDbin2+tkqwO6d5FUAAUpu9tkqwO/AWGkCDUYk9tkqwO5yiG0B65C8+tkqwO2ebG0BY4oE+tkqwO+lgG0DGM6g+tkqwO+epGkBWSMk+tkqwOzYfGUBNoeM+tkqwO+53FkCdgPY+tkqwOz6WEkCaJQE/tkqwOwCMDUBoIgQ/tkqwO5SHB0C2+AQ/tkqwO9I69j8HQgI/tkqwO4Tw5D+xFv8+tkqwO7XD5z+OBgA/tkqwO3Eg8D+NYgE/tkqwO5nw+z+BIQM/tkqwO1qeA0CAfQQ/tkqwO5SHB0C2+AQ/tkqwOw5KCkDGMwA/tkqwO43RDEDy7+M+tkqwO2ACD0A2H7c+tkqwOyLDEEABh4A+tkqwOxAGEkA34BM+tkqwO+XQEkCE8Gg9tkqwOx04E0AhdqY6tkqwO0dVE0CWIY68"},{"n":"Body","p":"quaternion","t":0,"v":"AAAAAAAAAAAAAAAAAACAP0sfuroAAAAAAAAAAAAAgD/0Gru7AAAAAAAAAACw/n8/+gpSvAAAAAAAAAAAwvp/P+xRuLwAAAAAAAAAAJ7vfz8ofgy9AAAAAAAAAABV2X8/Y3pCvQAAAAAAAAAA8rV/P2x4er0AAAAAAAAAAHOFfz8WNZi9AAAAAAAAAAB3Sn8/tkqwvQAAAAAAAAAA3Qx/P9kIxL0AAAAAAAAAADHTfj/OiNK9AAAAAAAAAACppH4/RkLbvQAAAAAAAAAAK4d+P4Ul3r0AAAAAAAAAgFZ9fj+GONa9AAAAAAAAAIA1mH4/B3y+vQAAAAAAAACAO+R+P80Gmb0AAAAAAAAAgIBIfz/mlla9AAAAAAAAAIA3pn8/eQH2vAAAAAAAAACAguJ/P3ldP7wAAAAAAAAAgGr7fz+sxSe4AAAAAAAAAIAAAIA/Dvh8OwAAAAAAAACAWP9/P/dYejsAAAAAAAAAgFj/fz95I3M7AAAAAAAAAIBY/38/za9mOwAAAAAAAACAWP9/P/T9VDsAAAAAAAAAgFj/fz8+BUA7AAAAAAAAAIAAAIA/5x0nOwAAAAAAAACAAACAPz4/DDsAAAAAAAAAgAAAgD+fceE6AAAAAAAAAIAAAIA/TrSrOgAAAAAAAACAAACAPz7LczoAAAAAAAAAgAAAgD9o6B86AAAAAAAAAIAAAIA/B0KyOQAAAAAAAACAAACAP1JJHTkAAAAAAAAAgAAAgD+sxSc4AAAAAAAAAIAAAIA/AAAAAAAAAAAAAAAAAACAPw=="},{"n":"FrontLegR","p":"position","t":0,"v":"dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymvv2CTT+PGfQ/dTymviEfND8XKwBAdTymvh+FEz86BghAdTymvjVB9D5fJA5AdTymvio64j5yUBBAdTymvio64j5yUBBAdTymvio64j5yUBBAdTymvio64j5yUBBAdTymvmdEAT/KTxBAdTymvsaFKz89SRBAdTymvibHVT+PNhBAdTymvnjuZT/GFhBAdTymvq36ZD+Jew5AdTymvpM1Yj9EFwpAdTymvn46Xj9N2wNAdTymvmg/Wj+1T/s/dTymvk56Vz8LtfI/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/dTymviuHVj9qwe8/"},{"n":"FrontLegR","p":"quaternion","t":0,"v":"w2SqOsNkqropBTU/KQU1P9ogE73aIBM93sg0P97IND8LDNm9CwzZPYf5Mj+H+TI/J04uvidOLj4Dsi8/A7IvPzPEUb4zxFE+dEEtP3RBLT+GrE6+hqxOPhh9LT8YfS0/+8suvvvLLj4mqi8/JqovP/T4Hb70+B0+bagwP22oMD/dmD6+3Zg+PrGiLj+xoi4/1uJzvtbicz43cSo/N3EqP6kwhr6pMIY+HSAoPx0gKD+8eWq+vHlqPj1EKz89RCs/1CuFvtQrhT7jUyg/41MoP/n3ib6p9ok+KVwnPylcJz8e/oq+Hv6KPsQlJz/EJSc/E9WLvhPViz4z+SY/M/kmP6DDjL6gw4w+vcYmP73GJj+7m6e+u5unPlhzID9YcyA/9DexvvQ3sT5/2R0/f9kdP3dKh753Soc+wOcnP8DnJz8gDHy+IAx8PimzKT8psyk/NgJxvjYCcT7Asio/wLIqP1zJbr5cyW4+j+QqP4/kKj+70Fy+u9BcPkFlLD9BZSw/kx07vpMdOz783i4//N4uP9U+Hb7VPh0+6rIwP+qyMD/ZmQK+2ZkCPvIMMj/yDDI/IuDQvSLg0D0yIDM/MiAzP+zdn73s3Z89DOozPwzqMz/ytae98rWnPTbNMz82zTM/0jqqvdI6qj1hwzM/YcMzP4sajL2LGow9lSs0P5UrND/Gv0+9xr9PPeONND/jjTQ/eLkIvXi5CD1j0TQ/Y9E0P5qUgryalII8Xfk0P135ND+9Oke7vTpHO4EENT+BBDU/w2SqOsNkqropBTU/KQU1Pw=="},{"n":"FrontUpLegR","p":"quaternion","t":0,"v":"H/Q0P5/IM79LsDi9PL2SPb72ND8AxjO/S7A4vTy9kj2k/DQ/GsAzv8e6OL3+t5I92gM1P+W4M79DxTi9wLKSPXkGNT+etTO/wM84vcCykj0pBTU/lbczv8DPOL3AspI9kwA1Pyy8M79DxTi9/reSPUz9ND/LvjO/x7o4vf63kj2b/jQ/I74zv0PFOL3+t5I9m/40PyO+M79DxTi9/reSPQ74ND+xxDO/x7o4vf63kj3Y8DQ/5sszv86lOL08vZI9Quw0P33QM7/OpTi9esKSPUvqND900jO/Ups4vXrCkj3y6jQ/zNEzv86lOL16wpI96uw0P9XPM7/OpTi9esKSPdjwND/myzO/zqU4vTy9kj3H9DQ/UMczv0uwOL08vZI9vvY0PwDGM79LsDi9PL2SPdDyND/vyTO/S7A4vTy9kj3h7jQ/3c0zv86lOL08vZI9ke00Py3PM7/OpTi9esKSPTnuND+FzjO/zqU4vTy9kj3h7jQ/3c0zv86lOL08vZI94e40P93NM7/OpTi9PL2SPYnvND82zTO/zqU4vTy9kj3Y8DQ/5sszv86lOL08vZI9gPE0Pz7LM7/OpTi9PL2SPSjyND+XyjO/S7A4vTy9kj138zQ/R8kzv0uwOL08vZI9H/Q0P5/IM79LsDi9PL2SPR/0ND/3xzO/S7A4vTy9kj0f9DQ/n8gzv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj0f9DQ/98czv0uwOL08vZI9H/Q0P5/IM79LsDi9PL2SPQ=="},{"n":"FrontLowLegR","p":"quaternion","t":0,"v":"eVgIPm4XmrxbziU7R6x9P9TxWD4r9pe8NLqDO4kkej8AUqs+DY6SvKkT0DsOMnE/RG7WPuc6jby4QAI802poPwE15T6rBIu8lkMLPC/dZD8O+Nw+Pj+MvFovBjyc4WY/07zDPgywj7xL5e07x4BsP/CKsD5A+5G8YqHWOzpAcD+wA7c+gT6RvKZ+3juWCW8/F2W2PnpTkbz9gt07uydvP/Vnfz6nkZa8AFKbO5zcdz9BmjE78nubvBe3UTg09H8/kpGzOvJ7m7yCqPs3NPR/P+OINbvye5u8F7dRuDT0fz9o6B+78nubvBe3Ubg09H8/S1kGu/J7m7ysxSe4NPR/P83pMjvye5u8F7dRODT0fz/60CU+qG+ZvA4ySTshk3w/ludhPkmil7xETIk7ZaV5P1JJHTvye5u8F7dRODT0fz8ukCA78nubvBe3UTg09H8/bxIDuvJ7m7ysxSe3NPR/PzSANzrye5u8rMUnNzT0fz988jA78nubvBe3UTg09H8/HuE0O/J7m7wXt1E4NPR/P6NAHzvye5u8F7dRODT0fz988jA78nubvBe3UTg09H8/W84lO/J7m7wXt1E4NPR/P8NkKjvye5u8F7dRODT0fz9wd5Y9FhObvKkwtjpCQ38/B5kEPmcsmrz0NyE7ZMx9P/4rCz5uF5q8OBUpOwiUfT8iwwo+bheavHJtKDtOl30/0VcQPnztmbzwoi87gGV9P4xnED587Zm88KIvO9hkfT+kGQs+bheavDgVKTuvlH0/eVgIPm4XmrxbziU7R6x9Pw=="},{"n":"BackLegR","p":"position","t":0,"v":"dTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvp+rVT+JKRXAdTymvnctWT94YhbAdTymvrJjYz+V8RnAdTymvjAScj9SDx/AdTymvldggD8OLSTAdTymvnR7hT8svCfAdTymvrQ8hz9F9SjAdTymvo1dhj9jKCfAdTymvs+9gz/PvSHAdTymvk3zfj8L7xjAdTymvpfKcz/saQ3AdTymvmwmZz86XQDAdTymvkGCWj+6oOa/dTymvopZTz/Rls+/dTymvjnRRj9I+b2/dTymvryRQT/NI7O/dTymvm/TPz9diq+/dTymvqw5QD/FybG/dTymvlluQT/WkLi/dTymvkloQz9trcO/dTymvqYKRj+ze9K/dTymvlwgST/Q0OO/dTymvrNeTD+eDPa/dTymvsFzTz+0sAPAdTymvh4WUj/XFwvAdTymvg4QVD9MphDAdTymvrtEVT/VCRTAdTymvp+rVT+JKRXA"},{"n":"BackLegR","p":"quaternion","t":0,"v":"BHP0uyEf9DuKAjU/igI1P9IdRDzSHUS8m/40P5v+ND9EF1Q9RBdUvaSIND+kiDQ//wmuPf8Jrr32tDM/9rQzP7iS3T24kt29P+MyPz/jMj9Fuwo+RbsKvqSqMT+kqjE/8KIvPvCiL74KnS8/Cp0vP0G3Vz5Bt1e+zcwsP83MLD8wgXs+MIF7vpy/KT+cvyk/amqJPmpqib7/eCc//3gnP5VlqD6VZai+6j4gP+o+ID9qTdM+ak3Tvnb9Ej92/RI/f9ndPs/a3b7dDA8/3QwPP0gW4D5IFuC+Yi0OP2ItDj/Y8OQ+2PDkvqg6DD+oOgw/66jaPuuo2r4gRhA/IEYQP1rYwz5a2MO+kj8YP5I/GD9+qa8+fqmvvkFIHj9BSB4/+vKyPvrysr5TXB0/U1wdP9cSwj7XEsK+aNAYP2jQGD9aEtA+WhLQvhAjFD8QIxQ/fnTaPn502r7JWRA/yVkQPwtj6z4LY+u+N4kJPzeJCT+WW+o+5lzqvkj5CT9I+Qk/QUjGPkFIxr4QdRc/EHUXP4gumD6ILpi+5j8kP+Y/JD/7kWI++5FivvrtKz/67Ss/SIooPkiKKL7MCzA/zAswP9DQ/z3Q0P+9ZywyP2csMj/ttss9LLzLvco3Mz/KNzM/b9OfPW/Tn70M6jM/DOozP8Amaz3AJmu9z2s0P89rND9xPQo9cT0KvRTQND8U0DQ/0H4kPNB+JLyTADU/kwA1PwBSmzsAUpu72gM1P9oDNT8CDiE8Ag4hvJMANT+TADU/BHP0uyEf9DuKAjU/igI1Pw=="},{"n":"BackUpLegR","p":"quaternion","t":0,"v":"n8grv5+wLD9N806+aJFtPhmtK78lzCw/+8tOvt6wbT6xUCu/5SctPydOTr73Hm4+RKgqv1vOLT/YZE2+0ehuPlfPKb8Koi4/ADpMvhnnbz42Aim/nWgvP4EhS76m1XA+/mAov0cDMD9ORUq+xY9xPsUgKL/hQDA/LexJvivZcT7ElCi/INIvPxWMSr56U3E+6Icpv4LnLj8C2Uu++zpwPsPwKb9FgS4/L2lMvsa/bz5JgCq/rvUtP8stTb4BGG8+LVsrv2kdLT9CW06+exRuPoGVK7+94yw/hqxOvrPNbT78jCu/QuwsP2ufTr4w2G0+7KMrv1LVLD/gvk6++b1tPkfJK7/3ryw/TfNOvsmObT752iu/7Z4sP+UKT77ReW0+5bgrv1nALD+2206+wqNtPt5ZK7+4Hi0/o1hOvnsUbj40vyq/a7ctP02ETb77y24+bAQqv0RuLj9mg0y+L6hvPkErKL9lNjA/5/tJvhDMcT7X3SS/uk4zPzp1Rb6lg3U+WaMmv1SpMT+C4ke+tYlzPrUyKb8VOi8/C2NLvpmecD76fiq/VfYtP8stTb4BGG8+Oh4rv7RZLT9fB06+QltuPs5wK79wCC0/GHhOvkT6bT4PnCu/L90sP2O0Tr7WxW0+9rQrv/DELD931k6+AKltPubLK78Ariw/7fVOviqMbT7F5iu/IZMsP6AaT761bG0+z/crvxeCLD84Mk++vFdtPn/2K79mgyw/ODJPvlxabT5a2Cu/jKEsP0YIT74Pf20+n8grv5+wLD9N806+aJFtPg=="},{"n":"BackLowLegR","p":"quaternion","t":0,"v":"PgXAvuj2kjxL5e07bENtP5dz2b4aho88Lq0GPPK1Zz8EOQi/Wi+GPFXBKDzysFg/1oshv4HsdTx0DEg804dGP57SMb+2EGQ8cjNcPEAYOD9EqDq/luxYPKEtZzwtIS8/TWc/v86IUjyUE208JO4pP7r3QL+bPVA85QpvPKsmKD89Dz6/LlZUPCZwazwvbis/OWI1v0CkXzzon2A8aJY0P1fsL7/qW2Y8PuhZPOboOT8FbiW/3/1xPL72TDwSTkM/z9oFvwkWhzxbziU8IClaP9RI674L0ow8XacRPLFQYz+qmvC+W+uLPCsYFTzd6mE/T+ngvoBgjjyWQws8gexlP1oqv77hC5M8o+nsO1RvbT9iZ6q+BoGVPKMG0zuvWnE/r3fPvp7qkDxYcwA8N/1pPwouBr8RAYc8PiImPAH2WT9GCB+/pmF4PInvRDw/jEg/OL4uv3WrZzzBblg8qwQ7Px+6QL99kVA8ArduPHJtKD+6SUy/lgk/PP8hfTycMxo/a5pHvwVpRjwMPHc8XDggP+XtOL/KN1s8XwxlPHP0MD9NhCW/7dNxPL72TDwQO0M/CeERv7hAgjwstzQ8yk9SPx2UAL9aDYk8o0AfPN9PXT/Nr+a+yY6NPFXeDjyAfWQ/owbTvspskDyMvgI8vjBpP0SLvL7EX5M8xqLpO671bT9DrZm+bTmXPNBhvjuvJXQ/8l51vnztmTwkC5g71H14P3Zxe76Srpk846WbO9YceD+l962+KxiVPAqd1zsouHA/PgXAvuj2kjxL5e07bENtPw=="},{"n":"FrontLegL","p":"position","t":0,"v":"fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPv2CTT+PGfQ/fa6GPiEfND8XKwBAfa6GPh+FEz86BghAfa6GPjVB9D5fJA5Afa6GPio64j5yUBBAfa6GPio64j5yUBBAfa6GPio64j5yUBBAfa6GPio64j5yUBBAfa6GPmdEAT/KTxBAfa6GPsaFKz89SRBAfa6GPibHVT+PNhBAfa6GPnjuZT/GFhBAfa6GPq36ZD+Jew5Afa6GPpM1Yj9EFwpAfa6GPn46Xj9N2wNAfa6GPmg/Wj+1T/s/fa6GPk56Vz8LtfI/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/fa6GPiuHVj9qwe8/"},{"n":"FrontLegL","p":"quaternion","t":0,"v":"KQU1PykFNT+SkbM6kpGzuobJND+GyTQ/98wSvffMEj0v+jI/L/oyP9vc2L3b3Ng9+rMvP/qzLz+PNi6+jzYuPmxDLT9sQy0/m6xRvpusUT4Pfy0/D38tP+6UTr7ulE4+dasvP3WrLz9jtC6+Y7QuPuxMMT/sTDE/HQMSvh0DEj6vWjE/r1oxP7r3EL669xA+t9EwP7fRMD8WExu+FhMbPlt8Mj9bfDI/CoDxvQqA8T1dvzA/Xb8wPwNgHL4DYBw+n44vP5+OLz9ihDC+YoQwPl5jLz9eYy8/9S0zvvUtMz7J5S8/yeUvP+oJK77qCSs+UU4sP1FOLD8X8V2+F/FdPv7UKD/+1Cg/2ZmCvtmZgj60PCc/tDwnP1ORir5TkYo+rFYmP6xWJj850Y6+OdGOPlTGJz9Uxic/nu+Hvp7vhz6SBSw/kgUsPz90Yb4/dGE+v5orP7+aKz9fe2a+X3tmPgNbJT8DWyU/CVCTvglQkz56GSU/ehklP6N1lL6jdZQ+vRgqP70YKj+itHe+orR3Po47LT+OOy0/dxVSvncVUj6KWS8/ilkvPz7LM74+yzM+rkcxP65HMT+YbhK+mG4SPkdaMj9HWjI/Jqr3vSaq9z3o9jI/6PYyP9ie2b3Yntk9KZYzPymWMz9D57W9Q+e1PT0sND89LDQ/mfCLvZnwiz1wlDQ/cJQ0P2WlSb3pmkk9FNA0PxTQND/8HQq9/B0KPWb3ND9m9zQ/2GSNvNhkjTyBBDU/gQQ1P2+eartvnmo7KQU1PykFNT+SkbM6kpGzug=="},{"n":"FrontUpLegL","p":"quaternion","t":0,"v":"g92wvIy+wr3ePDU/xxEzP3zysLyMvsK9fT81PygPMz90B7G8TrnCvWNFNT9CCTM/bRyxvE65wr2YTDU/DAIzP2YxsbxOucK9N081P8X+Mj9mMbG8TrnCvehNNT+9ADM/bRyxvE65wr1SSTU/UwUzP3QHsbxOucK9u0Q1P+oJMz988rC8jL7CvRxCNT+JDDM/fPKwvIy+wr3VPjU/KA8zP4PdsLyMvsK95zo1P74TMz+KyLC8jL7CvUc4NT+1FTM/isiwvIy+wr34NjU/rRczP4rIsLyMvsK9oDc1PwUXMz+KyLC8jL7CvZc5NT8OFTM/g92wvIy+wr0tPjU/dxAzP3QHsbxOucK9u0Q1P+oJMz9tHLG8TrnCvVJJNT9TBTM/bRyxvE65wr2hSjU/BAQzP3QHsbxOucK9C0Y1P5oIMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr2GPTU/HxEzP3QHsbxOucK9u0Q1P+oJMz90B7G8TrnCvQJINT+jBjM/dAexvE65wr27RDU/6gkzP3zysLyMvsK9xEI1P+ELMz988rC8jL7CvXRBNT8wDTM/fPKwvIy+wr19PzU/KA8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzPw=="},{"n":"FrontLowLegL","p":"quaternion","t":0,"v":"iC4IPjVBVD22EOS7ml99P0uwWD48TlE944g1vITYeT+THas+V89JPSlcj7yn6HA/uizWPmN6Qj2hZ7O8CyRoP4nv5D7ufD89VMa/vA+XZD81tdw+VDVBPbjkuLzUmmY/2IHDPrXgRT0SwqO8sDhsP4EEpT4Htko97UeKvPn3cT+UE40+bt1NPc9rbLwKunU/XFVWPrFtUT2SkTO8ofh5PxfxHTsKLlY9nFAIuTemfz+53yE7Ci5WPZxQCLk3pn8/NIA3OwouVj1SSR25N6Z/P9oDLTsKLlY998wSuTemfz+53yE7Ci5WPZxQCLk3pn8/e6A1PrnHUj0WNRi8gZV7PzF8pD7/yko9GcqJvJEPcj+jdcQ+w7ZFPcmTpLw6Bmw/DFnNPk4oRD0xCKy88x9qPwb1rT57Zkk9VryRvDxmcD9NEDU+ucdSPUG3F7wPnHs/j6omPglQUz14lwu8Tzt8PwTipT6Slko9s++KvPbRcT+pTbw+SBtHPSbHnbw+rm0/CMmiPuoJSz2VZYi891hyP3CZkz63C009DDx3vEjEdD9v2IY+LJpOPXTvYbyFmXY/9dZgPt3vUD1/ajy8hGR5P98yRz53FVI99fMmvIPAej87GTw+zohSPTSdHbx7SXs/BMomPglQUz1qwQu8ADp8PwwCCz49LFQ9Afvou7JGfT9kHvk9GJVUPW+70LtIv30/zEAFPi5WVD1sJt+7gXh9P9ZWDD7AIVQ9NUbru+c6fT+oVwo+uTZUPXWr57uYTH0/iC4IPjVBVD22EOS7ml99Pw=="},{"n":"BackLegL","p":"position","t":0,"v":"fa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPu5CUz8QOxXAfa6GPuT3Vj9/ahbAfa6GPpTBYT+Y3RnAfa6GPr9DcT8x0x7Afa6GPvZigD+fyCPAfa6GPs7HhT+4OyfAfa6GPkmihz8nayjAX3uGPvWhhz9f0ibAZd+FPlafhz8ZBCLAveOEPsyXhz/wMxrAv5qDPr6Hhz+U+w/AMSWCPuhqhz/gZwTA8rCAPgM+hz8FqPG/S81+PhUAhz+gN92/+tV8Phyxhj/7ls2/paB7Pr1Shj9u+sO/aTp7Pu/mhT/eyMC/qbx9PvIMgj/YR8u/MSWCPrhYcT+ynee/XW2FPlZ9Xj8CKwPAfa6GPiuHVj8JbQvAfa6GPg1sVT84vg7Afa6GPv2HVD9maxHAfa6GPs3kUz+XVhPAfa6GPtiBUz9SfhTAfa6GPvhTUz+WCRXAfa6GPuVEUz/SNRXAfa6GPu5CUz8QOxXA"},{"n":"BackLegL","p":"quaternion","t":0,"v":"gQQ1P4EENT8421y7ONtcO135NL9d+TS/M21/vDNtfzw6ejS/Ono0v6btX72m7V899aEzv/WhM79J9LK9SfSyPU/MMr9PzDK/4iPiveIj4j3WizG/1osxv40oDb6NKA0+Km8vvypvL7/WczK+1nMyPvSJLL/0iSy/+wVbvvsFWz4jZym/I2cpvyY2f74mNn8+whInv8ISJ78/V4u+jliLPrByIL+wciC/qZ+nvvmgpz6QThW/kE4Vv5ayzL6Wssw+mfUSv5n1Er+yY9O+smPTPkGaEb9BmhG/lxzXvpcc1z5SRA6/UkQOv03b375N298+REwRv0RMEb//7Ne+Tu7XPsUgGL/FIBi/uTbEvrk2xD5ENBq/RDQav4Sevb6Enr0+OnUVvzp1Fb8tQ8y+LUPMPjZZE782WRO/g0zSvoNM0j4MsBe/DLAXv2CTxb5gk8U+hCodv4QqHb9NobO+TaGzPj0PHr89Dx6/R3ewvkd3sD4YISS/GCEkv+qymL7qspg+L1Etvy9RLb9Z+lC+WfpQPrhAMr+4QDK/lSv8vZUr/D15kjS/eZI0v18pS71fKUs9igI1P4oCNT+c3O+7nNzvOw74ND8O+DQ/NnaJvDZ2iTzaAzU/2gM1P6lNnDupTZy7H/Q0vx/0NL99y5y8fcucPODbNL/g2zS/GjT0vBo09DxJ1zS/Sdc0v19eAL1fXgA9b/U0v2/1NL/p1JW86dSVPEP/NL9D/zS/Zw80vGcPNDyk/DS/pPw0v/W5Wrz1uVo8gQQ1P4EENT8421y7ONtcOw=="},{"n":"BackUpLegL","p":"quaternion","t":0,"v":"DM1VPjvkZj6wPSs/C0YtP1ioVT5PBmc+KSIrP5FhLT+EKlU+p3lnPiLDKj+hvi0/1ENUPv1NaD4eFio/tmcuP5sbUz7/W2k+pDYpP0pBLz/f/VE+5lxqPv5gKD/DDTA/bRxRPiAkaz7ptyc/+64wP0zDUD5kdWs+wXMnP93vMD/UZVE+l+JqPp7vJz+NejA/PL1SPuKvaT6E8Cg/y4QvP1x3Uz4cCGk+HHwpP8r9Lj9JY1Q+JzFoPg4tKj8VUi4/rW5VPr06Zz5A9io/KowtP5etVT4RAWc+yCQrP0peLT+emFU+ahNnPl0WKz+1bC0/l61VPhEBZz5wJSs/Sl4tPwzNVT475GY+CD0rP7JGLT8ao1U+jQtnPuscKz8nZi0/9ZxUPrn8Zz5PWCo/fCcuP8WPUT7kvWo+aw4oPxBdMD9Z3Uo+3o5wPvsFIz8hBzU/JNZCPvgZdz5d+Rw/3Es6P7PvCj58LI0+oDflPoz4Vj+Slgo+dEGNPk+v5D6XHFc/t11IPqSlcj6jIyE/Y7Q2P+cYUD7QCmw+RfUmP8tnMT8u51I+L4tpPqEQKT/+ZS8/C15UPmU2aD4gKSo/BFYuPysYVT4AjGc+X7UqP2TMLT9uaVU++z9nPlLyKj8ZkC0/YJNVPkgbZz4fESs/83EtP9WyVT7S+2Y+XykrP7RZLT9l31U+gNRmPiNKKz+XOS0/eQFWPgu1Zj6yYys/CCAtP7gGVj4urWY+8WgrP8oaLT8E4lU+Qs9mPmpNKz9QNi0/DM1VPjvkZj6wPSs/C0YtPw=="},{"n":"BackLowLegL","p":"quaternion","t":0,"v":"ninEvv3ZD7wRjW67VHRsPwYN3b4vaQy8S1mGuzLmZj8DlQm/YDwDvMlxp7s731c/eJwiv2KE8Lsx68W7zLRFP+S9Mr+J0t67W5TZu6NANz8Whzu/SwLUu7YQ5LtkQC4/KERAv5J0zbup9um7NgIpP0bTQb9Bfcu7+u3ru3Y3Jz+T4z6/42vPuztT6Ltcjyo/nx82v+fj2rv9gt27zeQzPwzILr/xaOO7EarUu5oIOz/QRCC/ls/yuzj4wru7m0c/dQL6vsjSB7wkC5i7BmRfP5mB2r4SvQy8wAmFu9yAZz8sn+W+pBkLvHiXi7slzGQ/AWravhK9DLzdtYS7GoZnP0mFwb7gLRC8NUZru0P/bD82sNW+yY4NvMYWgrvon2g/0QUVv/FL/bsBNbW7CyRQP0qYOb9/Tda7gsXhu6VOMD+xxEu/f2q8u+C597tS8ho/qfZRvwdCsrtCQ/+7N3ESP8+gWb8K16O7+mEEvATKBj9JhVm/7Sqkuwk4BLzt9QY/AU1Mv7nCu7umYfi7wD4aP//POb9/Tda7ZRniu1EUMD8rGCW/S+XtuyveyLucokM/91gSvySX/7sk7rG7swdSP6zKBr/6YQS8Cteju8+gWT+zXvy+5X4HvK9ambtJul4/pUnpvtCbCrys4o276N5jP+vi1r7YZA28jL6CuyFZaD9W8ba+a30RvInSXruxFm8/G0yTvisYFbzN6TK7hCp1P+Zcir7i6RW8cm0ouyF2dj/Kw7K+TtERvFuUWbuL4G8/ninEvv3ZD7wRjW67VHRsPw=="},{"n":"Back","p":"position","t":0,"v":"CTgEvQMmtD/1vhnAx2MGvTygtD8p0BnAgPEMvdUmtj/SABrA220XvQfTuD9FRxrANsgkvYeivD/3khrAtygzvQ1swT91zRrAEoNAvUPixj/K4BrAbf9KvWWqzD88vRrAJo1RvXl10j8+XBrA5bhTvW8N2D/1vhnAvMtFvXtr4D+kwhbA7EwhvarU7D9lNhDAMbH5vINu9z8U6AnA4NbdvGk6+z+UhwfA0gDevBvY+j/PoAfAkL3evMO2+T/d6gfAMc7fvDPh9z9JYwjArkfhvIRk9T95BgnABirjvHJQ8j9T0AnASUvlvKq37j9qvArAbsDnvNGu6j8FxQvAhV/qvDBM5j+45AzAjSjtvLGn4T9NFQ7AjgbwvOjZ3D+HUA/Ah/nyvL371z/ajxDAiNf1vHAl0z82zRHAibX4vEhtzj/eAhPAmGn7vI7pyT8XKxTAtvP9vJetxT/MQBXAdR8AvW3KwT/mPxbAFjABvXZPvj8gJBfAxhYCvShJuz+J6hfAhNMCvVDCuD9YkBjAznADvc7Ctj9qExnAJuQDvdtQtT9HchnAECMEvQ1xtD+fqxnACTgEvQMmtD/1vhnA"},{"n":"Shoulders","p":"position","t":0,"v":"0NWWvV5j5z8CDu0/WRc3vel95z//5+w/Ug9RvLub5z/Ytuw/idJevCp05j+brOE/jkC8vFtC4j9AE8k/uYjvvEjc2z8Zxbo/WOIBvQ9F1T/HnbY/euQPvZ5Bzz/qCbM/WoEhvSTuyT9BZbA/44g1vbxXxT8oD68/MjhKvbFtwT+IRq8/c6JdvRAGvj+zDLE/nG1uvbvtuj8wL7Q/6fF7vcv4tz+iYrg/mwOEvc1YtD/NO74/fxOKvZp8rz+gbMY/GoaPvS0mqj+fAtA/3c2TvSV6pT/RP9k/0NWWvb8roj9y4eA/jgGZvcyXnz+itOc/E2aavZ4knT/Wre4/JemavSAkmz8faPU/BJCavbbzmT95Xfs/W5SZvenUmT/tDQBA0ESYverPmj8CvAFA0NWWvV2/nD+cxAJAdLWVvcmToD/nUgJA5SeVvaFnpz82H/8/Iy2VvU6csD+ZR/Y/uaWVvRKguj/H9Ow/QUiWvW2twz+sHOY/0NWWva62yj+oUuM/LzSXvb990T8fv+M/6UOXvUNz2T8NGuY/+BmXvXbg4D++auk/yOqWvW3K5T9EF+w/0NWWvV5j5z8CDu0/"},{"n":"Shoulders","p":"quaternion","t":0,"v":"CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8fegCvJpfdb/RP5G+xAjhPDjb3LuIaHS/qZ+XvnTv4Tw0nZ27utpyv4tPob74U+M8rMUnu/fpcL8hk6y+dc3kPBe30bm37m6/mkK3vgcI5jzDZKo6UkltvwKfv76wA+c8dQIaO/c7bL8Kv8S+hIHnPLZKMDuH4Wu/RG7GvnWr5zz67es63shsvycUwr6aQuc8LlZUurVPb79sQ7W+HcnlPBqGj7sDfXK/2IGjvuKS4zx/MPC7Jt90v1aalL6YhuE8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPAr0CbzesHW/whKPvuG04DwK9Am83rB1v8ISj77htOA8CvQJvN6wdb/CEo++4bTgPA=="},{"n":"Head","p":"quaternion","t":0,"v":"660hv1mLT77gvg4+qDo8P/FLHb8xJVK+28QJPtz0Pz81YxG/YXFYvgXA+D0gQUk/2PAEv3juXb6mD909V89RP1oSAL8xzl++5EnSPdfdVD9aEgC/Mc5fvuRJ0j3X3VQ/WhIAvzHOX77kSdI9191UP1oSAL8xzl++5EnSPdfdVD9aEgC/Mc5fvuRJ0j3X3VQ/WhIAvzHOX77kSdI9191UP1oSAL8xzl++5EnSPdfdVD9aEgC/Mc5fvuRJ0j3X3VQ/WhIAvzHOX77kSdI9191UP1oSAL8xzl++5EnSPdfdVD8cCAG/HaxfvtI10z3DR1Q/I74Dv6orX769UtY94ZdSP1w9B78BMF6+1c/bPSpXUD8UBQq/W9Ncvpn14j23ek4/cCULvwBSW77d0uo9jq9NP1LyCr8fnVq+zenyPRO4TT/tRwq/EcdavoKo+z0z/k0/vRgKv5j6Wb54nAI+O/xNP3CxCr84LVi+pdoHPhh9TT/QCgy/uAZWvgCpDT6ad0w/WBwOvw+cU74c0xM+HOtKP5PGEL/xEVG+1v8ZPljnSD900hO/y5xOvne+Hz4RjUY/lPYWv4l7TL6mmyQ+Zw9EPzbqGb825Uq+ozsoPqyoQT/7dBy/xQNKvj9vKj6ojD8/IXYev47pSb48MSs+d9s9P9rhH7+0jkq+0JsqPnKnPD882iC/LLxLvjlFJz5K7zs/5nQhv7AgTb5SJyA+nrU7P9mxIb/9ak6+748XPvDcOz94tCG/kURPvnQHET7SHTw/660hv1mLT77gvg4+qDo8Pw=="},{"n":"Hips","p":"position","t":0,"v":"CTgEvQZM2D+Wsry/CTgEvWpN2z+QiL2/CTgEvQnE4z8q47+/hUIEvV6i7j/R6MK/hUIEvfwY9z9sQ8W/hUIEvWEa+j9lGca/hUIEvV9e+D/zVMO/hUIEvQlQ8z/4Gbu/hUIEvTUH7D+azq6/CTgEvYW25D/cnaG/CTgEveaR3z9s7Ja/CTgEvXS13T9Sm5C/CTgEvQJI4T9q3o2/CTgEvWba6j9NEI2/CTgEvcps9D8xQoy/CTgEvVj/9z+dhYm/CTgEvQMJ9j9xIIS/CTgEvSWS8D/7Oni/CTgEvdC46D8QkmW/CTgEvZzE4D+FtlS/CTgEvbAD2z9lpUm/CTgEvYei2D8z/kW/CTgEvaAV2D/qyke/CTgEvUCk1z/uJU2/CTgEvWFP1z8HCFa/CTgEvQEY1z8HQmK/CTgEvSL91j9QcHG/CTgEvXr81j/Ie4G/CTgEvcIS1z+9AIu/CTgEvWk61z/eyJS/CTgEvTNt1z/XTJ6/CTgEvZSk1z+ADqe/CTgEvf3Z1z8Fo66/CTgEvS0J2D8XvLS/CTgEvTgt2D/hKLm/CTgEvShE2D940bu/CTgEvQZM2D+Wsry/"},{"n":"Hips","p":"quaternion","t":0,"v":"AAAAAILFMT+9NTg/AAAAAAAAAAAwnjE/wFs4PwAAAAAAAAAASiQxP2jQOD8AAAAAAAAAABpuMD+7fjk/AAAAAAAAAAB1qy8/4zY6PwAAAAAAAAAA7ggvPz7QOj8AAAAAAAAAAHl1Lj82WTs/AAAAAAAAAACZ0y0/Su87PwAAAAAAAAAAniQtPyqRPD8AAAAAAAAAAH9qLD+OOz0/AAAAAAAAAADbpys/gew9PwAAAAAAAAAA+N8qP2ufPj8AAAAAAAAAAGUZKj8FUT8/AAAAAAAAAAC4WCk/avs/PwAAAAAAAAAAf6QoPwKaQD8AAAAAAAAAAFABKD/hKEE/AAAAAAAAAAAZcyc/FqRBPwAAAAAAAAAAyv0mPwMJQj8AAAAAAAAAAFmjJj8AV0I/AAAAAAAAAAAgYyY/DY5CPwAAAAAAAAAAxT0mPymuQj8AAAAAAAAAAFExJj+muEI/AAAAAAAAAAB2TyY/F59CPwAAAAAAAAAAP6kmP8JRQj8AAAAAAAAAAFM/Jz+m0EE/AAAAAAAAAAAbDSg/ZB5BPwAAAAAAAAAACwwpP+o+QD8AAAAAAAAAAP0wKj8MPD8/AAAAAAAAAAAvbis/RyA+PwAAAAAAAAAARrEsP636PD8AAAAAAAAAAInqLT9R2js/AAAAAAAAAADuCC8/PtA6PwAAAAAAAAAAWP8vP5bnOT8AAAAAAAAAAEPFMD8oLDk/AAAAAAAAAAB6UzE/L6M4PwAAAAAAAAAAVKkxP0RROD8AAAAAAAAAAILFMT+9NTg/AAAAAA=="},{"n":"Torso","p":"quaternion","t":0,"v":"eR5cPWK+vDhYHM68qIx/P7xcRD2sxSe3XwfOvKmffz+EZAE998ySuW7dzbxDyn8/vFctPJYmJbqEns28wOd/Pydmvbv67Wu6ml/NvGDqfz/84z28bxKDuqFKzbwZ538/Sx86vOPCgbqhSs28Ged/P/94L7xYc4C6oUrNvMDnfz8JGx68gqh7uqFKzbxo6H8/Lq0GvFVqdrqhSs28EOl/P4Za07sRjW66ml/NvLjpfz8aho+7za9muppfzbwH638/wAkFu3IzXLqSdM28B+t/P/fMEjoBGE+6knTNvAfrfz/n41o7pptEuouJzbwH638/O3DOOzSAN7qLic28YOp/P5KuGTzDZCq6hJ7NvGjofz91yE08O6oauoSezbxx5n8/AG+BPMmODbp9s828KuN/P7gjnDxYcwC6dcjNvDvffz9v2LY8n3HhuXXIzbxN238/QznRPL06x7lu3c28D9Z/P0Mc6zzaA625bt3NvCnQfz/GFgI998ySuW7dzbxDyn8/liEOPSgscbln8s28tcN/P5qZGT1ivjy5Z/LNvCe9fz9bXyQ998wSuWfyzbyatn8/4V0uPRe30bhfB868DLB/P7GKNz2CqHu4XwfOvH6pfz/Q0D89rMWnt18HzryYo38/xCVHPazFJzdfB868sp1/PxZqTT2CqPs3XwfOvHSYfz9EqFI9F7dROF8HzryFlH8/18BWPffMkjhfB868P5F/P02+WT2sxac4WBzOvJ+Ofz+si1s9Yr68OFgczrxQjX8/eR5cPWK+vDhYHM68qIx/Pw=="},{"n":"BackFootR","p":"position","t":0,"v":"7PpVv83MzD28sybA7PpVv83MzD1qvCbA7PpVv83MzD1gAifA7PpVv83MzD132yfA7PpVv83MzD1bsSnA7PpVv83MzD1G6yzA7PpVv83MzD0QzDHA7PpVv83MzD0DYDjA7PpVv83MzD08g0DA7PpVv83MzD2c+UnA7PpVv7ubhz46I2LA7PpVv3L+Nj9B8YfA7PpVv+uQmz/ZJZ3A7PpVv4oCwT/ABKXA7PpVv3am0D9X7KTA7PpVv2YU1z8iGqTA7PpVv8PT1z/KGqLA7PpVv95Z1z8iw5zA7PpVv9i21D/PoJHA7PpVv3/ZzT9ZaYLA7PpVvwa7wT+Or2XA7PpVv7gesT866UvA7PpVv6YPmT95BjPA7PpVv2Itbj9ivhbA7PpVv5yiIz/g1vm/7PpVv8u+yz5SJ9i/7PpVvz+MgD6UTc2/7PpVv5IFLD7599G/7PpVv5p88z2TOuG/7PpVv63A0D1mvfi/7PpVv83MzD06HgnA7PpVv83MzD2IERrA7PpVv83MzD050TDA7PpVv83MzD2kcEPA7PpVv83MzD2c+UnA7PpVv83MzD2sVjjA7PpVv83MzD28sybA"},{"n":"BackFootR","p":"quaternion","t":0,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1P7RZNT8AAACAAAAAgPevND9CPjg/AAAAgAAAAID9vDE/EF1APwAAAIAAAACA9+koP1chTT8AAACAAAAAgDkoGT8/42o/AAAAgAAAAIAXmss+avt/PwAAAIAAAACAjkA8PL72fL8AAAAAAAAAADY8HT70/Xy/AAAAAAAAAAC2hBw+5zp9vwAAAAAAAAAASDMWPhbefb8AAAAAAAAAAEjcAz4nwn6/AAAAAAAAAAA2dsk9ufx/vwAAAAAAAAAAMEwmPLecez8AAACAAAAAgKDDPD4+BWg/AAAAgAAAAIDJWdg+rFZOPwAAAIAAAACAwoYXP2SvPz8AAACAAAAAgDqvKT+W5zk/AAAAgAAAAIBY/y8/x2M2PwAAAIAAAACARKMzP40oNT8AAACAAAAAgB7hND8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="},{"n":"FrontFootL","p":"position","t":0,"v":"SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP83MzD2XqPY/SWNcP37jKz5kQAJASWNcP8O7vD7HuhZASWNcP2CrLD8k7jVA8WNcPzi+gj8AUllA8WNcP/fkqT9ehXhA8WNcPySXwz/2f4ZA8WNcP8dGzD/t9YlA8WNcP2L4xD/t9YlA8WNcP+27rj/t9YlA8WNcP02+jT/t9YlA8WNcP+rPVj/t9YlASWNcP6cFHz/t9YlASWNcP/m9zT7JAoxASWNcP44ePz7pZZBASWNcP9y62z3FcpJASWNcP9y62z0oCpFASWNcP9y62z10tYxASWNcP9y62z1zooZASWNcP9y62z0H04BASWNcP+7O2j0exHZASWNcPx0g2D13EGtASWNcP3RG1D3goV5ASWNcP4xn0D3ZzlFASWNcP7u4zT1KB0VASWNcP83MzD3hlzhASWNcP83MzD3xYypASWNcP83MzD3SbxlASWNcP83MzD2XcwlASWNcP83MzD2Rm/0/SWNcP83MzD2XqPY/"},{"n":"FrontFootL","p":"quaternion","t":0,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1P7ecMz8AAACAAAAAgFVqNj8YYC8/AAAAgAAAAICqfTo/H7ooPwAAAIAAAACAqYdAP+7rID8AAACAAAAAgFAZRz+M1hk/AAAAgAAAAIDtnkw/ehkVPwAAAIAAAACAjxlQP/J7Ez8AAACAAAAAgCk/UT/BkBU/AAAAgAAAAIC1w08/paAbPwAAAIAAAACAlkNLPwzqIz8AAACAAAAAgNOkRD9Keys/AAAAgAAAAIB7FD4/uXAwPwAAAIAAAACAHHw5P+ZXMz8AAACAAAAAgNatNj+pwTQ/AAAAgAAAAIACSDU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="},{"n":"BackFootL","p":"position","t":0,"v":"G/VIP83MzD28sybAG/VIP83MzD2+vCbAG/VIP83MzD0uBCfAG/VIP83MzD1Y4ifAG/VIP83MzD1hwynAG/VIP83MzD2hEC3AG/VIP83MzD3pDjLAG/VIP83MzD1YyjjAG/VIP83MzD24HkHAG/VIP83MzD0czkrAG/VIP2jofz5AMGPAG/VIP/GAKj/8jIjAG/VIP6PMkj/izJ3AG/VIP9rmuj+SrqXAG/VIP8jqzj/njKXAG/VIPxwl1z+UaqTAG/VIP+MZ2D9YqKHAG/VIP0P/1D9JhZjAG/VIP8gkyz86QITAG/VIPx+Fuz+fPFLAG/VIP22QqT9LWR7AG/VIP7SrmD+QiPG/G/VIP6yLhz8m37i/G/VIP9i7Zz+yLoa/G/VIPxVSPj/11kC/G/VIPxKIFz+NCxe/G/VIP8eA7D78GAu/G/VIP0rvqz5Lkyq/G/VIPwXAWD5NoYO/G/VIP5bnAT6i7r+/G/VIP83MzD156fK/G/VIP83MzD1pNRLAG/VIP83MzD1Ebi7AG/VIP83MzD1HrEPAG/VIP83MzD0czkrAG/VIP83MzD3XwDjAG/VIP83MzD28sybA"},{"n":"BackFootL","p":"quaternion","t":0,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PwJINT8AAACAAAAAgKnBND8tlTc/AAAAgAAAAIBRazI/yhU+PwAAAIAAAACAU3krPzV7SD8AAACAAAAAgDgyHz/j32c/AAAAgAAAAIAB+9g+WP9/PwAAAIAAAACAFHmSOxcOfL8AAACAAAAAAIAOMz6YTH2/AAAAgAAAAACqYBQ+E5t/vwAAAAAAAAAA4pJjPTSAfz8AAACAAAAAgKGhfz1mg3w/AAAAgAAAAIBybSg+KVx3PwAAAIAAAACAJuSDPvzebj8AAACAAAAAgGwhuD54l2M/AAAAgAAAAICgbOo+JqpXPwAAAIAAAACAJO4JPwggTT8AAACAAAAAgNgqGT8XmkM/AAAAgAAAAIDlJyU/LVs7PwAAAIAAAACAgnMuP/1qNj8AAACAAAAAgA+cMz8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="}]},{"name":"WalkSlow","d":2.0,"k":[{"n":"FrontFootR","p":"position","t":1,"v":"wmlpv83MzD0st5w/wmlpv83MzD2rlZU/wmlpv83MzD237oI/wmlpv83MzD3ejmA/wmlpv83MzD3cS1I/wmlpv8KGBz5seFI/wmlpv9IYTT4Qr1M/wmlpv51Gij7OjVk/wmlpv197tj4OSmg/wmlpvzeO6D4HJYA/wmlpv+nUDT9iSpA/wmlpv2PRJD/LSqM/wmlpv8qJNj/fbLc/wmlpv/CFQT9sJss/wmlpv4KLRT/Zd90/wmlpv1ovRj898u8/wmlpv1K4Rj8hPAJAwmlpv9UhRz9QUw1Awmlpv+xpRz/h0RhAwmlpv96TRz8hHyRAwmlpv4enRz+Pqi5Awmlpv22tRz8RGThAwmlpv7yuRz+pTUBAwmlpv5HtPD/s+kdAwmlpv8uhHT/idU9Awmlpv65H4T6w/lVAwmlpvxZNhz4lzFpAwmlpvxJrET5NhF1Awmlpv83MzD2GVV5Awmlpv83MzD1dil1Awmlpv83MzD1KJFtAwmlpv83MzD2rIVdAwmlpv83MzD03iVFAwmlpv83MzD2gbEpAwmlpv83MzD2z6kFAwmlpv83MzD1RMThAwmlpv83MzD3ufC1Awmlpv83MzD1AGCJAwmlpv83MzD15WBZAwmlpv83MzD2zmApAwmlpv83MzD0KaP4/wmlpv83MzD2X/+g/wmlpv83MzD1+jNU/wmlpv83MzD34iMQ/wmlpv83MzD3KT7Y/wmlpv83MzD3iHqs/wmlpv83MzD2kGaM/wmlpv83MzD1/TZ4/wmlpv83MzD0st5w/"},{"n":"FrontFootR","p":"quaternion","t":1,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT/onzg/AAAAgAAAAIBpVzE/gv89PwAAAIAAAACAOpIrPzXvQD8AAACAAAAAgIFDKD+reEM/AAAAgAAAAIA3TyU/p5ZFPwAAAIAAAACAGcUiPwVRRz8AAACAAAAAgB6nID9vu0g/AAAAgAAAAID04B4/AfZJPwAAAIAAAACAh1AdPzoeSz8AAACAAAAAgCTRGz9iSkw/AAAAgAAAAIBFRxo/MndNPwAAAIAAAACAibUYP0aUTj8AAACAAAAAgN8yFz8tlU8/AAAAgAAAAICi0RU/ImxQPwAAAIAAAACAeqUUP1IPUT8AAACAAAAAgBrAEz90e1E/AAAAgAAAAIDAJhM/yLVRPwAAAIAAAACAhNMSP9LGUT8AAACAAAAAgJ26Ej+ILlA/AAAAgAAAAID8+xQ/smNLPwAAAIAAAACAtHYbP8AhRD8AAACAAAAAgAWGJD/hejw/AAAAgAAAAIDePC0/9fM2PwAAAIAAAACAdxAzPykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="},{"n":"Body","p":"position","t":1,"v":"tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+tkqwO65HB0BYOaS+"},{"n":"Body","p":"quaternion","t":1,"v":"O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/PzuNNDwAAAAAAAAAABH8fz87jTQ8AAAAAAAAAAAR/H8/O400PAAAAAAAAAAAEfx/Pw=="},{"n":"FrontLegR","p":"position","t":1,"v":"dTymvkWBZj/Y09Y/dTymvjsZZD8Uy9U/dTymvgzNXT+xFtM/dTymvoSBVz9OYtA/dTymvnoZVT+KWc8/dTymvnoZVT8ahs8/dTymvnoZVT/dB9A/dTymviIaVT/t2NA/dTymvnEbVT8T8tE/dTymvmkdVT9zS9M/dTymvgggVT+H3NQ/dTymvvYjVT8knNY/dTymvjUpVT8bgdg/dTymvsIvVT+Zgdo/dTymvkc4VT/Jk9w/dTymvhxCVT8prt4/dTymvpBOVT+Px+A/dTymvlNcVT9z1+I/dTymvrVsVT/+1OQ/dTymvg9/VT9OueY/dTymvmCTVT/ZfOg/dTymvlCqVT8NGuo/dTymvjfDVT8Fi+s/dTymvhbeVT99y+w/dTymvpT7VT801+0/dTymvgkbVj82q+4/dTymvh09Vj/lRO8/dTymvihhVj9Jou8/dTymviuHVj9qwe8/dTymvsa/Vz9qwe8/dTymvoofWz/CwO8/dTymvryWYD8fv+8/dTymvsDnZz8wu+8/dTymvjihcD/6s+8/dTymvgQcej+CqO8/dTymvnHJgT90mO8/dTymvksfhj/Ugu8/dTymvlG9iT/1Z+8/dTymvtNqjD/YR+8/dTymvqYKjj8lI+8/dTymvvOTjj+D+u4/dTymvnehjT/SAO4/dTymvqPMij+LbOs/dTymvvtXhj+reOc/dTymvkvqgD9fteI/dTymvjP5dj9I+d0/dTymvuQPbj8NGto/dTymvuRmaD/jpdc/dTymvkWBZj/Y09Y/"},{"n":"FrontLegR","p":"quaternion","t":1,"v":"IbByvSGwcj36YTQ/+mE0P+KSY73ikmM9o3U0P6N1ND9RvTW9Ub01PWmpND9pqTQ/VwT/vFcE/zzx1zQ/8dc0PzVj0bw1Y9E8XOY0P1zmND9yig69cooOPc3MND/NzDQ//MZXvfzGVz0OhDQ/DoQ0P+j2kr3o9pI99BU0P/QVND/eAsm93gLJPT1EMz89RDM/mdMFvpnTBT5H5jE/R+YxPygPK74oDys+IeUvPyHlLz8xtlC+MbZQPsVVLT/FVS0/6PZyvuj2cj4vhio/L4YqP+xph77saYc+M+EnPzPhJz+EZJG+hGSRPs7HJT/OxyU/CW2ZvgltmT7Y9SM/2PUjPxlWob4ZVqE+8gwiP/IMIj8lkqi+JZKoPh4zID8eMyA/Vn2uvlZ9rj58mx4/fJseP/63sr7+t7I+XW0dP11tHT/2I7W+9iO1Phu7HD8buxw/Bwi2vgcItj6SeRw/knkcP/C/tb7wv7U+io4cP4qOHD/IXq++yF6vPjpdHj86XR4/gIKbvoCCmz4DeCM/A3gjP2N/Wb5jf1k+wagsP8GoLD/7rii++64oPtUJMD/VCTA/YKskvmCrJD7HRjA/x0YwP2A8I75gPCM+wFswP8BbMD9EwCG+RMAhPghyMD8IcjA/Sl4dvkpeHT7ysDA/8rAwP/q4Fr76uBY+Ag4xPwIOMT+nlg2+p5YNPpiGMT+YhjE/I2cBviNnAT61GjI/tRoyPzOK5b0ziuU9RbsyP0W7Mj9r1MO9a9TDPS1bMz8tWzM/DMievQzInj1S7TM/Uu0zP0vlbb1L5W09iGg0P4hoND/5Zhu9+WYbPVDCND9QwjQ/vJaQvLyWkDy+9jQ/vvY0P1XeDjtV3g67gQQ1P4EENT94eqU8eHqlvCjyND8o8jQ/mbsWPJm7Frw7ATU/OwE1P56YdbyemHU8rfo0P636ND+gVPu8oFT7PEDZND9A2TQ/+Pwwvfj8MD2nrjQ/p640P44jVr2OI1Y9BYY0PwWGND+Fzmu9hc5rPSdrND8nazQ/IbByvSGwcj36YTQ/+mE0Pw=="},{"n":"FrontUpLegR","p":"quaternion","t":1,"v":"TP00P3K/M7/Huji9/reSPfT9ND/LvjO/x7o4vf63kj2b/jQ/I74zv0PFOL3+t5I9Q/80P3u9M79DxTi9/reSPUP/ND97vTO/Q8U4vf63kj07ATU/hLszv0PFOL3+t5I90QU1P+22M7/Azzi9wLKSPQ8LNT8HsTO/PNo4vcCykj3sEjU/Kqkzv7jkOL2CrZI9aR01P66eM7817zi9RKiSPdwpNT/ikjO/LgQ5vQWjkj1QNjU/xoUzvyYZOb2JmJI9JUA1P/J7M78fLjm9S5OSPWNFNT8MdjO/mzg5vUuTkj0LRjU/DHYzv5s4Ob1Lk5I9xEI1P1N5M78fLjm9S5OSPS0+NT/pfTO/Hy45vYmYkj2gNzU/d4Qzv6MjOb2JmJI9ajA1P6yLM7+qDjm9x52SPeUnNT8xlDO/LgQ5vQWjkj2wIDU/D5wzv7H5OL1EqJI9ehk1P0SjM7817zi9RKiSPZQTNT8qqTO/uOQ4vYKtkj0PCzU/B7EzvzzaOL3AspI96/80P9O8M79DxTi9/reSPR/0ND+fyDO/S7A4vTy9kj3h7jQ/3c0zv86lOL08vZI9Quw0P33QM7/OpTi9esKSPZrrND8k0TO/zqU4vXrCkj2a6zQ/JNEzv86lOL16wpI9mus0PyTRM7/OpTi9esKSPULsND990DO/zqU4vXrCkj3q7DQ/1c8zv86lOL16wpI96uw0P9XPM7/OpTi9esKSPZHtND8tzzO/zqU4vXrCkj057jQ/hc4zv86lOL08vZI94e40P93NM7/OpTi9PL2SPTDwND+OzDO/zqU4vTy9kj3Y8DQ/5sszv86lOL08vZI9gPE0Pz7LM7/OpTi9PL2SPYDxND+XyjO/S7A4vTy9kj0o8jQ/l8ozv0uwOL08vZI9d/M0P0fJM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1m9zQ/WMUzv0uwOL08vZI9Bfo0P7nCM7/Huji9/reSPfz7ND/CwDO/x7o4vf63kj1M/TQ/cr8zv8e6OL3+t5I9TP00P3K/M7/Huji9/reSPQ=="},{"n":"FrontLowLegR","p":"quaternion","t":1,"v":"kSywPkD7kbyc+dU7RFFwP1MFsz5dp5G8W5TZO+rKbz+zmLg+kBSRvPd14DuZu24/46W7PrSrkLy2EOQ75iJuPzQuvD68lpC8fLjkOwcIbj84Fck+RgiPvARz9DsTYWs/SYXhPniXi7xi+Ag8JsdlP091+D65/Ie8iuUWPPPIXz/2XQk/YDyDvPXzJjwj+Fc/+8sWP6BUe7xSLDc8kdBOP6HzIj+c3G+8IxVGPJFhRT+2hCw/JLRlvCaNUTyUEz0/jdEyP6Z+Xrx5QFk8LSE3PzDYNT/n41q8KQVdPHEgND+/8TU/9blavCkFXTw6BjQ/P1I0P0axXLzYDVs8YaY1P1SpMT8xzl+87fBXPDpAOD8ktC0/mWRkvKMGUzwN/Ts/TE8oP4xKarzqeEw8/tRAP6yoIT8oLHG8tHFEPONwRj/PFBo/pmF4vOVEOzxSYUw/mQ0SPzNtf7xQcDE8/TBSP2LzCT92/YK8u5snPHSYVz8AdPg+ufyHvIrlFjzzyF8/ilm/PtlCkLwep+g7J2ZtP7JG/T1YVpq8dQIaO+P8fT9ybSg78nubvBe3UTg09H8/9DchO/J7m7wXt1E4NPR/PzgVKTvye5u8F7dRODT0fz8xJRI78nubvKzFJzg09H8/ZVOuOvJ7m7yCqPs3NPR/P1uU2Trye5u8gqj7NzT0fz/woi878nubvBe3UTg09H8/FFwsO/J7m7wXt1E4NPR/P060Kzvye5u8F7dRODT0fz9FLyM78nubvBe3UTg09H8/8KIvO/J7m7wXt1E4NPR/P4kMKzvye5u8F7dRODT0fz+2SjA78nubvBe3UTg09H8/WDk0O/J7m7wXt1E4NPR/P0GaMTvye5u8F7dRODT0fz84FSk78nubvBe3UTg09H8/xT2WPRYTm7ypMLY66UN/PyyaLj6+MJm8LlZUOxo0fD9tHHE+dCSXvBR5kjtVwXg/U5aRPisYlbx88rA7OWJ1P+j2oj68dJO8MevFOwWjcj9d+aw+G2SSvPoK0jsI5nA/kSywPkD7kbyc+dU7RFFwPw=="},{"n":"BackLegR","p":"position","t":1,"v":"dTymvp+rVT+JKRXAdTymvhCSVT+GIBXAdTymvrtEVT+nBRXAdTymvvjCVD9v2BTAdTymvhcOVD8xmRTAdTymvhgmUz9rSBTAdTymvkEOUj+b5hPAdTymvjLJUD8QdRPAdTymvoFbTz9v9RLAdTymvhTLTT+taRLAdTymvnEgTD+V1BHAdTymviRiSj/vOBHAdTymvqqaSD/ZmRDAdTymvjHTRj/C+g/AdTymvuQURT8cXw/AdTymvphpQz/ayQ7AdTymvtPZQT9CPg7AdTymviJsQD+hvg3AdTymvhMnPz8WTQ3AdTymvpUOPj9G6wzAdTymvj0nPT9WmgzAdTymvrRxPD9CWwzAdTymvpnwOz8KLgzAdTymvkSjOz8BEwzAdTymvrWJOz8oCgzAdTymvngLPD8oCgzAdTymvhCSPT9SCgzAdTymvkgWQD/QCgzAdTymvpp8Qz+iCwzAdTymvviNRz9FDQzAdTymvrX9Sz/kDwzAdTymvspsUD+pEwzAdTymvtB+VD+9GAzAdTymvnrkVz/3HgzAdTymvllpWj+BJgzAdTymvvLvWz8GLwzAdTymvrRxXD+GOAzAdTymvtZWXD9vZAzAdTymvjoGXD8o1QzAdTymvtiBWz88iA3AdTymvkbOWj8hdg7AdTymvvn3WT9tkA/AdTymvqoOWT96whDAdTymvrMkWD848xHAdTymvmZOVz89ChPAdTymvtSaVj+78hPAdTymvnIWVj/DnhTAdTymvtbFVT/3BhXAdTymvp+rVT+JKRXA"},{"n":"BackLegR","p":"quaternion","t":1,"v":"PWGJPT1hib0aNDQ/GjQ0P6VOwD2lTsC9QGozP0BqMz/6sx8++rMfvoaPMD+GjzA/vVJWPr1SVr5T6Cw/U+gsP9IYbT7SGG2+6gkrP+oJKz8ao3U+GqN1vj1JKj89SSo/zzGAPs8xgL71Sik/TUopP+auhT7mroW+VDooP1Q6KD+uu4k+rruJvp1oJz+daCc/vp+KPr6fir5tOSc/bTknP6byhj6m8oa+cvknP3L5Jz/uPXw+7j18vuutKT/rrSk/cEJhPnBCYb6BCSw/gQksPx2sPz4drD++sI8uP7CPLj/f+Bo+3/gavgfTMD8H0zA/u+3CPbvtwr0cXzM/HF8zP33oAjx96AK84gE1P+IBNT/Du5y9w7ucPYj0Mz+I9DM/9DcBvvQ3AT5UHTI/VB0yP8iYG77ImBs+gsowP4LKMD90mC++1ZUvPrKdLz+ynS8/p648vqeuPD4exC4/HsQuP3OdRr5znUY+KxMuPysTLj+Nl06+7pROPg9/LT8Pfy0/o1hOvqNYTj79gi0//YItP/mDQb75g0E+k28uP5NvLj8LYyu+C2MrPuPfLz/j3y8/N3ESvjdxEj4GRzE/BkcxPxLa8r0S2vI9fnQyP350Mj+eQcO9nkHDPcxdMz/MXTM/8S6XvfEulz2JBzQ/iQc0P+DWXb1kzF092Xw0P9l8ND9lcBS9ZXAUPTbIND82yDQ/WvCivFrwojzQ8jQ/0PI0Py6QoLsukKA72gM1P9oDNT9O0RE8TtERvDsBNT87ATU/X0axPF9GsbyJ7zQ/ie80P37GBT1+xgW9W9M0P1vTND8FqCk9BagpvTW1ND81tTQ/QMFFPUDBRb0HmTQ/B5k0P7R2Wz20dlu9eH80P3h/ND9oImw9aCJsvX9qND9/ajQ//tR4Pf7UeL11WTQ/dVk0PxYwgT0WMIG9WUw0P1lMND8ipoQ9IqaEvd1BND/dQTQ/EQGHPREBh71POzQ/Tzs0P091iD1PdYi9uTY0P7k2ND/PLIk9zyyJvcI0ND/CNDQ/PWGJPT1hib0aNDQ/GjQ0Pw=="},{"n":"BackUpLegR","p":"quaternion","t":1,"v":"y74rvxu7LD+T406+5ZttPmiuK7/Vyiw/ms5Ovt6wbT6+hyu/gPEsPyyaTr5u3W0+oWcrv/UQLT+cbU6+wARuPo5YK78IIC0/o1hOvhoXbj41Riu/YTItP2w+Tr4TLG4+ih8rvwxZLT//CU6+QltuPgHeKr9GmS0/Pq5Nvkinbj68eSq/lPstP+4lTb7eH28+JO4pv4yELj+QZky+ZcJvPiBBKb9SLC8/A3hLvj+McD7Nkii/b9MvP3aJSr4ZVnE+5xgov79IMD+x4Um+qONxPiP4J7/kZjA/ILVJvlsIcj5KKSi/BDkwP6n2Sb6vznE+HAgpv7diLz9fKUu+yM1wPjRLKr90KS4/BOdMvkxUbz4FFyu/6WAtP+P8Tb6/ZW4+N2wrv18MLT/ack6+gv9tPuKSK78E5yw/SKdOvlPQbT7Jqyu/dc0sP/vLTr59s20+hLsrv7q9LD/04E6+I6FtPlDHK7+Wsiw/rvBOvmiRbT7Vzyu/EaosPyv7Tr7shm0+fdArv8GoLD/K/U6+7IZtPu/JK7/3ryw/TfNOvsmObT57vSu/w7ssP5PjTr6Enm0+YLArv4bJLD850U6+Pq5tPuyjK7/61Sw/4L5Ovvm9bT5wmSu/duAsP8SxTr51yG0+kpErv6vnLD9Ip06+8tJtPvyMK7/q7Cw/a59OvjDYbT5diiu/4e4sP8ucTr7P2m0+XYorv+HuLD/LnE6+z9ptPgWLK7857iw/y5xOvs/abT6kjSu/mussP2ufTr4w2G0+Q5Arv/voLD+ppE6+8tJtPjGUK78M5Sw/56lOvlPQbT7ImCu/duAsP8SxTr51yG0+rp4rv5DaLD+huU6+N8NtPpSkK79S1Sw/f8FOvlq7bT7SqSu/bM8sP73GTr4ctm0+aK4rv9XKLD+azk6+3rBtPv+yK78/xiw/2NNOvp+rbT7ttiu/+MIsPxfZTr5hpm0+jLkrv7G/LD9V3k6+I6FtPiy8K78SvSw/9OBOvoSebT4jviu/w7ssP5PjTr6Enm0+y74rvxu7LD+T406+5ZttPg=="},{"n":"BackLowLegR","p":"quaternion","t":1,"v":"qFfKvl2nkTzarPo7mxtrP8Fu2L4MsI88aAUGPOXyZz9k6fO+jliLPHwPFzx0B2E/p8sCv6M7iDyrCSI8SwJcP1VqBr8Y7IY8IXYmPE7RWT9+dAq/ol2FPF2KKzw5RVc/ILURv7BVgjw7jTQ88G1SP45YG79l/Hs8EoNAPJBrSz+L/SW/GVZxPISeTTws1EI/NxowvwcIZjwwElo8/bw5P51jOL+P31s8mWRkPKGEMT+wGz6/LlZUPCZwazxrYCs/QiZBv6kTUDzXNG887fAnP9PZQb8BGE88fzBwPH0iJz/0w0C/fZFQPAK3bjxOYig/hnI6v3lAWTywA2c82VovP/bRKb+GPW083V5SPDSAPz/8GBO/48KBPKkwNjyOdVE/vqQBv3i5iDwukCA8n7BcP4MX7b4ofow898wSPBvYYj8VjNq+KVyPPPNUBzzBc2c/tOXMvoE+kTy28/07DY5qP/KYwb7+t5I8nNzvO9jwbD+SP7i+mN2TPJlk5DujzG4/oS23vokHlDwrweI7EQFvPxn/vr7hC5M8wJXsO4F4bT/+K8u+a32RPIKo+zu77Wo/qBjXvv3ZjzyxMwU82UJoP5AU4b6AYI48h20LPATiZT8vo+i+5zqNPO8DEDxd/mM/otHtvi9pjDzLShM8nKdiPz7t8L5i1os8HEIVPD3VYT8tYPK+cayLPNMTFjyfcWE/+5HyvniXizzFPRY83GNhP3va8b5qwYs88L8VPKuVYT+FfPC+W+uLPDnuFDy78mE/1q3uvj4/jDyfyBM8SG1iP2gi7L4aqIw8Ik8SPK0XYz+srei+5zqNPOAtEDy9+2M/sKzkvrPNjTzJjg08m/5kP1hz4L55dY48s+8KPFcJZj8bR9y+Px2PPI16CDzlCmc/i1TYvgywjzxoBQY8cvlnP4201L7gLZA8NLoDPMDPaD+OddG+tKuQPOPCATwvi2k/l6jOvpf/kDwH6/87FytqP39qzL56U5E88Uv9O+uoaj+G5sq+ZJKRPKBU+zvO/Go/qFfKvl2nkTzarPo7mxtrPw=="},{"n":"FrontLegL","p":"position","t":1,"v":"fa6GPopZVz8Fi+s/fa6GPoFbVz/izOs/fa6GPpRqVz/qeOw/fa6GPi2VVz9GJe0/fa6GPuzdVz8jZ+0/fa6GPscuWT8jZ+0/fa6GPuF6XD97Zu0/fa6GPoGyYT/YZO0/fa6GPqKcaD/pYO0/fa6GPhjPcD9cWu0/fa6GPjqveT/fT+0/fa6GPhhDgT95QO0/fa6GPuhNhT8oLO0/fa6GPgisiD/sEu0/fa6GPrMpiz9z9Ow/fa6GPgisjD8L0uw/fa6GPtQrjT+0q+w/fa6GPnamjD+lFOw/fa6GPr4Tiz/Hneo/fa6GPol7iD/9Teg/fa6GPlX7hD8pP+U/fa6GPi7KgD+An+E/fa6GPrlweD99s90/fa6GPhZNbz9kzNk/fa6GPsjqZj8qOtY/fa6GPmDqXz/2QNM/fa6GPp26Wj8CDtE/fa6GPi2VVz/luM8/fa6GPnKKVj8sSM8/fa6GPhqLVj8mcM8/fa6GPgiPVj9o6M8/fa6GPkaUVj/usdA/fa6GPsucVj8Uy9E/fa6GPqCmVj+UMNM/fa6GPhSzVj8z3NQ/fa6GPn/BVj/GxNY/fa6GPpHQVj9/3tg/fa6GPvTgVj/0Gts/fa6GPv7xVj9uad0/fa6GPggDVz/pt98/fa6GPmoTVz9e9OE/fa6GPiUjVz9rDuQ/fa6GPugwVz/99uU/fa6GPlw9Vz9Jouc/fa6GPjBHVz/IB+k/fa6GPrVPVz/vIOo/fa6GPvNUVz906uo/fa6GPuJYVz8LY+s/fa6GPopZVz8Fi+s/"},{"n":"FrontLegL","p":"quaternion","t":1,"v":"/RMkP/0TJD+W7Ji+luyYPkgbJz9IGyc/PDGLvjwxiz7VCTA/1QkwP1ysKL5crCg+glYwP4JWMD8gmCO+IJgjPkd3MD9HdzA/p1whvqdcIT7ejjA/3o4wPxbBH74WwR8+isgwP4rIMD+etRu+nrUbPtcXMT/XFzE/nPkVvpz5FT5rfTE/a30xPydODr4nTg4+u/IxP7vyMT8U0AS+FNAEPudvMj/nbzI/AMbzvQDG8z1s7DI/bOwyPyKr270iq9s9Y2IzP2NiMz+BJsK9gSbCPS3PMz8tzzM/3zKnvd8ypz00LjQ/NC40P50ui72dLos90H40P9B+ND/9E1y9gQlcPWK+ND9ivjQ/hZQfvYWUHz1L6jQ/S+o0P1aCxbxWgsU8kwA1P5MANT9v9Ry8b/UcPOv/ND/r/zQ/ejYrvHo2KzzusTQ/7rE0P8stLb3LLS09F4I0PxeCND/1Slm99UpZPS9pND8vaTQ/lBNtvZQTbT3pZTQ/6WU0P6THb72kx289S3Y0P0t2ND/4U2O9+FNjPXCUND9wlDQ/+HBJvfhwST0kuTQ/JLk0P1TjJb1U4yU9Sdc0P0nXND8z3AC9M9wAPRXjND8V4zQ/ZF3cvGRd3DwlzDQ/Jcw0P557D72eew89Mo80PzKPND9RMU69UTFOPeQsND/kLDQ/9aGLvfWhiz1JaDM/SWgzP7DmwL2w5sA9fxMyP38TMj/pDgK+6Q4CPlEUMD9RFDA/ufwnvrn8Jz6ugS0/roEtP/1qTr79ak4+Ka4qPymuKj8FNHG+BTRxPhsNKD8bDSg/CI+GvgiPhj55ASY/eQEmPxBdkL4QXZA+CkskP7JLJD8J/pe+Cf6XPoiFIj+IhSI/0m+fvtJvnz4hzSA/Ic0gP1JEpr5SRKY+OUUfPzlFHz+/Dqy+vw6sPsoVHj/KFR4//mCwvv5gsD5+Uh0/flIdPw4Vs74OFbM+igIdP4oCHT+MLbS+jC20PsoaHT/KGh0/WtizvlrYsz7wiiA/8IogP0pBp75KQac+/RMkP/0TJD+W7Ji+luyYPg=="},{"n":"FrontUpLegL","p":"quaternion","t":1,"v":"dAexvE65wr1aRzU/SgczP3zysLyMvsK9xEI1P+ELMz+D3bC8jL7CvT86NT9mFDM/isiwvIy+wr2oNTU//BgzP5KzsLyMvsK9WTQ1P0waMz+Ss7C8jL7CvVk0NT9MGjM/krOwvIy+wr1ZNDU/TBozP5KzsLyMvsK9WTQ1P0waMz+Ss7C8jL7CvQE1NT+kGTM/isiwvIy+wr0BNTU/pBkzP4rIsLyMvsK9qDU1P/wYMz+KyLC8jL7Cvag1NT/8GDM/isiwvIy+wr1QNjU/VRgzP4rIsLyMvsK9+DY1P60XMz+KyLC8jL7CvaA3NT8FFzM/isiwvIy+wr1HODU/XRYzP4rIsLyMvsK97zg1P7UVMz+KyLC8jL7CvZc5NT8OFTM/g92wvIy+wr3nOjU/vhMzP4PdsLyMvsK9jjs1PxYTMz+D3bC8jL7CvYY9NT93EDM/fPKwvIy+wr0lQDU/gA4zP3zysLyMvsK9HEI1P4kMMz90B7G8TrnCvRNENT/qCTM/dAexvE65wr0LRjU/mggzP3QHsbxOucK9Wkc1P0oHMz90B7G8TrnCvQJINT+jBjM/dAexvE65wr0CSDU/+wUzP3QHsbxOucK9Akg1P/sFMz9tHLG8TrnCvflJNT+rBDM/ZjGxvE65wr3oTTU/FQAzP19GsbxOucK9JlM1P9f6Mj9XW7G8D7TCvQNbNT+h8zI/SYWxvA+0wr3YZDU/JekyPzPEsbzRrsK9THE1P7HcMj8dA7K80a7Cvb99NT+WzzI/Di2yvJOpwr08iDU/GcUyPwdCsryTqcK9eo01P9u/Mj8HQrK8k6nCvXqNNT/bvzI/Di2yvJOpwr0zijU/IsMyPxYYsryTqcK9nYU1P7nHMj8dA7K80a7Cvbd/NT9GzjI/K9mxvNGuwr2BeDU/fNUyPzPEsbzRrsK9pHA1P1ndMj9BmrG8D7TCvcdoNT825TI/SYWxvA+0wr2RYTU/bOwyP1dbsbwPtMK9XFo1P6HzMj9mMbG8TrnCvZBONT8VADM/dAexvE65wr1aRzU/SgczPw=="},{"n":"FrontLowLegL","p":"quaternion","t":1,"v":"RwO4PorNRz1nLJq8NIVuPxiVlD5C7Ew9et94vEWedD8hdiY7Ci5WPZxQCLk3pn8/0H4kOwouVj2cUAi5N6Z/P4/8wToKLlY9rMWnuDemfz9V3o46Ci5WPYKoe7g3pn8/RfVWOgouVj2sxSe4N6Z/P+RO6ToKLlY9Yr68uDemfz9ybSg7Ci5WPZxQCLk3pn8/44g1OwouVj33zBK5N6Z/P/CiLzsKLlY998wSuTemfz9o6B87Ci5WPZxQCLk3pn8/W84lOwouVj2cUAi5N6Z/P+cdJzsKLlY9nFAIuTemfz9lUy47Ci5WPffMErk3pn8/K/suOwouVj33zBK5N6Z/P/28KTsKLlY998wSuTemfz/9vCk7Ci5WPffMErk3pn8/cm0oOwouVj2cUAi5N6Z/P1jKMj2c+VU90xMWu/Vnfz++hys+GCZTPQywD7ziBnw/8DNuPhdIUD2fjke88Z14P2XCjz6LiU09RdhwvG1WdT+GcqI+ZhRLPbIRiLxiZ3I/lfGvPpkSST3EX5O8LQlwP6KcuD6RuEc9O6qavLZnbj8w8Lw+TwZHPfpEnrwijm0/Vfa9PuHRRj2qK5+8tFltP7Iuvj7h0UY9m1WfvJBObT/Gosk+FNBEPUbrqLxj7mo/TFTfPgStQD30Gru89PhlPyKO9T6y1zs9fbPNvPM8YD/27gc/8l41PdO847xihFg/npgVP5+rLT3arPq8tU9PP6sJIj9qpCU9z70HvVG9RT8c0ys/3ZgePfbuD71JSz0/MjgyPx2PGT2YTBW9z0k3P2owNT/4GRc9OswXvR1aND/cKTU/+BkXPb7BF71SYTQ/WmQzP3WTGD1BSBa9NSQ2Pyi4MD80vxo9iQcUvRe8OD9t4iw/JscdPabVEL03VDw/XcQnP1OWIT2kiAy9sOZAPypSIT8+IiY9hiAHvb1SRj/ItRk/gSErPTvHAL3DR0w/OBURPzJVMD2ADvO8Un5SP4WUBz9gkzU9BirjvL68WD8ZVuE+KERAPWK+vLzIe2U/RwO4PorNRz1nLJq8NIVuPw=="},{"n":"BackLegL","p":"position","t":1,"v":"fa6GPvuWOT9WggvAfa6GPscpOj9WggvAfa6GPh3mOz+AggvAfa6GPs7CPj/9ggvAfa6GPhefQj8jhAvAfa6GPqs+Rz/whQvAfa6GPhNJTD8NiQvAfa6GPnpTUT9QjQvAfa6GPg7zVT8MkwvAfa6GPlfPWT8XmgvAfa6GPgisXD+cogvAfa6GPl5oXj9HrAvAfa6GPiv7Xj8XtwvAfa6GPiv7Xj/J5QvAfa6GPoz4Xj/qWwzAfa6GPq7wXj9ZFw3Afa6GPqTfXj+7Dw7Afa6GPtfAXj96Ng/Afa6GPgCRXj+jdRDAfa6GPjBMXj+nsxHAfa6GPm/wXT931hLAfa6GPhh9XT/JyBPAfa6GPh/0XD8xfBTAfa6GPn5XXD/R6BTAfa6GPnqqWz+zDBXAfa6GPgHeWj9cAxXAfa6GPgDjWT8u5xTAfa6GPh+6WD/+txTAfa6GPgZkVz/NdRTAfa6GPqziVT9CIRTAfa6GPrA4VD8GuxPAfa6GPqlqUj89RBPAfa6GPix9UD+2vhLAfa6GPnB3Tj+6LBLAfa6GPqpgTD/BkBHAfa6GPl9BSj/l7RDAfa6GPgskSD+ZRxDAfa6GPowQRj8joQ/Afa6GPrYQRD9I/g7Afa6GPrYtQj94Yg7Afa6GPmlvQD9T0A3Afa6GPrbbPj/LSg3Afa6GPtl3PT8s1AzAfa6GPmtIPD/GbQzAfa6GPrpOOz87GQzAfa6GPr2MOj801wvAfa6GPsUDOj/bpwvAfa6GPtmxOT+siwvAfa6GPvuWOT9WggvA"},{"n":"BackLegL","p":"quaternion","t":1,"v":"XvQtP170LT9eS0i+XktIPioALj8qAC4/datHvnWrRz4+Ii4/PiIuP/rQRb760EU+S1kuP0tZLj+MvkK+jL5CPvilLj/4pS4/rWk+vg5nPj7uCC8/7ggvP86lOL7OpTg+e4MvP3uDLz+kNjG+BTQxPkAYMD9AGDA/z70nvs+9Jz5DxTA/Q8UwP+nxG77p8Rs+SYUxP0mFMT8AqQ2+AKkNPntOMj97TjI/5dX5vabQ+T1vEjM/bxIzPxTo070U6NM9YcMzP2HDMz9HWqq9R1qqPVFOND9RTjQ/EoOAvRKDgD2wrDQ/sKw0P1jKMr1YyjI9tOU0P7TlND/XUdW811HVPJMANT+TADU/Ga0jvBmtIzzaAzU/2gM1PxR5kjsUeZK7vvY0v772NL+WIY68liGOPCbfNL8m3zS/aLPqvGiz6jwBwTS/AcE0v/rVHL124Bw9NKI0vzSiNL/IBz29yAc9PVWHNL9VhzS/++hUvfvoVD1LdjS/S3Y0v/8+Y73/PmM9tHE0v7RxNL9YkGa9WJBmPbLXM7+y1zO/q+ekvavnpD02djG/NnYxv7bbDr622w4+yhUuv8oVLr9fe0a+X3tGPjsZLL87GSy/1H1gvtR9YD5WKyu/Visrv9mUa77ZlGs+AwkqvwMJKr+mYXi+pmF4PoPdKL+D3Si/+GuCvvhrgj7L+Ce/y/gnv5T2hr6U9oY+MLsnvzC7J7+rJoi+qyaIPnJtKL9ybSi/waiEvhGqhD4wEiq/MBIqvwn+d74J/nc+zVgsv81YLL8Fbl2+BW5dPgzILr8MyC6/vW88vr1vPD4b9TC/G/Uwv1mGGL5Zhhg+QGozv0BqM7+lTsC941PAPeIBNT/iATU/5X4HPOV+B7ybAzQ/mwM0P8FumL3Bbpg9NEsyPzRLMj97Tvq9e076PdcXMT/XFzE/eQEWvnkBFj73ATA/9wEwP600Kb6tNCk+fjUvP341Lz/a/jW+2v41Pk+SLj9Pki4/CYo/vgmKPz7cES4/3BEuPwu1Rr4LtUY+XvQtP170LT9eS0i+XktIPg=="},{"n":"BackUpLegL","p":"quaternion","t":1,"v":"iNdVPr7ZZj7lRCs/1T4tP4jXVT6+2WY+5UQrP9U+LT+I11U+vtlmPuVEKz/VPi0/iNdVPr7ZZj7lRCs/1T4tP4jXVT6+2WY+5UQrP9U+LT+I11U+vtlmPuVEKz/VPi0/iNdVPl3cZj49RCs/fT8tP+nUVT5d3GY+7kIrP8xALT9K0lU+nOFmPk9AKz9sQy0/bcpVPtrmZj64Oys/AkgtP4/CVT4Y7GY+0jUrP0BNLT+yulU+lPZmPp0uKz8dVS0/l61VPhEBZz5wJSs/ol0tPxqjVT6NC2c+6xwrP89mLT+emFU+CRZnPrUVKz9dbS0/wZBVPkgbZz53ECs/m3ItPyKOVT7nHWc+MA0rP+J1LT+Ci1U+hiBnPokMKz+Kdi0/Io5VPucdZz7YDSs/OnUtP2CTVT6oGGc+xxErP0xxLT89m1U+ahNnPq0XKz9may0/uaVVPu4IZz6KHys/MGQtP9WyVT7S+2Y+XykrP1xaLT+PwlU+t+5mPoM0Kz83Ty0/StJVPvzeZj6eQSs/HEItPwzNVT475GY+sD0rPwtGLT8ao1U+jQtnPpMdKz+AZS0/rW5VPr06Zz7o9io/gostPzdPVT6TV2c+UN8qPxqjLT9hMlU+yXFnPrDJKj+7uC0/VftUPpijZz5moCo/teAtP9OkVD5792c+NV4qPz4iLj8hH1Q+EXBoPvD5KT/kgy4/AmVTPtcXaT6obyk/PQovP5CDUj5Q5Gk+68UoP22tLz++pFE+Ka5qPtYcKD9MTzA/dAdRPhk5az7fpic/Xb8wP+TaUD5rYGs+woYnPyveMD8vF1E+/itrPlOzJz+SszA/TTJSPrYtaj5RiCg/aOgvP7vVUz6asWg+48IpP/q4Lj8e4VQ+z71nPhWMKj8G9S0/11FVPpNXZz743yo/c6ItP6WDVT5jKGc++wUrPxh9LT+5pVU+7ghnPoofKz+IYy0/srpVPvXzZj7sLys/zlMtP23KVT7a5mY+EDsrPwJILT/p1FU+XdxmPpZDKz8lQC0/iNdVPr7ZZj7lRCs/1T4tPw=="},{"n":"BackLowLegL","p":"quaternion","t":1,"v":"Mo+8vrSrELxCYGW72v5tP4KQvL60qxC8QmBluzP+bT+kiLy+tKsQvEJgZbsqAG4/+3S8vqbVELxCYGW7GQRuP+BnvL6m1RC8QmBlu7gGbj+CkLy+tKsQvEJgZbsz/m0/xEK9vrSrELwHCGa7z9ptP/Tgvr7DgRC8WP9nuzyIbT/jwsG+4C0QvPrta7vQ8mw/0xPGvhqGD7woLHG7Fw5sP1jFy75V3g684Ll3u8vWaj/qldK+rOINvHUfgLvKVGk//B3avgTnDLzdtYS7dJhnPyUG4b5b6wu8YviIu8jvZT+zQea+pBkLvFvri7uDo2Q/ctzpvt5xCryPNo675bhjPx3m6778HQq8GoaPu4syYz8vaey+/B0KvP3Zj7vQD2M/JnDrvu1HCrw4Mo+7sVBjPyPz6L7Qmwq8yY6Nu4j0Yz+Q2uS+lkMLvJZDi7tM/WQ/aQDfvk0VDLzWqIe7nG1mP6Et177nOg28jL6CuxdIaD+wIM2+Y7QOvDGxebtui2o/UYjAvtFXELyp9mm7YTJtP7+CxL4MsA+81zRvu1JhbD/HRuC+W+sLvJxQiLv3HmY/Baj5vrn8B7xBt5e7lX1fP2A8A7+FsQW8hZSfu+/JWz9CPgi/JuQDvFvOpbvQuFg/6j4Qv0mdALwOT6+7onpTP8xiGr+mYfi7ucK7u3sxTD/OUyW/S+Xtuw4yybvOcEM/NpMvvyvB4ru5pdW75Ek6PxnnN7+zmNi7Mc7fu9cSMj8joT2/Ug/Ru82v5rt/9is/BK1Av7AgzbuMSuq7SIooPyNnQb8HJcy7NUbru6K0Jz/+YEC/knTNu6n26bvK4Cg/nDM6v7ml1btIbeK7zqovP5/lKb8B++i7HsTOu557Pz+EuxO/mUf+u5KRs7uqDlE/+vICv3fbBbyjQJ+72PVbP+vF8L42dgm8FHmSuzbqYT+J0t6+Pj8MvNaoh7vAeGY/73LRvp4MDrxf7367U5ZpP2Khxr4ahg+87dNxu/Lvaz+tab6+w4EQvJNXZ7vTn20/Mo+8vrSrELxCYGW72v5tPw=="},{"n":"Back","p":"position","t":1,"v":"CTgEvQMmtD/1vhnACTgEvbRxtD/GvxnACTgEvcFWtT87whnACTgEvTHTtj9+xhnACTgEvdvcuD86zBnACTgEvRxfuz9G0xnACTgEvSU7vj9N2xnACTgEvV9GwT/84xnACTgEvexRxD+B7BnACTgEvaEtxz+I9BnACTgEvTawyT+9+xnACTgEveC5yz95ARrACTgEvVA2zT+SBRrACTgEvVwbzj8xCBrACTgEvQ5nzj8DCRrACTgEvfbRzT9fBxrACTgEvbIRzD91AhrACTgEvZs4yT9u+hnACTgEvbt+xT/I7xnACTgEvV9GwT/84xnACTgEvQIOvT8G2BnACTgEvXZUuT+KzRnACTgEvV97tj+CxRnACTgEvce6tD+YwBnACTgEvQMmtD/1vhnACTgEvdR9tD/wvxnACTgEvZSHtT/jwhnACTgEvac/tz+kxxnACTgEvfuWuT8xzhnACTgEvWVwvD9i1hnACTgEvamfvz873xnACTgEvWftwj+S6BnACTgEvawcxj+V8RnACTgEvRb2yD+c+RnACTgEvWpNyz8qABrACTgEvX0FzT8UBRrACTgEvT0Pzj8HCBrACTgEvQ5nzj8DCRrACTgEvS3szT+JBxrACTgEvep4zD+bAxrACTgEvb0Yyj/j/BnACTgEvWPuxj/g8xnACTgEvW05wz9k6RnACTgEvVBTvz9q3hnACTgEva6euz/t0xnACTgEvVR0uD8UyxnACTgEvdMTtj9dxBnACTgEveSgtD9EwBnACTgEvQMmtD/1vhnA"},{"n":"Tail2","p":"quaternion","t":1,"v":"4NYdvwAAAAAAAACAJo1JP6LRHb8AAAAAAAAAgBWRST9AwR2/AAAAAAAAAICInUk/YaYdvwAAAAAAAACAgbJJPwaBHb8AAAAAAAAAgP/PST8vUR2/AAAAAAAAAIAB9kk/MxYdvwAAAAAAAACAOiNKP2PRHL8AAAAAAAAAgE9YSj8OhBy/AAAAAAAAAICalEo/jC0cvwAAAAAAAACAc9dKP33QG78AAAAAAAAAgOIeSz/fbBu/AAAAAAAAAICQa0s/qwQbvwAAAAAAAACA3LpLP9mZGr8AAAAAAAAAgHgLTD+2LRq/AAAAAAAAAIBkXUw/48IZvwAAAAAAAACAAK5MPwhaGb8AAAAAAAAAgKT8TD/D9Ri/AAAAAAAAAIBaR00/vJYYvwAAAAAAAACAeo1NP5I/GL8AAAAAAAAAgFvOTT9F8Be/AAAAAAAAAIBXCU4/zqoXvwAAAAAAAACAdTxOP4NuF78AAAAAAAAAgF5oTj9cPRe/AAAAAAAAAIBpjE4/sRYXvwAAAAAAAACAl6hOPyv7Fr8AAAAAAAAAgOi8Tj/I6ha/AAAAAAAAAIC0yE4/iuUWvwAAAAAAAACAo8xOP7fuFr8AAAAAAAAAgBXGTj+WCRe/AAAAAAAAAIBssk4/djcXvwAAAAAAAACAAJFOP2B2F78AAAAAAAAAgHhiTj/8xhe/AAAAAAAAAIB8J04/+icYvwAAAAAAAACADeBNP7yWGL8AAAAAAAAAgHqNTT/xERm/AAAAAAAAAIBhMk0/q5UZvwAAAAAAAACAFNBMP6MeGr8AAAAAAAAAgC9pTD/rqBq/AAAAAAAAAIBUAEw/5DEbvwAAAAAAAACAIJhLP060G78AAAAAAAAAgIM0Sz+MLRy/AAAAAAAAAIBz10o//pocvwAAAAAAAACA6IJKPwX6HL8AAAAAAAAAgNo4Sj9SSR2/AAAAAAAAAIDn+0k/7IYdvwAAAAAAAACAaMtJP32zHb8AAAAAAAAAgKyoST+zzR2/AAAAAAAAAIC0k0k/4NYdvwAAAAAAAACAJo1JPw=="},{"n":"Tail3","p":"quaternion","t":1,"v":"AAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAAAAAIAuc3o/Zw9UvgAAAAAAAACALnN6P2cPVL4AAAAAAAAAgC5zej9nD1S+AAAAAA=="},{"n":"Tail4","p":"quaternion","t":1,"v":"L1FdPgAAAAAAAACAu/J5P5wWXD4AAAAAAAAAgGwEej8OSlg+AAAAAAAAAICCOXo/7dNRPgAAAAAAAACAU5F6P3i5SD4AAAAAAAAAgJoIez/BHD0+AAAAAAAAAIDImHs/rVEvPgAAAAAAAACAsDh8P9DQHz4AAAAAAAAAgC/dfD/yQQ8+AAAAAAAAAIDIe30/aan8PQAAAAAAAACATgt+P/lm2z0AAAAAAAAAgCuHfj+y17s9AAAAAAAAAIBw634/x9eePQAAAAAAAACAvTp/PwzlhD0AAAAAAAAAgLh1fz9OnFw9AAAAAAAAAAD5oH8/1GUxPQAAAAAAAAAAZcJ/P9VbAz0AAAAAAAAAAJTefz9U46U8AAAAAAAAAAA98n8/UWYDPAAAAAAAAAAACf5/P8OBkLsAAAAAAAAAAFj/fz9aDYm8AAAAAAAAAADT9n8/hV/qvAAAAAAAAAAAIeV/P/SmIr0AAAAAAAAAADrMfz86kku9AAAAAAAAAAC8rn8/9OBuvQAAAAAAAAAAl5B/P671hb0AAAAAAAAAAMFzfz+JKZG9AAAAAAAAAACBW38/jgGZvQAAAAAAAAAAKEl/P3Oinb0AAAAAAAAAAFw9fz8mNp+9AAAAAAAAAABtOX8/IqubvQAAAAAAAAAAmkJ/P2+7kL0AAAAAAAAAAClcfz+nrny9AAAAAAAAAAB7g38/kSdJvQAAAAAAAAAAtLB/P+V+B70AAAAAAAAAAPXbfz/TvGO8AAAAAAAAAABy+X8/jL4CPAAAAAAAAAAACf5/P4TTAj0AAAAAAAAAAJTefz8XK2o9AAAAAAAAAACFlH8/iJ2pPQAAAAAAAAAAjh5/P+QU3T0AAAAAAAAAAEWBfj9d3AY+AAAAAAAAAAAuxX0/6/8cPgAAAAAAAAAAXfl8P3FaMD4AAAAAAAAAAOQsfD/UfUA+AAAAAAAAAAB+b3s/TyNNPgAAAAAAAAAAls96P8woVj4AAAAAAAAAAABXej+si1s+AAAAAAAAAABKDHo/L1FdPgAAAAAAAACAu/J5Pw=="},{"n":"Shoulders","p":"quaternion","t":1,"v":"CvQJvN6wdb/CEo++4bTgPPC/FbyFsXW/cxGPvlZl3zyjIzm8hbF1vzUMj767Yds8h/lyvN6wdb9XBI++AtTUPI1/n7zmrnW/PPeOvvlOzDygbMq8+Kp1v9Hojr5cj8I8u0T1vLmldb8X2Y6+sfm4PFxaDb0sn3W/rMqOvqd0sDx2cRu9Rpl1vy/Ajr7gEKo8h+EjvVeVdb9SuI6+MEymPKxWJr2vlHW/AreOvpYmpTzfwyW9PZt1v3KKjr6AZaU8q+ckveaudb/ABI6+aqSlPC9uI71bznW/CTONvlTjpTwJ+SC9XvR1vxE2jL5U46U8WTQdvWEadr+4O4u+W86lPKAVGL3WOXa/P2+KvoBlpTxO0RG9HlB2vxzwib66vaQ80JsKvfNZdr/JyIm+Ga2jPCgK9LxlU3a/RDSKvrq9pDypMLa8fjp2vwg9i779vKk8HOtivGEadr+zXoy+K9mxPBGN7rvJAna/IhqNvgLxujyze/K6v/F1v8mOjb56GcU8yhp1Ow3gdb9V9o2+SiTRPL4wGTwMzXW/xlCOvpeo3jykpXI8srp1v3ybjr6UE+08PUSjPFiodb931o6+e737PCPzyDynlnW/VwSPvs7fBD35D+k8lId1v80jj74ZOQs9fXkBPSB7db/FOI++P4wQPSgPCz1McXW/4UWPvk+vFD3vchE9vmp1v75Nj75QjRc9SMQUPXdndb9dUI++vjAZPRVXFT3PZnW/rVGPvpqZGT3LuRQ9XW11v2wmj74lehk9kfITPQaBdb+ppI6+r1oZPYKtEj0sn3W/z9qNvkImGT1OYhA938N1vxXjjL5f0hg9Er0MPYnqdb+86Iu+i1QYPWGJBz32C3a/tRWLvsyXFz3NkgA9NSR2vyeIir6gphY93h/vPKkwdr8aUYq+mEwVPQnh0TygMna/SYCKvpCDEj01e6A8fCd2vw8oi74E5ww9b9g2PEUNdr/dQYy+64sEPeRO6Trz5XW/V5WNvoHs9TyFd7m7mMB1v+epjr7jcOY8CvQJvN6wdb/CEo++4bTgPA=="},{"n":"Head","p":"quaternion","t":1,"v":"660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8P+utIb9Zi0++4L4OPqg6PD/rrSG/WYtPvuC+Dj6oOjw/660hv1mLT77gvg4+qDo8Pw=="},{"n":"Torso","p":"quaternion","t":1,"v":"eR5cPWK+vDhYHM68qIx/P3keXD2CqPs4/1vJvFCNfz/2KFw9za9mOd5Zu7zvj38/9ihcPb06xzmAZaW83pN/P/YoXD0NbBU6ybCKvMyXfz/2KFw9vTpHOrVUXrwTm38/9ihcPT7LczoUXCy8sp1/P/YoXD3Jjo06YDwDvAKffz/2KFw9xvmbOoLix7upn38/9ihcPazFpzoUeZK7UaB/P/YoXD0e4bQ6Sx86u/mgfz/2KFw9BK3AOt2Ynrr5oH8/9ihcPep4zDrqeMw5+aB/P/YoXD3QRNg6gqj7Ovmgfz/2KFw9K8HiOqyLWzv5oH8/9ihcPYY97Trqspg7UaB/P/YoXD1VavY67Q2+O1Ggfz/2KFw9Dvj8Ov2C3Tupn38/9ihcPePCATtVavY7Ap9/P/YoXD00ugM73bUEPAKffz/2KFw9wAkFO6QZCzwCn38/9ihcPYWxBTtjtA48Wp5/P/YoXD1LWQY77wMQPFqefz/2KFw9bxIDO33oAjwCn38/9ihcPT7L8zo7jbQ7UaB/P/YoXD0uVtQ6ZVOuOvmgfz/2KFw9w2SqOj4/jLtRoH8/9ihcPT7Lczp0KS68sp1/P/YoXD0NbBU6NnaJvMyXfz/2KFw998ySOdu/srzmkX8/eR5cPWK+vDhYHM68qIx/P3keXD2sxSe4xAjhvLmIfz95Hlw9rMUnubpm8rzLhH8/eR5cPcmOjbklBgG93IB/P/0TXD2P/MG5RN0Hve58fz/9E1w9+u3ruT6uDb1Oen8//RNcPZxQCLobZBK9r3d/P/0TXD0NbBW6VwkWvRB1fz/9E1w9aOgfuuqyGL3Bc38//RNcPZYmJbrGihq9cXJ/P4EJXD3DZCq6YLAbvclxfz+BCVw92gMtuiVYHL3JcX8/gQlcPdoDLbqMoRy9InF/P4EJXD3woi+6AcEcvSJxfz+BCVw98KIvugHBHL0icX8//RNcPffMEroVVxW9uHV/P/0TXD0kC5i5WOIBvTSAfz95Hlw9rMUntzDw3LxhiX8/eR5cPWK+vDhYHM68qIx/Pw=="},{"n":"BackFootR","p":"position","t":1,"v":"7PpVv83MzD0fS1/A7PpVv0I+KD7r4mTA7PpVvwtjqz53hHPA7PpVv0jhAj8BE4HA7PpVv5FEFz/83oPA7PpVv0a2Gz8JFoPA7PpVv7ubHz9JooDA7PpVv6neIj/433jA7PpVv7VsJT+nIm3A7PpVv+lDJz+JmF7A7PpVv091KD9VME7A7PpVvwQhKT/ECD3A7PpVv1BwKT9rKyzA7PpVv9+JKT9oXBzA7PpVvyaNKT+IEQ7A7PpVv6KcID/12/u/7PpVv80jBz+VYNW/7PpVv6kT0D6NnLW/7PpVvzPEoT7pSKa/7PpVv0Ihgj5MiaC/7PpVv5KzUD6jI52/7PpVvzgVKT5795u/7PpVv3v3Bz5n1Zu/7PpVv9y62z2s/5u/7PpVv83MzD3pJp2/7PpVv83MzD3AJqO/7PpVv83MzD1vZK6/7PpVv83MzD1xWry/7PpVv83MzD3f4Mu/7PpVv83MzD2cUNy/7PpVv83MzD3RP+2/7PpVv83MzD0XZf6/7PpVv83MzD2HxAfA7PpVv83MzD1kQBDA7PpVv83MzD1GlBjA7PpVv83MzD3ysCDA7PpVv83MzD17iCjA7PpVv83MzD0XDjDA7PpVv83MzD2oNTfA7PpVv83MzD048z3A7PpVv83MzD1+OkTA7PpVv83MzD1Y/0nA7PpVv83MzD2DNE/A7PpVv83MzD1kzFPA7PpVv83MzD3pt1fA7PpVv83MzD0u51rA7PpVv83MzD3YR13A7PpVv83MzD0Vxl7A7PpVv83MzD0fS1/A"},{"n":"BackFootR","p":"quaternion","t":1,"v":"KQU1PwAAAIAAAACAKQU1PwQcOj8AAACAAAAAgKTHLz+9xkY/AAAAgAAAAIAqUiE/aVJSPwAAAIAAAACAu/IRP2ZmVj8AAACAAAAAgH7jCz9mZlY/AAAAgAAAAIB+4ws/ZmZWPwAAAIAAAACAfuMLP2ZmVj8AAACAAAAAgH7jCz9mZlY/AAAAgAAAAIB+4ws/ZmZWPwAAAIAAAACAfuMLP2ZmVj8AAACAAAAAgH7jCz9mZlY/AAAAgAAAAIB+4ws/ZmZWPwAAAIAAAACAfuMLP2ZmVj8AAACAAAAAgH7jCz9mZlY/AAAAgAAAAIB+4ws/G7tUPwAAAIAAAACArWkOPwKfTz8AAACAAAAAgN/DFT+6g0g/AAAAgAAAAIATJx8/vAVCPwAAAIAAAACAYAInPw4VOz8AAACAAAAAgIe/Lj/6fjI/AAAAgAAAAIAsgjc/PKUrPwAAAIAAAACAeO49PwZHKT8AAACAAAAAgMwLQD8MPC8/AAAAgAAAAIC+nzo/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1Pw=="},{"n":"FrontFootL","p":"position","t":1,"v":"SWNcPzOnGz9v9U5ASWNcP22QCT/+1FBASWNcP2+BtD4wu1VASWNcP2rBKz5ioVpASWNcP6PMxj3HgFxASWNcP6PMxj1hpltASWNcP+HRxj2LT1lASWNcP13cxj1uwFVASWNcPxjsxj0oLFFASWNcP08Gxz2yuktASWNcPwIrxz0qjEVASWNcP3Bfxz0buz5ASWNcP1qexz0gXjdASWNcPz3yxz25iC9ASWNcP9pVyD3xSydASWNcP67TyD2qtx5ASWNcP3tmyT172hVASWNcP38Tyj34wgxASWNcPzblyj05fwNASWNcP2LWyz1LPPQ/SWNcP4DxzD2aX+E/SWNcPwtBzj1ljc4/SWNcP0PKzz2V8bs/SWNcP6KX0T2Lw6k/SWNcP2HD0z35Tpg/SWNcP3hi1j2oAIg/SWNcP1Sp2T0fEXM/SWNcP5vm3T0lWFw/SWNcP8Xm4z2V1FE/SWNcP6THDz6V1FE/SWNcP4hLTj6V1FE/SWNcPyPbiT5/TVY/SWNcPxO4tT69b2Q/SWNcP9UJ6D6dnXw/SWNcP77eDT8K3I4/SWNcPz0nJT/rbqI/SWNcP8r9Nj/VIbc/SWNcP2DNQT/cRss/SWNcP99PRT9oy90/SWNcP99PRT/jGfA/SWNcP99PRT9QAQJASWNcP99PRT9MpgxASWNcP99PRT94tBdASWNcP99PRT9/wSJASWNcP99PRT9eYy1ASWNcP99PRT+oUjdASWNcP99PRT/Wc0BASWNcPzV7MD+vQkpASWNcPzOnGz9v9U5A"},{"n":"FrontFootL","p":"quaternion","t":1,"v":"3uVKPwAAAIAAAACAixocPwoRSD8AAACAAAAAgOm3Hz8hWUA/AAAAgAAAAIA17yg/BDk4PwAAAIAAAACAO8IxPykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8s8Tg/AAAAgAAAAIA2AjE/Ja8+PwAAAIAAAACA7s4qPzGxQT8AAACAAAAAgAZkJz+wOEQ/AAAAgAAAAIB/aiQ/A0NGPwAAAIAAAACACvQhP/3ZRz8AAACAAAAAgBH8Hz92Gkk/AAAAgAAAAIBeaB4/vytKPwAAAIAAAACADwsdPzwxSz8AAACAAAAAgD24Gz8tQ0w/AAAAgAAAAIDKTxo/A1tNPwAAAIAAAACAjNsYP4leTj8AAACAAAAAgEZ8Fz+RRE8/AAAAgAAAAIALQRY/UAFQPwAAAIAAAACA5zoVP4+NUD8AAACAAAAAgPN2FD+n6FA/AAAAgAAAAIB/9hM/fhhRPwAAAIAAAACA/7ITP+kmUT8AAACAAAAAgK6eEz+EEk4/AAAAgAAAAIDS4xc/3uVKPwAAAIAAAACAixocPw=="},{"n":"BackFootL","p":"position","t":1,"v":"G/VIP83MzD3SjJ2/G/VIP83MzD1aL56/G/VIP83MzD07GaC/G/VIP83MzD3CTKO/G/VIP83MzD2Xyqe/G/VIP83MzD1oka2/G/VIP83MzD1FnrS/G/VIP83MzD3y6ry/G/VIP83MzD3nb8a/G/VIP83MzD0EIdG/G/VIP83MzD3Y8Ny/G/VIP83MzD1gzem/G/VIP83MzD31ofe/G/VIP83MzD2AKwPAG/VIP83MzD3R6ArAG/VIP83MzD0F+hLAG/VIP83MzD3kThvAG/VIP83MzD221iPAG/VIP83MzD2ifyzAG/VIP83MzD3KNzXAG/VIP83MzD3/7D3AG/VIP83MzD1ljUbAG/VIP83MzD3IB0/AG/VIP83MzD0bTFfAG/VIP83MzD0fS1/AG/VIPz1EIz7BrWnAG/VIPw+0oj5+NXfAG/VIP3+89z4KEYHAG/VIP0gWED9i+ILAG/VIP0i/FT++MILAG/VIP662Gj+Agn/AG/VIP63dHj/5LHfAG/VIP0sfIj/whWvAG/VIP5p3JD+kGV3AG/VIPzv8JT+m1UzAG/VIPx/XJj9e1zvAG/VIPww8Jz9CJivAG/VIP9FcJz+dhRvAG/VIP79gJz9uaQ3AG/VIP4WZHj8U7fq/G/VIP8GQBT9p49S/G/VIP6zizT5QqrW/G/VIP+cYoD7k96a/G/VIPytqgD4ZyqG/G/VIP1lMTD5Jup6/G/VIPybkIz6fq52/G/VIP4ofAz7SjJ2/G/VIP5V91z3SjJ2/G/VIP83MzD3SjJ2/"},{"n":"BackFootL","p":"quaternion","t":1,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PzTXOT8AAACAAAAAgAoRMD9u3UU/AAAAgAAAAIDnbyI/EeRQPwAAAIAAAACADf0TP2zPVD8AAACAAAAAgIhLDj9sz1Q/AAAAgAAAAICISw4/bM9UPwAAAIAAAACAiEsOP2zPVD8AAACAAAAAgIhLDj9sz1Q/AAAAgAAAAICISw4/bM9UPwAAAIAAAACAiEsOP2zPVD8AAACAAAAAgIhLDj9sz1Q/AAAAgAAAAICISw4/bM9UPwAAAIAAAACAiEsOP2zPVD8AAACAAAAAgIhLDj9sz1Q/AAAAgAAAAICISw4/3llTPwAAAIAAAACAAHQQP0LPTj8AAACAAAAAgJzhFj/sUUg/AAAAgAAAAID+ZR8/BBxCPwAAAIAAAACAKegmP4kMOz8AAACAAAAAgAzILj8dAzI/AAAAgAAAAIAa+jc/RKgqPwAAAIAAAACA4dE+P+cYKD8AAACAAAAAgOgTQT/nqS4/AAAAgAAAAIC3KDs/KQU1PwAAAIAAAACAKQU1Pw=="}]},{"name":"Walk","d":2.6667,"k":[{"n":"FrontFootR","p":"position","t":2,"v":"wmlpv83MzD3JjiU/wmlpv2VTTj4nFBo/wmlpv0tZ1j75gwE/wmlpvz0nBT+uEuw+wmlpv54kBT/lRAM/wmlpv/4OBT8+yys/wmlpvy7KBD8JG24/wmlpv2E3BD+rz6E/wmlpv8E5Az94f9A/wmlpv9LGAT/x1/w/wmlpv0PK/z4CDhFAwmlpv8JM+z5S8h5Awmlpv0ZC6z4WGCpAwmlpv034xT7cSzRAwmlpv/IHkz74pTxAwmlpvy1gQj5eaEJAwmlpvwae+z3ye0VAwmlpv83MzD23XUZAwmlpv83MzD0H00RAwmlpv83MzD1FKkBAwmlpv83MzD2DaThAwmlpv83MzD00ui1Awmlpv83MzD2wciBAwmlpv83MzD0ZHBFAwmlpv83MzD03cQBAwmlpv83MzD1moN4/wmlpv83MzD2hSr0/wmlpv83MzD1znZ4/wmlpv83MzD1rDoQ/wmlpv83MzD2aX10/wmlpv83MzD2SXD4/wmlpv83MzD2MuSs/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/wmlpv83MzD3JjiU/"},{"n":"FrontFootR","p":"quaternion","t":2,"v":"KQU1PwAAAIAAAACAKQU1P/s/Tz8AAACAAAAAgJlHFj/h0XY/AAAAgAAAAIDj34c+k29+PwAAAIAAAACAbATiPZNvfj8AAACAAAAAgOkO4j1Ebn4/AAAAgAAAAICNXeI9/Wp+PwAAAIAAAACANlnjPSBjfj8AAACAAAAAgPxv5T0EVn4/AAAAgAAAAID5D+k9W0J+PwAAAIAAAACAo1juPcwofj8AAACAAAAAgAE19T2vCH4/AAAAgAAAAIAnZv092Xx8PwAAAIAAAACAfQUpPt/DdT8AAACAAAAAgPxSjz5xj2U/AAAAgAAAAIB4nOI+5INOPwAAAIAAAACAKEkXP2rBOz8AAACAAAAAgBAGLj8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8="},{"n":"Body","p":"position","t":2,"v":"tvg0PncQBUC5jZa+DLAvPpBrBUC5jZa+2VofPj55BkC5jZa+n7AEPv0TCEC5jZa+YRrGPfPlCUC5jZa+4uR+PbKAC0C5jZa+JLn8PGGODEC5jZa+tkqwO3npDEC5jZa+KxiVvGyyDEC5jZa+YJM1vUUNDEC5jZa+vHSTvS4EC0C5jZa+JNHLvf+yCUC5jZa+M23/vfFGCEC5jZa+cAgVvsP1BkC5jZa+VHQkvoHsBUC5jZa+0XktvoRHBUC5jZa+cVowvncQBUC5jZa+/8oqvpBrBUC5jZa+d6EZvj55BkC5jZa+mGn7vf0TCEC5jZa+Pzq1vfPlCUC5jZa+ceZXvbKAC0C5jZa+u5unvGGODEC5jZa+tkqwO3npDEC5jZa+z2vsPGyyDEC5jZa+VmVfPUUNDEC5jZa+C7WmPS4EC0C5jZa+tOXcPf+yCUC5jZa+yxAHPvFGCEC5jZa+5UQbPsP1BkC5jZa+uMwpPoHsBUC5jZa+pkQyPoRHBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+tvg0PncQBUC5jZa+"},{"n":"FrontLegR","p":"position","t":2,"v":"dTymvu6UTj9qwe8/dTymvtuFTj9qwe8/dTymvqNYTj9qwe8/dTymvvYLTj9qwe8/dTymvnugTT9qwe8/dTymvsoaTT9qwe8/dTymvtB+TD9qwe8/dTymvmvUSz9qwe8/dTymvsgkSz9qwe8/dTymvrN7Sj9qwe8/dTymvgnhST9qwe8/dTymvqdcST9qwe8/dTymvnP0SD9qwe8/dTymvg2rSD9qwe8/dTymvnOASD9qwe8/dTymvk91SD9qwe8/dTymvgGHSD9qwe8/dTymvuG0SD9qwe8/dTymvjkoST9qwe8/dTymvlQdSj9qwe8/dTymvva0Sz9qwe8/dTymvgAdTj9qwe8/dTymvryRUT9qwe8/dTymvkJbVj9qwe8/dTymvol7XD9qwe8/dTymvtPBYj9qwe8/dTymvlXeZj9qwe8/dTymvkgWaD9qwe8/dTymvqLRZT9qwe8/dTymvipvXz9qwe8/dTymvgw8Vz9qwe8/dTymvu3YUD9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/dTymvu6UTj9qwe8/"},{"n":"FrontLegR","p":"quaternion","t":2,"v":"Wp6HPVqeh71YOTQ/WDk0P+58Pz3ufD+9lZ80P5WfND9wlLw8cJS8vELsND9C7DQ/3ZiePN2Ynrx38zQ/d/M0P1BTSzxQU0u89P00P/T9ND/fT42830+NPGb3ND9m9zQ/e4iGvXuIhj2fPDQ/nzw0Pw74/L0O+Pw9ITwyPyE8Mj+MhDa+jIQ2PlIsLz9SLC8/8phhvvKYYT5LAiw/SwIsP6Rwfb6kcH0+vJEpP7yRKT+FmYa+hZmGPiQLKD8kCyg//U2Ivv1NiD5Tsyc/U7MnPwwfgb69HYE+vR0pP70dKT9qh1++aodfPowtLD+MLSw/NC4cvjQuHD79wTA//cEwP9iB873YgfM9N3EyPzdxMj95I/O9eSPzPS5zMj8uczI//prsvf6a7D2SljI/kpYyP9gN273YDds9s+8yP7PvMj9CQ7+9QkO/PdZuMz/WbjM/EveYvRL3mD2jATQ/owE0P/d1oL33daA9beczP23nMz9uabW9bmm1PSCYMz8gmDM/qG+ZvahvmT1UADQ/VAA0P//KSr3/yko9IZM0PyGTND9pxqK8acaiPNDyND/Q8jQ/Ag4hPAIOIbyTADU/kwA1P/3ZDz392Q+9fcs0P33LND+x3FI9sdxSvfSJND/0iTQ/tMh2PbTIdr28XDQ/vFw0P62GhD2thoS9hUI0P4VCND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND9anoc9Wp6HvVg5ND9YOTQ/Wp6HPVqeh71YOTQ/WDk0P1qehz1anoe9WDk0P1g5ND8="},{"n":"FrontUpLegR","p":"quaternion","t":2,"v":"nWgvP7UyOb9trS+9yHuVPc9JLz+LTzm/e4MvvUSGlT2jQC8/EFg5v4NuL72Ci5U9URQwP4aPOL+KyDC95SeVPcJpMT8wRze/zekyvR+AlD08vTI/O/w1v4wVNb2Y3ZM9Xf4zPwq/NL/VITe9EDuTPXEbNT9NoTO/Ne84vUSokj0BMDY/J4gyvxiyOr21GpI9BVE3P+5fMb/0iTy9qoKRPQdfOD/HRjC/10w+vd3vkD3bUDk/gEgvv03bP73KbJA9JgE6PxGNLr9q9kC9LQmQPe1HOj+zQS6/P3RBvXrkjz1xPTo/f00uv0ZfQb246Y89QQ46P05/Lr9jC0G97wOQPUj5OT8+li6/7utAvWsOkD2CxTk/S80uvwuYQL3gLZA97Ew5P25ML7/Q0D+9ymyQPTeOOD+gFTC/PpY+vabVkD2ynTc/+Q8xv8gHPb24WJE9a582Px4WMr/Wbju9y9uRPRy2NT+rBDO/3eo5vZ9Zkj1v9TQ/UMczv0uwOL08vZI9nzw0Px+ANL80gDe9mxuTPYdtMz/oTTW/qTA2vXeEkz3zkzI/3SQ2v6HWNL1S7ZM9Tb4xP0X1Nr8dcjO9bFuUPan7MD8Dsje/izcyvcu5lD3jUzA/k1I4v+kmMb1wCJU9INIvP3DOOL8yVTC9WkeVPdSCLz/OGTm/XtcvvQ1slT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT2daC8/tTI5v22tL73Ie5U9nWgvP7UyOb9trS+9yHuVPZ1oLz+1Mjm/ba0vvch7lT0="},{"n":"FrontLowLegR","p":"quaternion","t":2,"v":"BTSRPisYlby2SrA7THF1P/LNtj6BPpG8wyreOxIUbz+nBe8+L4uJvIkpETwAV2I/z0n/PifChrwPKBs8z9pdP8Sx/j4Y7Ia8O6oaPLgGXj/wxAQ/x/SEvOVhITyE01o/1CsNP+utgbxdiis8XoBVP1lMFD/idX28WDk0PEmdUD9txRY/oFR7vFIsNzzQ1U4/s+oTP8XJfbyEuzM8weJQPyKODT/ymIG8MQgsPH0/VT+taQY/AU2EvDZZIzz20Vk/pdr3PrIRiLynkRY8jPNfP/mD0T6s4o28fJv+O5CIaT/dJJY+T6+UvIyEtjuWsnQ/eJfLPTS/mrzgufc6za9+P9B+JDvye5u8F7dRODT0fz9bziU78nubvBe3UTg09H8/TrQrO/J7m7wXt1E4NPR/PxfxHTvye5u8F7dRODT0fz8HQjI78nubvBe3UTg09H8/ZVMuO/J7m7wXt1E4NPR/P1k0nT0WE5u8eV2/Ot8yfz9XeDc+zQaZvInSXjvVz3s/sTNlPlCNl7yWQ4s75nR5P7K6dT6D+pa8DWyVOz55eD/jx3g+kdCWvHwPlzsXSHg/Pzp1PoP6lrwrGJU7G4F4Pz7Lcz58D5e8ghyUO2OXeD9SuH4+oKaWvDuqmjvA53c/ZTaIPuLplbx4eqU7Sbp2P9v5jj4VV5W8n6utO4fEdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8FNJE+KxiVvLZKsDtMcXU/BTSRPisYlby2SrA7THF1PwU0kT4rGJW8tkqwO0xxdT8="},{"n":"BackLegR","p":"position","t":2,"v":"dTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymvlORWj8JbQvAdTymvr/xZT8JbQvAdTymvuONdD8JbQvAdTymvvbufz8JbQvAdTymvo/8gT8JbQvAdTymvsf0gD8JbQvAdTymvtXPez8JbQvAdTymvuCEcj8JbQvAdTymvsL6Zz8JbQvAdTymvs2vXj8JbQvAdTymvryWWD8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvAdTymviuHVj8JbQvA"},{"n":"BackLegR","p":"quaternion","t":2,"v":"jPiOvYz4jj1oIjQ/aCI0P9uFpr3bhaY9zNEzP8zRMz/Aley9wJXsPZKWMj+SljI/jEoqvoxKKj7t8C8/7fAvP2H9X75h/V8+uCMsP7gjLD/WHIC+1hyAPuROKT/kTik/aD+Cvmg/gj4I5ig/COYoPyaqd74mqnc+DRoqPw0aKj9KXl2+Sl5dPh1aLD8dWiw/8G06vvBtOj7I6i4/yOouP5I/GL6SPxg+CfkwPwn5MD9/+/q9f/v6Pe1HMj/tRzI/2GTNvdhkzT2UMDM/lDAzP4iFmr2IhZo9ZfwzP2X8Mz/OxzW9Ub01PWmpND9pqTQ/Q1Y3vENWNzxD/zQ/Q/80P5VIojyVSKK80PI0P9DyND/Jdj49yXY+veSgND/koDQ/wHiGPf59hr2fPDQ/nzw0P9+JmT3fiZm9rP8zP6z/Mz/xLpc98S6XvYkHND+JBzQ/OzaCPTs2gr0TSTQ/E0k0P6Z+nj2mfp69ou4zP6LuMz8gRgg+IEYIvsnIMT/JyDE/Dmc+Pg5nPr74pS4/+KUuPyXMVD4lzFS+eQYtP3kGLT9Eo1s+RKNbvoB9LD+AfSw/9ihcPvYoXL4Ecyw/BHMsP80jPz7NIz++hZkuP4WZLj9lwu89ZcLvvYiFMj+IhTI/ONvcPDjb3LwV4zQ/FeM0P9wuNL3cLjQ9YKs0P2CrND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND+M+I69jPiOPWgiND9oIjQ/jPiOvYz4jj1oIjQ/aCI0P4z4jr2M+I49aCI0P2giND8="},{"n":"BackUpLegR","p":"quaternion","t":2,"v":"j3Aiv1aCNT9CIUK+WyV4PpZDI79IxDQ/nkFDvkpBdz5jRSW/C+8yP8kCRr5NEHU+M20nv0brMD/D9Ui+pKVyPqshKb/PSS8/Ek5LvvKwcD6fWSq/CRsuP135TL6RRG8+5UQrv7EzLT/NO06+si5uPh75K7/HgCw/1zRPvh1VbT48oCy/qdkrP4YbUL7jjWw+2GQtvxYTKz+JKVG+t5xrPvFGLr8OLSo/fGFSvteGaj7xLi+/2T0pP02hU757Zmk+qAAwv0VkKD+pwVS+V2BoPkuwML91qyc/dLVVvoSBZz4pPzG/EhQnPxB6Vr4EymY+FqQxvz+pJj//BFe+kElmPu3TMb8hdiY/iEZXvqYKZj7ZsTG/LJomP1kXV743N2Y+zhkxv2Q7Jz+iRVa+M/lmPpgXML8GTCg/HuFUvoFDaD622y6/tJMpP/UtU75Xz2k+AKktv5/NKj/oh1G+1EhrPoOjLL+71Ss/xSBQvqSIbD6UpCu/qtQsP3/BTr5au20+mG4qvxAGLj8zFk2+WipvPtcXKb+kUy8/Vz5Lvm+7cD5XeCe/yuAwP30FSb6JmHI+UMIkv6FnMz/oTUW+e6B1PmYxIb9znTY/Gm5AvoV3eT6TVx+/Szw4P5vmPb75Zns+NGggv2ZONz/ZWj++3Et6PvfkIb/a/jU/5WFBvse6eD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD6PcCK/VoI1P0IhQr5bJXg+j3Aiv1aCNT9CIUK+WyV4Po9wIr9WgjU/QiFCvlsleD4="},{"n":"BackLowLegR","p":"quaternion","t":2,"v":"xEIVvzvHgDyx+Tg8/+xPP8BbEL996II8278yPC1bUz/VBAG/aeOIPHe+HzxWDl0/AYfQvq3AkDweGwE87MBpP0PFmL5mTpc8J2a9O7pJdD+2LWq+WFaaPIkpkTvYKnk/aalcvizUmjx/pIg7dO95P1oqb75nLJo8ghyUO9PeeD/aG4y+AHSYPJ+rrTtiLXY/5q6lvtr+lTywIM07Di1yPzvCub6ns5M8BwjmO0WBbj9CIcK+/reSPGKE8DtS1Ww/lbfDvhR5kjyze/I7b4FsP2srxr4xJZI8rW71OwT/az8cts2+iSmRPF/v/jstYGo/mbvWvvbujzzACQU80VdoP27d3b5V3o48NnYJPOepZj9i8+G+jzaOPFvrCzyfq2U/ptXgvnl1jjyWQws8v/FlP7H52L4Tm488S1kGPMjSZz/n+8m+XaeRPPdY+jtFL2s/QNm0vnRGlDwUIuA7cXJvP706t76JB5Q8DhXjO3L+bj+GG+C+coqOPMHFCjz3HmY/I0oDv7IRiDxwsSI87bZbP6HzCr+4HoU8IzIsPE3zVj8KaBK/zQGCPPJeNTxr8VE/Ewohv1Vqdjyfjkc8VvFGPx7hLL+4zGk8jiNWPGK+PD/9ai6/WP9nPN8aWDyoUjs/38MlvwqAcTyhSk08UwVDP6hXGr8O+Hw8hzM/PDQuTD/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz/EQhW/O8eAPLH5ODz/7E8/xEIVvzvHgDyx+Tg8/+xPP8RCFb87x4A8sfk4PP/sTz8="},{"n":"FrontLegL","p":"position","t":2,"v":"fa6GPkqYOT9qwe8/fa6GPj7oOT9qwe8/fa6GPg4VOz9qwe8/fa6GPsVVPT9qwe8/fa6GPgn5QD9qwe8/fa6GPhh4Rj9qwe8/fa6GPhueTj9qwe8/fa6GPpS8Wj9qwe8/fa6GPvFoaz9qwe8/fa6GPiS5dD9qwe8/fa6GPso3cz9qwe8/fa6GPgqibj9qwe8/fa6GPmZOZz9qwe8/fa6GPlRXXj9qwe8/fa6GPmRYVT9qwe8/fa6GPmO5TT9qwe8/fa6GPlw4SD9qwe8/fa6GPlLtQz9qwe8/fa6GPkvIPz9qwe8/fa6GPqnZOz9qwe8/fa6GPn8wOD9qwe8/fa6GPs7fND9qwe8/fa6GPqn2MT9qwe8/fa6GPiyCLz9qwe8/fa6GPkSGLT9qwe8/fa6GPvwALD9qwe8/fa6GPnTqKj9qwe8/fa6GPuw0Kj9qwe8/fa6GPvbRKT9qwe8/fa6GPtCzKT9qwe8/fa6GPmnGMj9qwe8/fa6GPoxnOD9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/fa6GPkqYOT9qwe8/"},{"n":"FrontLegL","p":"quaternion","t":2,"v":"9WcvP/VnLz8u5zK+LucyPu58Lz/ufC8/gJ8xvoCfMT6sxS8/rMUvP5QTLb6UEy0+b0cwP29HMD+DoyS+g6MkPlD8MD9Q/DA/Cf4Xvgn+Fz5y3DE/ctwxP4+qBr6PqgY+7+EyP+/hMj/g1t294NbdPQT/Mz8E/zM/kq6ZvZKumT376DQ/++g0P+Kvybzir8k80PI0v9DyNL/7IqG8+yKhPDbINL82yDS/9zsUvfc7FD3ajzS/2o80v4uJTb2LiU09hlU0v4ZVNL8Gnnu9Bp57PeMZNL/jGTS/2bGRvdmxkT1i1jO/YtYzv1chpb1XIaU9kGY0v5BmNL/XNG+91zRvPYnvNL+J7zS/tkqwvLZKsDziATU/4gE1P2A8AzxgPAO8gQQ1P4EENT/dXlK73V5SO9XKND/VyjQ/KcsQvSnLED3ttjM/7bYzP6eWrb2nlq09/kgxP/5IMT/CURK+wlESPnXILT91yC0/Ka5KvimuSj6TNSo/kzUqPxB6dr4QenY+TnonP056Jz8sZYm+LGWJPlvOJT9bziU/rkeRvq5HkT7wMyY/8DMmP8Fzj77Bc48+rrspP667KT/BrXu+wa17PnQpLj90KS4/H2hFvh9oRT646S8/uOkvP8HFKr7BxSo+xjMwP8YzMD9v8CW+b/AlPgywLz8MsC8/nG0uvpxtLj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj71Zy8/9WcvPy7nMr4u5zI+9WcvP/VnLz8u5zK+LucyPvVnLz/1Zy8/Lucyvi7nMj4="},{"n":"FrontUpLegL","p":"quaternion","t":2,"v":"guLHvAhawb3Edzo/3J0tP706x7yEZMG9wlE6P37GLT9zLsW8+YPBvXvaOT+iRS4/pb3BvKW9wb04FTk/ARgvPydmvbzNAcK9mBc4PxQiMD/Huri8NEvCvUYINz/iOzE/Qni0vB6Kwr3tDTY/cT0yP3zysLyMvsK9JUA1P4AOMz+YwK28fejCva2GND9HyTM/w2SqvK0Xw70awDM/gpA0PwTKprwbTMO9LucyP89mNT9TBaO8iIDDvasJMj9kQDY/hZSfvHqqw730NzE/NQw3P5OMnLxr1MO9YoQwPzm5Nz9YVpq8ou7DvbD+Lz8EOTg/UI2XvFUTxL2bVS8/PNo4P9I1k7zDR8S9ZVMuPwfOOT84EJK8P1LEvU4LLj+IETo/VpqUvAk4xL1Ipy4/Y385P+qymLybA8S9Cp0vP7yWOD/zWZ68NLrDvdTxMD+1Tzc/jjulvBNhw70VjDI/mMA1PyodrLy0AsO9ryU0P0UqND86r7G8D7TCvbVsNT9I4TI/okW2vOdvwr3AeDY/V88xPxiyury/K8K9PX43P/3BMD/QYb68E/LBvZNSOD965C8/Gm7AvJ7Swb0yyTg/9WcvP5bnwbxnuMG9DB85P90MLz/g88O88pjBvbSTOT8AkS4/QMHFvH15wb2H/jk/nx8uP7VPx7xGX8G9CFU6PzfDLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT+C4se8CFrBvcR3Oj/cnS0/guLHvAhawb3Edzo/3J0tP4Lix7wIWsG9xHc6P9ydLT8="},{"n":"FrontLowLegL","p":"quaternion","t":2,"v":"qDpkPuvFUD2HMz+8XTN5PwTKZj52plA9ylRBvAIOeT+j6Ww+k1JQPQVpRryasXg/jBV1PrjpTz2hSk28HjN4P3EDfj5gdk89AtRUvPCidz9ftYI+hA1PPdgNW7y7J3c/+5GCPoQNTz31uVq8Uix3P+1kcD6iKFA9/1tJvIV8eD+PpS8+JvxSPdogE7yp2Xs/xOv6PZyKVD36CtK7E7h9P64NFT7W4lM9MbH5u5rrfD/lCi8+owZTPQWjErw34Hs/MZlKPoXrUT39vCm8QpV6P60XYz5o0FA93zc+vGdEeT990HM+sP5PPflOTLzHRng/Ja+uPgZHST0iT5K8KERwP6Tk9T65wjs9XwfOvFslYD/nGAg/+Uk1PbYQ5LyDaVg/xxELPwexMz0B++i85INWP57SET9X7C89E0n0vED7UT/T2Rk/iQwrPbDmAL09LEw/ttYfP2MoJz3z5QW9c4VHPyBBIT+6LCY9CRYHvYBgRj/FyR0/a4IoPYwtBL2aJUk/yOoWP+jZLD0V4/y881lOP+cdDz/MejE9pMfvvGLWUz94RQA/GEM5PUX11rz2I10/UwXDPq71RT02WaO851JsPxQ/Zj52plA99dZAvN8VeT+AKxk+YcNTPWZJALxIxHw/c2MaPuW4Uz0PRQG81Ld8P+QsTD6M1lE9iQwrvEmAej+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT+oOmQ+68VQPYczP7xdM3k/qDpkPuvFUD2HMz+8XTN5P6g6ZD7rxVA9hzM/vF0zeT8="},{"n":"BackLegL","p":"position","t":2,"v":"fa6GPjawfT8JbQvAfa6GPuw0ej8JbQvAfa6GPuRmcD8JbQvAfa6GPn3QYz8JbQvAfa6GPs0BWj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPiuHVj8JbQvAfa6GPlORWj8JbQvAfa6GPr/xZT8JbQvAfa6GPuONdD8JbQvAfa6GPvbufz8JbQvAfa6GPo/8gT8JbQvAfa6GPitqgD8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvAfa6GPjawfT8JbQvA"},{"n":"BackLegL","p":"quaternion","t":2,"v":"qtQ0v6rUNL8BTQS9AU0EPQCuNL8ArjS/SYUxvUmFMT1UdDS/VHQ0v/HXZL3x12Q9lj40v5Y+NL9AwYW9QMGFPdRDNL/UQzS/0h2EvdIdhD0yjzS/Mo80v7CPTr2wj049CTg0vwk4NL+5/Ie9ufyHPWLzMb9i8zG/ur0Evrq9BD4Usy6/FLMuv1CqPb5Qqj0+Bg0tvwYNLb+jdVS+o3VUPraELL+2hCy/I0pbviNKWz6TGCy/kxgsv7KFYL6yhWA+b/Usv2/1LL9YqFW+WKhVPqzFL7+sxS+/MxYtvjMWLT5WKzO/Viszv/Z/zr32f849mus0v5rrNL8ErcC8BK3APAq/ND8KvzQ/Q+IevUPiHj39EzQ//RM0P0Bqk71AapM95lczP+ZXMz/ri8S964vEPfW+MT/1vjE/mRIJvpkSCT5W8S4/VvEuP/IMOr7yDDo++FMrP/hTKz+cv2m+nL9pPqD9KD+g/Sg/0saBvtLGgT6/Qyk/v0MpP4JWgL6CVoA+HF8rPxxfKz/rOWm+6zlpPryzLj+8sy4/c6I9vnOiPT5UqTE/VKkxPxvYCr4b2Ao+C2MzPwtjMz+P/MG9j/zBPZY+ND+WPjQ/vMuFvbzLhT0stzQ/LLc0Pxr6J70a+ic9Bfo0PwX6ND+Xi3i8pmF4PEz9NL9M/TS/d4RTvHeEUzyq1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD2q1DS/qtQ0vwFNBL0BTQQ9qtQ0v6rUNL8BTQS9AU0EParUNL+q1DS/AU0EvQFNBD0="},{"n":"BackUpLegL","p":"quaternion","t":2,"v":"pHBdPuaRXz669zA/42snP4MXXT4H618+ObQwP6uyJz/nUlw+BK1gPmwhMD+tTCg/cCVbPp7SYT5TPy8/mzgpPzGxWT7BOWM+zCguPwBXKj8xQlg+B5lkPjwULT9+bys/wf9WPn7GZT64Iyw/+mEsP3S1VT7S+2Y+riorP2RYLT/IDFQ+zH9oPtXsKT9YkC4/7DRSPhcraj6giSg/wOcvP+cYUD7QCmw+RfUmPyNnMT9J10w+9OBuPheCJD/BrTM/BDlIPnrCcj7ECCE/o8w2P+jeQz5BSHY+8L8dP26jOT8VAEM+g/p2PtIYHT/9MDo/sTNFPqA3dT4nwh4/O8c4P9aoRz4QO3M+qpogP/ksNz9Zbkk+lMFxPmvxIT8z/jU/y75LPoHPbz5oriM/bm40P7bbTj5PI20+aAUmP+1HMj/8qVE+66hqPhQiKD+2SjA/5bhTPtHLaD7rrSk/8s0uP2kdVT4jhGc+9bkqP87HLT8RGVY+c51mPmR1Kz9WDi0/RfVWPvrQZT7aGyw/12ksP4zzVz7O32Q+kNosP9KpKz9kHlk+scRjPrK6LT8Rxyo/91haPtmZYj5RpS4/NNcpPzdsWz51jmE+aXQvP+cAKT/MRVw+H7pgPkAYMD+CVig/8upcPpgXYD51kzA/Z9UnP6tbXT5+qV8+sOYwP5V9Jz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz+kcF0+5pFfPrr3MD/jayc/pHBdPuaRXz669zA/42snP6RwXT7mkV8+uvcwP+NrJz8="},{"n":"BackLowLegL","p":"quaternion","t":2,"v":"2ZnSvqziDbx1H4C7IlRpP1Dkyb5GCA+8j8J1u/8+az9HVcO+/dkPvEvlbbuVn2w/2zO7vqbVELzxaGO7A0NuP/fHq74FoxK8Ug9Ru0ImcT/pfZO+KxgVvJKRM7unInU/WTSdvoIcFLx5XT+7Vp9zP4/C1b7YZA28xhaCu/qbaD+4QAK/aAUGvN2YnrtbX1w/kPcKv4y+Arw4Fam70vtWP4YDEb9mSQC8tkqwu0n0Uj9dbR2/rW71u3ldv7vL20k/Ugoqvx6n6LsexM67Mlo/P4PdML+9HeG7KEnXu/kPOT+qKy+/DhXju/T91Lvjqjo/uqAmv91B7Lt81cq7CFVCP5wWHL84vva7Crq9uzblSj/bohS/05/9ux7htLsralA/dNILv6lqArzgEKq7nG1WP4B99L5wzgi8SMSUu/fpYD84EMK+7wMQvPrta7sV42w/yAeNvvC/FbxOtCu7yhV2P6Z+Xr4kCxi8EQEHuxHfeT/ECGG+M+EXvGL4CLsGu3k/tYmDvrZnFrxo6B+7VmV3Pwexo768dBO8vTpHu2WNcj9o0MC+4C0QvG+earv2I20/a5/OvoBgDryCqHu74zZqPzAv0L6PNg68Dvh8u2reaT+1VM6+cooOvL0Ae7vtR2o/SrXPvoBgDrwO+Hy78PlpPxiV1L7Jjg28AG+Bu8rgaD/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT/ZmdK+rOINvHUfgLsiVGk/2ZnSvqziDbx1H4C7IlRpP9mZ0r6s4g28dR+AuyJUaT8="},{"n":"Back","p":"position","t":2,"v":"CTgEvXFVxT/1vhnACTgEveONxD/1vhnACTgEvWg/wj/1vhnACTgEve27vj/1vhnACTgEvYe/uj/1vhnACTgEvbg7tz/1vhnACTgEvZHttD/1vhnACTgEvQMmtD/1vhnACTgEvRNEtT/1vhnACTgEvXWTuD/1vhnACTgEvdydvT/1vhnACTgEve9Vwz/1vhnACTgEvapgyD/1vhnACTgEvbivyz/1vhnACTgEvRzOzD/1vhnACTgEvRghzD/1vhnACTgEvWEayj/1vhnACTgEvWrZxj/1vhnACTgEvbO1wj/1vhnACTgEvWw+vj/1vhnACTgEvbUauj/1vhnACTgEvb7Ztj/1vhnACTgEvbPStD/1vhnACTgEvQMmtD/1vhnACTgEvfOrtT/1vhnACTgEvbUauj/1vhnACTgEveZ5wD/1vhnACTgEvWrZxj/1vhnACTgEvSxIyz/1vhnACTgEvRzOzD/1vhnACTgEvRUAyz/1vhnACTgEvXkjxz/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnACTgEvXFVxT/1vhnA"},{"n":"Tail2","p":"quaternion","t":2,"v":"4NYdvwAAAAAAAACAJo1JP1q7Hb8AAAAAAAAAgMaiST/HaB2/AAAAAAAAAIAA40k/DOUcvwAAAAAAAACA5ElKP/c7HL8AAAAAAAAAgE/MSj/GhRu/AAAAAAAAAIDmV0s/CtwavwAAAAAAAACAAtlLP1hWGr8AAAAAAAAAgJY+TD8dAxq/AAAAAAAAAICAfUw/lucZvwAAAAAAAACAeZJMP6sJGr8AAAAAAAAAgEJ4TD+PcBq/AAAAAAAAAIDtKkw/mxsbvwAAAAAAAACAKqlLP5IFHL8AAAAAAAAAgED2Sj/2Ix2/AAAAAAAAAIC9GEo/rWkevwAAAAAAAACAzhlJP77BH78AAAAAAAAAgIUISD9+GCG/AAAAAAAAAIBF9UY/91givwAAAAAAAACAyO9FP85wI78AAAAAAAAAgBgJRT/nUiS/AAAAAAAAAIABTUQ/vvYkvwAAAAAAAACAYcNDP7RZJb8AAAAAAAAAgH5vQz94eiW/AAAAAAAAAID4U0M/Y0UlvwAAAAAAAACAiIBDP8qmJL8AAAAAAAAAgDoGRD8zpyO/AAAAAAAAAIDg20Q/1GAivwAAAAAAAACAOulFP+/+IL8AAAAAAAAAgD0KRz+itB+/AAAAAAAAAIABE0g/za8evwAAAAAAAACAGeJIP0UNHr8AAAAAAAAAgI1iST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST/g1h2/AAAAAAAAAIAmjUk/4NYdvwAAAAAAAACAJo1JP+DWHb8AAAAAAAAAgCaNST8="},{"n":"Tail3","p":"quaternion","t":2,"v":"AAAAgI47fT/vIBa+AAAAAAAAAIA3T30/yAwUvgAAAAAAAACAPIh9P/LSDb4AAAAAAAAAgL7efT/M0QO+AAAAAAAAAICqQ34/uRnuvQAAAAAAAACAqaR+P1J+0r0AAAAAAAAAgJ30fj9637i9AAAAAAAAAICqK38/fLikvQAAAAAAAACAH0t/P5kqmL0AAAAAAAAAAPNUfz/P95O9AAAAAAAAAABmTn8/p5GWvQAAAAAAAAAAZDt/P+tunr0AAAAAAAAAAPgZfz9kdau9AAAAAAAAAACC534/q1u9vQAAAAAAAAAACqJ+P8Rf070AAAAAAAAAAJBJfj8Ncey9AAAAAAAAAAC14H0/BYsDvgAAAAAAAAAAtWx9P+TaEL4AAAAAAAAAABb2fD8vUR2+AAAAAAAAAABehXw/ozsovgAAAAAAAAAAXyR8P5AUMb4AAAAAAAAAAPnaez/Ugje+AAAAAAAAAADBrXs/HF87vgAAAAAAAACABp57P8qmPL4AAAAAAAAAgCKrez8plju+AAAAAAAAAIB90Hs/wW44vgAAAAAAAACA0Ap8PyVdM74AAAAAAAAAgOdSfD8E5yy+AAAAAAAAAICdnXw/0O0lvgAAAAAAAACAduB8P3FyH74AAAAAAAAAgOwSfT+WWxq+AAAAAAAAAIC6MX0/8S4XvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAAAAACAjjt9P+8gFr4AAAAAAAAAgI47fT/vIBa+AAAAAAAAAICOO30/7yAWvgAAAAA="},{"n":"Tail4","p":"quaternion","t":2,"v":"aOgfPQAAAAAAAAAAMc5/P/n3GT0AAAAAAAAAAHjRfz8nMQg9AAAAAAAAAAD1238/KEnXPAAAAAAAAAAAEOl/P3l1jjwAAAAAAAAAACv2fz8kl/87AAAAAAAAAAAJ/n8/a32RugAAAAAAAAAAAACAP8AJBbwAAAAAAAAAAAn+fz/qeEy8AAAAAAAAAADC+n8/mWRkvAAAAAAAAAAAcvl/P0X1VrwAAAAAAAAAABr6fz90KS68AAAAAAAAAAAR/H8/11HVuwAAAAAAAAAAsP5/P59xYboAAAAAAAAAAAAAgD9lNsg7AAAAAAAAAACw/n8/Ft5lPAAAAAAAAAAAcvl/PwETuDwAAAAAAAAAAJ7vfz//If08AAAAAAAAAACL4H8/PPcePQAAAAAAAAAA2c5/P95ZOz0AAAAAAAAAADC7fz9ZaVI9AAAAAAAAAAB+qX8/BipjPQAAAAAAAAAAE5t/PwJIbT0AAAAAAAAAAOaRfz9bmXA9AAAAAAAAAACfjn8/IGNuPQAAAAAAAAAAl5B/P27AZz0AAAAAAAAAACSXfz8iGl09AAAAAAAAAABRoH8/1ZVPPQAAAAAAAAAAHax/P2r2QD0AAAAAAAAAAEG3fz+hZzM9AAAAAAAAAAAWwX8/VcEoPQAAAAAAAAAAS8h/P6MeIj0AAAAAAAAAAOLMfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz9o6B89AAAAAAAAAAAxzn8/aOgfPQAAAAAAAAAAMc5/P2joHz0AAAAAAAAAADHOfz8="},{"n":"Shoulders","p":"position","t":2,"v":"0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvbDm8D8bu+Q/0NWWvbDm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvbDm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvbDm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvbDm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/0NWWvVzm8D8bu+Q/"},{"n":"Shoulders","p":"quaternion","t":2,"v":"58b0u28Sc78j+J++HOviPD7L87vX+nK/8IqgvhUA4zxihPC7B7ZyvzElor4GKuM8o+nsu41dcr9pNaS+8WjjPMai6btuF3K/q8+lvtun4zwep+i7h/5xvyhhpr7TvOM8Hqfou4f+cb8oYaa+07zjPB6n6LuH/nG/KGGmvtO84zwep+i7h/5xvyhhpr7TvOM8Hqfou4f+cb8oYaa+07zjPFLy6rtVMHK/LT6lvuKS4zxF2PC7Rbtyv1sIor4GKuM8ibX4u/Foc7/q552+MqziPHyb/rtS7XO/Ka6avldD4jxmSQC82ht0v5CImb5lGeI8B+v/u28NdL8A45m+ZRniPLbz/bvW4nO/UvKavldD4jy9APu7t5xzv3qlnL5BguI8OL72u5ZDc7+azp6+K8HiPLN78rtI4XK/qyGhvg4V4zwRje67iIVyv3tJo774U+M8NUbruyE8cr8F+qS+4pLjPORO6btBDnK/uAamvtun4zwep+i7h/5xvyhhpr7TvOM8jErqu0Ihcr//laW+26fjPBGN7ruIhXK/e0mjvvhT4zznxvS7bxJzvyP4n74c6+I8vQD7u7ecc796pZy+QYLiPEJD/7u9+3O/CFWavl4u4jxmSQC82ht0v5CImb5lGeI8tvP9u/Dcc78FF5u+V0PiPOC597v4U3O//WqevivB4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jznxvS7bxJzvyP4n74c6+I858b0u28Sc78j+J++HOviPOfG9LtvEnO/I/ifvhzr4jw="},{"n":"Neck","p":"quaternion","t":2,"v":"CCC1vWpqWb0Q6Te92V9+P0Yltb3fGli9+rg2vdBhfj+EKrW9yAxUvbcoM722Z34/wi+1vSVATb1PIy29i3F+P30/tb1r1EO9Nsgkvf59fj/5SbW9jPM3veM2Gr25jX4/tFm1vfbRKb27uA29w55+P61utb0A4xm9SS7/vM2vfj9nfrW9+64Iveif4LzXwH4/Io61vWGm7bzu68C86s9+P9ydtb3T2cm89DehvAXdfj9YqLW9yXGnvJOpgryC534/1bK1veV+h7zNzEy8X+9+P1G9tb1wd1a8O6oavJ30fj+PwrW9BMomvNrJ4LuM+H4/zse1vR4bAbw0nZ27g/p+P87Htb0k0cu75+Nau9L7fj/Ox7W9a2Cru/Q3Ibt6/H4/zse1vS6QoLuPNg67evx+P87Htb0HQrK7n6stu9L7fj/Ox7W9O1Pouy6thrsr+34/j8K1vR+6ILyc+dW7jPh+PxO4tb3DKl685WEhvPXzfj+XrbW9QNmUvJlkZLwY7H4/3J21vU3bv7wOSpi8TOB+PyKOtb1hpu287uvAvOrPfj8pebW9u7gNvc6N6bxBvH4/MGS1vUUvI73I0ge9+KV+PzdPtb24Bja9+IgYvbCPfj8/OrW9ZFhFvT4iJr0HfH4/wi+1vYV8UL1QATC99Gx+P0Yltb0vNFe9v/E1vSBjfj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8IILW9ampZvRDpN73ZX34/CCC1vWpqWb0Q6Te92V9+Pwggtb1qalm9EOk3vdlffj8="},{"n":"Head","p":"quaternion","t":2,"v":"mpkhv1d4N773OzQ+qdk7P4idIb/FrDe+tygzPtbiOz+kqiG/rUw4vhnnLz6s/zs/nL8hv9JSOb4ddyo+jC08P3vaIb+UvDq+WvAiPn9qPD+h+CG/eH88vmN/GT7lszw/xhYiv4OGPr7acg4+MgM9P/QyIr++vEC+GD4CPnZUPT89SSK/8gdDvt3S6j3LoT0/91giv6pIRb4MH9E9Q+c9P3xhIr9NZ0e+Upu4PT4iPj8bZCK/RExJvsxioj3GUD4/JGIiv9XnSr4pXI890XQ+PzVeIr/kLEy+8SmAPbmNPj+fWSK/lBNNvoVfaj0bnj4/WFYiv4SeTb4bL109SKc+PwhVIr8Uy02+nddYPY+qPj9YViK/hJ5NvhsvXT1Ipz4/n1kiv5QTTb6FX2o9G54+PzVeIr/kLEy+8SmAPbmNPj8kYiK/1edKvilcjz3RdD4/G2Qiv0RMSb7MYqI9xlA+P3xhIr9NZ0e+Upu4PT4iPj/3WCK/qkhFvgwf0T1D5z0/PUkiv/IHQ77d0uo9y6E9P/QyIr++vEC+GD4CPnZUPT/GFiK/g4Y+vtpyDj4yAz0/ofghv3h/PL5jfxk+5bM8P3vaIb+UvDq+WvAiPn9qPD+cvyG/0lI5vh13Kj6MLTw/pKohv61MOL4Z5y8+rP87P4idIb/FrDe+tygzPtbiOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz+amSG/V3g3vvc7ND6p2Ts/mpkhv1d4N773OzQ+qdk7P5qZIb9XeDe+9zs0PqnZOz8="},{"n":"BackFootR","p":"position","t":2,"v":"7PpVvxE27D4W9qi/7PpVvwnE2z7Brae/7PpVv/NxrT62EKS/7PpVv6LuYz4zbZ+/7PpVv3dKBz590Ju/7PpVv83MzD3Th5q/7PpVv83MzD1+V5y/7PpVv83MzD0R36G/7PpVv83MzD0rNau/7PpVv83MzD3eVLi/7PpVv83MzD1NEMm/7PpVv83MzD0LDN2/7PpVv83MzD3pt/O/7PpVv83MzD2ZKgbA7PpVv83MzD20AhPA7PpVv83MzD2i7h/A7PpVv83MzD14fyzA7PpVv83MzD3aVTjA7PpVv83MzD09J0PA7PpVv83MzD3bv0zA7PpVv83MzD2TAFXA7PpVv83MzD1R2lvA7PpVv7oxHT6fq2HA7PpVv2RAlj5ENGbA7PpVv+rn3T5CsmjA7PpVv0RM+T7/W2nA7PpVvzm0+D4om2LA7PpVv6by9j48oE7A7PpVvyRF9D4wLzDA7PpVv+I78T7bpw3A7PpVv7CP7j6cbd6/7PpVvxzO7D7Ed7a/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/7PpVvxE27D4W9qi/"},{"n":"BackFootR","p":"quaternion","t":2,"v":"fm9DPwAAAIAAAACAXFolP+w0Qj8AAACAAAAAgKzKJj8csT4/AAAAgAAAAID3zCo/mQ06PwAAAIAAAACAXtcvP/NZNj8AAACAAAAAgBmtMz8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1P4wVRT8AAACAAAAAgGNiIz+kwmg/AAAAgAAAAIDlJ9U+VHR8PwAAAIAAAACAV88pPrVPfz8AAACAAAAAgMwolj1btn4/AAAAgAAAAIC3C809asF7PwAAAIAAAACA86s5PnCZcz8AAACAAAAAgGZrnT7ACWU/AAAAgAAAAIDdteQ+NUFUPwAAAIAAAACANh8PPynQRz8AAACAAAAAgIUIID9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT9+b0M/AAAAgAAAAIBcWiU/fm9DPwAAAIAAAACAXFolP35vQz8AAACAAAAAgFxaJT8="},{"n":"FrontFootL","p":"position","t":2,"v":"SWNcP83MzD2OBjZASWNcP83MzD1V3jRASWNcP83MzD1QUzFASWNcP83MzD24WCtASWNcP83MzD1V+yJASWNcP83MzD17axhASWNcP83MzD2bAwxASWNcP83MzD2TjPw/SWNcP83MzD3bp98/SWNcP83MzD3eq8I/SWNcP83MzD3Y06Y/SWNcP83MzD0EIY0/SWNcP83MzD0HmWw/SWNcP83MzD3JjkU/SWNcP83MzD3JjiU/SWNcPxEeTT4Ysgo/SWNcPwRz1D7KVPE+SWNcP8XmAz8bEuc+SWNcP3XlAz9DxQA/SWNcP2LWAz/uXyk/SWNcPyqpAz8E/2s/SWNcP9xGAz8RHqE/SWNcP8edAj8AdNA/SWNcP7WmAT8uxf0/SWNcP5VlAD94KBJASWNcP2TM/T6J0iBASWNcPzm53z41DC1ASWNcPxKglj6zzTdASWNcPxsvHT7HgD5ASWNcP83MzD1WfUBASWNcP83MzD0r9j1ASWNcP83MzD2PjThASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZASWNcP83MzD2OBjZA"},{"n":"FrontFootL","p":"quaternion","t":2,"v":"KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/CRZPPwAAAIAAAACARYEWP0+Sdj8AAACAAAAAgPOriT69Un4/AAAAgAAAAIBkBuo981l+PwAAAIAAAACAlgToPdlffj8AAACAAAAAgOpb5j0XZX4/AAAAgAAAAICdEeU9tmd+PwAAAIAAAACAKzDkPa1pfj8AAACAAAAAgBmt4z1Van4/AAAAgAAAAIAvbuM9/Wp+PwAAAIAAAACAdF7jPf1qfj8AAACAAAAAgDZZ4z025Xo/AAAAgAAAAIBkdUs+vLNmPwAAAIAAAACAKe3dPmxbRD8AAACAAAAAgN1BJD8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8="},{"n":"BackFootL","p":"position","t":2,"v":"G/VIP83MzD1xrDnAG/VIP83MzD1/wUTAG/VIP83MzD0ZVk/AG/VIP83MzD1gH1nAG/VIP83MzD19lmHAG/VIP83MzD1K0mfAG/VIP7oxHT4iw2rAG/VIP2RAlj54uWrAG/VIP+rn3T73x2nAG/VIP0RM+T7/W2nAG/VIPwZH+T4KhWTAG/VIPwQh+T5+AFbAG/VIP72p+D4z+T7AG/VIP9ao9z41mCLAG/VIPyDv9T5xrAXAG/VIP/Fo8z5ENNq/G/VIP8Ug8D6Neri/G/VIPxE27D4W9qi/G/VIP6TC2D5wX6O/G/VIPwDjqT5Oep+/G/VIP3ldXz7zcZ2/G/VIP2/wBT7ayZy/G/VIP83MzD2Ftpy/G/VIP83MzD2DwJ6/G/VIP83MzD0eiqa/G/VIP83MzD1i27a/G/VIP83MzD1VE9C/G/VIP83MzD3w+e2/G/VIP83MzD3kDwbAG/VIP83MzD1YVhTAG/VIP83MzD3opCHAG/VIP83MzD0bDS7AG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnAG/VIP83MzD1xrDnA"},{"n":"BackFootL","p":"quaternion","t":2,"v":"KQU1PwAAAIAAAACAKQU1P6abND8AAACAAAAAgAVuNT/FcjM/AAAAgAAAAICfkzY/u/IxPwAAAIAAAACA1Qk4P+vFMD8AAACAAAAAgIArOT9xWjA/AAAAgAAAAIC8kTk/YFlBPwAAAIAAAACA88gnP79gZz8AAACAAAAAgAUX2z43VHw/AAAAgAAAAIDNzCw+tU9/PwAAAIAAAACAzCiWPZ30fj8AAACAAAAAgDzauD0nZn0/AAAAgAAAAIDFjxE+ylR5PwAAAIAAAACAxjNoPo1icT8AAACAAAAAgIiFqj6XrWU/AAAAgAAAAICSIuI+lWVYPwAAAIAAAACAO8cIP8RaTD8AAACAAAAAgP0wGj9+b0M/AAAAgAAAAIBcWiU/KQU9PwAAAIAAAACAeqUsP05iOD8AAACAAAAAgPuWMT+J6jU/AAAAgAAAAIDSHTQ/wRw1PwAAAIAAAACA6uw0PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8pBTU/AAAAgAAAAIApBTU/KQU1PwAAAIAAAACAKQU1PykFNT8AAACAAAAAgCkFNT8="}]},{"name":"Idle","d":6.25,"k":[{"n":"Body","p":"position","t":3,"v":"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"},{"n":"FrontLegR","p":"quaternion","t":3,"v":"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"},{"n":"FrontUpLegR","p":"quaternion","t":3,"v":"H/Q0P5/IM79LsDi9PL2SPR/0ND+fyDO/S7A4vTy9kj0f9DQ/n8gzv0uwOL08vZI9H/Q0P5/IM79LsDi9PL2SPR/0ND+fyDO/S7A4vTy9kj0f9DQ/n8gzv0uwOL08vZI9H/Q0P5/IM79LsDi9PL2SPR/0ND+fyDO/S7A4vTy9kj0f9DQ/n8gzv0uwOL08vZI9H/Q0P5/IM79LsDi9PL2SPR/0ND+fyDO/S7A4vTy9kj0f9DQ/98czv0uwOL08vZI9H/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P/fHM79LsDi9PL2SPcf0ND/3xzO/S7A4vTy9kj3H9DQ/98czv0uwOL08vZI9x/Q0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/UMczv0uwOL08vZI9b/U0P1DHM79LsDi9PL2SPW/1ND9QxzO/S7A4vTy9kj1v9TQ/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"},{"n":"FrontLowLegR","p":"quaternion","t":3,"v":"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"},{"n":"BackLegR","p":"quaternion","t":3,"v":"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"},{"n":"BackUpLegR","p":"quaternion","t":3,"v":"JNErv8GoLD/K/U6+7IZtPiTRK7/BqCw/yv1OvuyGbT4k0Su/wagsP8r9Tr7shm0+JNErv8GoLD/K/U6+7IZtPiTRK7/BqCw/yv1OvuyGbT590Cu/wagsP8r9Tr7shm0+fdArv8GoLD/K/U6+7IZtPn3QK7/BqCw/yv1OvuyGbT590Cu/wagsP8r9Tr7shm0+fdArv2mpLD/K/U6+7IZtPn3QK79pqSw/yv1OvuyGbT590Cu/aaksP8r9Tr7shm0+fdArv2mpLD/K/U6+7IZtPn3QK79pqSw/yv1OvuyGbT590Cu/aaksP8r9Tr7shm0+fdArv2mpLD8r+06+7IZtPtXPK79pqSw/K/tOvuyGbT7Vzyu/EaosPyv7Tr7shm0+1c8rvxGqLD8r+06+7IZtPtXPK78Rqiw/K/tOvuyGbT7Vzyu/EaosPyv7Tr6LiW0+Lc8rvxGqLD8r+06+i4ltPi3PK78Rqiw/K/tOvouJbT4tzyu/uaosPyv7Tr6LiW0+Lc8rv7mqLD8r+06+i4ltPi3PK7+5qiw/K/tOvouJbT6Fziu/uaosPyv7Tr6LiW0+hc4rv2CrLD8r+06+i4ltPoXOK79gqyw/K/tOvouJbT6Fziu/YKssPyv7Tr6LiW0+3c0rv2CrLD+M+E6+i4ltPt3NK78IrCw/jPhOvouJbT7dzSu/CKwsP4z4Tr6LiW0+3c0rvwisLD+M+E6+i4ltPjbNK78IrCw/jPhOviqMbT42zSu/sKwsP4z4Tr4qjG0+Ns0rv7CsLD+M+E6+KoxtPjbNK7+wrCw/jPhOviqMbT6OzCu/sKwsP4z4Tr4qjG0+jswrv1itLD+M+E6+KoxtPo7MK79YrSw/jPhOviqMbT7myyu/WK0sP+31Tr4qjG0+5ssrv1itLD/t9U6+KoxtPubLK78Ariw/7fVOviqMbT7myyu/AK4sP+31Tr4qjG0+PssrvwCuLD/t9U6+KoxtPj7LK7+nriw/7fVOviqMbT4+yyu/p64sP+31Tr7Jjm0+Pssrv6euLD/t9U6+yY5tPpfKK7+nriw/7fVOvsmObT6Xyiu/T68sP+31Tr7Jjm0+l8orv0+vLD/t9U6+yY5tPpfKK79Pryw/TfNOvsmObT7vySu/T68sP03zTr7Jjm0+78krv0+vLD9N806+yY5tPu/JK7/3ryw/TfNOvsmObT7vySu/968sP03zTr7Jjm0+78krv/evLD9N806+yY5tPu/JK7/3ryw/TfNOvsmObT5HySu/968sP03zTr7Jjm0+R8krv/evLD9N806+yY5tPkfJK7+fsCw/TfNOvsmObT5HySu/n7AsP03zTr7Jjm0+R8krv5+wLD9N806+aJFtPkfJK7+fsCw/TfNOvmiRbT6fyCu/n7AsP03zTr5okW0+n8grv5+wLD9N806+aJFtPp/IK7+fsCw/TfNOvmiRbT6fyCu/n7AsP03zTr5okW0+n8grv0axLD9N806+aJFtPp/IK79GsSw/TfNOvmiRbT6fyCu/RrEsP03zTr5okW0+n8grv0axLD9N806+aJFtPp/IK79GsSw/TfNOvmiRbT6fyCu/RrEsP67wTr5okW0+n8grv0axLD+u8E6+aJFtPp/IK79GsSw/rvBOvmiRbT6fyCu/RrEsP67wTr5okW0+n8grv0axLD+u8E6+aJFtPp/IK79GsSw/rvBOvmiRbT6fyCu/RrEsP67wTr5okW0+n8grv0axLD9N806+aJFtPp/IK79GsSw/TfNOvmiRbT6fyCu/RrEsP03zTr5okW0+n8grv0axLD9N806+aJFtPp/IK79GsSw/TfNOvmiRbT6fyCu/n7AsP03zTr5okW0+n8grv5+wLD9N806+aJFtPp/IK7+fsCw/TfNOvmiRbT5HySu/n7AsP03zTr5okW0+R8krv5+wLD9N806+aJFtPkfJK7+fsCw/TfNOvsmObT5HySu/n7AsP03zTr7Jjm0+R8krv5+wLD9N806+yY5tPkfJK7/3ryw/TfNOvsmObT7vySu/968sP03zTr7Jjm0+78krv/evLD9N806+yY5tPu/JK7/3ryw/TfNOvsmObT7vySu/968sP03zTr7Jjm0+78krv0+vLD9N806+yY5tPpfKK79Pryw/TfNOvsmObT6Xyiu/T68sP03zTr7Jjm0+l8orv0+vLD/t9U6+yY5tPpfKK7+nriw/7fVOvsmObT4+yyu/p64sP+31Tr7Jjm0+Pssrv6euLD/t9U6+yY5tPj7LK7+nriw/7fVOvsmObT4+yyu/AK4sP+31Tr4qjG0+5ssrvwCuLD/t9U6+KoxtPubLK78Ariw/7fVOviqMbT7myyu/AK4sP+31Tr4qjG0+5ssrv1itLD/t9U6+KoxtPo7MK79YrSw/7fVOviqMbT6OzCu/WK0sP4z4Tr4qjG0+jswrv7CsLD+M+E6+KoxtPjbNK7+wrCw/jPhOviqMbT42zSu/sKwsP4z4Tr4qjG0+Ns0rv7CsLD+M+E6+KoxtPjbNK78IrCw/jPhOvouJbT7dzSu/CKwsP4z4Tr6LiW0+3c0rvwisLD+M+E6+i4ltPt3NK79gqyw/jPhOvouJbT6Fziu/YKssP4z4Tr6LiW0+hc4rv2CrLD8r+06+i4ltPoXOK79gqyw/K/tOvouJbT6Fziu/uaosPyv7Tr6LiW0+Lc8rv7mqLD8r+06+i4ltPi3PK7+5qiw/K/tOvouJbT4tzyu/uaosPyv7Tr6LiW0+Lc8rvxGqLD8r+06+i4ltPi3PK78Rqiw/K/tOvouJbT7Vzyu/EaosPyv7Tr6LiW0+1c8rvxGqLD8r+06+7IZtPtXPK78Rqiw/K/tOvuyGbT7Vzyu/EaosPyv7Tr7shm0+1c8rv2mpLD8r+06+7IZtPn3QK79pqSw/yv1OvuyGbT590Cu/aaksP8r9Tr7shm0+fdArv2mpLD/K/U6+7IZtPn3QK79pqSw/yv1OvuyGbT590Cu/aaksP8r9Tr7shm0+fdArv2mpLD/K/U6+7IZtPn3QK7/BqCw/yv1OvuyGbT590Cu/wagsP8r9Tr7shm0+fdArv8GoLD/K/U6+7IZtPn3QK7/BqCw/yv1OvuyGbT4k0Su/wagsP8r9Tr7shm0+JNErv8GoLD/K/U6+7IZtPiTRK7/BqCw/yv1OvuyGbT4k0Su/wagsP8r9Tr7shm0+JNErv8GoLD/K/U6+7IZtPg=="},{"n":"BackLowLegR","p":"quaternion","t":3,"v":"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"},{"n":"FrontLegL","p":"quaternion","t":3,"v":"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"},{"n":"FrontUpLegL","p":"quaternion","t":3,"v":"g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/HxEzP4PdsLyMvsK93jw1Px8RMz+D3bC8jL7Cvd48NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01P3cQMz+D3bC8jL7CvYY9NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK9LT41P9APMz+D3bC8jL7CvS0+NT/QDzM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK9LT41P9APMz+D3bC8jL7CvS0+NT/QDzM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvdU+NT/QDzM/g92wvIy+wr3VPjU/0A8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvdU+NT/QDzM/g92wvIy+wr3VPjU/0A8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvdU+NT/QDzM/g92wvIy+wr3VPjU/0A8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvdU+NT/QDzM/g92wvIy+wr3VPjU/0A8zP4PdsLyMvsK91T41P9APMz+D3bC8jL7CvdU+NT/QDzM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK9LT41P9APMz+D3bC8jL7CvS0+NT/QDzM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK9LT41P9APMz+D3bC8jL7CvS0+NT/QDzM/g92wvIy+wr0tPjU/0A8zP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr0tPjU/dxAzP4PdsLyMvsK9LT41P3cQMz+D3bC8jL7CvS0+NT93EDM/g92wvIy+wr2GPTU/dxAzP4PdsLyMvsK9hj01P3cQMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7CvYY9NT8fETM/g92wvIy+wr2GPTU/HxEzP4PdsLyMvsK9hj01Px8RMz+D3bC8jL7Cvd48NT8fETM/g92wvIy+wr3ePDU/HxEzP4PdsLyMvsK93jw1Px8RMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzP4PdsLyMvsK93jw1P8cRMz+D3bC8jL7Cvd48NT/HETM/g92wvIy+wr3ePDU/xxEzPw=="},{"n":"FrontLowLegL","p":"quaternion","t":3,"v":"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"},{"n":"BackLegL","p":"quaternion","t":3,"v":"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"},{"n":"BackUpLegL","p":"quaternion","t":3,"v":"Zd9VPoDUZj4jSis/lzktP2XfVT6A1GY+I0orP5c5LT9l31U+gNRmPiNKKz+XOS0/Zd9VPoDUZj4jSis/lzktP2XfVT6A1GY+I0orPz86LT/G3FU+gNRmPiNKKz8/Oi0/xtxVPoDUZj4jSis/PzotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/PzotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/PzotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/5zotP8bcVT6A1GY+1EgrP+c6LT/G3FU+gNRmPtRIKz/nOi0/xtxVPoDUZj7USCs/5zotP8bcVT4f12Y+1EgrP+c6LT/G3FU+H9dmPtRIKz/nOi0/xtxVPh/XZj7USCs/jjstP8bcVT4f12Y+LEgrP447LT/G3FU+H9dmPixIKz+OOy0/xtxVPh/XZj4sSCs/jjstP8bcVT4f12Y+LEgrP447LT8n2lU+H9dmPoRHKz82PC0/J9pVPh/XZj6ERys/NjwtPyfaVT4f12Y+hEcrPzY8LT8n2lU+H9dmPoRHKz82PC0/J9pVPh/XZj7cRis/3jwtPyfaVT4f12Y+3EYrP948LT8n2lU+H9dmPtxGKz/ePC0/J9pVPr7ZZj7cRis/3jwtPyfaVT6+2WY+NUYrP4Y9LT8n2lU+vtlmPjVGKz+GPS0/J9pVPr7ZZj41Ris/hj0tPyfaVT6+2WY+NUYrP4Y9LT+I11U+vtlmPo1FKz8tPi0/iNdVPr7ZZj6NRSs/LT4tP4jXVT6+2WY+jUUrPy0+LT+I11U+vtlmPo1FKz8tPi0/iNdVPr7ZZj7lRCs/1T4tP4jXVT6+2WY+5UQrP9U+LT+I11U+vtlmPuVEKz/VPi0/iNdVPl3cZj49RCs/fT8tP4jXVT5d3GY+PUQrP30/LT+I11U+XdxmPj1EKz99Py0/iNdVPl3cZj49RCs/fT8tP+nUVT5d3GY+lkMrPyVALT/p1FU+XdxmPpZDKz8lQC0/6dRVPl3cZj6WQys/JUAtP+nUVT5d3GY+lkMrPyVALT/p1FU+XdxmPpZDKz8lQC0/6dRVPl3cZj7uQis/zEAtP+nUVT5d3GY+7kIrP8xALT/p1FU+XdxmPu5CKz/MQC0/6dRVPl3cZj7uQis/zEAtP+nUVT5d3GY+7kIrP8xALT/p1FU+XdxmPkZCKz90QS0/6dRVPvzeZj5GQis/dEEtP+nUVT783mY+RkIrP3RBLT/p1FU+/N5mPkZCKz90QS0/6dRVPvzeZj5GQis/dEEtP+nUVT783mY+RkIrP3RBLT9K0lU+/N5mPkZCKz90QS0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+nkErPxxCLT9K0lU+/N5mPp5BKz8cQi0/StJVPvzeZj6eQSs/HEItP0rSVT783mY+RkIrP3RBLT/p1FU+/N5mPkZCKz90QS0/6dRVPvzeZj5GQis/dEEtP+nUVT783mY+RkIrP3RBLT/p1FU+/N5mPkZCKz90QS0/6dRVPvzeZj5GQis/dEEtP+nUVT5d3GY+RkIrP3RBLT/p1FU+XdxmPu5CKz/MQC0/6dRVPl3cZj7uQis/zEAtP+nUVT5d3GY+7kIrP8xALT/p1FU+XdxmPu5CKz/MQC0/6dRVPl3cZj7uQis/zEAtP+nUVT5d3GY+lkMrPyVALT/p1FU+XdxmPpZDKz8lQC0/6dRVPl3cZj6WQys/JUAtP+nUVT5d3GY+lkMrPyVALT+I11U+XdxmPj1EKz99Py0/iNdVPl3cZj49RCs/fT8tP4jXVT5d3GY+PUQrP30/LT+I11U+XdxmPj1EKz99Py0/iNdVPr7ZZj7lRCs/1T4tP4jXVT6+2WY+5UQrP9U+LT+I11U+vtlmPuVEKz/VPi0/iNdVPr7ZZj6NRSs/1T4tP4jXVT6+2WY+jUUrPy0+LT+I11U+vtlmPo1FKz8tPi0/iNdVPr7ZZj6NRSs/LT4tPyfaVT6+2WY+NUYrP4Y9LT8n2lU+vtlmPjVGKz+GPS0/J9pVPr7ZZj41Ris/hj0tPyfaVT6+2WY+3EYrP4Y9LT8n2lU+vtlmPtxGKz/ePC0/J9pVPh/XZj7cRis/3jwtPyfaVT4f12Y+3EYrP948LT8n2lU+H9dmPoRHKz82PC0/J9pVPh/XZj6ERys/NjwtPyfaVT4f12Y+hEcrPzY8LT8n2lU+H9dmPoRHKz82PC0/xtxVPh/XZj4sSCs/jjstP8bcVT4f12Y+LEgrP447LT/G3FU+H9dmPixIKz+OOy0/xtxVPh/XZj4sSCs/jjstP8bcVT4f12Y+1EgrP447LT/G3FU+H9dmPtRIKz/nOi0/xtxVPh/XZj7USCs/5zotP8bcVT6A1GY+1EgrP+c6LT/G3FU+gNRmPtRIKz/nOi0/xtxVPoDUZj7USCs/5zotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/PzotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/PzotP8bcVT6A1GY+e0krPz86LT/G3FU+gNRmPntJKz8/Oi0/xtxVPoDUZj57SSs/PzotP8bcVT6A1GY+I0orPz86LT/G3FU+gNRmPiNKKz8/Oi0/Zd9VPoDUZj4jSis/PzotP2XfVT6A1GY+I0orP5c5LT9l31U+gNRmPiNKKz+XOS0/Zd9VPoDUZj4jSis/lzktPw=="},{"n":"BackLowLegL","p":"quaternion","t":3,"v":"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"},{"n":"Tail3","p":"quaternion","t":3,"v":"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"},{"n":"Tail4","p":"quaternion","t":3,"v":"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"},{"n":"Neck","p":"quaternion","t":3,"v":"3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW98zy4vED7kbzr4n4/3J21vfM8uLxA+5G86+J+P9ydtb3zPLi8QPuRvOvifj/cnbW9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"},{"n":"Head","p":"quaternion","t":3,"v":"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0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8P9rhH7+0jkq+0JsqPnKnPD/a4R+/tI5KvtCbKj5ypzw/2uEfv7SOSr7Qmyo+cqc8Pw=="}]}],"seatY":4.893};
const _b64=(s,T)=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new T(u.buffer);};
let _horseAssets=null;
function getHorseAssets(){
  if(_horseAssets)return _horseAssets;
  const D=HORSE_MODEL_DATA;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(_b64(D.pos,Float32Array),3));
  geo.setAttribute("normal",new THREE.BufferAttribute(_b64(D.nrm,Float32Array),3));
  geo.setAttribute("skinIndex",new THREE.BufferAttribute(_b64(D.ji,Uint8Array),4));
  geo.setAttribute("skinWeight",new THREE.BufferAttribute(_b64(D.jw,Uint8Array),4,true));
  geo.setIndex(new THREE.BufferAttribute(_b64(D.idx,Uint16Array),1));
  geo.computeBoundingSphere();
  const times=D.times.map(t=>_b64(t,Float32Array));
  const clips={};
  D.clips.forEach(c=>{clips[c.name]=new THREE.AnimationClip(c.name,c.d,c.k.map(k=>{
    const v=_b64(k.v,Float32Array),nm=k.n+"."+k.p;
    return k.p==="quaternion"?new THREE.QuaternionKeyframeTrack(nm,times[k.t],v):new THREE.VectorKeyframeTrack(nm,times[k.t],v);}));});
  _horseAssets={geo,region:_b64(D.reg,Uint8Array),clips,ibm:_b64(D.ibm,Float32Array)};
  return _horseAssets;
}
// Builds one animated horse in the given coat + mane colours. Faces +X like the rest of the game.
function buildHorseModel(coatHex,maneHex,scale=0.42){
  const D=HORSE_MODEL_DATA,A=getHorseAssets();
  const geo=A.geo.clone();
  const cols=[new THREE.Color(coatHex),new THREE.Color(maneHex),new THREE.Color(0x2b2118),new THREE.Color(0x1e1814)]; // coat, mane/tail, hooves, nose
  const col=new Float32Array(A.region.length*3);
  for(let i=0;i<A.region.length;i++){const c=cols[A.region[i]];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:0.72,metalness:0.02,skinning:true});
  const objs=D.nodes.map((n,i)=>{const o=i===D.mesh?new THREE.SkinnedMesh(geo,mat):n.b?new THREE.Bone():new THREE.Object3D();
    o.name=n.n;if(n.t)o.position.fromArray(n.t);if(n.r)o.quaternion.fromArray(n.r);if(n.s)o.scale.fromArray(n.s);return o;});
  const inner=new THREE.Group();
  D.nodes.forEach((n,i)=>{(n.p>=0?objs[n.p]:inner).add(objs[i]);});
  const mesh=objs[D.mesh];mesh.castShadow=true;mesh.frustumCulled=false;
  inner.updateMatrixWorld(true);
  const bones=D.joints.map(j=>objs[j]);
  mesh.bind(new THREE.Skeleton(bones,bones.map((b,k)=>new THREE.Matrix4().fromArray(A.ibm,k*16))),mesh.matrixWorld);
  const byName=n=>objs.find(o=>o.name===n);
  // Eyes with a white glint (the original model has none)
  const head=byName("Head");
  if(head){
    const eyeM=new THREE.MeshStandardMaterial({color:0x140c08,roughness:0.2,metalness:0.3}),glintM=new THREE.MeshBasicMaterial({color:0xffffff});
    [-1,1].forEach(sd=>{
      const e=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),eyeM);e.position.copy(head.worldToLocal(new THREE.Vector3(sd*0.42,6.02,4.12)));head.add(e);
      const gl=new THREE.Mesh(new THREE.SphereGeometry(0.04,6,6),glintM);gl.position.copy(head.worldToLocal(new THREE.Vector3(sd*0.52,6.08,4.2)));head.add(gl);
    });
  }
  inner.rotation.y=Math.PI/2;inner.scale.setScalar(scale);
  const mixer=new THREE.AnimationMixer(inner);
  const actions={};Object.keys(A.clips).forEach(k=>{actions[k]=mixer.clipAction(A.clips[k]);});
  actions.Idle.play();
  let cur="Idle";
  const setAnim=(name,speed=1,fade=0.3)=>{const a=actions[name];if(!a)return;a.timeScale=speed;if(cur===name)return;
    const prev=actions[cur];a.reset();a.play();if(prev)a.crossFadeFrom(prev,fade,false);cur=name;};
  return {root:inner,mesh,mixer,actions,setAnim,bone:byName,scale};
}

function ThreeDRideView({horse,keysRef,stamina,setStamina,gait,setGait,onCollect,ridingMessage,onExit,onWildCaught,onChestOpened}){
  const mountRef=useRef(null);const frameRef=useRef(null);
  const staminaRef=useRef(stamina);staminaRef.current=stamina;
  const gaitRef=useRef(gait);gaitRef.current=gait;
  const[progress,setProgress]=useState({jumps:0,checkpoints:0,npcs:0,time:0,coins:0,wild:0,chests:0});
  const startTimeRef=useRef(Date.now());
  // Control state: joystick vector (x = turn, y = forward) + sprint
  const ctrlRef=useRef({turn:0,fwd:0,sprint:false});
  const stateRef=useRef({px:0,pz:0,angle:0,speed:0,bobPhase:0,jumpY:0,jumpVel:0});
  const[joyActive,setJoyActive]=useState(false);
  const[joyPos,setJoyPos]=useState({x:0,y:0});
  const[isFlying,setIsFlying]=useState(false);
  const isPegasus=!!horse?.isPegasus;

  // Live progress UI timer
  useEffect(()=>{
    const iv=setInterval(()=>{
      const st=stateRef.current;
      setProgress({jumps:st.jumpsCleared||0,checkpoints:st.cpReached||0,npcs:st.npcsMet||0,time:Math.floor((Date.now()-startTimeRef.current)/1000),coins:st.coinsGot||0,wild:st.wildCaught||0,chests:st.chestsOpened||0});
    },400);
    return()=>clearInterval(iv);
  },[]);

  useEffect(()=>{
    const el=mountRef.current;if(!el)return;
    const W=el.clientWidth||800,H=Math.min(460,Math.max(340,W*0.62));

    const scene=new THREE.Scene();
    scene.fog=new THREE.Fog(0xd2e2ea,80,380);
    const camera=new THREE.PerspectiveCamera(55,W/H,0.5,800);
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(W,H);renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.92;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.borderRadius="16px";renderer.domElement.style.display="block";

    // ===== SKY: soft gradient dome =====
    const skyGeo=new THREE.SphereGeometry(500,32,16);
    const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{top:{value:new THREE.Color(0x5b9be0)},mid:{value:new THREE.Color(0xb4d6ee)},bot:{value:new THREE.Color(0xd2e2ea)}},
      vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader:`uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=normalize(vP).y;vec3 c=h>0.0?mix(mid,top,pow(h,0.6)):mix(mid,bot,pow(-h,0.5));gl_FragColor=vec4(c,1.0);}`});
    scene.add(new THREE.Mesh(skyGeo,skyMat));

    // Dusky clouds (lit warm on the sunset side)
    const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:0.5,transparent:true,opacity:0.92});
    for(let i=0;i<12;i++){
      const cg=new THREE.Group();
      const puffs=3+Math.floor(Math.random()*4);
      for(let j=0;j<puffs;j++){
        const p=new THREE.Mesh(new THREE.SphereGeometry(6+Math.random()*7,8,6),cloudMat);
        p.position.set(j*8-puffs*4,Math.random()*3,(Math.random()-0.5)*8);p.scale.y=0.55;cg.add(p);
      }
      const a=Math.random()*Math.PI*2,d=150+Math.random()*180;
      cg.position.set(Math.cos(a)*d,55+Math.random()*45,Math.sin(a)*d);
      scene.add(cg);
    }

    // Stars in the twilight sky (small glowing points high up)
    const starGeo=new THREE.BufferGeometry();
    const starPos=[];
    for(let i=0;i<260;i++){
      const a=Math.random()*Math.PI*2;const el=0.15+Math.random()*0.7;
      const r=460;
      starPos.push(Math.cos(a)*Math.cos(el)*r, Math.sin(el)*r, Math.sin(a)*Math.cos(el)*r);
    }
    starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
    const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xfff4e0,size:1.6,sizeAttenuation:true,transparent:true,opacity:0}));
    stars.visible=false;
    stateRef.current.stars=stars;

    // ===== LIGHTS: warm sun + soft sky fill =====
    const sun=new THREE.DirectionalLight(0xfff0d4,1.15);sun.position.set(55,60,35);sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.near=5;sun.shadow.camera.far=200;
    sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;
    sun.shadow.bias=-0.0003;scene.add(sun);scene.add(sun.target);
    scene.add(new THREE.HemisphereLight(0xcfe3ff,0x4a6a2a,0.55));
    scene.add(new THREE.AmbientLight(0xffffff,0.06));

    // ===== GROUND: large rolling green meadow with color variation =====
    const gSize=600,gSeg=150;
    const groundGeo=new THREE.PlaneGeometry(gSize,gSize,gSeg,gSeg);
    const terrainAt=(x,z)=>Math.sin(x*0.018)*2.2+Math.cos(z*0.022)*2.0+Math.sin((x+z)*0.01)*1.4;
    const gp=groundGeo.attributes.position;
    // Per-vertex color for natural grass variation
    const gColors=[];
    const c1=new THREE.Color(0x5f9f38),c2=new THREE.Color(0x4c8a30),c3=new THREE.Color(0x76b148);
    for(let i=0;i<gp.count;i++){
      const x=gp.getX(i),y=gp.getY(i);gp.setZ(i,terrainAt(x,-y));
      // Two layers of smooth noise BLENDED (no hard bands, no per-vertex confetti)
      const n1=(Math.sin(x*0.045)*Math.cos(y*0.05)+1)/2;
      const n2=(Math.sin(x*0.013+5)*Math.cos(y*0.011+2)+1)/2;
      const col=c2.clone().lerp(c3,n1).lerp(c1,n2*0.5);
      col.offsetHSL(0,0,(Math.random()-0.5)*0.012);
      gColors.push(col.r,col.g,col.b);
    }
    groundGeo.setAttribute("color",new THREE.Float32BufferAttribute(gColors,3));
    groundGeo.computeVertexNormals();
    // Procedural grass texture: thousands of tiny blade strokes, tiled across the meadow
    const gtc=document.createElement("canvas");gtc.width=gtc.height=256;const gtx=gtc.getContext("2d");
    gtx.fillStyle="#d7e0c4";gtx.fillRect(0,0,256,256);
    for(let i=0;i<9000;i++){const px=Math.random()*256,py=Math.random()*256;
      gtx.strokeStyle=`hsl(${78+Math.random()*30},${20+Math.random()*30}%,${62+Math.random()*36}%)`;gtx.lineWidth=1+Math.random();
      gtx.beginPath();gtx.moveTo(px,py);gtx.lineTo(px+(Math.random()-0.5)*4,py-2-Math.random()*5);gtx.stroke();}
    const groundTex=new THREE.CanvasTexture(gtc);groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;groundTex.repeat.set(140,140);groundTex.anisotropy=8;
    const groundMat=new THREE.MeshStandardMaterial({map:groundTex,vertexColors:true,roughness:1,metalness:0});
    const ground=new THREE.Mesh(groundGeo,groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

    // ===== TRAIL PATHS (shared by trail ribbon, grass and flowers) =====
    const TRAIL_PATHS=[[[0,-55],[10,-30],[5,0],[20,25],[45,45]],[[0,-55],[-20,-30],[-35,0],[-45,25]]];
    const distToTrail=(x,z)=>{let best=1e9;TRAIL_PATHS.forEach(p=>{for(let i=0;i<p.length-1;i++){const[ax,az]=p[i],[bx,bz]=p[i+1];const dx=bx-ax,dz=bz-az;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));const ex=ax+dx*t-x,ez=az+dz*t-z;best=Math.min(best,ex*ex+ez*ez);}});return Math.sqrt(best);};

    // ===== WILDFLOWERS: small blooms growing in natural clumps (instanced = fast) =====
    {
      const flowerColors=[0xffffff,0xffe066,0xff8fb6,0xb58cff,0xffa25a];
      const stemGeo=new THREE.CylinderGeometry(0.015,0.015,0.26,4);stemGeo.translate(0,0.13,0);
      const bloomGeo=new THREE.SphereGeometry(0.1,6,5);bloomGeo.scale(1,0.6,1);bloomGeo.translate(0,0.28,0);
      const spots=flowerColors.map(()=>[]);
      for(let c=0;c<60;c++){
        const a=Math.random()*Math.PI*2,d=8+Math.random()*110;const cx=Math.cos(a)*d,cz=Math.sin(a)*d;
        if(distToTrail(cx,cz)<3)continue;
        const ci=Math.floor(Math.random()*flowerColors.length);const k=4+Math.floor(Math.random()*6);
        for(let j=0;j<k;j++){const x=cx+(Math.random()-0.5)*2.4,z=cz+(Math.random()-0.5)*2.4;spots[ci].push([x,terrainAt(x,z),z]);}
      }
      const all=[].concat(...spots);
      const d=new THREE.Object3D();
      const stems=new THREE.InstancedMesh(stemGeo,new THREE.MeshStandardMaterial({color:0x4f8a35,roughness:1}),all.length);
      all.forEach((s,i)=>{d.position.set(s[0],s[1],s[2]);d.updateMatrix();stems.setMatrixAt(i,d.matrix);});
      scene.add(stems);
      spots.forEach((list,ci)=>{if(!list.length)return;
        const blooms=new THREE.InstancedMesh(bloomGeo,new THREE.MeshStandardMaterial({color:flowerColors[ci],roughness:0.7}),list.length);
        list.forEach((s,i)=>{d.position.set(s[0],s[1],s[2]);d.updateMatrix();blooms.setMatrixAt(i,d.matrix);});
        scene.add(blooms);});
    }

    // ===== GRASS: soft grass clumps drawn as textured cards, lit like the ground =====
    {
      const gc=document.createElement("canvas");gc.width=128;gc.height=128;const gx=gc.getContext("2d");
      for(let i=0;i<40;i++){
        const bx=6+Math.random()*116,h=55+Math.random()*68,lean=(Math.random()-0.5)*34,w=2.5+Math.random()*2.5;
        const grd=gx.createLinearGradient(0,128,0,128-h);
        grd.addColorStop(0,"#3f7a26");grd.addColorStop(1,Math.random()<0.5?"#7fb544":"#6fa83c");
        gx.fillStyle=grd;gx.beginPath();gx.moveTo(bx-w,128);
        gx.quadraticCurveTo(bx+lean*0.35,128-h*0.55,bx+lean,128-h);
        gx.quadraticCurveTo(bx+lean*0.35+w*0.3,128-h*0.55,bx+w,128);gx.closePath();gx.fill();
      }
      const gTex=new THREE.CanvasTexture(gc);
      const gMat=new THREE.MeshLambertMaterial({map:gTex,alphaTest:0.45});
      // Two crossed quads, each with a front and back face; every normal points UP so the grass shades like the ground
      const cw=1.5,ch=0.7,pos=[],uvs=[],nrm=[];
      [0,Math.PI/2].forEach(ang=>{
        const dx=Math.cos(ang)*cw/2,dz=Math.sin(ang)*cw/2;
        const A=[-dx,0,-dz],B=[dx,0,dz],C=[dx,ch,dz],D=[-dx,ch,-dz];
        const tri=(p,q,r,up,uq,ur)=>{pos.push(...p,...q,...r);uvs.push(...up,...uq,...ur);nrm.push(0,1,0,0,1,0,0,1,0);};
        tri(A,B,C,[0,0],[1,0],[1,1]);tri(A,C,D,[0,0],[1,1],[0,1]);
        tri(A,C,B,[0,0],[1,1],[1,0]);tri(A,D,C,[0,0],[0,1],[1,1]);
      });
      const cardGeo=new THREE.BufferGeometry();
      cardGeo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      cardGeo.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
      cardGeo.setAttribute("normal",new THREE.Float32BufferAttribute(nrm,3));
      const N=7000;const cards=new THREE.InstancedMesh(cardGeo,gMat,N);
      const d=new THREE.Object3D();let n=0;
      for(let tries=0;n<N&&tries<N*4;tries++){
        const a=Math.random()*Math.PI*2,r=3+Math.sqrt(Math.random())*117;
        const x=Math.cos(a)*r,z=Math.sin(a)*r;
        if(distToTrail(x,z)<2.4)continue;
        if(Math.hypot(x-60,z-55)<17)continue;          // pond
        if(x>-20&&x<20&&z<-50&&z>-90)continue;         // home paddock
        const s=0.8+Math.random()*0.7;
        d.position.set(x,terrainAt(x,z)-0.03,z);d.rotation.set(0,Math.random()*Math.PI,0);d.scale.set(s,s*(0.8+Math.random()*0.5),s);d.updateMatrix();
        cards.setMatrixAt(n,d.matrix);n++;
      }
      cards.count=n;cards.instanceMatrix.needsUpdate=true;scene.add(cards);
    }

    // ===== BUTTERFLIES fluttering over the meadow =====
    {
      const butterflies=[];
      const bColors=[0xff8c42,0xffd94a,0xa66fff,0xff6fa3,0x6fc8ff];
      for(let i=0;i<10;i++){
        const bg=new THREE.Group();
        const bMat=new THREE.MeshBasicMaterial({color:bColors[i%bColors.length],side:THREE.DoubleSide});
        const wingL=new THREE.Mesh(new THREE.CircleGeometry(0.14,6),bMat);wingL.position.x=-0.07;bg.add(wingL);
        const wingR=new THREE.Mesh(new THREE.CircleGeometry(0.14,6),bMat);wingR.position.x=0.07;bg.add(wingR);
        const a=Math.random()*Math.PI*2,d=8+Math.random()*80;
        const bx=Math.cos(a)*d,bz=Math.sin(a)*d;
        bg.position.set(bx,terrainAt(bx,bz)+1.2,bz);
        scene.add(bg);
        butterflies.push({group:bg,wingL,wingR,cx:bx,cz:bz,phase:Math.random()*Math.PI*2,radius:1.5+Math.random()*3,speed:0.4+Math.random()*0.5});
      }
      stateRef.current.butterflies=butterflies;
    }

    // ===== BIRDS circling high overhead =====
    {
      const birds=[];
      for(let i=0;i<6;i++){
        const bg=new THREE.Group();
        const bMat=new THREE.MeshBasicMaterial({color:0x2a2a35});
        [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.02,0.12),bMat);w.position.x=s*0.24;w.rotation.z=s*0.25;bg.add(w);});
        bg.position.set((Math.random()-0.5)*120,22+Math.random()*8,(Math.random()-0.5)*120);
        scene.add(bg);
        birds.push({group:bg,cx:bg.position.x,cz:bg.position.z,r:14+Math.random()*12,phase:Math.random()*Math.PI*2,speed:0.12+Math.random()*0.1,h:bg.position.y});
      }
      stateRef.current.birds=birds;
    }

    // ===== TREES: full broadleaf crowns + layered pines =====
    const treePositions=[];
    const leafMats=[0x4f8a35,0x5d9640,0x467d30,0x6aa148,0x3e722b].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.9}));
    const pineMats=[0x2f6236,0x376b3c,0x2a5631].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.95}));
    const trunkMat=new THREE.MeshStandardMaterial({color:0x6e4b30,roughness:0.95});
    const hashJ=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s);};
    // Lumpy leaf-cluster shape (consistent jitter so the surface never cracks)
    const makeBlobGeo=(seed)=>{const g=new THREE.SphereGeometry(1,12,9);const p=g.attributes.position;
      for(let v=0;v<p.count;v++){const x=p.getX(v),y=p.getY(v),z=p.getZ(v);const k=0.86+0.28*hashJ(Math.round(x*100)+seed,Math.round(y*100),Math.round(z*100));p.setXYZ(v,x*k,y*k*0.9,z*k);}
      g.computeVertexNormals();return g;};
    const blobGeos=[makeBlobGeo(1),makeBlobGeo(7),makeBlobGeo(13)];
    const pineCone=new THREE.ConeGeometry(1,1,10,1);
    const trunkGeo=new THREE.CylinderGeometry(0.6,1,1,8);
    const leafCols=[0x4f8a35,0x5d9640,0x467d30,0x6aa148,0x3e722b],pineCols=[0x2f6236,0x376b3c,0x2a5631],trunkCol=0x6e4b30;
    const treeMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.92});
    const partM=(x,y,z,sx,sy,sz,ry)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry||0),new THREE.Vector3(sx,sy,sz));
    // Glue all the parts of one tree into a single mesh (indexed, vertex-coloured)
    const mergeParts=(parts)=>{const pos=[],nor=[],col=[],idx=[];const tmp=new THREE.Color();let off=0;
      parts.forEach(({geo,m,c})=>{const g=geo.clone();g.applyMatrix4(m);const P=g.attributes.position,Nn=g.attributes.normal;tmp.setHex(c);
        for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(Nn.getX(i),Nn.getY(i),Nn.getZ(i));col.push(tmp.r,tmp.g,tmp.b);}
        const I=g.index.array;for(let i=0;i<I.length;i++)idx.push(I[i]+off);off+=P.count;g.dispose();});
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return g;};
    const broadleafParts=(s)=>{
      const th=3.0*s,parts=[{geo:trunkGeo,m:partM(0,th/2,0,0.32*s,th,0.32*s),c:trunkCol}];
      const base=Math.floor(Math.random()*leafCols.length),crownY=th+1.3*s;
      [[0,0.4,0,2.1],[1.3,-0.2,0.4,1.5],[-1.2,-0.1,-0.5,1.5],[0.3,-0.3,-1.3,1.4],[-0.4,-0.2,1.3,1.4],[0.2,1.4,0.1,1.4]].forEach(([ox,oy,oz,r],k)=>{
        const rr=r*s*(0.9+Math.random()*0.2);
        parts.push({geo:blobGeos[(k+base)%3],m:partM(ox*s,crownY+oy*s,oz*s,rr,rr,rr,Math.random()*6),c:leafCols[(base+(k%2))%leafCols.length]});
      });
      return parts;
    };
    const pineParts=(s)=>{
      const th=1.6*s,parts=[{geo:trunkGeo,m:partM(0,(th+1)/2,0,0.28*s,th+1,0.28*s),c:trunkCol}];
      const col=pineCols[Math.floor(Math.random()*pineCols.length)];
      for(let k=0;k<4;k++){const t=k/3,r=(2.3-t*1.5)*s,h=(2.8-t*0.6)*s;parts.push({geo:pineCone,m:partM(0,th+k*1.45*s+h/2-0.2*s,0,r,h,r),c:col});}
      return parts;
    };
    const makeTree=(x,z,scale,opts={})=>{
      const pine=opts.pine!==undefined?opts.pine:Math.random()<0.35;
      const tree=new THREE.Mesh(mergeParts(pine?pineParts(scale):broadleafParts(scale)),treeMat);
      tree.castShadow=opts.shadow!==false;
      tree.rotation.y=Math.random()*Math.PI*2;
      tree.position.set(x,terrainAt(x,z)-0.1,z);scene.add(tree);
      treePositions.push({x,z,r:1.3*scale});
    };
    // Dense forest ring around the edges (two rows), leaving the center open to ride
    for(let i=0;i<48;i++){
      const a=(i/48)*Math.PI*2 + Math.random()*0.1;const dist=95+Math.random()*70;
      const x=Math.cos(a)*dist,z=Math.sin(a)*dist;
      makeTree(x,z,1.1+Math.random()*0.9);
    }
    for(let i=0;i<32;i++){
      const a=(i/32)*Math.PI*2 + Math.random()*0.2;const dist=130+Math.random()*50;
      const x=Math.cos(a)*dist,z=Math.sin(a)*dist;
      makeTree(x,z,1.3+Math.random()*1.0);
    }
    // Scattered groves in the mid-field (still leaving riding space)
    const groves=[[45,35],[-55,45],[40,-50],[-50,-40],[65,5],[-65,-10],[10,60],[-20,-65],[60,-25],[-40,25]];
    groves.forEach(([gx,gz])=>{
      const clusters=2+Math.floor(Math.random()*3);
      for(let c=0;c<clusters;c++){
        makeTree(gx+(Math.random()-0.5)*16,gz+(Math.random()-0.5)*16,1.0+Math.random()*0.8);
      }
    });
    // Far forest wall that fades into the haze (no shadows = cheap)
    for(let i=0;i<60;i++){const a=(i/60)*Math.PI*2+Math.random()*0.1;const dist=185+Math.random()*35;
      makeTree(Math.cos(a)*dist,Math.sin(a)*dist,1.6+Math.random()*1.0,{pine:Math.random()<0.6,shadow:false});}

    // ===== STABLE / HOME (single clean building) =====
    const stableG=new THREE.Group();
    const sBody=new THREE.Mesh(new THREE.BoxGeometry(10,5,7),new THREE.MeshStandardMaterial({color:0xc44536,roughness:0.85}));
    sBody.position.y=2.5;sBody.castShadow=true;sBody.receiveShadow=true;stableG.add(sBody);
    const sRoof=new THREE.Mesh(new THREE.ConeGeometry(7.5,3,4),new THREE.MeshStandardMaterial({color:0x8a4030,roughness:0.9}));
    sRoof.position.y=6.5;sRoof.rotation.y=Math.PI/4;sRoof.castShadow=true;stableG.add(sRoof);
    const sDoor=new THREE.Mesh(new THREE.BoxGeometry(2.4,3.2,0.3),new THREE.MeshStandardMaterial({color:0x5a3020}));
    sDoor.position.set(0,1.6,3.6);stableG.add(sDoor);
    const sth=terrainAt(0,-70);stableG.position.set(0,sth,-70);scene.add(stableG);

    // White paddock fence around the home area
    const fenceMat=new THREE.MeshStandardMaterial({color:0xf0ece0,roughness:0.8});
    const makeFenceLine=(x1,z1,x2,z2)=>{
      const steps=Math.floor(Math.hypot(x2-x1,z2-z1)/3);
      for(let i=0;i<=steps;i++){
        const t=i/steps;const x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
        const post=new THREE.Mesh(new THREE.BoxGeometry(0.2,1.3,0.2),fenceMat);
        post.position.set(x,terrainAt(x,z)+0.65,z);post.castShadow=true;scene.add(post);
      }
    };
    makeFenceLine(-18,-55,18,-55);makeFenceLine(-18,-85,18,-85);
    makeFenceLine(-18,-55,-18,-85);makeFenceLine(18,-55,18,-85);

    // ===== POND with reflective water =====
    const pondX=60,pondZ=55;
    const pond=new THREE.Mesh(new THREE.CircleGeometry(14,40),new THREE.MeshStandardMaterial({color:0x3f86a8,roughness:0.12,metalness:0.3,transparent:true,opacity:0.88,emissive:0x1a4060,emissiveIntensity:0.1}));
    pond.rotation.x=-Math.PI/2;pond.position.set(pondX,terrainAt(pondX,pondZ)+0.15,pondZ);scene.add(pond);
    stateRef.current.pond=pond;
    // Pond shore (sandy ring)
    const shore=new THREE.Mesh(new THREE.RingGeometry(13.5,16,40),new THREE.MeshStandardMaterial({color:0xc8b888,roughness:1}));
    shore.rotation.x=-Math.PI/2;shore.position.set(pondX,terrainAt(pondX,pondZ)+0.08,pondZ);scene.add(shore);
    // Reeds around pond
    for(let i=0;i<16;i++){const a=(i/16)*Math.PI*2;const rx=pondX+Math.cos(a)*14.5,rz=pondZ+Math.sin(a)*14.5;
      const reed=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.06,1.2,4),new THREE.MeshStandardMaterial({color:0x6a8a3a}));
      reed.position.set(rx,terrainAt(rx,rz)+0.6,rz);scene.add(reed);}

    // ===== WINDING DIRT TRAILS =====
    const trailC=document.createElement("canvas");trailC.width=64;trailC.height=128;const ttx=trailC.getContext("2d");
    const timg=ttx.createImageData(64,128);
    for(let j=0;j<128;j++)for(let i=0;i<64;i++){
      const u=i/63;const edge=Math.min(u,1-u)*2;
      const wob=0.12*Math.sin(j*0.35)+0.08*Math.sin(j*0.9+1.3);
      let a=(edge-0.18-wob)/0.3;a=Math.max(0,Math.min(1,a+(Math.random()-0.5)*0.35));
      const l=0.82+Math.random()*0.18;const k=(j*64+i)*4;
      timg.data[k]=176*l;timg.data[k+1]=150*l;timg.data[k+2]=108*l;timg.data[k+3]=a*235;
    }
    ttx.putImageData(timg,0,0);
    const trailTex=new THREE.CanvasTexture(trailC);trailTex.wrapT=THREE.RepeatWrapping;
    const trailMat=new THREE.MeshStandardMaterial({map:trailTex,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const makeTrail=(pts)=>{
      const curve=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)));
      const n=Math.max(8,Math.floor(curve.getLength()/1.2));
      const P=curve.getSpacedPoints(n);
      const pos=[],uv=[],nor=[],idx=[];let acc=0;
      for(let i=0;i<=n;i++){
        const p=P[i],q=P[Math.min(n,i+1)],o=P[Math.max(0,i-1)];
        const tx=q.x-o.x,tz=q.z-o.z,tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl;
        const hw=1.5+0.35*Math.sin(i*0.37)+0.2*Math.sin(i*1.1);
        if(i>0)acc+=P[i].distanceTo(P[i-1]);
        for(const sd of[-1,1]){const x=p.x+nx*hw*sd,z=p.z+nz*hw*sd;pos.push(x,terrainAt(x,z)+0.05,z);uv.push(sd<0?0:1,acc/6);nor.push(0,1,0);}
        if(i<n){const b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2);}
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
      geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));geo.setIndex(idx);
      const m=new THREE.Mesh(geo,trailMat);m.receiveShadow=true;scene.add(m);
    };
    TRAIL_PATHS.forEach(p=>makeTrail(p));

    // ===== DISTANT MOUNTAINS (craggy, snow-capped, hazy) =====
    for(let i=0;i<16;i++){
      const a=(i/16)*Math.PI*2+Math.random()*0.2;const dist=235+Math.random()*50;
      const x=Math.cos(a)*dist,z=Math.sin(a)*dist;
      const h=45+Math.random()*55,r=34+Math.random()*22,seed=Math.random()*100;
      const geo=new THREE.ConeGeometry(r,h,10,6);
      const p=geo.attributes.position;const cols=[];
      for(let v=0;v<p.count;v++){
        const vx=p.getX(v),vy=p.getY(v),vz=p.getZ(v);
        const t=(vy+h/2)/h,ang=Math.atan2(vz,vx);
        const jag=1+0.18*Math.sin(ang*3+seed)+0.12*Math.sin(ang*7+seed*2)*(1-t);
        if(t<0.999){p.setX(v,vx*jag);p.setZ(v,vz*jag);}
        p.setY(v,vy+Math.sin(ang*5+seed)*h*0.03*(1-t)*t*4);
        const snow=t>0.68+0.08*Math.sin(ang*4+seed);
        const c=snow?new THREE.Color(0xf4f7fb):t<0.3?new THREE.Color(0x3f6440).lerp(new THREE.Color(0x6a7f8f),t/0.3):new THREE.Color(0x6a7f8f).lerp(new THREE.Color(0x8796a8),(t-0.3)/0.4);
        cols.push(c.r,c.g,c.b);
      }
      geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
      const mtn=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}));
      mtn.position.set(x,h/2-6,z);mtn.rotation.y=Math.random()*Math.PI;scene.add(mtn);
    }

    // ===== SCATTERED ROCKS for detail =====
    const rockMat=new THREE.MeshStandardMaterial({color:0x9a9088,roughness:1});
    for(let i=0;i<25;i++){
      const a=Math.random()*Math.PI*2,d=30+Math.random()*90;
      const x=Math.cos(a)*d,z=Math.sin(a)*d;
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(0.5+Math.random()*1.2),rockMat);
      rock.position.set(x,terrainAt(x,z)+0.3,z);rock.rotation.set(Math.random(),Math.random(),Math.random());
      rock.scale.y=0.7;rock.castShadow=true;scene.add(rock);
    }

    // ===== BUSHES for greenery variety =====
    const bushMat=new THREE.MeshStandardMaterial({color:0x4a7a32,roughness:1});
    for(let i=0;i<30;i++){
      const a=Math.random()*Math.PI*2,d=25+Math.random()*100;
      const x=Math.cos(a)*d,z=Math.sin(a)*d;
      const bush=new THREE.Group();
      for(let j=0;j<4;j++){const b=new THREE.Mesh(blobGeos[j%3],leafMats[(i+j)%leafMats.length]);const bs=0.55+Math.random()*0.4;b.scale.set(bs,bs*0.85,bs);b.position.set((Math.random()-0.5)*1.2,0.35,(Math.random()-0.5)*1.2);b.castShadow=true;bush.add(b);}
      bush.position.set(x,terrainAt(x,z),z);scene.add(bush);
    }

    // ===== SHOW JUMPING (NW) - clean white/red jumps =====
    const jumps=[];
    const jColors=[0xE85080,0x4A90D9,0xD4A030,0x9B6DD7,0x22c55e,0xE8804A];
    const jPos=[{x:-30,z:30},{x:-45,z:15},{x:-55,z:-5},{x:-50,z:-25},{x:-35,z:-35},{x:-20,z:-25}];
    jPos.forEach((jp,i)=>{
      const jg=new THREE.Group();const col=jColors[i%6];
      [-1.5,1.5].forEach(side=>{
        const post=new THREE.Mesh(new THREE.BoxGeometry(0.18,1.7,0.18),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.6}));
        post.position.set(0,0.85,side);post.castShadow=true;jg.add(post);
      });
      [0.55,0.95,1.35].forEach((h,ri)=>{
        const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,3.2,8),new THREE.MeshStandardMaterial({color:ri%2?0xffffff:col,roughness:0.5}));
        rail.rotation.x=Math.PI/2;rail.position.set(0,h,0);rail.castShadow=true;jg.add(rail);
      });
      const th=terrainAt(jp.x,jp.z);jg.position.set(jp.x,th,jp.z);
      jg.rotation.y=Math.atan2((jPos[(i+1)%6].x-jp.x),(jPos[(i+1)%6].z-jp.z));
      scene.add(jg);jumps.push({group:jg,x:jp.x,z:jp.z,cleared:false});
    });
    stateRef.current.jumps=jumps;stateRef.current.jumpsCleared=0;

    // ===== CROSS-COUNTRY CHECKPOINTS (E) - glowing rings =====
    const cps=[];
    const cpPos=[{x:35,z:25},{x:55,z:10},{x:65,z:-15},{x:55,z:-40},{x:35,z:-50},{x:20,z:-35}];
    cpPos.forEach((cp,i)=>{
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,0.18,8,20),new THREE.MeshStandardMaterial({color:0x22c55e,emissive:0x22c55e,emissiveIntensity:0.5}));
      const th=terrainAt(cp.x,cp.z);ring.position.set(cp.x,th+1.6,cp.z);ring.rotation.x=Math.PI/2;
      scene.add(ring);cps.push({mesh:ring,x:cp.x,z:cp.z,reached:false});
    });
    stateRef.current.checkpoints=cps;stateRef.current.cpReached=0;

    // ===== NPCs - friendly riders =====
    const npcs=[];
    const npcData=[{x:12,z:-60,c:0xE85080,name:"Joy",msg:"Welcome to Evervale! The jumps are to the west."},
      {x:-12,z:-60,c:0x4A90D9,name:"Marco",msg:"Cross-country checkpoints are over east!"},
      {x:25,z:5,c:0x9B6DD7,name:"Elena",msg:"What a beautiful day for a ride!"}];
    npcData.forEach(nd=>{
      const g=new THREE.Group();
      const body=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.32,1,8),new THREE.MeshStandardMaterial({color:nd.c,roughness:0.7}));
      body.position.y=1;body.castShadow=true;g.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(0.24,12,10),new THREE.MeshStandardMaterial({color:0xe8b890}));
      head.position.y=1.7;g.add(head);
      const mk=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,8),new THREE.MeshStandardMaterial({color:nd.c,emissive:nd.c,emissiveIntensity:0.6}));
      mk.position.y=2.3;g.add(mk);
      const th=terrainAt(nd.x,nd.z);g.position.set(nd.x,th,nd.z);scene.add(g);
      npcs.push({group:g,mk,x:nd.x,z:nd.z,name:nd.name,msg:nd.msg,near:false,met:false});
    });
    stateRef.current.npcs=npcs;stateRef.current.npcsMet=0;

    // ===== FORAGE ITEMS (apples, coins) =====
    const items=[];
    for(let i=0;i<18;i++){
      const a=Math.random()*Math.PI*2,d=20+Math.random()*70;
      const x=Math.cos(a)*d,z=Math.sin(a)*d;
      const isCoin=Math.random()>0.5;
      const m=isCoin?new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,0.1,16),new THREE.MeshStandardMaterial({color:0xffd700,emissive:0xaa8800,emissiveIntensity:0.3,metalness:0.6,roughness:0.3}))
        :new THREE.Mesh(new THREE.SphereGeometry(0.35,10,10),new THREE.MeshStandardMaterial({color:0xe23030,roughness:0.5}));
      const th=terrainAt(x,z);m.position.set(x,th+0.8,z);m.castShadow=true;scene.add(m);
      items.push({mesh:m,x,z,type:isCoin?"coin":"apple",got:false});
    }
    stateRef.current.items=items;stateRef.current.coinsGot=0;

    // ===== WILD HORSES (chase & befriend them!) =====
    const wildHorses=[];
    const wildCoats=[0x8B5A2B,0x3a3a3a,0xD2B48C,0xF5F5F0,0x6B4226];
    for(let i=0;i<3;i++){
      const wg=new THREE.Group();
      const wci=randInt(0,wildCoats.length-1);
      let wmodel=null;
      try{wmodel=buildHorseModel(wildCoats[wci],[0x2a1a10,0x151515,0x6b5030,0xd8d0c0,0x1e140c][wci],0.42);wg.add(wmodel.root);wmodel.mixer.update(Math.random()*5);}catch(e){wmodel=null;}
      const wcoat=new THREE.MeshStandardMaterial({color:wildCoats[wci],roughness:0.7});
      // fallback wild horse (only if the model failed): body + neck + head + legs
      if(!wmodel){
      const wb=new THREE.Mesh(new THREE.SphereGeometry(0.5,12,10),wcoat);wb.scale.set(1.6,0.95,0.85);wb.position.y=1.3;wb.castShadow=true;wg.add(wb);
      const wn=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.24,0.9,8),wcoat);wn.position.set(0.62,1.85,0);wn.rotation.z=-0.5;wg.add(wn);
      const wh=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),wcoat);wh.scale.set(1.5,0.85,0.8);wh.position.set(0.95,2.2,0);wg.add(wh);
      for(const[lx,lz]of[[0.5,0.25],[0.5,-0.25],[-0.5,0.25],[-0.5,-0.25]]){
        const wl=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.06,1.3,6),wcoat);wl.position.set(lx,0.65,lz);wg.add(wl);
      }
      }
      // sparkle marker so you can spot them
      const wmk=new THREE.Mesh(new THREE.SphereGeometry(0.14,8,8),new THREE.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:0.9}));
      wmk.position.y=3.5;wg.add(wmk);
      const a=Math.random()*Math.PI*2,d=50+Math.random()*60;
      const wx=Math.cos(a)*d,wz=Math.sin(a)*d;
      wg.position.set(wx,terrainAt(wx,wz),wz);
      scene.add(wg);
      wildHorses.push({group:wg,mk:wmk,model:wmodel,x:wx,z:wz,angle:Math.random()*Math.PI*2,speed:2.5+Math.random()*2,fleeing:false,caught:false,tameProgress:0});
    }
    stateRef.current.wildHorses=wildHorses;stateRef.current.wildCaught=0;

    // ===== WILDLIFE (deer & rabbits that hop around) =====
    const wildlife=[];
    for(let i=0;i<8;i++){
      const isDeer=i<4;
      const ag=new THREE.Group();
      const aMat=new THREE.MeshStandardMaterial({color:isDeer?0x9a6a3a:0xb8a890,roughness:0.85});
      const ab=new THREE.Mesh(new THREE.SphereGeometry(isDeer?0.3:0.16,10,8),aMat);ab.scale.set(1.5,1,0.9);ab.position.y=isDeer?0.75:0.25;ab.castShadow=true;ag.add(ab);
      const ah=new THREE.Mesh(new THREE.SphereGeometry(isDeer?0.14:0.1,8,8),aMat);ah.position.set(isDeer?0.42:0.22,isDeer?1.05:0.42,0);ag.add(ah);
      if(isDeer){ // antlers
        for(const sz of[-1,1]){const ant=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.025,0.3,5),new THREE.MeshStandardMaterial({color:0x6a4a2a}));ant.position.set(0.42,1.28,sz*0.08);ant.rotation.z=0.3*sz;ag.add(ant);}
      }else{ // bunny ears
        for(const sz of[-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(0.05,6,6),aMat);ear.scale.set(0.5,1.8,0.5);ear.position.set(0.2,0.58,sz*0.05);ag.add(ear);}
      }
      const a=Math.random()*Math.PI*2,d=30+Math.random()*70;
      const ax=Math.cos(a)*d,az=Math.sin(a)*d;
      ag.position.set(ax,terrainAt(ax,az),az);
      scene.add(ag);
      wildlife.push({group:ag,x:ax,z:az,angle:Math.random()*Math.PI*2,speed:isDeer?1.6:1.0,hopPhase:Math.random()*Math.PI*2,isDeer});
    }
    stateRef.current.wildlife=wildlife;

    // ===== HIDDEN TREASURE CHESTS (in remote corners) =====
    const chests=[];
    const chestSpots=[[110,95],[-105,80],[95,-110],[-90,-100],[0,125]];
    chestSpots.forEach(([cx,cz])=>{
      const cg=new THREE.Group();
      const box=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.55,0.55),new THREE.MeshStandardMaterial({color:0x8B5A2B,roughness:0.8}));
      box.position.y=0.3;box.castShadow=true;cg.add(box);
      const lid=new THREE.Mesh(new THREE.BoxGeometry(0.85,0.18,0.6),new THREE.MeshStandardMaterial({color:0x6B4226,roughness:0.8}));
      lid.position.y=0.65;cg.add(lid);
      const band=new THREE.Mesh(new THREE.BoxGeometry(0.88,0.1,0.62),new THREE.MeshStandardMaterial({color:0xD4A030,metalness:0.5,roughness:0.4}));
      band.position.y=0.45;cg.add(band);
      const glow=new THREE.Mesh(new THREE.SphereGeometry(0.12,8,8),new THREE.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:0.85}));
      glow.position.y=1.3;cg.add(glow);
      cg.position.set(cx,terrainAt(cx,cz),cz);
      scene.add(cg);
      chests.push({group:cg,glow,x:cx,z:cz,opened:false});
    });
    stateRef.current.chests=chests;stateRef.current.chestsOpened=0;

    // ===== FIREFLIES (glowing dusk magic) =====
    const fireflies=[];
    const ffGeo=new THREE.SphereGeometry(0.08,6,6);
    for(let i=0;i<18;i++){
      const ff=new THREE.Mesh(ffGeo,new THREE.MeshBasicMaterial({color:0xfff4b0,transparent:true,opacity:0.5}));
      const a=Math.random()*Math.PI*2,d=Math.random()*90;
      const fx=Math.cos(a)*d,fz=Math.sin(a)*d;
      ff.position.set(fx,terrainAt(fx,fz)+0.5+Math.random()*2.5,fz);
      ff.userData={bx:fx,bz:fz,by:ff.position.y,ph:Math.random()*Math.PI*2,sp:0.3+Math.random()*0.5,rad:1+Math.random()*2};
      scene.add(ff);fireflies.push(ff);
    }
    stateRef.current.fireflies=fireflies;

    // ===== HORSE + RIDER (detailed) =====
    const horseGroup=new THREE.Group();
    const _coat=horse?.coat||{};
    const _dyeC=horse?.customCoatDye&&DYE_COLORS.find(d=>d.id===horse.customCoatDye);
    const _dyeM=horse?.customManeDye&&DYE_COLORS.find(d=>d.id===horse.customManeDye);
    const coatHex=_dyeC?.hex||_coat.base||"#8B6840";
    const maneHex=_dyeM?.hex||_coat.mane||"#2A1808";
    const coat=parseInt(coatHex.replace("#",""),16);
    const mane=parseInt(maneHex.replace("#",""),16);
    const coatDark=parseInt(darken(coatHex,30).replace("#",""),16);
    const coatLight=parseInt(darken(coatHex,-22).replace("#",""),16); // lighter belly/muzzle (countershading)
    const isPeg=horse?.isPegasus;
    const cMat=new THREE.MeshStandardMaterial({color:coat,roughness:0.62,metalness:0.05});
    const cMatD=new THREE.MeshStandardMaterial({color:coatDark,roughness:0.7});
    const cMatLight=new THREE.MeshStandardMaterial({color:coatLight,roughness:0.6,metalness:0.04}); // belly/muzzle
    const mMat=new THREE.MeshStandardMaterial({color:mane,roughness:0.65,metalness:0.06});
    const hoofMat=new THREE.MeshStandardMaterial({color:0x2a2018,roughness:0.35,metalness:0.15});
    const eyeMat=new THREE.MeshStandardMaterial({color:0x1a0e08,roughness:0.12,metalness:0.4,emissive:0x140a06,emissiveIntensity:0.15});

    // ===== HORSE BODY (proper equine proportions) =====
    // Real horse: legs ~55% of height, deep barrel, arched neck, long wedge head. Faces +X.
    // Barrel: horizontal capsule (cylinder + caps) — reads as a torso, not a blob.
    // NOTE: local Y = length (rotated onto X); local X = body depth; local Z = width.
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.53,1.35,20),cMat);
    body.rotation.z=Math.PI/2;body.scale.set(1.12,1,0.84);
    body.position.set(-0.05,1.7,0);body.castShadow=true;horseGroup.add(body);
    const frontCap=new THREE.Mesh(new THREE.SphereGeometry(0.5,18,14),cMat);
    frontCap.scale.set(1.0,1.12,0.84);frontCap.position.set(0.62,1.7,0);frontCap.castShadow=true;horseGroup.add(frontCap);
    const rearCap=new THREE.Mesh(new THREE.SphereGeometry(0.52,18,14),cMat);
    rearCap.scale.set(0.95,1.1,0.82);rearCap.position.set(-0.72,1.74,0);rearCap.castShadow=true;horseGroup.add(rearCap);
    // Lighter underbelly (countershading) — tucked tight under the barrel
    const belly=new THREE.Mesh(new THREE.SphereGeometry(0.48,18,12),cMatLight);
    belly.scale.set(1.45,0.6,0.78);belly.position.set(-0.02,1.46,0);horseGroup.add(belly);
    // Chest (deep, between the front legs)
    const chest=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,12),cMat);
    chest.scale.set(0.9,1.25,0.78);chest.position.set(0.74,1.55,0);chest.castShadow=true;horseGroup.add(chest);
    // Croup (top of the rump, slightly raised)
    const croup=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,12),cMat);
    croup.scale.set(1.05,0.85,0.8);croup.position.set(-0.85,1.98,0);croup.castShadow=true;horseGroup.add(croup);
    // Distinct muscular thighs on each side (what you see from behind)
    [-1,1].forEach(side=>{
      const thigh=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,12),cMat);
      thigh.scale.set(0.85,1.25,0.5);thigh.position.set(-0.78,1.55,side*0.34);thigh.castShadow=true;horseGroup.add(thigh);
    });
    // Shoulder muscle definition
    [-0.3,0.3].forEach(z=>{const sh=new THREE.Mesh(new THREE.SphereGeometry(0.26,12,10),cMat);sh.scale.set(1.0,1.25,0.5);sh.position.set(0.6,1.72,z*0.85);horseGroup.add(sh);});

    // ===== NECK: smooth arch following a curve =====
    const neckGroup=new THREE.Group();
    // One smooth tapered column from withers to poll (no ball segments)
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.32,1.25,14),cMat);
    neck.position.set(1.08,2.45,0);neck.rotation.z=-0.62;neck.scale.set(1.25,1,0.78);
    neck.castShadow=true;neckGroup.add(neck);
    // blend sphere at the base (into the chest/withers)
    const neckBase=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,12),cMat);
    neckBase.scale.set(1.2,1.0,0.78);neckBase.position.set(0.72,2.0,0);neckBase.castShadow=true;neckGroup.add(neckBase);
    // small blend at the top (into the head)
    const neckTop=new THREE.Mesh(new THREE.SphereGeometry(0.18,12,10),cMat);
    neckTop.scale.set(1.1,1.0,0.8);neckTop.position.set(1.44,2.92,0);neckGroup.add(neckTop);
    horseGroup.add(neckGroup);

    // ===== HEAD: long refined wedge =====
    const headGroup=new THREE.Group();
    const skull=new THREE.Mesh(new THREE.SphereGeometry(0.23,16,12),cMat);
    skull.scale.set(1.15,1.05,0.82);headGroup.add(skull);
    const cheek=new THREE.Mesh(new THREE.SphereGeometry(0.19,14,10),cMat);
    cheek.scale.set(1.2,1.05,0.88);cheek.position.set(0.1,-0.13,0);headGroup.add(cheek);
    // long tapering face
    const face=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.165,0.55,12),cMat);
    face.rotation.z=Math.PI/2-0.45;face.position.set(0.32,-0.27,0);face.castShadow=true;headGroup.add(face);
    const muzzle=new THREE.Mesh(new THREE.SphereGeometry(0.125,12,10),cMatLight);
    muzzle.scale.set(1.05,0.85,0.85);muzzle.position.set(0.5,-0.42,0);headGroup.add(muzzle);
    [-0.055,0.055].forEach(z=>{const n=new THREE.Mesh(new THREE.SphereGeometry(0.03,6,6),hoofMat);n.position.set(0.57,-0.4,z);headGroup.add(n);});
    // Eyes with white catchlight
    [-0.14,0.14].forEach(z=>{
      const e=new THREE.Mesh(new THREE.SphereGeometry(0.055,12,10),eyeMat);e.position.set(0.12,0.03,z);headGroup.add(e);
      const hl=new THREE.Mesh(new THREE.SphereGeometry(0.016,6,6),new THREE.MeshBasicMaterial({color:0xffffff}));hl.position.set(0.16,0.06,z*1.05);headGroup.add(hl);
    });
    // Ears (alert, curved inward)
    [-0.11,0.11].forEach(z=>{const ear=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.24,8),cMat);ear.position.set(-0.06,0.27,z);ear.rotation.x=z>0?-0.25:0.25;ear.rotation.z=0.12;ear.castShadow=true;headGroup.add(ear);
      const inner=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.16,6),cMatD);inner.position.set(-0.04,0.25,z);inner.rotation.x=z>0?-0.25:0.25;headGroup.add(inner);});
    const forelock=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.28,6),mMat);forelock.position.set(0.04,0.2,0);forelock.rotation.x=0.35;headGroup.add(forelock);
    headGroup.position.set(1.55,2.92,0);headGroup.rotation.z=-0.5;headGroup.castShadow=true;horseGroup.add(headGroup);

    // ===== BRIDLE (noseband, cheek straps, browband) + REINS =====
    const tackMat=new THREE.MeshStandardMaterial({color:0x4a2e18,roughness:0.45,metalness:0.1});
    const noseband=new THREE.Mesh(new THREE.TorusGeometry(0.15,0.018,8,18),tackMat);
    noseband.position.set(1.74,2.42,0);noseband.rotation.y=Math.PI/2;noseband.rotation.z=-0.5;horseGroup.add(noseband);
    const browband=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.016,8,18),tackMat);
    browband.position.set(1.6,2.98,0);browband.rotation.y=Math.PI/2;browband.rotation.z=-0.5;horseGroup.add(browband);
    [-0.13,0.13].forEach(z=>{const strap=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.42,6),tackMat);strap.position.set(1.66,2.7,z);strap.rotation.z=0.45;horseGroup.add(strap);});
    // Reins: curved tubes from bit to rider hands
    [-1,1].forEach(side=>{
      const reinCurve=new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(1.72,2.38,side*0.11),
        new THREE.Vector3(0.85,2.45,side*0.2),
        new THREE.Vector3(0.18,2.62,side*0.16));
      const rein=new THREE.Mesh(new THREE.TubeGeometry(reinCurve,14,0.016,6),tackMat);
      horseGroup.add(rein);
    });

    // ===== SADDLE PAD + SADDLE + GIRTH + STIRRUPS =====
    const padMat=new THREE.MeshStandardMaterial({color:0x3a5a9a,roughness:0.85});
    const pad=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.07,0.85),padMat);
    pad.position.set(-0.08,2.22,0);pad.castShadow=true;horseGroup.add(pad);
    const saddleMat=new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:0.4,metalness:0.08});
    // Flat contoured seat
    const seat=new THREE.Mesh(new THREE.SphereGeometry(0.26,16,10),saddleMat);
    seat.scale.set(1.35,0.32,0.95);seat.position.set(-0.1,2.3,0);seat.castShadow=true;horseGroup.add(seat);
    // Saddle skirts (flat side flaps)
    [-1,1].forEach(side=>{
      const skirt=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.3,0.03),saddleMat);
      skirt.position.set(-0.08,2.12,side*0.44);skirt.rotation.x=side*0.3;horseGroup.add(skirt);
    });
    const pommel=new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),saddleMat);
    pommel.scale.set(0.8,1.0,0.85);pommel.position.set(0.2,2.38,0);horseGroup.add(pommel);
    const cantle=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),saddleMat);
    cantle.scale.set(0.6,1.1,0.95);cantle.position.set(-0.4,2.38,0);horseGroup.add(cantle);
    // Girth strap around the barrel
    const girth=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.022,8,24),tackMat);
    girth.position.set(-0.05,1.7,0);girth.rotation.y=Math.PI/2;girth.scale.set(0.75,1.02,1);horseGroup.add(girth);
    // Stirrup leathers + irons
    [-1,1].forEach(side=>{
      const leather=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.5,0.05),tackMat);
      leather.position.set(-0.05,2.0,side*0.5);horseGroup.add(leather);
      const iron=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.014,8,14),new THREE.MeshStandardMaterial({color:0xb8b8c0,metalness:0.8,roughness:0.25}));
      iron.position.set(-0.05,1.72,side*0.52);horseGroup.add(iron);
    });

    // ===== MANE: tufts following the neck arch =====
    for(let i=0;i<10;i++){
      const t=i/9;
      // follow the neck curve, sit on top
      const nx=0.66+t*0.85, ny=2.18+t*0.85;
      const tuft=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.36+Math.sin(t*3.2)*0.07,6),mMat);
      tuft.position.set(nx,ny,0);
      tuft.rotation.z=-1.45+t*0.25;tuft.scale.set(1,1,0.45);tuft.castShadow=true;horseGroup.add(tuft);
    }

    // ===== LEGS: longer, with fetlock joints (knee/hock implied by taper) =====
    const legs=[];
    const legConfig=[[0.68,0.3,1],[0.68,-0.3,1],[-0.72,0.3,0],[-0.72,-0.3,0]];
    legConfig.forEach(([lx,lz,front])=>{
      const legPivot=new THREE.Group();
      legPivot.position.set(lx,1.6,lz);
      // Upper leg (forearm/gaskin) - muscled
      const upper=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.1,0.78,10),cMat);
      upper.position.y=-0.38;upper.castShadow=true;legPivot.add(upper);
      // Knee/hock joint
      const joint=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8),cMat);
      joint.position.y=-0.78;legPivot.add(joint);
      // Cannon (slim lower leg)
      const lower=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.06,0.62,8),cMat);
      lower.position.y=-1.08;lower.castShadow=true;legPivot.add(lower);
      // Fetlock
      const fetlock=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,8),cMat);
      fetlock.position.y=-1.38;legPivot.add(fetlock);
      // Pastern (short angled segment)
      const pastern=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.05,0.14,8),cMatLight);
      pastern.position.set(0.025,-1.46,0);pastern.rotation.z=-0.3;legPivot.add(pastern);
      // Hoof (angled front face)
      const hoof=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.105,0.15,10),hoofMat);
      hoof.position.set(0.05,-1.55,0);hoof.castShadow=true;legPivot.add(hoof);
      horseGroup.add(legPivot);
      legs.push(legPivot);
    });

    // ===== TAIL: flowing from the dock =====
    const tailGroup=new THREE.Group();
    for(let i=0;i<7;i++){
      const t=i/6;
      // wider at the top, long flowing strands
      const seg=new THREE.Mesh(new THREE.ConeGeometry(0.2-t*0.06,0.55,8),mMat);
      seg.position.set(-0.06-t*0.16,-t*0.5,Math.sin(t*4)*0.04);seg.rotation.z=t*0.18;seg.castShadow=true;tailGroup.add(seg);
    }
    // extra side strands for fullness
    [-1,1].forEach(side=>{
      const strand=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.85,6),mMat);
      strand.position.set(-0.2,-0.55,side*0.09);strand.rotation.z=0.12;tailGroup.add(strand);
    });
    tailGroup.position.set(-1.18,2.05,0);tailGroup.rotation.z=0.4;horseGroup.add(tailGroup);

    // ===== PEGASUS WINGS (layered feather fan) =====
    const wingGroups=[];
    if(isPeg){
      const wingMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xe8d8ff,emissiveIntensity:0.22,roughness:0.55,side:THREE.DoubleSide,metalness:0.0});
      const covertMat=new THREE.MeshStandardMaterial({color:0xf2eefc,emissive:0xd8c8f8,emissiveIntensity:0.18,roughness:0.6,side:THREE.DoubleSide});
      // Build the feather fan in shape-space: XY plane (Z = thickness),
      // span along +X (shoulder->tip), sweep toward +Y (becomes the trailing edge after the lay-flat rotation).
      const buildWing=()=>{
        const wg=new THREE.Group();
        // Arm / leading-edge bone
        const arm=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.06,1.5,8),wingMat);
        arm.rotation.z=-Math.PI/2-0.07; // lie along +X, slight droop
        arm.position.set(0.74,-0.05,0);arm.castShadow=true;wg.add(arm);
        // Shoulder tuft covering the base
        const tuft=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),covertMat);
        tuft.scale.set(1.4,0.8,0.45);tuft.position.set(0.12,0.05,0);wg.add(tuft);
        // PRIMARY feathers: long blades fanning from along the arm.
        // Inner feathers sweep back (+Y), outer feathers extend outward (+X) and are longest.
        for(let i=0;i<10;i++){
          const t=i/9;
          const attachX=0.12+t*1.0, attachY=-0.08+t*0.03;
          const angle=0.95-t*0.8;             // tighter fan so feathers overlap into a solid wing
          const len=0.75+t*0.95;
          const f=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),wingMat);
          f.scale.set(len/2,0.13+t*0.03,0.025); // wider blades that overlap
          f.position.set(attachX+Math.cos(angle)*len/2,attachY+Math.sin(angle)*len/2,-0.01*i);
          f.rotation.z=angle;
          f.castShadow=true;wg.add(f);
        }
        // COVERT layer: shorter feathers overlapping the bases, slightly raised
        for(let i=0;i<7;i++){
          const t=i/6;
          const attachX=0.1+t*0.85, attachY=-0.03+t*0.03;
          const angle=0.9-t*0.72;
          const len=0.42+t*0.45;
          const f=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),covertMat);
          f.scale.set(len/2,0.11+t*0.025,0.025);
          f.position.set(attachX+Math.cos(angle)*len/2,attachY+Math.sin(angle)*len/2,0.05);
          f.rotation.z=angle;
          wg.add(f);
        }
        return wg;
      };

      [-1,1].forEach(side=>{
        // Pivot group at the shoulder; we flap this group.
        const pivot=new THREE.Group();
        const wing=buildWing(); // fan in local XY: span along +X, feathers sweep toward +Y
        pivot.add(wing);
        // Orient with an explicit basis so the fan FACE shows from the rear camera:
        //  span D: up-and-outward; sweep T: down-and-outward with a slight backward lean.
        const D=new THREE.Vector3(-0.08,Math.sin(1.12),side*Math.cos(1.12)).normalize();  // up-out ~64°
        let T=new THREE.Vector3(-0.28,-0.35,side*0.9).normalize();                      // outward, slight down/back
        const N=new THREE.Vector3().crossVectors(D,T).normalize();                      // fan normal (faces back/out)
        T=new THREE.Vector3().crossVectors(N,D).normalize();                            // re-orthogonalize
        const m=new THREE.Matrix4().makeBasis(D,T,N);
        pivot.quaternion.setFromRotationMatrix(m);
        pivot.position.set(-0.35,2.25,side*0.38);
        horseGroup.add(pivot);
        wingGroups.push({group:pivot,side,baseQuat:pivot.quaternion.clone()});
      });
      // Magical aura ring beneath horse
      const aura=new THREE.Mesh(new THREE.RingGeometry(1.2,1.9,40),new THREE.MeshBasicMaterial({color:0xc8a8ff,transparent:true,opacity:0.25,side:THREE.DoubleSide}));
      aura.rotation.x=-Math.PI/2;aura.position.y=0.1;horseGroup.add(aura);
      stateRef.current.pegAura=aura;
      // Sparkle particles around the horse
      const sparkles=[];
      for(let i=0;i<24;i++){
        const sp=new THREE.Mesh(new THREE.SphereGeometry(0.06,6,6),new THREE.MeshBasicMaterial({color:i%2?0xffffff:0xd8b8ff,transparent:true,opacity:0.8}));
        sp.position.set((Math.random()-0.5)*3.5,1+Math.random()*2.5,(Math.random()-0.5)*3.5);
        sp.userData={baseY:sp.position.y,speed:0.5+Math.random(),phase:Math.random()*Math.PI*2};
        horseGroup.add(sp);sparkles.push(sp);
      }
      stateRef.current.pegSparkles=sparkles;

      // ===== SKY CONTENT (only meaningful when flying) =====
      // Glowing star rings floating in the sky to fly through
      const skyRings=[];
      const ringPos=[{x:20,z:20,y:12},{x:-25,z:15,y:16},{x:-30,z:-25,y:14},{x:25,z:-30,y:18},{x:0,z:-40,y:20}];
      ringPos.forEach((rp,i)=>{
        const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,0.3,10,24),new THREE.MeshStandardMaterial({color:0xffd94a,emissive:0xffb020,emissiveIntensity:0.6}));
        ring.position.set(rp.x,terrainAt(rp.x,rp.z)+rp.y,rp.z);ring.rotation.y=Math.random()*Math.PI;
        scene.add(ring);skyRings.push({mesh:ring,x:rp.x,z:rp.z,y:terrainAt(rp.x,rp.z)+rp.y,passed:false});
      });
      stateRef.current.skyRings=skyRings;stateRef.current.ringsPassed=0;

      // Floating cloud islands with a star on top
      const cloudIslands=[];
      [{x:40,z:-10,y:16},{x:-40,z:30,y:19}].forEach(ci=>{
        const island=new THREE.Group();
        for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(2+Math.random()*1.5,10,8),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xeeeeff,emissiveIntensity:0.2,roughness:1}));puff.position.set((Math.random()-0.5)*5,0,(Math.random()-0.5)*5);puff.scale.y=0.5;island.add(puff);}
        const star=new THREE.Mesh(new THREE.OctahedronGeometry(0.6),new THREE.MeshStandardMaterial({color:0xffe060,emissive:0xffc020,emissiveIntensity:0.7}));star.position.y=1.5;island.add(star);
        island.position.set(ci.x,terrainAt(ci.x,ci.z)+ci.y,ci.z);scene.add(island);
        cloudIslands.push({group:island,star,x:ci.x,z:ci.z,y:terrainAt(ci.x,ci.z)+ci.y,collected:false});
      });
      stateRef.current.cloudIslands=cloudIslands;
    }
    stateRef.current.wingGroups=wingGroups;

    // Rider - more shaped (torso, legs astride, arms, helmet)
    // ===== RIDER (proper equestrian posture) =====
    const rider=new THREE.Group();
    const jacketMat=new THREE.MeshStandardMaterial({color:0x3a5a9a,roughness:0.55});
    const breechMat=new THREE.MeshStandardMaterial({color:0xd8d0c0,roughness:0.7});
    const bootMat=new THREE.MeshStandardMaterial({color:0x1a1410,roughness:0.3,metalness:0.1});
    const skinMat=new THREE.MeshStandardMaterial({color:0xe8b890,roughness:0.6});
    const gloveMat=new THREE.MeshStandardMaterial({color:0x2a2a30,roughness:0.5});
    // Pelvis seated in the saddle
    const pelvis=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),breechMat);
    pelvis.scale.set(1.0,0.8,1.2);pelvis.position.set(0,0.05,0);rider.add(pelvis);
    // Torso (upright, slight forward lean)
    const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.55,12),jacketMat);
    torso.position.set(0.03,0.38,0);torso.rotation.z=-0.08;torso.castShadow=true;rider.add(torso);
    // Shoulders
    const shoulders=new THREE.Mesh(new THREE.SphereGeometry(0.18,12,8),jacketMat);
    shoulders.scale.set(1.15,0.6,1.25);shoulders.position.set(0.05,0.66,0);rider.add(shoulders);
    // Collar
    const collar=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.1,0.08,10),jacketMat);
    collar.position.set(0.06,0.74,0);rider.add(collar);
    // Head + face
    const rHead=new THREE.Mesh(new THREE.SphereGeometry(0.145,14,12),skinMat);
    rHead.position.set(0.07,0.9,0);rider.add(rHead);
    // Helmet (rounded with brim)
    const helmet=new THREE.Mesh(new THREE.SphereGeometry(0.165,14,10,0,Math.PI*2,0,Math.PI*0.58),new THREE.MeshStandardMaterial({color:0x222232,roughness:0.35,metalness:0.15}));
    helmet.position.set(0.07,0.93,0);rider.add(helmet);
    const brim=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.18,0.025,14),new THREE.MeshStandardMaterial({color:0x222232,roughness:0.35}));
    brim.position.set(0.13,0.875,0);brim.rotation.z=0.12;rider.add(brim);
    // Hair at the nape
    const hair=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,8),new THREE.MeshStandardMaterial({color:0x4a3018,roughness:0.8}));
    hair.scale.set(0.7,0.8,1.0);hair.position.set(-0.05,0.83,0);rider.add(hair);
    // Legs: thigh slopes forward-down along the saddle, calf hangs down, boot in stirrup.
    [-1,1].forEach(side=>{
      const z=side*0.26;
      // Thigh: cylinder axis tilted forward (about Z) only - no twist
      const thigh=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.08,0.45,10),breechMat);
      thigh.position.set(0.12,-0.08,z);thigh.rotation.z=-1.15;thigh.castShadow=true;rider.add(thigh);
      const knee=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,8),breechMat);
      knee.position.set(0.32,-0.16,z*1.05);rider.add(knee);
      // Calf: drops nearly straight down from the knee
      const calf=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.055,0.4,8),bootMat);
      calf.position.set(0.3,-0.38,z*1.05);calf.rotation.z=-0.1;calf.castShadow=true;rider.add(calf);
      // Boot, toe forward
      const boot=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.07,0.08),bootMat);
      boot.position.set(0.34,-0.58,z*1.05);rider.add(boot);
    });
    // Arms: shoulder -> elbow (down), elbow -> hand (forward to the reins)
    [-1,1].forEach(side=>{
      const z=side*0.2;
      const upperArm=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.05,0.32,8),jacketMat);
      upperArm.position.set(0.06,0.5,z);upperArm.rotation.z=-0.2;rider.add(upperArm);
      const elbow=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,8),jacketMat);
      elbow.position.set(0.1,0.33,z);rider.add(elbow);
      // Forearm points forward: cylinder rotated 90° about Z so its axis runs along X
      const forearm=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.045,0.28,8),jacketMat);
      forearm.position.set(0.23,0.32,z*0.9);forearm.rotation.z=Math.PI/2;rider.add(forearm);
      const hand=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,8),gloveMat);
      hand.position.set(0.36,0.32,z*0.85);rider.add(hand);
    });
    rider.position.set(-0.12,2.3,0);horseGroup.add(rider);

    // ===== REAL HORSE MODEL replaces the hand-built body (rider, wings and magic effects stay) =====
    let realHorse=null;
    try{
      realHorse=buildHorseModel(coatHex,maneHex,0.42);
      const keep=new Set([rider,...wingGroups.map(w=>w.group),stateRef.current.pegAura,...(stateRef.current.pegSparkles||[])].filter(Boolean));
      horseGroup.children.forEach(ch=>{if(!keep.has(ch))ch.visible=false;});
      horseGroup.add(realHorse.root);
      const seatY=HORSE_MODEL_DATA.seatY*0.42;
      // Saddle: blue pad, brown seat, stirrups
      const saddle=new THREE.Group();
      const sPad=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.06,0.86),new THREE.MeshStandardMaterial({color:0x3a5a9a,roughness:0.85}));sPad.position.y=seatY+0.01;sPad.castShadow=true;saddle.add(sPad);
      const sMat=new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:0.45});
      const sSeat=new THREE.Mesh(new THREE.SphereGeometry(0.26,16,10),sMat);sSeat.scale.set(1.35,0.3,1.0);sSeat.position.y=seatY+0.06;sSeat.castShadow=true;saddle.add(sSeat);
      const sPom=new THREE.Mesh(new THREE.SphereGeometry(0.08,10,8),sMat);sPom.position.set(0.3,seatY+0.12,0);saddle.add(sPom);
      const sCan=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),sMat);sCan.scale.set(0.6,1,1);sCan.position.set(-0.3,seatY+0.12,0);saddle.add(sCan);
      const ironM=new THREE.MeshStandardMaterial({color:0xb8b8c0,metalness:0.8,roughness:0.25}),leatherM=new THREE.MeshStandardMaterial({color:0x4a2e18,roughness:0.5});
      [-1,1].forEach(sd=>{
        const lth=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.5,0.04),leatherM);lth.position.set(0.05,seatY-0.24,sd*0.47);lth.rotation.x=sd*0.12;saddle.add(lth);
        const iron=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.014,8,14),ironM);iron.position.set(0.05,seatY-0.52,sd*0.5);saddle.add(iron);
      });
      saddle.position.x=0.08;horseGroup.add(saddle);
      rider.position.set(0.02,seatY+0.08,0);
      wingGroups.forEach(w=>{w.group.position.set(0.32,seatY+0.02,w.side*0.32);});
      // Remember resting positions; each frame they ride along with the horse's back
      horseGroup.updateMatrixWorld(true);
      const torso=realHorse.bone("Torso");
      realHorse.torso=torso;realHorse.torsoBind=torso.getWorldPosition(new THREE.Vector3());
      realHorse.riders=[rider,saddle,...wingGroups.map(w=>w.group)].map(o=>({o,base:o.position.clone()}));
    }catch(e){
      console.warn("Horse model failed to load - using the built-in horse",e);
      if(realHorse&&realHorse.root.parent)horseGroup.remove(realHorse.root);
      realHorse=null;horseGroup.children.forEach(ch=>{ch.visible=true;});
    }
    stateRef.current.realHorse=realHorse;

    horseGroup.position.set(0,terrainAt(0,0),0);scene.add(horseGroup);

    // ===== INPUT: keyboard =====
    const st=stateRef.current;
    let raf;
    const clock=new THREE.Clock();

    const animate=()=>{
      raf=requestAnimationFrame(animate);frameRef.current=raf;
      const dt=Math.min(clock.getDelta(),0.05);const time=clock.elapsedTime;

      // Gather input: keyboard + joystick
      const keys=keysRef.current;const c=ctrlRef.current;
      let turnIn=c.turn, fwdIn=c.fwd, sprint=c.sprint;
      if(keys.has("a")||keys.has("arrowleft"))turnIn=-1;
      if(keys.has("d")||keys.has("arrowright"))turnIn=1;
      if(keys.has("w")||keys.has("arrowup"))fwdIn=1;
      if(keys.has("s")||keys.has("arrowdown"))fwdIn=-0.5;
      if(keys.has("shift"))sprint=true;

      // Steering — smooth, banks into turns
      const turnRate=turnIn*1.2*(0.6+Math.min(Math.abs(st.speed)*0.07,0.55));
      st.turnVel=(st.turnVel||0)+((turnRate)-(st.turnVel||0))*dt*4; // smooth turn ramp
      st.angle-=st.turnVel*dt;
      // Speed: smooth acceleration with momentum
      const maxSpeed=sprint&&staminaRef.current>0?17:9.5;
      const targetSpeed=fwdIn*maxSpeed;
      const accel=fwdIn!==0?2.0:3.5; // brakes faster than it accelerates
      st.speed+=(targetSpeed-st.speed)*dt*accel;
      if(Math.abs(st.speed)<0.05)st.speed=0;

      // Stamina
      if(sprint&&Math.abs(st.speed)>10){staminaRef.current=Math.max(0,staminaRef.current-dt*12);}
      else{staminaRef.current=Math.min(100,staminaRef.current+dt*8);}
      setStamina(Math.round(staminaRef.current));

      // Gait label
      const absSpd=Math.abs(st.speed);
      const g=absSpd<0.3?"stand":absSpd<5?"walk":absSpd<10?"trot":absSpd<14?"canter":"gallop";
      if(g!==gaitRef.current){gaitRef.current=g;setGait(g);}

      // Move
      st.px+=Math.sin(st.angle)*st.speed*dt;
      st.pz+=Math.cos(st.angle)*st.speed*dt;
      // Keep in bounds
      const bound=140;st.px=Math.max(-bound,Math.min(bound,st.px));st.pz=Math.max(-bound,Math.min(bound,st.pz));

      const groundY=terrainAt(st.px,st.pz);
      // Pegasus flying with manual altitude control
      if(isPeg&&st.flying){
        // Altitude: controlled by up/down buttons (st.altUp / st.altDown)
        st.flyHeight=st.flyHeight||5;
        if(st.altUp)st.flyHeight+=dt*12;
        if(st.altDown)st.flyHeight-=dt*12;
        st.flyHeight=Math.max(2,Math.min(45,st.flyHeight));
      }else if(isPeg){
        st.flyHeight=(st.flyHeight||0)*0.92; // glide down when not flying
        if(st.flyHeight<0.1)st.flyHeight=0;
      }else{st.flyHeight=0;}
      const horseY=groundY+(st.flyHeight||0);
      horseGroup.position.set(st.px,horseY,st.pz);
      // Keep sun (and its tight shadow frustum) centered on the horse for crisp shadows everywhere
      sun.position.set(st.px+55,groundY+60,st.pz+35);
      sun.target.position.set(st.px,groundY,st.pz);sun.target.updateMatrixWorld();
      horseGroup.rotation.y=st.angle-Math.PI/2;

      // ===== TRICKS =====
      let trickTilt=0,trickRoll=0;
      if(st.trick){
        st.trickT=(st.trickT||0)+dt;
        const tp=st.trickT/st.trickDur; // 0..1 progress
        if(tp>=1){st.trick=null;st.trickT=0;}
        else if(st.trick==="roll"){trickRoll=tp*Math.PI*2;}
        else if(st.trick==="loop"){trickTilt=tp*Math.PI*2;st.flyHeight+=Math.sin(tp*Math.PI)*dt*30;}
        else if(st.trick==="dive"){trickTilt=-Math.sin(tp*Math.PI)*0.9;}
        else if(st.trick==="spin"){horseGroup.rotation.y=st.angle-Math.PI/2+tp*Math.PI*4;}
      }
      // Tilt forward when flying fast + apply trick
      horseGroup.rotation.x=(isPeg&&st.flying?-0.1*Math.min(1,absSpd/8):0)+trickTilt;
      horseGroup.rotation.z=(horseGroup.rotation.z||0); // preserve gait tilt below
      // Apply barrel roll on the local z (body roll)
      if(trickRoll)horseGroup.rotation.z=trickRoll;

      // Leg animation - diagonal gait. Legs swing forward/back = rotate around Z axis.
      const legSpeed=Math.min(1,absSpd/8);
      legs.forEach((leg,i)=>{
        // Diagonal pairs: front-left(0) with back-right(3), front-right(1) with back-left(2)
        const phase=(i===0||i===3)?0:Math.PI;
        leg.rotation.z=Math.sin(time*absSpd*1.3+phase)*0.5*legSpeed;
      });
      // Body bob + slight pitch when galloping
      body.position.y=1.7+Math.abs(Math.sin(time*absSpd*1.3))*0.08*legSpeed;
      if(!st.trick||st.trick!=="roll")horseGroup.rotation.z=Math.sin(time*absSpd*1.3)*0.02*legSpeed+(st.turnVel||0)*0.35*Math.min(1,absSpd/6);
      // Tail sway
      tailGroup.rotation.x=Math.sin(time*3)*0.18+legSpeed*0.2;
      tailGroup.rotation.z=0.5+Math.sin(time*2)*0.06;
      // Head bob
      headGroup.position.y=2.7+Math.sin(time*absSpd*1.3)*0.05*legSpeed;
      // Real horse model: animation follows the gait, and everything on its back rides along
      const RH=st.realHorse;
      if(RH){
        if(isPeg&&st.flying)RH.setAnim("WalkSlow",0.5);
        else if(absSpd<0.3)RH.setAnim("Idle",1);
        else if(absSpd<5)RH.setAnim("WalkSlow",0.6+absSpd*0.14);
        else RH.setAnim("Walk",0.55+absSpd*0.1);
        RH.mixer.update(dt);
        horseGroup.updateMatrixWorld(true);
        const tp=horseGroup.worldToLocal(RH.torso.getWorldPosition(new THREE.Vector3())).sub(RH.torsoBind);
        RH.riders.forEach(r=>{r.o.position.set(r.base.x+tp.x,r.base.y+tp.y,r.base.z+tp.z);});
      }

      // Pegasus wing flapping (pivot z-tilt = lift)
      if(st.wingGroups&&st.wingGroups.length){
        const flapSpeed=st.flying?9:absSpd>10?11:absSpd>0.3?6:2.2;
        const flapAmt=st.flying?0.5:0.3;
        const flap=Math.sin(time*flapSpeed);
        st.wingGroups.forEach(w=>{
          if(!w.baseQuat){w.group.rotation.z=0.45+flap*flapAmt;return;}
          const fq=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),(w.side>0?-1:1)*flap*flapAmt);
          w.group.quaternion.multiplyQuaternions(fq,w.baseQuat);
        });
      }
      if(st.pegAura){st.pegAura.material.opacity=0.18+Math.sin(time*2)*0.1;st.pegAura.rotation.z=time*0.5;st.pegAura.scale.setScalar(1+Math.sin(time*1.5)*0.08);st.pegAura.visible=!st.flying;}
      if(st.pegSparkles){st.pegSparkles.forEach(sp=>{sp.position.y=sp.userData.baseY+Math.sin(time*sp.userData.speed+sp.userData.phase)*0.4;sp.material.opacity=0.4+Math.sin(time*2+sp.userData.phase)*0.4;sp.rotation.y=time;});}

      // Sky rings - fly through them
      if(st.skyRings){
        st.skyRings.forEach(r=>{
          r.mesh.rotation.z=time;
          if(r.passed)return;
          const dx=r.x-st.px,dz=r.z-st.pz,dy=r.y-horseY;
          if(dx*dx+dz*dz<6&&Math.abs(dy)<3){r.passed=true;st.ringsPassed++;r.mesh.material.color.setHex(0x22c55e);r.mesh.material.emissive.setHex(0x22c55e);onCollect("skyring_"+st.ringsPassed);}
        });
      }
      // Cloud island stars
      if(st.cloudIslands){
        st.cloudIslands.forEach(ci=>{
          ci.star.rotation.y=time*2;ci.group.position.y=ci.y+Math.sin(time*0.8+ci.x)*0.5;
          if(ci.collected)return;
          const dx=ci.x-st.px,dz=ci.z-st.pz,dy=(ci.group.position.y)-horseY;
          if(dx*dx+dz*dz<10&&Math.abs(dy)<4){ci.collected=true;ci.star.visible=false;onCollect("cloudstar");}
        });
      }

      // ===== Camera: smooth chase behind horse =====
      const camDist=10,camHeight=5.5;
      const camX=st.px-Math.sin(st.angle)*camDist;
      const camZ=st.pz-Math.cos(st.angle)*camDist;
      const camTargetY=groundY+camHeight+(st.flyHeight||0);
      camera.position.x+=(camX-camera.position.x)*0.1;
      camera.position.z+=(camZ-camera.position.z)*0.1;
      camera.position.y+=(camTargetY-camera.position.y)*0.1;
      camera.lookAt(st.px,groundY+2.2+(st.flyHeight||0),st.pz);

      // ===== Jumps =====
      jumps.forEach((j,i)=>{
        if(j.cleared)return;
        const dx=j.x-st.px,dz=j.z-st.pz;
        if(dx*dx+dz*dz<5&&absSpd>7){
          j.cleared=true;st.jumpsCleared++;
          j.group.children.forEach(ch=>{if(ch.material&&ch.material.color)ch.material.color.setHex(0x22c55e);});
          onCollect("jump_"+st.jumpsCleared);
        }
      });
      // ===== Checkpoints =====
      cps.forEach(cp=>{
        cp.mesh.rotation.z=time*1.5;
        if(cp.reached)return;
        const dx=cp.x-st.px,dz=cp.z-st.pz;
        if(dx*dx+dz*dz<7){cp.reached=true;st.cpReached++;cp.mesh.material.color.setHex(0xD4A030);cp.mesh.material.emissive.setHex(0xD4A030);onCollect("checkpoint_"+st.cpReached);}
      });
      // ===== NPCs =====
      npcs.forEach(npc=>{
        npc.mk.position.y=2.3+Math.sin(time*2)*0.12;npc.mk.rotation.y=time;
        const dx=npc.x-st.px,dz=npc.z-st.pz;const near=dx*dx+dz*dz<18;
        if(near&&!npc.near){npc.near=true;if(!npc.met){npc.met=true;st.npcsMet++;}onCollect("npc_"+npc.name+"|"+npc.msg);}
        if(!near)npc.near=false;
      });
      // ===== Forage =====
      items.forEach(it=>{
        if(it.got)return;
        it.mesh.rotation.y=time*2;it.mesh.position.y=terrainAt(it.x,it.z)+0.8+Math.sin(time*3+it.x)*0.12;
        const dx=it.x-st.px,dz=it.z-st.pz;
        if(dx*dx+dz*dz<3.5){it.got=true;scene.remove(it.mesh);if(it.type==="coin")st.coinsGot++;onCollect(it.type);}
      });

      // Pond water shimmer
      if(st.pond){st.pond.material.emissiveIntensity=0.1+Math.sin(time*1.5)*0.06;st.pond.position.y=terrainAt(60,55)+0.15+Math.sin(time)*0.03;}

      // ===== WILD HORSES: flee when chased, tame when you stay close =====
      if(st.wildHorses){
        st.wildHorses.forEach(w=>{
          if(w.caught)return;
          const dx=st.px-w.x,dz=st.pz-w.z;const dist=Math.sqrt(dx*dx+dz*dz);
          if(dist<25&&dist>5){
            // flee away from the player
            w.fleeing=true;
            const fa=Math.atan2(-dz,-dx);
            w.angle+=(fa-w.angle)*0.08;
            const fs=w.speed*1.6*dt;
            w.x+=Math.cos(w.angle)*fs;w.z+=Math.sin(w.angle)*fs;
            w.tameProgress=Math.max(0,w.tameProgress-dt*0.15);
          }else if(dist<=5){
            // close enough - taming progress builds
            w.tameProgress+=dt*0.35;
            w.mk.material.color.setHex(0x22ff66);
            if(w.tameProgress>=1.5){
              w.caught=true;w.group.visible=false;st.wildCaught=(st.wildCaught||0)+1;
              if(onWildCaught)onWildCaught();
            }
          }else{
            // gentle wander
            w.fleeing=false;w.mk.material.color.setHex(0xffd700);
            w.angle+=(Math.random()-0.5)*0.04;
            const ws=w.speed*0.3*dt;
            w.x+=Math.cos(w.angle)*ws;w.z+=Math.sin(w.angle)*ws;
          }
          // keep them in bounds
          const wd=Math.sqrt(w.x*w.x+w.z*w.z);if(wd>150){w.angle=Math.atan2(-w.z,-w.x);}
          w.group.position.set(w.x,terrainAt(w.x,w.z),w.z);
          w.group.rotation.y=-w.angle;
          if(w.model){w.model.setAnim(w.tameProgress>0.05?"Idle":w.fleeing?"Walk":"WalkSlow",w.fleeing?1.9:0.45);w.model.mixer.update(dt);}
          w.mk.position.y=3.5+Math.sin(time*3)*0.15;
          // taming ring indicator
          w.mk.scale.setScalar(1+w.tameProgress*0.8);
        });
      }
      // ===== WILDLIFE wandering & hopping =====
      if(st.wildlife){
        st.wildlife.forEach(a=>{
          const dx=st.px-a.x,dz=st.pz-a.z;const dist=Math.sqrt(dx*dx+dz*dz);
          if(dist<12){ // startled - run away
            const fa=Math.atan2(-dz,-dx);a.angle+=(fa-a.angle)*0.1;
            a.x+=Math.cos(a.angle)*a.speed*2.2*dt;a.z+=Math.sin(a.angle)*a.speed*2.2*dt;
          }else{
            a.angle+=(Math.random()-0.5)*0.05;
            a.x+=Math.cos(a.angle)*a.speed*0.25*dt;a.z+=Math.sin(a.angle)*a.speed*0.25*dt;
          }
          const ad=Math.sqrt(a.x*a.x+a.z*a.z);if(ad>140)a.angle=Math.atan2(-a.z,-a.x);
          const hop=a.isDeer?0:Math.abs(Math.sin(time*6+a.hopPhase))*0.25;
          a.group.position.set(a.x,terrainAt(a.x,a.z)+hop,a.z);
          a.group.rotation.y=-a.angle+Math.PI/2;
        });
      }
      // ===== TREASURE CHESTS =====
      if(st.chests){
        st.chests.forEach(ch=>{
          if(ch.opened)return;
          ch.glow.position.y=1.3+Math.sin(time*2.5)*0.15;
          const dx=st.px-ch.x,dz=st.pz-ch.z;
          if(dx*dx+dz*dz<9){
            ch.opened=true;ch.glow.visible=false;st.chestsOpened=(st.chestsOpened||0)+1;
            ch.group.children[1].rotation.x=-1.2; // lid opens
            if(onChestOpened)onChestOpened();
          }
        });
      }

      // ===== Ambient life: butterflies, birds, pond shimmer =====
      if(st.butterflies){
        st.butterflies.forEach(b=>{
          b.phase+=b.speed*dt;
          const bx=b.cx+Math.cos(b.phase)*b.radius, bz=b.cz+Math.sin(b.phase*0.8)*b.radius;
          b.group.position.set(bx,terrainAt(bx,bz)+1.0+Math.sin(b.phase*2.3)*0.4,bz);
          const flap=Math.sin(time*14+b.phase)*0.9;
          b.wingL.rotation.y=flap;b.wingR.rotation.y=-flap;
          b.group.rotation.y=-b.phase;
        });
      }
      if(st.birds){
        st.birds.forEach(b=>{
          b.phase+=b.speed*dt;
          b.group.position.set(b.cx+Math.cos(b.phase)*b.r,b.h+Math.sin(b.phase*1.7)*1.2,b.cz+Math.sin(b.phase)*b.r);
          b.group.rotation.y=-b.phase-Math.PI/2;
          b.group.children.forEach((w,wi)=>{w.rotation.z=(wi===0?-1:1)*(0.25+Math.sin(time*5+b.phase)*0.3);});
        });
      }
      if(st.pondWater){st.pondWater.material.opacity=0.58+Math.sin(time*1.4)*0.06;}

      // Fireflies drift and pulse
      if(st.fireflies){st.fireflies.forEach(ff=>{const u=ff.userData;ff.position.x=u.bx+Math.cos(time*u.sp+u.ph)*u.rad;ff.position.z=u.bz+Math.sin(time*u.sp*0.7+u.ph)*u.rad;ff.position.y=u.by+Math.sin(time*u.sp*1.3+u.ph)*0.5;ff.material.opacity=0.4+Math.abs(Math.sin(time*1.5+u.ph))*0.5;});}
      // Stars twinkle softly
      if(st.stars&&st.stars.visible){st.stars.material.opacity=0.7+Math.sin(time*0.8)*0.2;st.stars.rotation.y=time*0.005;}

      renderer.render(scene,camera);
    };
    animate();

    const onResize=()=>{const w2=el.clientWidth,h2=Math.min(460,Math.max(340,w2*0.62));camera.aspect=w2/h2;camera.updateProjectionMatrix();renderer.setSize(w2,h2);};
    window.addEventListener("resize",onResize);

    return()=>{
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize",onResize);
      if(el.contains(renderer.domElement))el.removeChild(renderer.domElement);
      renderer.dispose();
    };
  },[]);

  // ===== JOYSTICK handlers (global tracking) =====
  const joyBaseRef=useRef(null);
  const joyDraggingRef=useRef(false);

  const computeJoy=useCallback((clientX,clientY)=>{
    const base=joyBaseRef.current;if(!base)return;
    const rect=base.getBoundingClientRect();
    const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    let dx=clientX-cx,dy=clientY-cy;
    const max=rect.width/2;const dist=Math.hypot(dx,dy);
    if(dist>max){dx=dx/dist*max;dy=dy/dist*max;}
    setJoyPos({x:dx,y:dy});
    let tx=dx/max, ty=-dy/max;
    const dz=0.18;
    const applyDz=(v)=>{const a=Math.abs(v);if(a<dz)return 0;return Math.sign(v)*((a-dz)/(1-dz));};
    tx=applyDz(tx);ty=applyDz(ty);
    ctrlRef.current.turn=Math.sign(tx)*tx*tx;
    ctrlRef.current.fwd=ty;
  },[]);

  const endJoy=useCallback(()=>{
    joyDraggingRef.current=false;setJoyActive(false);setJoyPos({x:0,y:0});
    ctrlRef.current.turn=0;ctrlRef.current.fwd=0;
  },[]);

  useEffect(()=>{
    const onMove=(e)=>{
      if(!joyDraggingRef.current)return;
      e.preventDefault();
      const pt=e.touches?e.touches[0]:e;
      computeJoy(pt.clientX,pt.clientY);
    };
    const onUp=()=>{if(joyDraggingRef.current)endJoy();};
    window.addEventListener("mousemove",onMove);
    window.addEventListener("touchmove",onMove,{passive:false});
    window.addEventListener("mouseup",onUp);
    window.addEventListener("touchend",onUp);
    window.addEventListener("touchcancel",onUp);
    return()=>{
      window.removeEventListener("mousemove",onMove);
      window.removeEventListener("touchmove",onMove);
      window.removeEventListener("mouseup",onUp);
      window.removeEventListener("touchend",onUp);
      window.removeEventListener("touchcancel",onUp);
    };
  },[computeJoy,endJoy]);

  const startJoy=(e)=>{
    joyDraggingRef.current=true;setJoyActive(true);
    const pt=e.touches?e.touches[0]:e;
    computeJoy(pt.clientX,pt.clientY);
  };

  const doTrick=(trick,dur,reward,label)=>{
    const st=stateRef.current;
    if(st.trick)return; // already doing one
    if(!st.flying){onCollect("msg_Take off first! Tap the cloud to fly.");return;}
    st.trick=trick;st.trickDur=dur;st.trickT=0;
    onCollect("trick_"+label);
    try{sfx.success();}catch(e){}
  };

  return(<div style={{position:"relative"}}>
    <div ref={mountRef} tabIndex={0} autoFocus style={{width:"100%",outline:"none",borderRadius:16,overflow:"hidden",touchAction:"none"}}
      onKeyDown={e=>{keysRef.current.add(e.key.toLowerCase()==="shift"?"shift":e.key.toLowerCase());}}
      onKeyUp={e=>{keysRef.current.delete(e.key.toLowerCase()==="shift"?"shift":e.key.toLowerCase());}}/>

    {/* Top HUD: name + progress + timer */}
    <div style={{position:"absolute",top:10,left:10,right:10,display:"flex",justifyContent:"space-between",alignItems:"flex-start",pointerEvents:"none"}}>
      <div style={{background:"rgba(248,242,232,0.8)",backdropFilter:"blur(8px)",borderRadius:12,padding:"6px 12px"}}>
        <div style={{fontSize:13,fontWeight:700,color:"#3a2e1c"}}>{horse?.name}{isPegasus?" 🦄":""}</div>
        <div style={{fontSize:10,color:isFlying?"#c8a8ff":"#8a7a68",textTransform:"capitalize",fontWeight:isFlying?700:400}}>{isFlying?"✨ FLYING!":gait}</div>
      </div>
      <div style={{background:"rgba(248,242,232,0.8)",backdropFilter:"blur(8px)",borderRadius:12,padding:"6px 12px",textAlign:"right"}}>
        <div style={{fontSize:11,color:"#D4A030",fontWeight:700}}>⏱️ {Math.floor(progress.time/60)}:{String(progress.time%60).padStart(2,"0")}</div>
        <div style={{fontSize:10,color:"#3a2e1c"}}>🪙 {progress.coins}</div>
      </div>
    </div>

    {/* Stamina bar */}
    <div style={{position:"absolute",top:54,left:"50%",transform:"translateX(-50%)",width:140,pointerEvents:"none"}}>
      <div style={{height:7,background:"rgba(240,232,218,0.8)",borderRadius:4,overflow:"hidden",border:"1px solid rgba(255,255,255,0.1)"}}>
        <div style={{width:stamina+"%",height:"100%",borderRadius:4,background:stamina>30?"linear-gradient(90deg,#22c55e,#86efac)":"linear-gradient(90deg,#D94040,#E8804A)",transition:"width 0.2s"}}/>
      </div>
    </div>

    {/* Progress chips */}
    <div style={{position:"absolute",top:72,left:"50%",transform:"translateX(-50%)",display:"flex",gap:6,pointerEvents:"none"}}>
      <span style={{background:"rgba(248,242,232,0.8)",borderRadius:10,padding:"3px 8px",fontSize:10,fontWeight:700,color:progress.jumps>=6?"#22c55e":"#E85080"}}>🏇 {progress.jumps}/6</span>
      <span style={{background:"rgba(248,242,232,0.8)",borderRadius:10,padding:"3px 8px",fontSize:10,fontWeight:700,color:progress.checkpoints>=6?"#22c55e":"#4A90D9"}}>🏁 {progress.checkpoints}/6</span>
      <span style={{background:"rgba(248,242,232,0.8)",borderRadius:10,padding:"3px 8px",fontSize:10,fontWeight:700,color:progress.npcs>=3?"#22c55e":"#9B6DD7"}}>💬 {progress.npcs}/3</span>
      <span style={{background:"rgba(248,242,232,0.8)",borderRadius:10,padding:"3px 8px",fontSize:10,fontWeight:700,color:progress.wild>=3?"#22c55e":"#D4A030"}}>🐴 {progress.wild}/3</span>
      <span style={{background:"rgba(248,242,232,0.8)",borderRadius:10,padding:"3px 8px",fontSize:10,fontWeight:700,color:progress.chests>=5?"#22c55e":"#B8860B"}}>📦 {progress.chests}/5</span>
    </div>

    {/* Riding message popup */}
    {ridingMessage&&<div style={{position:"absolute",bottom:130,left:"50%",transform:"translateX(-50%)",background:"rgba(255,255,255,0.85)",borderRadius:14,padding:"10px 18px",fontSize:13,fontWeight:700,color:"#D4A030",textAlign:"center",maxWidth:"80%",pointerEvents:"none",border:"1px solid rgba(212,160,48,0.3)"}}>{ridingMessage}</div>}

    {/* JOYSTICK (bottom-left) */}
    <div ref={joyBaseRef}
      onTouchStart={startJoy} onMouseDown={startJoy}
      style={{position:"absolute",bottom:18,left:18,width:120,height:120,borderRadius:"50%",background:"radial-gradient(circle,rgba(240,232,218,0.7),rgba(22,20,42,0.3))",border:"2px solid rgba(255,255,255,0.25)",touchAction:"none",userSelect:"none",cursor:"pointer"}}>
      <div style={{position:"absolute",top:"50%",left:"50%",transform:`translate(calc(-50% + ${joyPos.x}px), calc(-50% + ${joyPos.y}px))`,width:52,height:52,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,#E8DCC0,#B8956A)",boxShadow:"0 2px 8px rgba(0,0,0,0.3)",transition:joyActive?"none":"transform 0.15s",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:-20,left:0,right:0,textAlign:"center",fontSize:9,color:"rgba(255,255,255,0.6)",pointerEvents:"none"}}>Drag to ride</div>
    </div>

    {/* SPRINT button (bottom-right) */}
    <button
      onTouchStart={()=>{ctrlRef.current.sprint=true;}} onTouchEnd={()=>{ctrlRef.current.sprint=false;}}
      onMouseDown={()=>{ctrlRef.current.sprint=true;}} onMouseUp={()=>{ctrlRef.current.sprint=false;}} onMouseLeave={()=>{ctrlRef.current.sprint=false;}}
      style={{position:"absolute",bottom:30,right:20,width:80,height:80,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,rgba(232,128,74,0.9),rgba(212,80,48,0.8))",border:"3px solid rgba(255,255,255,0.3)",color:"white",fontSize:13,fontWeight:800,cursor:"pointer",touchAction:"none",userSelect:"none",boxShadow:"0 3px 12px rgba(0,0,0,0.3)"}}>GALLOP</button>

    {/* FLY button (Pegasus only) */}
    {isPegasus&&<button
      onClick={()=>{const nf=!isFlying;setIsFlying(nf);stateRef.current.flying=nf;if(nf&&!stateRef.current.flyHeight)stateRef.current.flyHeight=8;try{sfx.summon();}catch(e){}}}
      style={{position:"absolute",bottom:122,right:28,width:64,height:64,borderRadius:"50%",background:isFlying?"radial-gradient(circle at 35% 35%,#e8d0ff,#a878e0)":"radial-gradient(circle at 35% 35%,rgba(200,168,255,0.9),rgba(155,109,215,0.8))",border:"3px solid rgba(255,255,255,0.5)",color:"white",fontSize:22,cursor:"pointer",touchAction:"none",userSelect:"none",boxShadow:isFlying?"0 0 20px rgba(200,168,255,0.7)":"0 3px 12px rgba(0,0,0,0.3)"}}>{isFlying?"🪽":"☁️"}</button>}

    {/* Altitude UP/DOWN (when flying) */}
    {isPegasus&&isFlying&&<div style={{position:"absolute",bottom:30,right:108,display:"flex",flexDirection:"column",gap:8}}>
      <button onTouchStart={()=>{ctrlRef.current&&(stateRef.current.altUp=true);}} onTouchEnd={()=>{stateRef.current.altUp=false;}}
        onMouseDown={()=>{stateRef.current.altUp=true;}} onMouseUp={()=>{stateRef.current.altUp=false;}} onMouseLeave={()=>{stateRef.current.altUp=false;}}
        style={{width:54,height:54,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,rgba(120,200,255,0.9),rgba(60,140,220,0.85))",border:"2px solid rgba(255,255,255,0.4)",color:"white",fontSize:20,cursor:"pointer",touchAction:"none",userSelect:"none"}}>⬆️</button>
      <button onTouchStart={()=>{stateRef.current.altDown=true;}} onTouchEnd={()=>{stateRef.current.altDown=false;}}
        onMouseDown={()=>{stateRef.current.altDown=true;}} onMouseUp={()=>{stateRef.current.altDown=false;}} onMouseLeave={()=>{stateRef.current.altDown=false;}}
        style={{width:54,height:54,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,rgba(120,200,255,0.9),rgba(60,140,220,0.85))",border:"2px solid rgba(255,255,255,0.4)",color:"white",fontSize:20,cursor:"pointer",touchAction:"none",userSelect:"none"}}>⬇️</button>
    </div>}

    {/* TRICK BAR (when flying) */}
    {isPegasus&&isFlying&&<div style={{position:"absolute",bottom:18,left:"50%",transform:"translateX(-50%)",display:"flex",gap:8,pointerEvents:"auto"}}>
      {[["roll",1.0,"Barrel Roll","🌀"],["loop",1.4,"Loop","🔁"],["dive",1.2,"Dive","💫"],["spin",1.0,"Spin","✨"]].map(([t,dur,label,emoji])=>
        <button key={t} onClick={()=>doTrick(t,dur,0,label)}
          style={{width:50,height:50,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,rgba(232,216,255,0.95),rgba(168,120,224,0.9))",border:"2px solid rgba(255,255,255,0.5)",fontSize:20,cursor:"pointer",touchAction:"none",userSelect:"none",boxShadow:"0 2px 8px rgba(168,120,224,0.4)"}}>{emoji}</button>)}
    </div>}

    {/* Exit button */}
    <button onClick={onExit} style={{position:"absolute",top:54,right:10,padding:"6px 14px",borderRadius:12,background:"rgba(255,255,255,0.8)",border:"1px solid rgba(139,108,65,0.3)",color:"#4a3c28",fontSize:11,cursor:"pointer",fontWeight:600,fontFamily:"Georgia,serif"}}>🏠 Home</button>
  </div>);
}

// ============ MAIN APP ============

// EXCLUSIVE CLUB REWARD HORSES (top 3 star point earners)
const REWARD_HORSES=[
  {name:"Champion's Crown",breed:"Celestial Warmblood",rarity:"mythic",title:"1st Place",minStars:500,
    coat:{name:"Champion Gold",base:"#C8960A",highlight:"#E8B830",mane:"#FFE880"},
    statBlock:{speed:95,stamina:90,jump:92,health:95,temperament:85,trainability:90,charisma:95},desc:"The ultimate prize. A golden champion with stats near perfection."},
  {name:"Silver Sovereign",breed:"Marwari",rarity:"legendary",title:"2nd Place",minStars:300,
    coat:{name:"Royal Silver",base:"#B0B8C8",highlight:"#D0D8E8",mane:"#E8EAF0"},
    statBlock:{speed:88,stamina:85,jump:86,health:90,temperament:80,trainability:85,charisma:90},desc:"A regal silver steed with exceptional breeding lines."},
  {name:"Bronze Fury",breed:"Knabstrupper",rarity:"legendary",title:"3rd Place",minStars:150,
    coat:{name:"Molten Bronze",base:"#B87333",highlight:"#D08840",mane:"#6B4226"},
    statBlock:{speed:84,stamina:82,jump:84,health:85,temperament:78,trainability:82,charisma:85},desc:"Fierce and fast, forged in the heat of competition."},
];
function claimRewardHorse(template){
  const bd=BREEDS.find(b=>b.name===template.breed)||BREEDS[BREEDS.length-1];
  return{id:uid(),name:template.name,breed:template.breed,breedData:bd,rarity:template.rarity,coat:template.coat,
    gender:chance(50)?"Stallion":"Mare",personality:pick(PERSONALITIES),age:4,classType:"exclusive",
    stats:{...template.statBlock},traits:[{name:"Champion Bloodline",stat:"all",bonus:3}],
    isPegasus:false,pegasusGene:true,isWinged:false,level:5,xp:0,bond:50,fitness:100,
    injured:false,injurySeverity:0,injuryType:"",wins:0,losses:0,source:"club_reward",obtainedAt:Date.now(),
    weight:randInt(1000,1200),conditionScore:8,dragonAffinity:null,ascendedLineage:false,
    customCoatDye:null,customManeDye:null,customTailDye:null,maneStyle:"natural",tailStyle:"natural",tackColor:"gold",
    hunger:100,thirst:100,grooming:100,mood:100,lastFed:Date.now(),lastWatered:Date.now(),lastGroomed:Date.now(),vetVisit:0,farrierVisit:0,retired:false};}

// NPC competitors for global leaderboard (persistent per session)
const GLOBAL_NPC_RIDERS=[
  {name:"ValkyrieStar",club:"Celestial Stables Elite",stars:0,tier:"diamond"},
  {name:"MidnightGallop",club:"Shadow Racers Prime",stars:0,tier:"platinum"},
  {name:"GoldenReign",club:"Golden Bridle United",stars:0,tier:"platinum"},
  {name:"IronHoofX",club:"Thunderhooves Alpha",stars:0,tier:"gold"},
  {name:"StormRider99",club:"Phoenix Stable Beta",stars:0,tier:"gold"},
  {name:"CrystalDawn",club:"Moonlit Ranch Elite",stars:0,tier:"gold"},
  {name:"ShadowMane",club:"Diamond Trails Prime",stars:0,tier:"silver"},
  {name:"AzureWind",club:"Starlight Riders Alpha",stars:0,tier:"silver"},
  {name:"EmberChase",club:"Thunderhooves Beta",stars:0,tier:"silver"},
  {name:"NobleSpirit",club:"Celestial Stables United",stars:0,tier:"bronze"},
  {name:"WildHeart22",club:"Phoenix Stable Alpha",stars:0,tier:"bronze"},
  {name:"PearlDancer",club:"Golden Bridle Elite",stars:0,tier:"bronze"},
  {name:"FrostGallop",club:"Shadow Racers Beta",stars:0,tier:"bronze"},
  {name:"ThunderBolt",club:"Moonlit Ranch Prime",stars:0,tier:"bronze"},
];
const TIER_COLORS={diamond:"#B8D8F8",platinum:"#C8C8D8",gold:"#D4A030",silver:"#A0A8B0",bronze:"#B87333"};


// STAR RANCH FEATURES
const PERSONALITIES=[{id:"energetic",name:"Energetic",desc:"Faster sprint regen, +5% speed",bonus:{speed:5,sprintEnergy:8}},{id:"alert",name:"Alert",desc:"Better jump timing, +5% agility",bonus:{agility:5,jump:3}},{id:"social",name:"Social",desc:"+10% bond gain, happier in groups",bonus:{bond:10}},{id:"relaxed",name:"Relaxed",desc:"Slower stamina drain, calmer",bonus:{stamina:5,temperament:5}},{id:"challenging",name:"Challenging",desc:"Higher potential but harder to train",bonus:{speed:3,jump:3,stamina:3}},{id:"aloof",name:"Aloof",desc:"Independent, less grooming needed",bonus:{charisma:5}}];

// Special collectible traits — rarer, each gives a fun perk
const HORSE_TRAITS=[
  {id:"none",name:"",rare:false},
  {id:"lucky",name:"🍀 Lucky",desc:"Sometimes finds extra coins after races",rare:true},
  {id:"swift",name:"💨 Swift-Footed",desc:"+8 Speed in events",rare:true},
  {id:"hardy",name:"🛡️ Hardy",desc:"Rarely gets injured",rare:true},
  {id:"gentle",name:"💗 Gentle Soul",desc:"Bonds twice as fast",rare:true},
  {id:"radiant",name:"🌟 Radiant",desc:"Stays groomed & happy longer",rare:true},
  {id:"champion",name:"👑 Champion Bloodline",desc:"+5 to all stats",rare:true},
  {id:"glimmer",name:"✨ Glimmercoat",desc:"A rare shimmering coat",rare:true},
  {id:"enduring",name:"🔋 Enduring",desc:"+10 Stamina in events",rare:true},
  {id:"leaper",name:"🦘 High Leaper",desc:"+10 Jump in events",rare:true},
  {id:"scholar",name:"🎓 Quick Learner",desc:"Earns double XP from feeding",rare:true},
  {id:"treasure",name:"💎 Treasure Sniffer",desc:"Better treasure hunt luck",rare:true},
  {id:"beloved",name:"💞 Beloved",desc:"Boosts the whole stable's mood",rare:true},
  {id:"golden",name:"🥇 Golden Hooves",desc:"+15% coins from race wins",rare:true},
  {id:"mystic",name:"🔮 Mystic",desc:"Higher chance of rare foals",rare:true},
];
function rollTrait(rarity){
  // higher rarity = better chance of a special trait
  const chanceSpecial={common:0.08,rare:0.15,elite:0.25,legendary:0.45,mythic:0.7}[rarity]||0.1;
  if(Math.random()<chanceSpecial)return pick(HORSE_TRAITS.filter(t=>t.rare)).id;
  return "none";
}
const SE_REGIONS=[{id:"heartside",name:"Cloverdale",desc:"A cozy small town where your journey begins",level:1,color:"#6B8E4E"},{id:"redwood",name:"Pinecrest Woods",desc:"Ancient forest trails with hidden paths",level:3,color:"#4A6B3A"},{id:"riviera",name:"Goldfields Riviera",desc:"Coastal cliffs and seaside trails",level:6,color:"#4A7AAA"},{id:"agricola",name:"Goldfields",desc:"Rolling farmland with challenging courses",level:10,color:"#C8960A"},{id:"bronco",name:"Dusthaven",desc:"Wild western outpost with desert terrain",level:15,color:"#B87333"},{id:"witberg",name:"Stormridge",desc:"Mountain peaks and the Grand Championship",level:20,color:"#9B6DD7"}];
const FOOD_ITEMS=[{id:"apple",name:"Apple",emoji:"A",sp:2,hunger:15,bond:3,xp:5},{id:"carrot",name:"Carrot",emoji:"C",sp:2,hunger:20,bond:2,xp:8},{id:"turnip",name:"Turnip",emoji:"P",sp:1,hunger:25,bond:1,xp:6},{id:"sugar",name:"Sugar Cube",emoji:"S",sp:3,hunger:5,bond:8,xp:3},{id:"oat",name:"Oat Bag",emoji:"O",sp:2,hunger:35,bond:2,xp:10},{id:"spinach",name:"Spinach",emoji:"Sp",sp:2,hunger:15,bond:2,xp:12,stat:"stamina",boost:1},{id:"berry",name:"Wild Berry",emoji:"B",sp:3,hunger:10,bond:5,xp:7},{id:"pumpkin",name:"Pumpkin",emoji:"Pk",sp:4,hunger:30,bond:4,xp:15,stat:"agility",boost:1}];
const RANCH_ITEMS=[{id:"stable",name:"Wooden Stable",cost:500,desc:"+2 horse capacity",icon:"ST",perk:"capacity",val:2},{id:"pasture",name:"Green Pasture",cost:800,desc:"Horses regain mood faster",icon:"GD",perk:"moodRegen",val:2},{id:"fountain",name:"Water Fountain",cost:400,desc:"Auto-water all horses daily",icon:"FN",perk:"autoWater",val:1},{id:"hay_barn",name:"Hay Barn",cost:600,desc:"Feed costs -20%",icon:"️",perk:"feedDiscount",val:0.8},{id:"training_ring",name:"Training Ring",cost:1200,desc:"+10% XP from events",icon:"️",perk:"xpBoost",val:1.1},{id:"flower_garden",name:"Flower Garden",cost:300,desc:"Decoration, +5 ranch beauty",icon:"FL",perk:"beauty",val:5},{id:"trophy_case",name:"Trophy Case",cost:700,desc:"Display achievements",icon:"TR",perk:"beauty",val:10},{id:"picket_fence",name:"Picket Fence",cost:200,desc:"+3 ranch beauty",icon:"CH",perk:"beauty",val:3},{id:"windmill",name:"Windmill",cost:1500,desc:"+15% coin income",icon:"AR",perk:"coinBoost",val:1.15},{id:"vet_clinic",name:"Vet Clinic",cost:2000,desc:"Auto-heal minor injuries",icon:"VT",perk:"autoHeal",val:1}];
const PET_TYPES=[{id:"cat",name:"Barn Cat",emoji:"ct",cost:300,bond:5,desc:"Keeps mice away, +2 mood to all horses"},{id:"dog",name:"Ranch Dog",emoji:"dg",cost:400,bond:8,desc:"Herding companion, +3 bond gain"},{id:"bunny",name:"Bunny",emoji:"rb",cost:250,bond:4,desc:"Adorable, +1 star points per care action"},{id:"owl",name:"Barn Owl",emoji:"ow",cost:500,bond:6,desc:"Night guardian, horses rest better"},{id:"duck",name:"Pond Duck",emoji:"dk",cost:200,bond:3,desc:"Adds charm to your ranch"}];
const DAILY_QUESTS_TEMPLATE=[{id:"feed3",name:"Feed 3 Horses",desc:"Give food to 3 different horses",target:3,reward:{coins:100,sp:5},track:"feeds"},{id:"groom2",name:"Groom 2 Horses",desc:"Brush or wash 2 horses",target:2,reward:{coins:80,sp:4},track:"grooms"},{id:"compete1",name:"Compete Once",desc:"Enter any event",target:1,reward:{gems:10,sp:8},track:"competes"},{id:"forage",name:"Forage for Food",desc:"Find 3 food items in the world",target:3,reward:{coins:120,sp:6},track:"forages"}];
// BOND MILESTONES - unlocks as horse bond increases (SE core feature)
const BOND_MILESTONES=[
  {level:10,name:"Trust",perk:"Horse reacts when you pet it",icon:"Tr"},
  {level:20,name:"Companion",perk:"+5% competition speed",icon:"Cm"},
  {level:30,name:"Partner",perk:"Unlock mane customization",icon:"Pr"},
  {level:40,name:"Best Friend",perk:"+10% XP gain",icon:"BF"},
  {level:50,name:"Soulmate",perk:"Unlock special abilities",icon:"SM"},
  {level:60,name:"Bonded",perk:"+15% all stats in events",icon:"Bd"},
  {level:70,name:"Inseparable",perk:"Reduced stamina drain",icon:"IS"},
  {level:80,name:"Legendary Bond",perk:"+20% competition bonus",icon:"LB"},
  {level:90,name:"Mythic Bond",perk:"Chance for bonus prizes",icon:"MB"},
  {level:100,name:"Perfect Bond",perk:"Maximum stat bonuses",icon:"TR"},
];
// HORSE MASTERY - collecting same breeds unlocks bonuses
const MASTERY_LEVELS=[
  {count:1,name:"Novice",bonus:"None",color:"#8a7a68"},
  {count:2,name:"Familiar",bonus:"+5% stamina",color:"#B8860B"},
  {count:3,name:"Skilled",bonus:"+10% XP",color:"#4A90D9"},
  {count:5,name:"Expert",bonus:"New hairstyle unlocked",color:"#D4A030"},
  {count:8,name:"Master",bonus:"+15% all stats",color:"#9B6DD7"},
  {count:12,name:"Grand Master",bonus:"Unique visual effects",color:"#D94040"},
];
function getBreedMastery(horses,breed){const count=horses.filter(h=>h.breed===breed).length;let ml=MASTERY_LEVELS[0];for(const m of MASTERY_LEVELS){if(count>=m.count)ml=m;}return{...ml,count};}
function getBondMilestone(bond){let ml=null;for(const m of BOND_MILESTONES){if((bond||0)>=m.level)ml=m;}return ml;}
function getBondBonus(bond){const b=bond||0;if(b>=80)return 0.2;if(b>=60)return 0.15;if(b>=40)return 0.1;if(b>=20)return 0.05;return 0;}
// Stardust storyline (SE core narrative)
const STORY_CHAPTERS=[{id:1,title:"Return to Cloverdale",desc:"After your riding accident years ago, you return to your family ranch. Stardust, your beloved horse, ran away and was never found. But you're determined to search for him.",goal:"Own your first horse",check:h=>h.length>=1,reward:{coins:200,gems:20}},{id:2,title:"First Steps",desc:"Joy at the auction house gifts you a Silver Key. Build a bond with your new horse and enter your first Grand Championship qualifier.",goal:"Reach bond 30 with any horse",check:h=>h.some(x=>(x.bond||0)>=30),reward:{coins:300,gems:30}},{id:3,title:"Into the Pinecrest",desc:"A villager reports seeing a mysterious white horse deep in Pinecrest Woods. Could it be Stardust? You follow the trail deeper.",goal:"Win 3 events",check:(h,w)=>w>=3,reward:{coins:500,gems:40}},{id:4,title:"Goldfieldsn Dreams",desc:"The Grand Championship trail leads to Goldfields. You hear rumors of Stardust near the coastal cliffs.",goal:"Own 5 horses & win 10 events",check:(h,w)=>h.length>=5&&w>=10,reward:{coins:800,gems:60}},{id:5,title:"Dusthaven Showdown",desc:"A horse trader in Dusthaven claims to have seen Stardust. But first, prove yourself in the desert events.",goal:"Win 25 events & level 10 horse",check:(h,w)=>w>=25&&h.some(x=>(x.level||1)>=10),reward:{coins:1500,gems:100}},{id:6,title:"Finding Stardust",desc:"At last! Stardust has been spotted near the peaks of Stormridge. Race through the mountains to reunite with your lost horse and claim the Grand Championship!",goal:"Win 50 events & own a mythic horse",check:(h,w)=>w>=50&&h.some(x=>x.rarity==="mythic"),reward:{coins:5000,gems:300,title:"Willowmere Champion"}}];
const WEEKLY_EVENTS=[{id:"weekly_xc1",name:"Cross Country Challenge I",stat:"stamina",type:"xc",ribbon:"gold",prize:{coins:2000,sp:50}},{id:"weekly_xc2",name:"Cross Country Challenge II",stat:"stamina",type:"xc",ribbon:"gold",prize:{coins:2500,sp:60}},{id:"weekly_sj1",name:"Show Jumping Challenge I",stat:"jump",type:"sj",ribbon:"gold",prize:{coins:2000,sp:50}},{id:"weekly_sj2",name:"Show Jumping Challenge II",stat:"jump",type:"sj",ribbon:"gold",prize:{coins:2500,sp:60}}];
// CARE & REALISM
const FEED_TYPES=[{id:"hay",name:"Hay",cost:20,hunger:25,weight:2,quality:"basic"},{id:"grain",name:"Grain Mix",cost:50,hunger:40,weight:4,fitness:3,quality:"good"},{id:"premium",name:"Premium Feed",cost:120,hunger:50,weight:3,fitness:5,stat:"stamina",statBoost:1,quality:"premium"},{id:"treats",name:"Sugar Cubes",cost:30,hunger:10,bond:8,quality:"treat"},{id:"supplements",name:"Supplements",cost:200,hunger:5,fitness:8,stat:"health",statBoost:2,quality:"medical"}];
const GROOM_ACTIONS=[{id:"brush",name:"Brush Coat",cost:0,groom:20,bond:3,time:"2 min"},{id:"hooves",name:"Pick Hooves",cost:0,groom:15,bond:2,health:1,time:"5 min"},{id:"wash",name:"Full Wash",cost:40,groom:40,bond:5,charisma:1,time:"20 min"},{id:"braid",name:"Braid Mane",cost:20,groom:10,bond:4,charisma:2,time:"15 min"}];
const VET_SERVICES=[{id:"checkup",name:"Checkup",cost:300,desc:"Assess health & clear minor issues"},{id:"treat_injury",name:"Treat Injury",cost:800,desc:"Halve recovery time"},{id:"vaccinate",name:"Vaccinate",cost:200,desc:"+5 health, prevent illness"},{id:"dental",name:"Dental Float",cost:400,desc:"+3 temperament, better eating"}];
const FARRIER_SERVICES=[{id:"trim",name:"Hoof Trim",cost:150,desc:"+2 speed, prevents lameness"},{id:"shoe",name:"New Shoes",cost:350,desc:"+4 speed, +2 jump"},{id:"corrective",name:"Corrective Shoeing",cost:600,desc:"Fix gait issues, +3 all movement stats"}];
const SEASONS=["Spring","Summer","Autumn","Winter"];

// Error Boundary for App Store crash protection
class ErrorBoundary extends React.Component{constructor(p){super(p);this.state={hasError:false,error:null};}
static getDerivedStateFromError(e){return{hasError:true,error:e};}
componentDidCatch(e,info){console.error("Star Ranch Error:",e,info);}
render(){if(this.state.hasError)return React.createElement("div",{style:{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh",background:"linear-gradient(180deg,#87CEEB,#6B8E4E)",fontFamily:"Georgia,serif",textAlign:"center",padding:20}},
React.createElement("div",{style:{fontSize:32,color:"#8B6840",fontFamily:"Georgia,serif",fontWeight:700}},"SR"),
React.createElement("div",{style:{fontSize:22,color:"#3a2e1c",fontWeight:700,marginTop:10}},"Oops! Something went wrong"),
React.createElement("div",{style:{fontSize:12,color:"#6a5a42",marginTop:8}},"Star Ranch encountered an error. Your save data is safe."),
React.createElement("button",{onClick:()=>window.location.reload(),style:{marginTop:20,padding:"12px 24px",borderRadius:12,border:"none",background:"#D4A030",color:"white",fontSize:14,fontWeight:700,cursor:"pointer"}},"Restart Game"));
return this.props.children;}}

// ============ AMBIENT MUSIC ENGINE ============
// Cozy horse-game style: warm acoustic folk, fingerpicked guitar, gentle piano, soft strings
let musicEngine = null;
function createMusicEngine() {
  if (musicEngine) return musicEngine;
  const vol = new Tone.Volume(-4).toDestination();

  // Guitar (fingerpicked)
  const guitar = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.008, decay: 0.6, sustain: 0.05, release: 1.2 },
    volume: -2
  }).connect(vol);

  // Piano
  const piano = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.01, decay: 1.2, sustain: 0.15, release: 2.5 },
    volume: -6
  }).connect(vol);

  // Strings pad
  const strings = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 1.5, decay: 1, sustain: 0.8, release: 3 },
    volume: -10
  }).connect(vol);

  // Fiddle melody
  const fiddle = new Tone.Synth({
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.15, decay: 0.4, sustain: 0.6, release: 1.5 },
    volume: -12
  }).connect(vol);

  // Bass
  const bass = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: { attack: 0.05, decay: 0.8, sustain: 0.3, release: 1.5 },
    volume: -8
  }).connect(vol);

  // Percussion
  const perc = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.01, decay: 0.12, sustain: 0, release: 0.05 },
    volume: -18
  }).connect(vol);

  const progressions = [
    [["G3","B3","D4"],["C3","E3","G3"],["D3","F#3","A3"],["G3","B3","D4"]],
    [["E3","G3","B3"],["C3","E3","G3"],["G3","B3","D4"],["D3","F#3","A3"]],
    [["C3","E3","G3"],["G3","B3","D4"],["A3","C4","E4"],["E3","G3","B3"]],
    [["G3","B3","D4"],["D3","F#3","A3"],["E3","G3","B3"],["C3","E3","G3"]],
  ];
  const pickPatterns = [[0,2,1,2,0,2,1,2],[0,1,2,1,0,2,1,0],[2,0,1,0,2,1,0,1]];
  const fiddlePhrases = [
    ["G4","A4","B4","D5","B4","A4","G4","E4"],
    ["D5","B4","G4","A4","B4","D5","E5","D5"],
    ["E4","G4","A4","B4","A4","G4","E4","D4"],
  ];
  const pianoMelodies = [
    ["D4","G4",null,"B4",null,"A4","G4",null],
    [null,"E4","G4",null,"A4",null,"D4","E4"],
    ["G4",null,"B4","D5",null,"A4",null,"G4"],
  ];

  let progIdx=0,chordIdx=0,pickIdx=0,beatIdx=0,fiddlePhrase=0,pianoPhrase=0,measureCount=0;
  let guitarLoop,bassLoop,percLoop,fiddleLoop,pianoLoop,stringsLoop;

  function start() {
    Tone.getTransport().bpm.value = 95;

    guitarLoop = new Tone.Loop(time => {
      const prog=progressions[progIdx%progressions.length];const chord=prog[chordIdx%prog.length];
      const pattern=pickPatterns[pickIdx%pickPatterns.length];const noteIdx=pattern[beatIdx%pattern.length];
      const note=chord[noteIdx%chord.length];
      const octaveNote=noteIdx===0?note:Tone.Frequency(note).transpose(12).toNote();
      const vel=0.35+Math.random()*0.2+(beatIdx%4===0?0.1:0);
      guitar.triggerAttackRelease(octaveNote,"8n",time,vel);
      beatIdx++;if(beatIdx%8===0)chordIdx++;
      if(beatIdx%32===0){measureCount++;if(measureCount%4===0){progIdx++;pickIdx++;}}
    },"8n").start(0);

    bassLoop = new Tone.Loop(time => {
      const prog=progressions[progIdx%progressions.length];const chord=prog[chordIdx%prog.length];
      const root=chord[0].replace(/\d/,"2");
      bass.triggerAttackRelease(root,"2n",time,0.5);
    },"1m").start(0);

    percLoop = new Tone.Loop(time => {
      perc.triggerAttackRelease("16n",time,0.25+Math.random()*0.1);
    },"2n").start("4n");

    fiddleLoop = new Tone.Loop(time => {
      if(Math.random()>0.4){
        const phrase=fiddlePhrases[fiddlePhrase%fiddlePhrases.length];
        for(let i=0;i<phrase.length;i++){
          fiddle.triggerAttackRelease(phrase[i],Math.random()>0.3?"4n":"8n",time+i*Tone.Time("4n").toSeconds(),0.3+Math.random()*0.1);
        }
        fiddlePhrase++;
      }
    },"4m").start("2m");

    pianoLoop = new Tone.Loop(time => {
      const phrase=pianoMelodies[pianoPhrase%pianoMelodies.length];
      for(let i=0;i<phrase.length;i++){
        if(phrase[i])piano.triggerAttackRelease(phrase[i],"2n",time+i*Tone.Time("4n").toSeconds(),0.3+Math.random()*0.1);
      }
      pianoPhrase++;
    },"2m").start("1m");

    stringsLoop = new Tone.Loop(time => {
      const prog=progressions[progIdx%progressions.length];const chord=prog[0];
      const strChord=chord.map(n=>Tone.Frequency(n).transpose(12).toNote());
      strings.triggerAttackRelease(strChord,"4m",time,0.2);
    },"4m").start("4m");

    Tone.getTransport().start();
  }
  function stop() {
    Tone.getTransport().stop();
    [guitarLoop, bassLoop, percLoop, fiddleLoop, pianoLoop, stringsLoop].forEach(l => l && l.stop());
  }

  function setVolume(v) { vol.volume.value = v; }

  musicEngine = { start, stop, setVolume, vol };
  return musicEngine;
}

// === SOUND EFFECTS ENGINE ===
let sfxReady=false;
const sfx={
  _vol:null,_synth:null,_noise:null,_metal:null,
  init(){
    if(sfxReady)return;try{
    this._vol=new Tone.Volume(-6).toDestination();
    this._synth=new Tone.Synth({oscillator:{type:"sine"},envelope:{attack:0.005,decay:0.3,sustain:0,release:0.3}}).connect(this._vol);
    this._noise=new Tone.NoiseSynth({noise:{type:"white"},envelope:{attack:0.005,decay:0.08,sustain:0,release:0.03},volume:-20}).connect(this._vol);
    this._metal=new Tone.MetalSynth({frequency:200,envelope:{attack:0.001,decay:0.15,release:0.1},harmonicity:3.1,modulationIndex:16,resonance:1000,octaves:0.5,volume:-18}).connect(this._vol);
    sfxReady=true;}catch(e){}
  },
  coin(){if(!sfxReady)return;try{this._synth.triggerAttackRelease("E5","16n",Tone.now(),0.3);this._synth.triggerAttackRelease("G5","16n",Tone.now()+0.06,0.3);this._synth.triggerAttackRelease("C6","16n",Tone.now()+0.12,0.35);}catch(e){}},
  success(){if(!sfxReady)return;try{this._synth.triggerAttackRelease("C5","8n",Tone.now(),0.3);this._synth.triggerAttackRelease("E5","8n",Tone.now()+0.12,0.3);this._synth.triggerAttackRelease("G5","8n",Tone.now()+0.24,0.35);this._synth.triggerAttackRelease("C6","4n",Tone.now()+0.36,0.4);}catch(e){}},
  error(){if(!sfxReady)return;try{this._synth.triggerAttackRelease("E3","16n",Tone.now(),0.4);this._synth.triggerAttackRelease("Eb3","8n",Tone.now()+0.1,0.35);}catch(e){}},
  click(){if(!sfxReady)return;try{this._metal.triggerAttackRelease("32n",Tone.now(),0.1);}catch(e){}},
  whinny(){if(!sfxReady)return;try{const s=new Tone.Synth({oscillator:{type:"sawtooth"},envelope:{attack:0.05,decay:0.3,sustain:0.2,release:0.5},volume:-14}).connect(this._vol);s.triggerAttackRelease("A4","8n",Tone.now(),0.25);s.frequency.rampTo("E5",0.15,Tone.now()+0.05);s.frequency.rampTo("A4",0.2,Tone.now()+0.2);setTimeout(()=>s.dispose(),2000);}catch(e){}},
  levelUp(){if(!sfxReady)return;try{["C5","E5","G5","C6","E6"].forEach((n,i)=>{this._synth.triggerAttackRelease(n,"16n",Tone.now()+i*0.08,0.3+i*0.02);});}catch(e){}},
  feed(){if(!sfxReady)return;try{this._noise.triggerAttackRelease("32n",Tone.now(),0.3);this._noise.triggerAttackRelease("32n",Tone.now()+0.08,0.25);this._noise.triggerAttackRelease("32n",Tone.now()+0.16,0.2);}catch(e){}},
  bond(){if(!sfxReady)return;try{this._synth.triggerAttackRelease("G4","8n",Tone.now(),0.2);this._synth.triggerAttackRelease("B4","8n",Tone.now()+0.15,0.25);this._synth.triggerAttackRelease("D5","4n",Tone.now()+0.3,0.3);}catch(e){}},
  summon(){if(!sfxReady)return;try{["E4","G4","B4","E5","G5","B5","E6"].forEach((n,i)=>{this._synth.triggerAttackRelease(n,"32n",Tone.now()+i*0.06,0.2+i*0.03);});}catch(e){}},
  wheel(){if(!sfxReady)return;try{for(let i=0;i<8;i++){this._metal.triggerAttackRelease("32n",Tone.now()+i*0.12,0.08+i*0.01);}this._synth.triggerAttackRelease("C6","8n",Tone.now()+1.1,0.35);}catch(e){}},
  breathe(){if(!sfxReady)return;try{const n=new Tone.Noise({type:"pink",volume:-30}).connect(this._vol);const f=new Tone.Filter({frequency:200,type:"lowpass"}).connect(this._vol);n.connect(f);n.start();n.stop(Tone.now()+2);setTimeout(()=>{n.dispose();f.dispose();},3000);}catch(e){}},
  page(){if(!sfxReady)return;try{this._noise.triggerAttackRelease("32n",Tone.now(),0.15);}catch(e){}},
};

export default function StarboundRealism(){
  const[loaded,setLoaded]=useState(false);const[view,setView]=useState("stable");const[horses,setHorses]=useState([]);const[selectedHorse,setSelectedHorse]=useState(null);
  const[coins,setCoins]=useState(8000);const[gems,setGems]=useState(400);const[silverKeys,setSilverKeys]=useState(30);const[dragonEssences,setDragonEssences]=useState(0);
  const[vipLevel,setVipLevel]=useState(0);const[pegasusUnlocked,setPegasusUnlocked]=useState(false);const[hardcoreMode,setHardcoreMode]=useState(false);const[pegasusLost,setPegasusLost]=useState(false);
  const[pityCounter,setPityCounter]=useState(0);const[pityLegendary,setPityLegendary]=useState(0);const[summonResult,setSummonResult]=useState(null);const[summonRevealing,setSummonRevealing]=useState(false);const[summonRevealIdx,setSummonRevealIdx]=useState(0);
  const[summonStage,setSummonStage]=useState("idle");const[summonBestRarity,setSummonBestRarity]=useState("common");
  const[breedSire,setBreedSire]=useState(null);const[breedDam,setBreedDam]=useState(null);const[breedResult,setBreedResult]=useState(null);const[compResult,setCompResult]=useState(null);
  const[notification,setNotification]=useState(null);const[selectedBanner,setSelectedBanner]=useState(BANNERS[0]);
  const[celestialQuests,setCelestialQuests]=useState([{name:"Win 1 Competition",progress:0,target:1,done:false},{name:"Breed 2 Horses",progress:0,target:2,done:false},{name:"Reach Bond Level 50",progress:0,target:1,done:false},{name:"Own 3 Horses",progress:0,target:3,done:false},{name:"Earn 500 Coins",progress:0,target:1,done:false}]);
  const[marketListings,setMarketListings]=useState([]);const[salesLog,setSalesLog]=useState([]);
  const[tackInventory,setTackInventory]=useState([]);const[tackSummonResult,setTackSummonResult]=useState(null);const[selectedTackBanner,setSelectedTackBanner]=useState(TACK_BANNERS[0]);
  const[tackEquipped,setTackEquipped]=useState({});const[tackView,setTackView]=useState("summon");
  const[riding,setRiding]=useState(false);const[rideHorse,setRideHorse]=useState(null);const[riderX,setRiderX]=useState(300);const[riderY,setRiderY]=useState(300);
  const[riderDir,setRiderDir]=useState(1);const[riderSpeed,setRiderSpeed]=useState(0);const[riderStamina,setRiderStamina]=useState(100);const[riderGait,setRiderGait]=useState("stand");
  const[worldCollectibles,setWorldCollectibles]=useState([]);const[ridingMessage,setRidingMessage]=useState("");const[saveIndicator,setSaveIndicator]=useState(false);
  const[weather,setWeather]=useState("clear");const[timeOfDay,setTimeOfDay]=useState("day");
  // NEW: Dragons, Regions, Winged
  const[dragons,setDragons]=useState([]);const[dragonShards,setDragonShards]=useState({storm:0,frost:0,ember:0,solar:0,lunar:0});
  const[currentRegion,setCurrentRegion]=useState(1);const[unlockedRegions,setUnlockedRegions]=useState([1]);
  const[dragonPity,setDragonPity]=useState(0);const[dragonPityTrue,setDragonPityTrue]=useState(0);
  const[selectedDragon,setSelectedDragon]=useState(null);const[dragonView,setDragonView]=useState("roster");
  const[dragonBattle,setDragonBattle]=useState(null);const[dragonFlyGame,setDragonFlyGame]=useState(null);const[battleDragonId,setBattleDragonId]=useState(null);
  const[playerClub,setPlayerClub]=useState(null);const[availableClubs,setAvailableClubs]=useState([]);
  const[clubTab,setClubTab]=useState("home");
  const[clubChat,setClubChat]=useState([]);const[clubChatInput,setClubChatInput]=useState("");
  const[clubBoss,setClubBoss]=useState(null);const[clubBossHP,setClubBossHP]=useState(0);
  const[clubWarPoints,setClubWarPoints]=useState(0);const[clubWarRivals,setClubWarRivals]=useState([]);
  const clubWarPointsRef=useRef(0);clubWarPointsRef.current=clubWarPoints;
  const[clubTreasury,setClubTreasury]=useState(0);const[clubActivityLog,setClubActivityLog]=useState([]);
  const[clubChallengeProgress,setClubChallengeProgress]=useState({races:0,care:0,breed:0,forage:0});
  const[clubChallengeClaims,setClubChallengeClaims]=useState({});
  const[creatingClub,setCreatingClub]=useState(false);
  const[newClubName,setNewClubName]=useState("");const[newClubMotto,setNewClubMotto]=useState("");const[newClubEmblem,setNewClubEmblem]=useState("#D4A030");const[newClubIcon,setNewClubIcon]=useState("");
  const CLUB_ICONS=["H","U","R","J","Z","F","D","S","G","K","X","W","B","E","N","T","P","M"];
  const CLUB_EMBLEMS=["#D4A030","#D94040","#4A90D9","#B8860B","#9B6DD7","#E85080","#B87333","#38bdf8","#5A3E28","#22c55e","#f97316","#6366f1"];

  // === NPC PERSONALITIES ===
  const NPC_PERSONAS=useRef([
    {name:"Shadowfax",personality:"competitive",mood:"fired up",catchphrase:"Second place is first loser!",icon:"fire",horse:"Thunder",level:18,sp:380,status:"online",avatar:{hair:"spiky",skin:"#DEB887",outfit:"#D94040",hat:"cowboy"}},
    {name:"Seabiscuit",personality:"chill",mood:"vibing",catchphrase:"It's not about winning, it's about the snacks",emoji:"ch",horse:"Cookie",level:12,sp:220,status:"online",avatar:{hair:"long",skin:"#F5DEB3",outfit:"#4A90D9",hat:"none"}},
    {name:"Black Beauty",personality:"dramatic",mood:"emotional",catchphrase:"*dramatically stares into the sunset*",icon:"sparkle",horse:"Midnight",level:22,sp:450,status:"online",avatar:{hair:"braided",skin:"#8B6840",outfit:"#9B6DD7",hat:"ribbon"}},
    {name:"Spirit",personality:"wild",mood:"chaotic",catchphrase:"WHO NEEDS RULES?! LET'S GOOO",icon:"wild",horse:"Blaze",level:15,sp:310,status:"online",avatar:{hair:"messy",skin:"#FFDAB9",outfit:"#B8860B",hat:"none"}},
    {name:"Secretariat",personality:"wise",mood:"thoughtful",catchphrase:"Patience wins the race... usually",emoji:"wi",horse:"Scholar",level:25,sp:520,status:"away",avatar:{hair:"short",skin:"#D2B48C",outfit:"#5A3E28",hat:"glasses"}},
    {name:"Zenyatta",personality:"supportive",mood:"cheerful",catchphrase:"You're doing AMAZING sweetie!!",icon:"heart",horse:"Sunshine",level:14,sp:280,status:"online",avatar:{hair:"ponytail",skin:"#FFE4C4",outfit:"#E85080",hat:"bow"}},
    {name:"Ruffian",personality:"sarcastic",mood:"sassy",catchphrase:"Oh wow another common horse, groundbreaking",emoji:"sa",horse:"Diva",level:20,sp:410,status:"online",avatar:{hair:"curly",skin:"#DEB887",outfit:"#B87333",hat:"beret"}},
    {name:"Phar Lap",personality:"helpful",mood:"friendly",catchphrase:"Need anything? I literally have 47 apples",emoji:"A",horse:"Helper",level:10,sp:180,status:"online",avatar:{hair:"short",skin:"#F5DEB3",outfit:"#6B8E4E",hat:"cap"}},
    {name:"Cigar",personality:"memer",mood:"chaotic",catchphrase:"this is fine",icon:"meme",horse:"Meme Lord",level:16,sp:340,status:"online",avatar:{hair:"spiky",skin:"#FFDAB9",outfit:"#D4A030",hat:"backwards_cap"}},
    {name:"Winx",personality:"perfectionist",mood:"focused",catchphrase:"My grooming score is 98.7% and I'm UPSET",emoji:"pf",horse:"Pristine",level:24,sp:490,status:"away",avatar:{hair:"bun",skin:"#DEB887",outfit:"#38bdf8",hat:"tiara"}},
    {name:"Frankel",personality:"newbie",mood:"confused",catchphrase:"wait how do I feed my horse again??",emoji:"nb",horse:"Oops",level:3,sp:45,status:"online",avatar:{hair:"messy",skin:"#FFE4C4",outfit:"#9a8568",hat:"none"}},
    {name:"War Admiral",personality:"veteran",mood:"nostalgic",catchphrase:"Back in MY day we didn't have dragons...",emoji:"vt",horse:"Legacy",level:30,sp:600,status:"online",avatar:{hair:"gray",skin:"#D2B48C",outfit:"#5A3E28",hat:"top_hat"}},
  ]).current;

  // === FRIEND SYSTEM ===
  const[friends,setFriends]=useState(()=>NPC_PERSONAS.slice(0,4).map(n=>({...n,isFriend:true,sentGiftToday:false,lastSeen:Date.now()-randInt(60000,7200000)})));
  const[friendRequests,setFriendRequests]=useState(()=>[NPC_PERSONAS[5],NPC_PERSONAS[8]].map((n,i)=>({...n,id:"req_init_"+i+"_"+n.name,requestTime:Date.now()-randInt(300000,3600000)})));
  const[socialTab,setSocialTab]=useState("feed");
  const[tradeHorseId,setTradeHorseId]=useState(null);const[tradeFriendId,setTradeFriendId]=useState(null);
  const[activeChatId,setActiveChatId]=useState(null);
  const[lbMode,setLbMode]=useState("stars");
  const[sellMode,setSellMode]=useState(false);const[sellSelected,setSellSelected]=useState([]);
  const[socialFeed,setSocialFeed]=useState([]);
  const[dmTarget,setDmTarget]=useState(null);const[dmInput,setDmInput]=useState("");
  const[dmHistory,setDmHistory]=useState({});

  // === AVATAR / CHARACTER ===
  const HAIR_STYLES=[{id:"short",name:"Short"},{id:"long",name:"Long Flowing"},{id:"braided",name:"Side Braid"},{id:"ponytail",name:"Ponytail"},{id:"messy",name:"Messy"},{id:"bun",name:"Top Bun"},{id:"spiky",name:"Spiky"},{id:"curly",name:"Curly"},{id:"pigtails",name:"Pigtails"},{id:"wavy",name:"Wavy"},{id:"buzz",name:"Buzz Cut"},{id:"mohawk",name:"Faux Hawk"}];
  const HAIR_COLORS=[{id:"#1A1018",name:"Black"},{id:"#3B2F20",name:"Dark Brown"},{id:"#6B4A30",name:"Brown"},{id:"#8B6840",name:"Light Brown"},{id:"#B8860B",name:"Golden"},{id:"#D4A030",name:"Blonde"},{id:"#F5DEB3",name:"Platinum"},{id:"#8B0000",name:"Auburn"},{id:"#CC4444",name:"Red"},{id:"#D94040",name:"Strawberry"},{id:"#FF8C69",name:"Coral"},{id:"#E85080",name:"Pink"},{id:"#9B6DD7",name:"Lavender"},{id:"#4A90D9",name:"Blue"},{id:"#2ECC71",name:"Mint"},{id:"#C0C0C0",name:"Silver"},{id:"#F5F5DC",name:"White"}];
  const SKIN_TONES=[{id:"#FFE4C4",name:"Light"},{id:"#FFDAB9",name:"Peach"},{id:"#F5DEB3",name:"Wheat"},{id:"#DEB887",name:"Tan"},{id:"#D2B48C",name:"Bronze"},{id:"#A0784A",name:"Warm Brown"},{id:"#8B6840",name:"Brown"},{id:"#6B4A30",name:"Dark Brown"},{id:"#4A3020",name:"Deep"}];
  const EYE_COLORS=[{id:"#3B2F20",name:"Brown"},{id:"#1a4a2a",name:"Green"},{id:"#2a4a8a",name:"Blue"},{id:"#6a6a6a",name:"Gray"},{id:"#4a2a1a",name:"Hazel"},{id:"#1a1018",name:"Black"},{id:"#9B6DD7",name:"Violet"},{id:"#38bdf8",name:"Ice Blue"}];
  const EYE_SHAPES=[{id:"round",name:"Round"},{id:"almond",name:"Almond"},{id:"wide",name:"Wide"},{id:"narrow",name:"Narrow"}];
  const EXPRESSIONS=[{id:"smile",name:"Smile"},{id:"grin",name:"Big Grin"},{id:"serious",name:"Serious"},{id:"wink",name:"Wink"},{id:"determined",name:"Determined"},{id:"blush",name:"Blushing"}];
  const OUTFITS=[{id:"#D94040",name:"Red Rider",icon:""},{id:"#4A90D9",name:"Blue Jockey",icon:""},{id:"#4A7A3A",name:"Green Rancher",icon:""},{id:"#9B6DD7",name:"Purple Royal",icon:""},{id:"#E85080",name:"Pink Diva",icon:""},{id:"#D4A030",name:"Gold Champion",icon:"TR"},{id:"#5A3E28",name:"Classic Brown",icon:""},{id:"#38bdf8",name:"Sky Blue",icon:"️"},{id:"#B87333",name:"Copper",icon:""},{id:"#1a1018",name:"Midnight Black",icon:""},{id:"#f5ead0",name:"Cream Elegant",icon:""},{id:"#22c55e",name:"Spring Green",icon:"GD"}];
  const BOOT_STYLES=[{id:"brown",name:"Classic Brown",color:"#4a3c28"},{id:"black",name:"Black Boots",color:"#1a1018"},{id:"red",name:"Red Boots",color:"#D94040"},{id:"tan",name:"Tan Leather",color:"#B89060"},{id:"white",name:"White Boots",color:"#E8E0D0"},{id:"pink",name:"Pink Boots",color:"#E85080"}];
  const HATS=[{id:"none",name:"None"},{id:"cowboy",name:"Cowboy Hat"},{id:"cap",name:"Riding Cap"},{id:"helmet",name:"Riding Helmet"},{id:"ribbon",name:"Ribbon"},{id:"bow",name:"Hair Bow"},{id:"tiara",name:"Tiara"},{id:"glasses",name:"Glasses"},{id:"sunglasses",name:"Sunglasses"},{id:"beret",name:"Beret"},{id:"backwards_cap",name:"Backwards Cap"},{id:"top_hat",name:"Top Hat"},{id:"headband",name:"Headband"},{id:"flower_crown",name:"Flower Crown"},{id:"bandana",name:"Bandana"}];
  const[playerAvatar,setPlayerAvatar]=useState({hair:"ponytail",hairColor:"#3B2F20",skin:"#FFDAB9",outfit:"#B8860B",hat:"cowboy",eyes:"#3B2F20",eyeShape:"round",expression:"smile",boots:"brown",name:"Rider"});
  const[avatarTab,setAvatarTab]=useState("face");
  const[luckyEvent,setLuckyEvent]=useState(null);const[dailyBonusClaimed,setDailyBonusClaimed]=useState(false);const[loginStreak,setLoginStreak]=useState(1);const[lastLoginDate,setLastLoginDate]=useState(null);
  const[charmedClovers,setCharmedClovers]=useState(0);
  const triggerLucky=useCallback(()=>{
    const events=[{text:"A rainbow appeared over your ranch! +200 coins!",coins:200,gems:0,sp:10},
      {text:"Your horse found a four-leaf clover! +50 gems!",coins:0,gems:50,sp:20},
      {text:"A shooting star! Make a wish! +500 coins!",coins:500,gems:0,sp:25},
      {text:"A traveling merchant left you a gift! +100 coins +10 gems!",coins:100,gems:10,sp:5},
      {text:"A rare butterfly landed on your horse! +15 SP!",coins:0,gems:0,sp:15},
      {text:"Your horse did a happy dance! +300 coins!",coins:300,gems:0,sp:10},
      {text:"Mystery gift from a friend! +30 gems!",coins:0,gems:30,sp:10},
      {text:"A fan recognized you! +150 coins +5 gems!",coins:150,gems:5,sp:8}];
    const e=pick(events);setLuckyEvent(e);setCoins(c=>c+e.coins);setGems(g=>g+e.gems);setStarPoints(p=>p+e.sp);
    setTimeout(()=>setLuckyEvent(null),4000);
  },[]);
  const[starPoints,setStarPoints]=useState(0);const[globalNPCs,setGlobalNPCs]=useState([]);const[claimedRewards,setClaimedRewards]=useState([]);
  const starPointsRef=useRef(0);starPointsRef.current=starPoints;
  const[autoSave,setAutoSave]=useState(true);const[selectedEvent,setSelectedEvent]=useState(null);const[eventHorse,setEventHorse]=useState(null);
  const[horseSearch,setHorseSearch]=useState("");const[stableSort,setStableSort]=useState("rarity");
  const[groomGame,setGroomGame]=useState(null);const[treasureState,setTreasureState]=useState(null);
  const[showMainMenu,setShowMainMenu]=useState(true);
  const[musicPlaying,setMusicPlaying]=useState(false);
  const[musicVolume,setMusicVolume]=useState(70);
  const[musicStarted,setMusicStarted]=useState(false);
  const[showTutorial,setShowTutorial]=useState(false);const[tutorialStep,setTutorialStep]=useState(0);
  const[isNewPlayer,setIsNewPlayer]=useState(false);const[confirmReset,setConfirmReset]=useState(false);const[dailyReward,setDailyReward]=useState(null);const[shopTab,setShopTab]=useState("gems");const[purchaseModal,setPurchaseModal]=useState(null);
  const[preferences,setPreferences]=useState({animations:true,soundEffects:true,notifications:true,compactUI:false,darkMode:false,showTips:true,fontSize:"normal",horseNicknames:true,autoFeed:false,confirmSummons:true});

  // === FUN FEATURES STATE ===
  const[miniGameActive,setMiniGameActive]=useState(null);
  const[miniGameScore,setMiniGameScore]=useState(0);
  const[miniGameTimer,setMiniGameTimer]=useState(0);
  const[miniGameData,setMiniGameData]=useState({});
  const[trickBook,setTrickBook]=useState({});// {horseId: ["bow","rear",...]}
  const[trickTraining,setTrickTraining]=useState(null);
  const[trickProgress,setTrickProgress]=useState(0);
  const[wheelSpin,setWheelSpin]=useState(false);
  const[wheelResult,setWheelResult]=useState(null);
  const[lastWheelSpin,setLastWheelSpin]=useState(0);
  const[horseJournal,setHorseJournal]=useState([]);
  const[achievements,setAchievements]=useState([]);
  const[achievementPopup,setAchievementPopup]=useState(null);
  const[fortuneCookie,setFortuneCookie]=useState(null);
  const[lastFortune,setLastFortune]=useState(0);
  const[horseLetters,setHorseLetters]=useState([]);
  const[scrapbook,setScrapbook]=useState([]);
  const[dreamJournal,setDreamJournal]=useState([]);
  const[funTab,setFunTab]=useState("games");
  const[relaxMode,setRelaxMode]=useState(null);
  const[breathPhase,setBreathPhase]=useState("idle");
  const[breathCount,setBreathCount]=useState(0);
  const[breathTimer,setBreathTimer]=useState(0);
  const[meditationTimer,setMeditationTimer]=useState(0);
  const[meditationActive,setMeditationActive]=useState(false);
  const updatePref=useCallback((key,val)=>setPreferences(p=>({...p,[key]:val})),[]);
  const[customizeHorse,setCustomizeHorse]=useState(null);const[customizeTab,setCustomizeTab]=useState("coat");
  const[foodInventory,setFoodInventory]=useState({apple:5,carrot:5,turnip:3,sugar:2,oat:3,spinach:2,berry:2,pumpkin:1});
  const[ranchBuildings,setRanchBuildings]=useState([]);const[pets,setPets]=useState([]);
  const[dailyProgress,setDailyProgress]=useState({feeds:0,grooms:0,competes:0,forages:0,lastReset:Date.now()});
  const[storyChapter,setStoryChapter]=useState(1);const[playerTitle,setPlayerTitle]=useState("Newcomer");
  const[riderLevel,setRiderLevel]=useState(1);const[riderXP,setRiderXP]=useState(0);
  const riderXPRef=useRef(0);riderXPRef.current=riderXP;
  const riderXPNeeded=(lvl)=>Math.round(100*Math.pow(lvl,1.4));
  const[storyMissions,setStoryMissions]=useState({snowdrop:0,champion:0,lostfoal:0});
  const[showMoreMenu,setShowMoreMenu]=useState(false);
  const[lbTab,setLbTab]=useState("clubs");
  const[editingTitle,setEditingTitle]=useState(false);const[customTitleInput,setCustomTitleInput]=useState("");
  const[photoComp,setPhotoComp]=useState(null);const[photoVoted,setPhotoVoted]=useState({});
  const[photoSubmitHorse,setPhotoSubmitHorse]=useState(null);const[photoCaption,setPhotoCaption]=useState("");
  const CUSTOM_TITLES=["Newcomer","Stable Hand","Trail Blazer","Horse Whisperer","Champion Rider","Legendary Breeder","Dragon Master","Ranch Royalty","Willowmere Legend","Ranch Legend","Speed Demon","Gallop Queen","Hay Bale Hero","Carrot Connoisseur","Mane Attraction","Saddle Up!","Neigh Sayer","Hoof Hearted","Whinny Winner","Pasture Prime"];
  const [npcClubSPOffsets,setNpcClubSPOffsets]=useState({});
  const NPC_CLUB_RANKINGS=useMemo(()=>{
    const top8=[
      {name:"Thunder Hooves Elite",emblem:"#D4A030",members:28,totalSP:8420,wins:340,tier:"diamond",motto:"Ride or die",icon:""},
      {name:"Starlight Alpha",emblem:"#9B6DD7",members:25,totalSP:7100,wins:280,tier:"platinum",motto:"Shine bright",icon:"MB"},
      {name:"Iron Riders Prime",emblem:"#D94040",members:22,totalSP:6800,wins:310,tier:"platinum",motto:"Forge ahead",icon:"️"},
      {name:"Moonbeam United",emblem:"#4A90D9",members:20,totalSP:5500,wins:220,tier:"gold",motto:"To the moon",icon:""},
      {name:"Wild Mustangs Beta",emblem:"#B8860B",members:18,totalSP:4200,wins:180,tier:"gold",motto:"Run free",icon:""},
      {name:"Crystal Mane Prime",emblem:"#E85080",members:24,totalSP:3800,wins:150,tier:"silver",motto:"Beauty & power",icon:"IS"},
      {name:"Shadow Colt Alpha",emblem:"#5A3E28",members:15,totalSP:2900,wins:120,tier:"silver",motto:"Silent but deadly",icon:""},
      {name:"Blazing Saddles",emblem:"#B87333",members:12,totalSP:2100,wins:90,tier:"bronze",motto:"Yeehaw!",icon:"Bd"},
    ];
    const extraNames=["Galloping Ghosts","Mane Attraction","Hoof & Heart","Saddle Squad","Willowmere Elites","Trail Blazers","Golden Bridle","Crimson Colts","Lunar Riders","Frost Mane","Storm Chasers","Pinto Pack","Night Riders","Ember Hooves","Sapphire Stables","Mystic Mares","Desert Wind","Alpine Ascent","Coastal Riders","Royal Rein","Silver Stirrups","Bronze Brigade","Cedar Stables","Dusty Trails","Eagle Ridge","Fern Valley","Granite Peak","Harbor View","Ivy Lane","Jade Meadow","Kestrel Farm","Lark Hill","Maple Creek","Northwind","Oak Hollow","Pine Ridge","Quartz Run","Pinecrest Rise","Sunstone","Timber Trail","Unity Ranch","Vista Point","Willow Brook","Zephyr Field","Aurora Stable","Bison Pass","Canyon Run","Dawn Patrol","Eclipse Team","Fox Run","Ghost Pine","Highland","Ice Mane","Juniper","Karma Corral","Lucky Star","Mesa Verde","Nova Rise","Onyx Herd","Prairie Fire","Quicksilver","Rainbow Run","Sage Brush","Tornado","Umber Hills","Viper Ridge","Westwind","Xanadu","Yarrow Farm","Zenith Club","Alpha Run","Brave Heart","Cloud Nine","Diamond Dust","Echo Valley","Flash Point","Gold Rush","Hawk Eye","Iron Will","Jet Stream","King Pin","Lion Heart","Maverick","Noble Steed","Outlaw","Pegasus Wing","Quest Club","Rebel Riders","Steel Heart","Tiger Lily"];
    const icons=["H","U","R","J","Z","F","D","S","G","K","X","W","B","E","N","T","P","M"];
    const emblems=["#D4A030","#9B6DD7","#D94040","#4A90D9","#B8860B","#E85080","#5A3E28","#B87333","#38bdf8","#22c55e","#6366f1","#f59e0b"];
    const extras=extraNames.slice(0,92).map((n,i)=>{
      const sp=Math.max(100,2000-i*20+((i*37+13)%150));
      const t=sp>6000?"diamond":sp>4000?"platinum":sp>2500?"gold":sp>1500?"silver":"bronze";
      return{name:n,emblem:emblems[i%emblems.length],members:5+((i*7+3)%25),totalSP:sp,wins:Math.floor(sp/25),tier:t,motto:pick(["We ride!","Born to gallop","Together strong","Never quit","Hooves up!","Full speed"]),icon:icons[i%icons.length]};
    });
    return [...top8,...extras].map((c,i)=>({...c,totalSP:c.totalSP+(npcClubSPOffsets[i]||0)}));
  },[npcClubSPOffsets]);
  // Weekly reset timer: Monday 5:00 PM Central Time (UTC-6)
  const getNextReset=()=>{const now=new Date();const ct=new Date(now.toLocaleString("en-US",{timeZone:"America/Chicago"}));const day=ct.getDay();const daysUntilMon=day===0?1:day===1?(ct.getHours()>=17?7:0):(8-day);const next=new Date(ct);next.setDate(ct.getDate()+daysUntilMon);next.setHours(17,0,0,0);return next;};
  const[resetCountdown,setResetCountdown]=useState("");
  useEffect(()=>{const iv=setInterval(()=>{const now=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Chicago"}));const next=getNextReset();const diff=next.getTime()-now.getTime();if(diff<=0){setResetCountdown("Resetting...");return;}const d=Math.floor(diff/86400000);const h=Math.floor((diff%86400000)/3600000);const m=Math.floor((diff%3600000)/60000);const sec=Math.floor((diff%60000)/1000);setResetCountdown(d>0?`${d}d ${h}h ${m}m`:`${h}h ${m}m ${sec}s`);},1000);return()=>clearInterval(iv);},[]);
  // Build dynamic rankings including player's club
  const PHOTO_ENTRIES=useRef([
    {id:"p1",horseName:"Midnight Storm",breed:"Friesian",rarity:"legendary",owner:"Black Beauty",caption:"Sunset ride through Pinecrest ",votes:150+randInt(0,200),emoji:"sp",coat:{base:"#1a1a2e",mane:"#0a0a14",marking:"none",markColor:"#fff"}},
    {id:"p2",horseName:"Golden Arrow",breed:"Akhal-Teke",rarity:"elite",owner:"Shadowfax",caption:"First place at Grand Prix!!! ",votes:100+randInt(0,200),emoji:"fi",coat:{base:"#c8960a",mane:"#8B6840",marking:"none",markColor:"#fff"}},
    {id:"p3",horseName:"Cherry Blossom",breed:"Arabian",rarity:"rare",owner:"Zenyatta",caption:"She's literally perfect I'm crying ",votes:200+randInt(0,200),emoji:"ht",coat:{base:"#e8a0a0",mane:"#c86080",marking:"blaze",markColor:"#fff"}},
    {id:"p4",horseName:"Thunderclap",breed:"Thoroughbred",rarity:"legendary",owner:"Spirit",caption:"LOOK AT THIS ABSOLUTE UNIT ",votes:100+randInt(0,200),emoji:"lt",coat:{base:"#2a2a3e",mane:"#4a4a6e",marking:"star",markColor:"#e8e0d0"}},
    {id:"p5",horseName:"Velvet Dream",breed:"Andalusian",rarity:"mythic",owner:"Winx",caption:"98.7% grooming score. My pride and joy. ",votes:250+randInt(0,250),emoji:"pf",coat:{base:"#f5ead0",mane:"#d4c0a0",marking:"dapple",markColor:"#e8d8b0"}},
    {id:"p6",horseName:"Rusty",breed:"Quarter Horse",rarity:"common",owner:"Frankel",caption:"my first horse!! is he good?? ",votes:50+randInt(0,200),emoji:"nb",coat:{base:"#a06830",mane:"#5a3818",marking:"stripe",markColor:"#f5e8d0"}},
    {id:"p7",horseName:"Old Faithful",breed:"Clydesdale",rarity:"elite",owner:"War Admiral",caption:"30 seasons together. Best partner I've ever had. ",votes:150+randInt(0,200),emoji:"lv",coat:{base:"#6b4a30",mane:"#3b2a18",marking:"socks",markColor:"#f5ead0"},horseAccessory:"leg_wraps"},
    {id:"p8",horseName:"Pixel",breed:"Paint",rarity:"rare",owner:"Cigar",caption:"she photobombed my selfie and honestly? icon. ",votes:200+randInt(0,200),emoji:"lol",coat:{base:"#f5ead0",mane:"#1a1018",marking:"tobiano",markColor:"#a06830"}},
    {id:"p9",horseName:"Stardust Empress",breed:"Lipizzaner",rarity:"mythic",owner:"Ruffian",caption:"Yes she's real. Yes I'm better than you. ",votes:180+randInt(0,200),emoji:"sa",coat:{base:"#f0ebe0",mane:"#d0c8b8",marking:"none",markColor:"#fff"},horseAccessory:"crown",maneStyle:"flowing"},
    {id:"p10",horseName:"Wildfire",breed:"Mustang",rarity:"legendary",owner:"Seabiscuit",caption:"Found him napping in a field of flowers ",votes:120+randInt(0,200),emoji:"fl",coat:{base:"#c84020",mane:"#8a2010",marking:"blaze",markColor:"#f5e8d0"},horseAccessory:"flower_wreath"},
  ]).current;
  const[ranchBeauty,setRanchBeauty]=useState(0);const[weeklyEvent,setWeeklyEvent]=useState(null);
  const[foals,setFoals]=useState([]);
  const[season,setSeason]=useState(SEASONS[Math.floor(new Date().getMonth()/3)]);
  const[careHorse,setCareHorse]=useState(null);const[careTab,setCareTab]=useState("feed");
  const clubPerk=playerClub?.perk||null;
  const[activeDragon,setActiveDragon]=useState(null);// Dragon used for breeding/competing boost
  const keysPressed=useRef(new Set());const notifTimeout=useRef(null);const saveTimeout=useRef(null);const saveDebounce=useRef(null);const saveCount=useRef(0);

  const totalWins=horses.reduce((s,h)=>s+h.wins,0);
  const myClubSP=playerClub?(starPoints+Math.max(0,(playerClub.members-1))*150):0;
  const myClubTier=myClubSP>=7000?"diamond":myClubSP>=5000?"platinum":myClubSP>=3000?"gold":myClubSP>=1500?"silver":"bronze";
  const CLUB_RANKINGS=playerClub?
    [...NPC_CLUB_RANKINGS,{name:playerClub.name,emblem:playerClub.emblem,members:playerClub.members,totalSP:myClubSP,wins:totalWins,tier:myClubTier,motto:playerClub.motto||"We ride together!",icon:playerClub.icon||"",isPlayer:true}].sort((a,b)=>b.totalSP-a.totalSP)
    :NPC_CLUB_RANKINGS;

  // SAVE/LOAD
  useEffect(()=>{(async()=>{let sd=null;
    // Try window.storage first
    if(window.storage&&typeof window.storage.get==="function"){
      for(const k of["starbound-save","starbound-backup"]){try{const d=await window.storage.get(k);if(d?.value){const p=JSON.parse(d.value);if(p?.horses?.length){sd=p;break;}}}catch{}}
    }
    // Fallback: localStorage
    if(!sd){try{const raw=localStorage.getItem("starbound-save");if(raw){const p=JSON.parse(raw);if(p?.horses?.length)sd=p;}}catch{}}
    if(sd){setHorses(sd.horses||[]);if(sd.coins!=null)setCoins(sd.coins);if(sd.gems!=null)setGems(sd.gems);if(sd.silverKeys!=null)setSilverKeys(sd.silverKeys);if(sd.dragonEssences!=null)setDragonEssences(sd.dragonEssences);
      if(sd.vipLevel!=null)setVipLevel(sd.vipLevel);if(sd.pegasusUnlocked!=null)setPegasusUnlocked(sd.pegasusUnlocked);if(sd.hardcoreMode!=null)setHardcoreMode(sd.hardcoreMode);if(sd.pegasusLost!=null)setPegasusLost(sd.pegasusLost);
      if(sd.pityCounter!=null)setPityCounter(sd.pityCounter);if(sd.pityLegendary!=null)setPityLegendary(sd.pityLegendary);
      // Always use new quest structure (override old saves)
      const newQuests=[{name:"Win 1 Competition",progress:0,target:1,done:false},{name:"Breed 2 Horses",progress:0,target:2,done:false},{name:"Reach Bond Level 50",progress:0,target:1,done:false},{name:"Own 3 Horses",progress:0,target:3,done:false},{name:"Earn 500 Coins",progress:0,target:1,done:false}];
      if(sd.celestialQuests){
        // Preserve done status if quest names match
        const cq=sd.celestialQuests;
        newQuests.forEach((nq,i)=>{if(cq[i]&&cq[i].name===nq.name){nq.progress=cq[i].progress;nq.done=cq[i].done;}});
      }
      setCelestialQuests(newQuests);
      if(sd.salesLog)setSalesLog(sd.salesLog);if(sd.tackInventory)setTackInventory(sd.tackInventory);if(sd.tackEquipped)setTackEquipped(sd.tackEquipped);
      if(sd.dragons)setDragons(sd.dragons);if(sd.dragonShards)setDragonShards(sd.dragonShards);
      if(sd.currentRegion)setCurrentRegion(sd.currentRegion);if(sd.unlockedRegions)setUnlockedRegions(sd.unlockedRegions);
      if(sd.dragonPity!=null)setDragonPity(sd.dragonPity);if(sd.dragonPityTrue!=null)setDragonPityTrue(sd.dragonPityTrue);
      if(sd.playerClub)setPlayerClub(sd.playerClub);if(sd.starPoints!=null)setStarPoints(sd.starPoints);if(sd.foodInventory)setFoodInventory(sd.foodInventory);
      if(sd.ranchBuildings)setRanchBuildings(sd.ranchBuildings);if(sd.pets)setPets(sd.pets);
      if(sd.dailyProgress)setDailyProgress(sd.dailyProgress);if(sd.storyChapter)setStoryChapter(sd.storyChapter);if(sd.storyMissions)setStoryMissions(sd.storyMissions);
      if(sd.playerTitle)setPlayerTitle(sd.playerTitle);if(sd.riderLevel)setRiderLevel(sd.riderLevel);if(sd.riderXP!=null)setRiderXP(sd.riderXP);if(sd.ranchBeauty!=null)setRanchBeauty(sd.ranchBeauty);if(sd.foals)setFoals(sd.foals);if(sd.claimedRewards)setClaimedRewards(sd.claimedRewards);if(sd.globalNPCs)setGlobalNPCs(sd.globalNPCs);if(sd.season)setSeason(sd.season);if(sd.autoSave!=null)setAutoSave(sd.autoSave);
      if(sd.playerAvatar)setPlayerAvatar(sd.playerAvatar);
      if(sd.friends)setFriends(sd.friends);
      if(sd.friendRequests)setFriendRequests(sd.friendRequests);
      if(sd.dmHistory)setDmHistory(sd.dmHistory);
      if(sd.clubTreasury!=null)setClubTreasury(sd.clubTreasury);
      if(sd.clubChallengeProgress)setClubChallengeProgress(sd.clubChallengeProgress);if(sd.clubChallengeClaims)setClubChallengeClaims(sd.clubChallengeClaims);
      if(sd.loginStreak!=null)setLoginStreak(sd.loginStreak);
      if(sd.lastLoginDate)setLastLoginDate(sd.lastLoginDate);
      if(sd.photoComp)setPhotoComp(sd.photoComp);
      if(sd.photoVoted)setPhotoVoted(sd.photoVoted);
      if(sd.dailyBonusClaimed!=null)setDailyBonusClaimed(sd.dailyBonusClaimed);
      if(sd.weeklyEvent)setWeeklyEvent(sd.weeklyEvent);
      if(sd.clubBoss)setClubBoss(sd.clubBoss);
      if(sd.clubBossHP!=null)setClubBossHP(sd.clubBossHP);
      if(sd.charmedClovers!=null)setCharmedClovers(sd.charmedClovers);
      if(sd.preferences)setPreferences(p=>({...p,...sd.preferences}));
      if(sd.activeDragonId&&sd.dragons){const ad=sd.dragons.find(d=>d.id===sd.activeDragonId);if(ad)setActiveDragon(ad);}
    }else{const st=[generateHorse("common","Stardust"),generateHorse("common","Moonbeam"),generateHorse("rare","Silverwind")];st.forEach(h=>{h.source="starter";h.bond=20;});setHorses(st);setIsNewPlayer(true);}
    setAvailableClubs(Array.from({length:6},()=>generateClub()));
    // Club boss battle
    const bossNames=["Shadow Stallion","Iron Hooves","Storm Charger","The Dark Mare","Nightmare","Thunder Beast","Ghost Rider","Wild Fury"];
    setClubBoss({name:pick(bossNames),maxHP:1000,reward:{coins:5000,gems:100,sp:200}});setClubBossHP(1000);
    // Club NPC chat
    const npcMsgs=[
      {name:"Black Beauty",msg:"*dramatically enters chat* Hello darlings"},
      {name:"Spirit",msg:"WHO'S READY TO RACE I HAD 4 SUGAR CUBES AND IM ZOOMING 🤪"},
      {name:"Seabiscuit",msg:"guys my horse fell asleep on me. literally on me. I can't move. send help 😴"},
      {name:"Ruffian",msg:"Just saw someone race with a level 2 horse in Grand Prix. Iconic. "},
      {name:"Zenyatta",msg:"Good morning everyone!! You're all beautiful and your horses are beautiful!!"},
      {name:"Cigar",msg:"me: I should save my gems. also me: ooh shiny summon button "},
      {name:"Secretariat",msg:"Interesting weather patterns today. Should affect racing times by approximately 3.2%... 🧐"},
      {name:"Phar Lap",msg:"I have 47 extra apples if anyone's horse is hungry! Seriously please take some 🍎"},
      {name:"War Admiral",msg:"I remember when the boss had 500 HP. Kids these days have it easy "},
      {name:"Winx",msg:"My stable is organized by coat color then rarity then name. Yes I have a spreadsheet. "},
      {name:"Frankel",msg:"wait how do I get to Dusthaven?? I've been walking in circles for 20 min "},
    ];
    setClubChat(npcMsgs.map(m=>({id:uid(),...m,time:Date.now()-randInt(60000,3600000)})));
    setClubActivityLog(Array.from({length:6},()=>({id:uid(),text:pick(["completed a race","bred a new horse","donated to treasury","dealt 50 boss damage","reached Gold tier","foraged rare items","leveled up a horse"]),name:pick(BOT_NAMES),time:Date.now()-randInt(60000,7200000)})));
    // Social feed with personality-driven posts
    setSocialFeed(NPC_PERSONAS.map(n=>{
      const posts={competitive:["Just beat my PB by 3 seconds 💪 who wants to race?","If your horse isn't top 10, are you even trying?","Training montage happening rn 🔥🔥","New personal record in Cross Country!! Can't stop won't stop","Been grinding show jumping all day. Gold ribbon streak: 12","If you're not waking up at 5am to train are you even serious","Just calculated my win rate and honestly? Elite 📊","My horse and I are built DIFFERENT 💪","Entered the Grand Championship qualifiers LET'S GO","Friendly reminder: I'm still undefeated in Goldfields ","Training in the rain because CHAMPIONS don't take days off","Someone try to beat my Cloverdale XC time. I dare you.","My new horse just set the course record on first try ","Currently on a 20-race win streak and I'm NOT stopping"],
        chill:["My horse and I just vibed at the lake for 2 hours. 10/10 recommend","Found the PERFECT spot for a nap in Pinecrest 😴","Life hack: feed your horse apples and just... exist","Trail ride through the forest today. No destination. Just peace 🌿","My horse fell asleep with her head on my lap. I live here now","Spent the whole day decorating my ranch instead of racing. Zero regrets","Hot cocoa, hay barn, rain sounds. Perfect afternoon","Went for a sunset ride through Cloverdale. Sometimes you just gotta breathe","My horse and I found a secret meadow. Not telling where 😌","Just spent an hour brushing my horse. We're both zen now","The Pinecrest Woods at dawn hits different. No thoughts, just hoofbeats","Ranch life > competition life honestly","Accidentally fell asleep in the stable again lol 5 stars would recommend"],
        dramatic:["I just... I can't even... my horse LOOKED at me today and I cried 😭✨","The sunset over Cloverdale has me SHOOK","Nobody understands the bond between a rider and their horse like we do","My horse nuzzled me after our race and I am EMOTIONALLY DESTROYED 😭","The WAY the morning light hits the stable... it's CINEMA","I lost a race today and my horse comforted ME. I don't deserve this angel","Wrote a letter to my horse. She can't read it but IT'S THE THOUGHT","The bond between us is written in the STARS. Literally trembling rn","When my horse whinnied at me today I felt it in my SOUL 💫","Revisited where I first met my horse. The MEMORIES. I am UNDONE.","Just watched someone bond with their first horse and now I'm a PUDDLE","If you don't cry during sunset rides you have no SOUL","The music in Stormridge made me feel things I cannot DESCRIBE 😭✨"],
        wild:["ACCIDENTALLY entered a race backwards and STILL got 3rd 🤪","I taught my horse to jump over fences!! ...she jumped over the WRONG fence","YOLO'd all my coins on summons NO REGRETS","MY HORSE JUST YEETED ME INTO A LAKE LMAOOOO ","Tried to do a backflip off my horse. Hospital update coming soon","I'm speedrunning every region SIMULTANEOUSLY who's with me??","Just discovered you can stack 3 horses. WHY? WHO CARES LET'S GO","My horse ran through the marketplace and knocked over 6 carts I'M SORRY","Entered a race with no tack equipped. Chaos builds hit different","Bet my entire gem stash on one summon and got a LEGENDARY let's GOOOO","Fed my horse 47 sugar cubes. She's VIBRATING. This was a mistake 🤪","Challenged 5 people to races at the same time. Pray for me.","TAUGHT MY HORSE TO OPEN THE STABLE DOOR this is either genius or disaster"],
        wise:["Remember: every champion was once a beginner 🌱","The best investment is always in your horse's happiness","Consistency beats talent when talent doesn't work hard","The path to the Grand Championship isn't a sprint — it's a marathon","A horse that trusts you will give you everything. Earn that trust first.","I've studied 200 race patterns. The common thread? Bond level.","The Willowmere elders say: 'Care for the horse, and the ribbon will follow'","Notice how the best riders aren't the ones with the rarest horses...","Three things matter: bond, preparation, and patience. In that order.","Don't chase ribbons. Chase growth. The ribbons will follow. 🌿","Every breed has hidden strengths. The wise rider studies them all.","The difference between good and great? Attention to the small details.","In 500 races I've learned more from my 50 losses than my 450 wins."],
        supportive:["Shoutout to everyone who lost a race today — you're still amazing!!","OMG your horse is SO cute I literally can't 😍","Sending good vibes to everyone grinding today!!","Hey YOU reading this — your horse loves you and so do I!! ","Just want everyone to know that bronze ribbons are STILL ribbons!! 🥉✨","Made cookies for the whole club because you ALL deserve it","Doesn't matter if your horse is common or mythic THEY'RE ALL PRECIOUS","Spent my whole day helping newbies and honestly? Best day ever 🥹","Your ranch doesn't need to be perfect — it just needs to be YOURS","I am PERSONALLY proud of every single one of you today","New players: it gets easier I PROMISE and we're all here for you!!","Shoutout to the person who came last in the race but still finished","Everyone's journey is different and THAT'S what makes Willowmere beautiful"],
        sarcastic:["Oh cool another 'tips for beginners' post, exactly what we needed ","My horse's mood is 100% and honestly same energy as never","Wow I LOVE when my horse decides to stop mid-race. Great. Love that for me","Another day, another person asking if dragons are real. Groundbreaking.","Got a common from a legendary banner. The RNG gods really said 'no' ","My ranch is 'rustic.' That's the polite word for 'I'm broke'","Oh you got a rare horse? Amazing. Revolutionary. Never been done before.","Love how the game said 'would you like to try again' after I lost. Savage.","Watching people brag about their mythic horses while I have 12 commons ","Some of you have never lost 5 races in a row and it shows","'Just have fun!' say the people with 5 legendary horses. Sure. Fun.","My horse gave me a look today that said 'you're embarrassing me' and honestly? Fair","Wow I love spending 200 gems and getting a horse I already have. Magical experience"],
        helpful:["PSA: Spinach gives +1 stamina! Farm Pinecrest Woods for it 🌿","If anyone needs oats I have literally 200, just ask","Pro tip: groom before racing for a mood boost!","GUIDE: Best food for each stat — Spinach (stamina), Pumpkin (agility), Berries (bond)!","Don't forget to check the Charm Exchange if you have duplicate breeds!!","Hot tip: bond level 30 unlocks mane customization for free","For new riders: always do your daily quests, the rewards add up FAST","If you're stuck in Cloverdale: focus on stamina training, XC is easier to gold","The weekly events reset Monday 5PM CT — plan your runs accordingly!","Breeding tip: higher rarity parents = better chance at rare foals","PSA: You can forage MULTIPLE times per day and it gives Star Points now!","Club bonuses stack with bond bonuses. Join a club ASAP!!","Unpopular opinion: Barrel Racing in Dusthaven is the best event for coins","Ranch beauty actually matters — it affects daily quest rewards!"],
        memer:["my horse when I forget to feed her: 😐 my horse when I give her a sugar cube: 🥰","nobody: ... my horse at 3am: *requires grooming*","skill issue tbh ","me: 'I'll just do one more race' *3 hours later*","POV: you spent all your gems and got a common 🤡","my 3 common horses watching me summon another common: 👁️👄👁️","this game really said 'you WILL get emotionally attached to pixels'","'I'm not addicted to this game' I say while setting my 4am alarm to forage","my horse: *does literally anything* me: THATS MY BABY 😭","when someone asks why I have 47 apples in my inventory: it's complicated","the way I gasped when I got my first rare horse. embarrassing behavior","me explaining the breed mastery system to my non-gamer friends: 🧵1/47","my horse looking at my empty coin purse like: 'we're not eating tonight huh'","just got a duplicate horse and the clovers feel like a participation trophy "],
        perfectionist:["Achieved 100% bond with ALL my horses. Yes I'm bragging. Yes I deserve it ","Why is my grooming score 99.2%?? Which pixel did I miss??","Organized my stable alphabetically AND by rarity. You're welcome","My feeding schedule is optimized to the SECOND. Deviation is not tolerated.","Ranked every horse by 14 different statistical categories. Spreadsheet linked below.","The asymmetry in my ranch layout was keeping me up at night. Fixed it. 3am.","If your tack doesn't match your horse's coat color, what are you even doing??","Just did a complete audit of my Star Points income. Found a 2% inefficiency. Unacceptable.","I've color-coded my stable by breed, rarity, AND stat specialty","My daily routine: wake up, groom ALL horses, feed in optimal order, THEN race","Noticed my XC time was 0.3s slower today. Retraining from scratch.","Every. Single. Decoration. On my ranch. Is placed with mathematical precision.","Created a tier list of all foods ranked by efficiency per coin. You're welcome."],
        newbie:["guys how do you get gems?? I keep running out ","IS THAT A DRAGON?! THERE ARE DRAGONS?!","I just discovered you can braid manes and my life is changed forever","HOW DO I GET TO REDWOOD FOREST help I'm lost in Cloverdale","guys my horse is hungry and I don't have food WHAT DO I DO 😭","I just found out bonds go up to 100?? I'm at like 12...","Wait you can JOIN CLUBS?? How long has that been there","Just realized I should have been feeding my horse this whole time oops","Everyone's horses are so beautiful and mine looks like he just woke up from a nap ","I pressed the wrong button and accidentally entered a race. I came last. Obviously.","Can someone explain the Grand Championship because I am LOST","I've been playing for a week and I just realized there are 5 REGIONS","Why does everyone have cool titles and I'm still 'Newcomer' ","Wait... you can BREED horses?? THIS CHANGES EVERYTHING"],
        veteran:["Back when I started, we didn't even have the Dusthaven region...","500 wins. Still get butterflies before every race. ","The new players are so wholesome it makes this old rider smile","Been riding in Willowmere since the beginning. Wouldn't trade it for anything.","Remember the great server reset of '24? That forged real champions.","My original starter horse, level 1 common? Still in my first stable slot. Always.","To the new riders: the grind is real but the friendships are realer 🫡","I've seen metas come and go. Bond and heart never go out of style.","Watching someone enter their first race reminds me why I fell in love with this game","600 races later and Cloverdale still feels like home","Advice from an old-timer: don't sell your first horse. You'll understand later.","Willowmere has changed so much but the feeling of a perfect race? Never changes.","Year one player here. Every new rider keeps this world alive. Welcome, all of you. "]
      };
      return{id:uid(),npc:n,text:pick(posts[n.personality]||posts.chill),likes:randInt(3,85),comments:randInt(0,12),time:Date.now()-randInt(300000,14400000)};
    }).sort((a,b)=>b.time-a.time));
    setWeeklyEvent(pick(WEEKLY_EVENTS));
    setGlobalNPCs(GLOBAL_NPC_RIDERS.map((n,i)=>({...n,stars:i<3?randInt(6000,12000):i<8?randInt(2500,6000):i<15?randInt(800,2500):randInt(150,900),wins:i<3?randInt(150,400):i<8?randInt(60,180):randInt(5,70),trend:pick(["up","up","up","up","up","down","stable"]),lastChange:0})));
    setClubWarRivals([
      {name:"Thunder Hooves",icon:"⚡",points:randInt(800,1400),color:"#D4A030"},
      {name:"Moonlit Riders",icon:"🌙",points:randInt(600,1200),color:"#9B6DD7"},
      {name:"Wildfire Stables",icon:"🔥",points:randInt(500,1000),color:"#E8804A"},
      {name:"Azure Gallop",icon:"💧",points:randInt(400,900),color:"#4A90D9"},
    ]);
    setLoaded(true);
      // Daily login streak logic - detect new day
      setTimeout(()=>{
        const today=new Date().toDateString();
        const savedDate=sd?.lastLoginDate||null;
        let streak=sd?.loginStreak||1;
        let alreadyClaimed=sd?.dailyBonusClaimed||false;

        if(savedDate&&savedDate!==today){
          // It's a new day! Check if consecutive
          const lastDate=new Date(savedDate);
          const now=new Date();
          const diffMs=now.getTime()-lastDate.getTime();
          const diffDays=Math.floor(diffMs/(1000*60*60*24));
          if(diffDays===1){
            // Consecutive day - increment streak
            streak=Math.min(streak+1,999);
          }else if(diffDays>1){
            // Missed days - reset streak
            streak=1;
          }
          setLoginStreak(streak);
          alreadyClaimed=false;
          setDailyBonusClaimed(false);
        }

        setLastLoginDate(today);

        if(!alreadyClaimed){
          const bonuses=[{day:1,coins:500,gems:5},{day:2,coins:800,gems:10},{day:3,coins:1200,gems:20},{day:4,coins:1500,gems:30},{day:5,coins:2500,gems:50},{day:6,coins:3000,gems:75},{day:7,coins:5000,gems:100}];
          const b=bonuses[Math.min(6,(streak-1)%7)];
          const spBonus=streak*5;
          setDailyReward({day:streak,coins:b.coins,gems:b.gems,sp:spBonus});
          setCoins(c=>c+b.coins);setGems(g=>g+b.gems);setStarPoints(p=>p+spBonus);
          setDailyBonusClaimed(true);
        }
      },1500);
    })();},[]);

  const[lastSavedAt,setLastSavedAt]=useState(0);const[saveError,setSaveError]=useState(null);
  const stateRef=useRef({});
  stateRef.current={horses,coins,gems,silverKeys,starPoints,claimedRewards,foodInventory,ranchBuildings,pets,dailyProgress,storyChapter,storyMissions,playerTitle,riderLevel,riderXP,ranchBeauty,foals,dragonEssences,vipLevel,pegasusUnlocked,hardcoreMode,pegasusLost,pityCounter,pityLegendary,celestialQuests,salesLog,tackInventory,tackEquipped,dragons,dragonShards,currentRegion,unlockedRegions,dragonPity,dragonPityTrue,activeDragon,playerClub,autoSave,season,playerAvatar,friends,friendRequests,dmHistory,clubTreasury,clubChallengeProgress,clubChallengeClaims,loginStreak,lastLoginDate,photoComp,photoVoted,dailyBonusClaimed,globalNPCs,weeklyEvent,clubBoss,clubBossHP,charmedClovers,preferences};

  const doSave=useCallback(async()=>{
    const st=stateRef.current;
    const sv={...st,activeDragonId:st.activeDragon?.id||null,savedAt:Date.now()};
    delete sv.activeDragon;
    const json=JSON.stringify(sv);
    let ok=false;
    // Try window.storage
    if(window.storage&&typeof window.storage.set==="function"){
      try{const res=await window.storage.set("starbound-save",json);if(res){ok=true;saveCount.current++;if(saveCount.current%5===0){try{await window.storage.set("starbound-backup",json);}catch{}}}}catch(e){console.error("storage.set failed",e);}
    }
    // Fallback: try localStorage
    if(!ok){try{localStorage.setItem("starbound-save",json);ok=true;}catch(e){console.error("localStorage failed",e);}}
    if(ok){setLastSavedAt(Date.now());setSaveError(null);setSaveIndicator(true);if(saveTimeout.current)clearTimeout(saveTimeout.current);saveTimeout.current=setTimeout(()=>setSaveIndicator(false),1200);
    }else{setSaveError("Save failed! Storage not available.");}
  },[]); // reads from ref, no deps needed

  // Trigger save on any state change
  // Dragons passively regen energy over time (faster with high bond)
  useEffect(()=>{
    if(!loaded)return;
    const iv=setInterval(()=>{
      setDragons(prev=>prev.map(d=>{
        if(d.tier==="shard"||d.energy>=d.maxEnergy)return d;
        const regen=1+Math.floor((d.bond||0)/40); // 1-3 energy per tick depending on bond
        return{...d,energy:Math.min(d.maxEnergy,d.energy+regen)};
      }));
      setActiveDragon(p=>{if(!p||p.tier==="shard"||p.energy>=p.maxEnergy)return p;const regen=1+Math.floor((p.bond||0)/40);return{...p,energy:Math.min(p.maxEnergy,p.energy+regen)};});
    },20000); // every 20 seconds
    return()=>clearInterval(iv);
  },[loaded]);

  // Dedicated faster tick for Club War so rivals visibly climb and chase you
  useEffect(()=>{
    if(!loaded||!playerClub)return;
    const iv=setInterval(()=>{
      setClubWarRivals(prev=>prev.length?prev.map(r=>{
        const myPts=clubWarPointsRef.current;
        let gain=randInt(8,24);
        if(myPts>r.points)gain+=Math.max(6,Math.round((myPts-r.points)*0.03));
        return {...r,points:r.points+gain};
      }):prev);
    },3000);
    return()=>clearInterval(iv);
  },[loaded,playerClub]);

  // Aggressive tick for ALL leaderboards - rivals chase firmly but at a fair pace
  useEffect(()=>{
    if(!loaded)return;
    const iv=setInterval(()=>{
      const playerSP=starPointsRef.current;
      // Rider leaderboard: the top 12 rivals chase the player
      setGlobalNPCs(prev=>{
        if(!prev.length)return prev;
        const sorted=[...prev].sort((a,b)=>b.stars-a.stars);
        return prev.map(n=>{
          const rank=sorted.findIndex(x=>x.name===n.name);
          let change=randInt(3,12); // steady grind
          // Top 12 rivals chase the player - close a modest slice of the gap
          if(rank<12&&playerSP>n.stars)change+=Math.max(10,Math.round((playerSP-n.stars)*0.02));
          const newWins=(n.wins||0)+(Math.random()<0.3?1:0);
          return{...n,stars:Math.max(10,n.stars+change),wins:newWins,lastChange:change};
        });
      });
      // Rival club SP board chases at a fair pace
      setNpcClubSPOffsets(prev=>{
        const next={...prev};
        for(let i=0;i<92;i++){
          const base=2000-i*20;
          const cur=base+(next[i]||0);
          let gain=randInt(2,10);
          if(i<12&&playerSP>cur)gain+=Math.max(8,Math.round((playerSP-cur)*0.0015));
          next[i]=(next[i]||0)+gain;
        }
        return next;
      });
    },6000);
    return()=>clearInterval(iv);
  },[loaded]);

  useEffect(()=>{if(!loaded||!autoSave)return;if(saveDebounce.current)clearTimeout(saveDebounce.current);saveDebounce.current=setTimeout(doSave,500);},[horses,coins,gems,silverKeys,dragonEssences,vipLevel,pegasusUnlocked,hardcoreMode,pityCounter,pityLegendary,celestialQuests,salesLog,tackInventory,tackEquipped,dragons,dragonShards,currentRegion,unlockedRegions,dragonPity,dragonPityTrue,activeDragon,playerClub,autoSave,season,playerAvatar,friends,friendRequests,dmHistory,clubTreasury,clubChallengeProgress,clubChallengeClaims,loginStreak,lastLoginDate,photoComp,photoVoted,dailyBonusClaimed,globalNPCs,weeklyEvent,clubBoss,clubBossHP,starPoints,claimedRewards,foodInventory,ranchBuildings,pets,dailyProgress,storyChapter,playerTitle,ranchBeauty,foals,charmedClovers,preferences,loaded,doSave]);

  // NPC Star Points fluctuation - creates dynamic leaderboard competition
  useEffect(()=>{
    if(!loaded)return;
    const iv=setInterval(()=>{
      setGlobalNPCs(prev=>prev.map(n=>{
        // Steady upward grind on top of the aggressive chase tick
        const change=n.trend==="up"?randInt(6,18):n.trend==="down"?-randInt(0,3):randInt(3,10);
        const newStars=Math.max(10,n.stars+change);
        const newTrend=Math.random()<0.14?pick(["up","up","up","stable","down"]):n.trend;
        return{...n,stars:newStars,trend:newTrend,lastChange:change};
      }));
      // Rival clubs chase your club's war points - faster when you're ahead
      // (Club war + club SP chasing handled by the dedicated ticks; just light drift here)
      setNpcClubSPOffsets(prev=>{
        const next={...prev};
        for(let i=0;i<100;i++){next[i]=(next[i]||0)+randInt(0,4);}
        return next;
      });
      if(Math.random()<0.3&&socialFeed.length>0){
        const npc=pick(NPC_PERSONAS);
        const dynamicPosts=[
          // Rivalries and call-outs
          ()=>{const target=pick(globalNPCs);return`${target.name} thinks they're hot stuff with ${target.stars} SP? Hold my reins.`;},
          ()=>{const target=pick(globalNPCs);return`Just passed ${target.name} on the leaderboard. Sorry not sorry.`;},
          ()=>`Climbing the ranks today. Watch the leaderboard. My name's about to move UP.`,
          ()=>`Lost 3 spots on the leaderboard overnight. Who's grinding while I sleep??`,
          ()=>{const target=pick(globalNPCs);return`Shoutout to ${target.name} for the competition. You're making me better.`;},
          ()=>`My Star Points are SURGING today let's keep this momentum going`,
          ()=>`If you're ahead of me on the leaderboard, enjoy it while it lasts.`,
          ()=>`Just checked the club rankings and we dropped to #${randInt(3,8)}?? Everyone needs to grind harder!!`,
          ()=>`Today's goal: overtake at least 3 people on the leaderboard. Who's with me?`,
          ()=>`Woke up and chose COMPETITION. Every SP counts today.`,
          // Horse flex
          ()=>`My ${pick(["Thoroughbred","Arabian","Friesian","Hanoverian"])} just hit level ${randInt(15,35)}. We're coming for that #1 spot.`,
          ()=>`New personal best in ${pick(["Cross Country","Show Jumping","Barrel Racing"])}!! ${randInt(50,200)} coins earned.`,
          ()=>`Just won ${randInt(3,8)} races in a row. This horse is BUILT for greatness.`,
          // Drama and reactions
          ()=>`The drama between ${pick(globalNPCs).name} and ${pick(globalNPCs).name} in club chat today was WILD`,
          ()=>`Someone in my club hasn't donated in 3 days. We see you. We ALL see you.`,
          ()=>`Hot take: ${pick(["Dusthaven","Stormridge","Pinecrest","Goldfields"])} events are overrated. Fight me.`,
          ()=>`Can we talk about how ${pick(globalNPCs).name} went from bronze to gold tier in ONE WEEK??`,
          ()=>`The club boss is at ${randInt(10,40)}% HP. WHO'S GONNA LAND THE FINAL HIT??`,
        ];
        const newPost={id:uid(),npc,text:pick(dynamicPosts)(),likes:randInt(1,30),comments:randInt(0,8),time:Date.now(),isNew:true};
        setSocialFeed(f=>[newPost,...f].slice(0,25));
      }
    },8000);
    return()=>clearInterval(iv);
  },[loaded]);
  // Safety periodic save
  useEffect(()=>{if(!loaded)return;const iv=setInterval(doSave,10000);return()=>clearInterval(iv);},[loaded,doSave]);

  const notify=useCallback((msg,type="info")=>{setNotification({msg,type});if(notifTimeout.current)clearTimeout(notifTimeout.current);notifTimeout.current=setTimeout(()=>setNotification(null),3000);try{if(preferences.soundEffects){if(type==="success")sfx.coin();else if(type==="error")sfx.error();}}catch(e){}},[preferences.soundEffects]);
  const gainRiderXP=useCallback((amt,reason)=>{
    setRiderXP(prevXP=>{
      let xp=prevXP+amt;let lvl=riderLevel;let leveled=0;
      while(xp>=riderXPNeeded(lvl)){xp-=riderXPNeeded(lvl);lvl++;leveled++;}
      if(leveled>0){
        setRiderLevel(lvl);
        const coinRw=lvl*200;const gemRw=Math.max(5,Math.round(lvl*1.5));
        setCoins(c=>c+coinRw);setGems(g=>g+gemRw);
        if(lvl%5===0){setSilverKeys(k=>k+10);}
        setTimeout(()=>{try{sfx.levelUp();}catch(e){}notify("⭐ RIDER LEVEL "+lvl+"! +"+coinRw+"c +"+gemRw+"💎"+(lvl%5===0?" +10🔑":""),"legendary");},100);
      }
      return xp;
    });
  },[riderLevel,notify]);

  useEffect(()=>{if(!riding)return;const iv=setInterval(()=>{setWeather(pick(["clear","clear","clear","cloudy","cloudy","rain","fog"]));setTimeOfDay(pick(["dawn","day","day","day","dusk","night"]));},30000);return()=>clearInterval(iv);},[riding]);
  useEffect(()=>{if(!loaded)return;setMarketListings(Array.from({length:8},()=>generateNPCListing()));const iv=setInterval(()=>{setMarketListings(prev=>{const a=prev.filter(l=>l.expiresAt>Date.now());return[...a,...Array.from({length:Math.max(0,6-a.length)},()=>generateNPCListing())];});},60000);return()=>clearInterval(iv);},[loaded]);
  useEffect(()=>{if(!loaded)return;setCelestialQuests(prev=>prev.map(q=>{if(q.name==="Reach Bond Level 80"){const h=horses.some(h=>h.bond>=80);return{...q,progress:h?1:0,done:h};}if(q.name==="Own an Elite Horse"){const h=horses.some(h=>["elite","legendary","mythic"].includes(h.rarity));return{...q,progress:h?1:0,done:h};}return q;}));},[horses,loaded]);
  // Dragon energy regen (1 per 30s while app open)
  useEffect(()=>{if(!loaded||dragons.length===0)return;const iv=setInterval(()=>{setDragons(prev=>prev.map(d=>d.tier!=="shard"&&d.energy<d.maxEnergy?{...d,energy:Math.min(d.maxEnergy,d.energy+1)}:d));},30000);return()=>clearInterval(iv);},[loaded,dragons.length]);
  // Realistic care decay - hunger/thirst/grooming drop over time, mood follows
  useEffect(()=>{if(!loaded)return;const iv=setInterval(()=>{setHorses(prev=>prev.map(h=>{if(h.retired)return h;
    const hg=Math.max(0,(h.hunger??70)-randInt(1,3));const th=Math.max(0,(h.thirst??70)-randInt(2,4));const gr=Math.max(0,(h.grooming??60)-randInt(1,2));
    const moodBase=Math.round((hg+th+gr+(h.fitness||50)+(h.injured?-20:0))/4);const md=clamp(moodBase+randInt(-3,3),0,100);
    const fitDelta=hg<20||th<20?-1:hg>60&&th>60?0.5:0;const fit=clamp(Math.round((h.fitness||50)+fitDelta),0,100);
    const hpDelta=hg<10?-1:th<10?-1:0;const hp=clamp((h.stats?.health||70)+hpDelta,1,100);
    return {...h,hunger:hg,thirst:th,grooming:gr,mood:md,fitness:fit,stats:{...h.stats,health:hp}};
  }));},15000);return()=>clearInterval(iv);},[loaded]);

  const celestialComplete=celestialQuests.filter(q=>q.done).length;const canTransformPegasus=celestialComplete>=2&&!pegasusUnlocked;

  // Auto-track celestial quests
  useEffect(()=>{
    if(pegasusUnlocked)return;
    const totalWins=horses.reduce((s,h)=>s+h.wins,0);
    const maxBond=Math.max(0,...horses.map(h=>h.bond||0));
    setCelestialQuests(prev=>prev.map((q,i)=>{
      if(q.done)return q;
      let p=q.progress;
      if(i===0)p=Math.min(q.target,totalWins);
      if(i===1)p=Math.min(q.target,foals.length);
      if(i===2)p=maxBond>=50?1:0;
      if(i===3)p=Math.min(q.target,horses.length);
      if(i===4)p=coins>=500?1:0;
      return{...q,progress:p,done:p>=q.target};
    }));
  },[horses,foals,coins,pegasusUnlocked]);
  const canAccessDragons=unlockedRegions.includes(2)||unlockedRegions.includes(4);const canAccessWinged=unlockedRegions.includes(4);

  // GAME ACTIONS
  const doSummon=useCallback((banner,multi=false)=>{
    if(banner.wingedBanner&&!canAccessWinged){notify("Unlock Region 4 first!","error");return;}
    const count=multi?10:1;const cost=Math.round(banner.gemCost*count*(multi?0.9:1));if(gems<cost){notify("Not enough gems!","error");return;}if(banner.vipOnly&&vipLevel<1){notify("VIP required!","error");return;}
    setGems(g=>g-cost);const results=[];let pc=pityCounter,pl=pityLegendary;for(let i=0;i<count;i++){pc++;pl++;let rarity;if(pl>=75){rarity="legendary";pl=0;}else if(pc>=20){rarity="elite";pc=0;}else{rarity=weightedRarity();const ro=["common","rare","elite","legendary","mythic"];const mi=ro.indexOf(banner.breeds[0]);if(ro.indexOf(rarity)<mi)rarity=banner.breeds[0];}
    if(rarity==="elite")pc=0;if(rarity==="legendary"||rarity==="mythic"){pc=0;pl=0;}
    let h;if(banner.wingedBanner&&rarity==="mythic"){h=generateWingedHorse();}else{h=generateHorse(rarity);h.source="summoned";}results.push(h);}
    setPityCounter(pc);setPityLegendary(pl);
    let cloversEarned=0;results.forEach(newH=>{const isDupe=horses.some(h=>h.breed===newH.breed);if(isDupe){const cv={common:1,rare:2,elite:5,legendary:10,mythic:20}[newH.rarity]||1;cloversEarned+=cv;}});
    if(cloversEarned>0)setCharmedClovers(c=>c+cloversEarned);
    setHorses(prev=>[...prev,...results]);
    // Trigger dramatic reveal: store results, start charging animation
    const best=results.reduce((acc,h)=>{const ro=["common","rare","elite","legendary","mythic"];return ro.indexOf(h.rarity)>ro.indexOf(acc)?h.rarity:acc;},"common");
    setSummonResult(results);setSummonStage("charging");setSummonBestRarity(best);setSummonRevealIdx(0);
    try{sfx.summon();}catch(e){}
  },[gems,pityCounter,pityLegendary,vipLevel,canAccessWinged,notify,horses]);

  const doKeySummon=useCallback((count=1)=>{
    const cost=count;if(silverKeys<cost){notify("Not enough Keys! Earn them from quests & races.","error");return;}
    setSilverKeys(k=>k-cost);
    const results=[];let pc=pityCounter,pl=pityLegendary;
    for(let i=0;i<count;i++){pc++;pl++;let rarity;
      if(pl>=75){rarity="legendary";pl=0;pc=0;}
      else if(pc>=20){rarity="elite";pc=0;}
      else{rarity=weightedRarity();}
      const h=generateHorse(rarity);h.source="key_summon";results.push(h);}
    setPityCounter(pc);setPityLegendary(pl);
    let cloversEarned=0;results.forEach(newH=>{const isDupe=horses.some(h=>h.breed===newH.breed);if(isDupe){const cv={common:1,rare:2,elite:5,legendary:10,mythic:20}[newH.rarity]||1;cloversEarned+=cv;}});
    if(cloversEarned>0)setCharmedClovers(c=>c+cloversEarned);
    setHorses(prev=>[...prev,...results]);
    const best=results.reduce((acc,h)=>{const ro=["common","rare","elite","legendary","mythic"];return ro.indexOf(h.rarity)>ro.indexOf(acc)?h.rarity:acc;},"common");
    setSummonResult(results);setSummonStage("charging");setSummonBestRarity(best);setSummonRevealIdx(0);
    try{sfx.summon();}catch(e){}
  },[silverKeys,pityCounter,pityLegendary,notify,horses]);

  const doBreed=useCallback(()=>{if(!breedSire||!breedDam){notify("Select sire and dam!","error");return;}if(breedSire.id===breedDam.id){notify("Cannot breed with self!","error");return;}
    if(breedSire.isWinged||breedDam.isWinged){notify("Winged horses cannot breed!","error");return;}
    if(breedSire.gender===breedDam.gender){notify("Need one stallion and one mare!","error");return;}if(coins<500){notify("Need 500 coins!","error");return;}setCoins(c=>c-500);
    const dragon=activeDragon&&activeDragon.tier!=="shard"&&activeDragon.energy>=10?activeDragon:null;
    if(dragon){setDragons(prev=>prev.map(d=>d.id===dragon.id?{...d,energy:d.energy-10}:d));}
    const foal=breedHorses(breedSire,breedDam,pegasusUnlocked,dragon);setHorses(prev=>[...prev,foal]);setBreedResult(foal);try{sfx.success();}catch(e){}
    setCelestialQuests(prev=>prev.map(q=>q.name==="Breed 5 Horses"?{...q,progress:Math.min(q.target,q.progress+1),done:q.progress+1>=q.target}:q));
    gainRiderXP(35,"breed");
    notify(`${foal.name} born! ${foal.isPegasus?"PEGASUS! ":""}${foal.ascendedLineage?"ASCENDED! ":""}`,"success");},[breedSire,breedDam,coins,pegasusUnlocked,activeDragon,notify,gainRiderXP]);


  // CARE ACTIONS
  const feedHorse=useCallback((horseId,feed)=>{if(feed.cost&&coins<feed.cost){notify("Not enough coins!","error");return;}try{sfx.feed();}catch(e){}
    setCoins(c=>c-feed.cost);setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;
      const u={...h,hunger:Math.min(100,h.hunger+feed.hunger),lastFed:Date.now(),weight:h.weight+(feed.weight||0),fitness:Math.min(100,h.fitness+(feed.fitness||0)),bond:Math.min(100,h.bond+(feed.bond||0))};
      if(feed.stat&&feed.statBoost)u.stats={...u.stats,[feed.stat]:Math.min(100,u.stats[feed.stat]+feed.statBoost)};
      return u;}));setStarPoints(p=>p+(feed.quality==="premium"?3:feed.quality==="treat"?2:1));notify(feed.name+" fed! +SP","success");},[coins,notify]);
  const waterHorse=useCallback((horseId)=>{setHorses(prev=>prev.map(h=>h.id===horseId?{...h,thirst:Math.min(100,h.thirst+40),lastWatered:Date.now()}:h));setStarPoints(p=>p+1);notify("Watered! +1 SP","success");},[notify]);
  const groomHorse=useCallback((horseId,action)=>{if(coins<action.cost){notify("Not enough coins!","error");return;}
    if(action.cost>0)setCoins(c=>c-action.cost);setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;
      const u={...h,grooming:Math.min(100,h.grooming+action.groom),bond:Math.min(100,h.bond+(action.bond||0)),lastGroomed:Date.now()};
      if(action.charisma)u.stats={...u.stats,charisma:Math.min(100,u.stats.charisma+action.charisma)};
      if(action.health)u.stats={...u.stats,health:Math.min(100,u.stats.health+action.health)};
      return u;}));setStarPoints(p=>p+(action.id==="wash"?3:action.id==="braid"?2:1));setDailyProgress(p=>({...p,grooms:p.grooms+1}));notify(action.name+" done! +SP","success");},[coins,notify]);
  const vetVisit=useCallback((horseId,service)=>{if(coins<service.cost){notify("Not enough coins!","error");return;}
    setCoins(c=>c-service.cost);setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;
      const u={...h,vetVisit:Date.now()};
      if(service.id==="treat_injury"&&h.injured){u.injurySeverity=Math.max(1,Math.floor(h.injurySeverity/2));if(u.injurySeverity<=1){u.injured=false;u.injuryType="";u.injurySeverity=0;}}
      if(service.id==="vaccinate")u.stats={...u.stats,health:Math.min(100,u.stats.health+5)};
      if(service.id==="dental")u.stats={...u.stats,temperament:Math.min(100,u.stats.temperament+3)};
      if(service.id==="checkup"){u.mood=Math.min(100,u.mood+10);if(h.injured&&h.injurySeverity<=1){u.injured=false;u.injuryType="";u.injurySeverity=0;}}
      return u;}));notify(service.name+" complete!","success");},[coins,notify]);
  const farrierVisit=useCallback((horseId,service)=>{if(coins<service.cost){notify("Not enough coins!","error");return;}
    setCoins(c=>c-service.cost);setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;
      const u={...h,farrierVisit:Date.now()};
      if(service.id==="trim")u.stats={...u.stats,speed:Math.min(100,u.stats.speed+2)};
      if(service.id==="shoe")u.stats={...u.stats,speed:Math.min(100,u.stats.speed+4),jump:Math.min(100,u.stats.jump+2)};
      if(service.id==="corrective")u.stats={...u.stats,speed:Math.min(100,u.stats.speed+3),jump:Math.min(100,u.stats.jump+3),stamina:Math.min(100,u.stats.stamina+3)};
      return u;}));notify(service.name+" done!","success");},[coins,notify]);
  const retireHorse=useCallback((horseId)=>{setHorses(prev=>prev.map(h=>h.id===horseId?{...h,retired:true,mood:90}:h));notify("Horse retired to pasture.","info");},[notify]);

  const feedFood=useCallback((horseId,food)=>{if(!foodInventory[food.id]||foodInventory[food.id]<=0){notify("No "+food.name+" left!","error");return;}
    setFoodInventory(p=>({...p,[food.id]:p[food.id]-1}));
    setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;
      const xpMult=h.specialTrait==="scholar"?2:1;const bondMult=h.specialTrait==="gentle"?2:1;
      const u={...h,hunger:Math.min(100,(h.hunger||70)+food.hunger),bond:Math.min(100,(h.bond||0)+(food.bond||0)*bondMult),xp:(h.xp||0)+food.xp*xpMult};
      if(food.stat&&food.boost)u.stats={...u.stats,[food.stat]:Math.min(100,(u.stats[food.stat]||50)+food.boost)};
      let leveled=false;while(u.xp>=u.level*30){u.xp-=u.level*30;u.level++;leveled=true;}
      if(leveled)try{sfx.levelUp();}catch(e){}
      return u;}));
    setStarPoints(p=>p+(food.sp||1));setDailyProgress(p=>({...p,feeds:p.feeds+1}));gainRiderXP(5,"feed");
    notify(food.emoji+" "+food.name+" fed! +"+food.xp+"XP +"+food.sp+"SP","success");},[foodInventory,notify,gainRiderXP]);
  const forageFood=useCallback(()=>{const found=pick(FOOD_ITEMS);const qty=randInt(1,3);const spGain=found.sp||2;
    setFoodInventory(p=>({...p,[found.id]:(p[found.id]||0)+qty}));
    setDailyProgress(p=>({...p,forages:p.forages+1}));setStarPoints(p=>p+spGain);
    notify(`Found ${qty}x ${renderBadge(found.emoji)} ${found.name}! +${spGain} SP`,"success");},[notify]);
  const buildRanch=useCallback((item)=>{if(coins<item.cost){notify("Not enough coins!","error");return;}
    setCoins(c=>c-item.cost);setRanchBuildings(p=>[...p,item.id]);
    if(item.perk==="beauty")setRanchBeauty(b=>b+item.val);
    setStarPoints(p=>p+10);notify("Built "+item.name+"!","success");},[coins,notify]);
  const adoptPet=useCallback((pet)=>{if(coins<pet.cost){notify("Not enough coins!","error");return;}
    if(pets.find(p=>p.id===pet.id)){notify("Already adopted!","error");return;}
    setCoins(c=>c-pet.cost);setPets(p=>[...p,pet]);setStarPoints(p2=>p2+15);
    notify("Adopted "+pet.emoji+" "+pet.name+"!","success");},[coins,pets,notify]);

  const doCompete=useCallback((horse,event)=>{if(horse.injured){notify("Horse is injured!","error");return;}
    if(event.entryFee>coins){notify("Not enough coins!","error");return;}
    if(event.requiresFlying&&!horse.isPegasus&&!horse.isWinged){notify("Needs Pegasus/Winged!","error");return;}
    if(event.requiresDragon&&(!activeDragon||activeDragon.tier==="shard"||activeDragon.energy<15)){notify("Need active dragon with 15+ energy!","error");return;}
    setCoins(c=>c-event.entryFee);
    // Run event with bots
    const ms=horse.stats[event.stat]||70;const fm=horse.fitness/100;let db=0;if(activeDragon&&activeDragon.tier!=="shard")db=5*(DRAGON_TIER_CONFIG[activeDragon.tier]?.multiplier||1);
    const careMod=(horse.mood||70)/100;
    const traitSpeed=horse.specialTrait==="swift"?8:0;
    const traitAll=horse.specialTrait==="champion"?5:0;
    const traitStam=horse.specialTrait==="enduring"?10:0;
    const traitJump=horse.specialTrait==="leaper"?10:0;
    const power=((ms*0.4+horse.stats.speed*0.15+horse.stats.stamina*0.15+horse.stats.jump*0.1+horse.stats.temperament*0.1+horse.stats.charisma*0.1+(horse.isPegasus?10:0)+(horse.isWinged?8:0)+horse.level*2+db+traitSpeed+traitAll*1.5+traitStam*0.15+traitJump*0.1)*fm*careMod);
    const bots=Array.from({length:5},()=>({name:pick(BOT_NAMES)+" "+pick(["Jr","II","III","Star","Pro"]),power:power+rand(-18,18),isPlayer:false,breed:pick(BREEDS).name}));
    const all=[{name:horse.name,power:power+rand(-10,10),isPlayer:true},...bots];all.sort((a,b)=>b.power-a.power);const pl=all.findIndex(r=>r.isPlayer)+1;const won=pl<=3;
    let ic=event.id==="dragonTrial"?12:event.region>=4?8:4;if(activeDragon?.dragonData?.affinity==="frost")ic=Math.max(1,ic-3);if(horse.ascendedLineage)ic=Math.max(1,ic-2);if(horse.specialTrait==="hardy")ic=Math.max(1,Math.round(ic*0.3));
    let inj=false,sev=0,it="";if(chance(ic)){inj=true;sev=randInt(1,3);it=pick(INJURY_TYPES);}
    const cm=clubPerk?.coinMult||1;const xm=clubPerk?.xpMult||1;const m=event.region;
    const xpG=Math.round((pl<=1?30:pl<=3?20:8)*m*xm);let coinG=Math.round((pl<=1?250:pl<=3?120:40)*m*cm);if(horse.specialTrait==="golden"&&won)coinG=Math.round(coinG*1.15);const gemG=won?(pl<=1?randInt(5,10):randInt(2,5))*m:chance(40)?randInt(1,2):0;const essG=event.id==="dragonTrial"&&won?randInt(1,3):0;
    setHorses(prev=>prev.map(h=>{if(h.id!==horse.id)return h;const u={...h,xp:h.xp+xpG,fitness:Math.min(100,h.fitness+(won?3:1))};if(xpG>0&&u.xp>=u.level*30){u.level++;u.xp=0;}
      if(won){u.wins++;setCelestialQuests(p=>p.map(q=>q.name.includes("National")&&m>=3?{...q,progress:Math.min(q.target,q.progress+1),done:q.progress+1>=q.target}:q));}else{u.losses++;}
      if(inj){u.injured=true;u.injurySeverity=sev;u.injuryType=it;}return u;}));
    if(event.requiresDragon&&activeDragon){setDragons(p=>p.map(d=>d.id===activeDragon.id?{...d,energy:Math.max(0,d.energy-15)}:d));setActiveDragon(p=>p?{...p,energy:Math.max(0,p.energy-15)}:null);}
    setCoins(c=>c+coinG);if(gemG>0)setGems(g=>g+gemG);if(essG>0)setDragonEssences(e=>e+essG);
    if(horse.specialTrait==="lucky"&&chance(50)){const bonus=randInt(100,400);setCoins(c=>c+bonus);setTimeout(()=>notify("🍀 "+horse.name+" found "+bonus+" bonus coins!","success"),600);}
    setCompResult({won,placement:pl,leaderboard:all,eventName:event.name,xpGain:xpG,coinGain:coinG,gemGain:gemG,dragonEssenceReward:essG,injury:inj,severity:sev,injuryType:it,entryFee:event.entryFee});if(won){setCharmedClovers(c=>c+2);setSilverKeys(k=>k+(pl<=1?2:1));}try{if(won)sfx.success();else sfx.error();}catch(e){}
    if(playerClub)setPlayerClub(p=>p?{...p,xp:p.xp+(won?10:3)}:null);
    const spEarned=won?(pl<=1?25:pl<=2?15:10):3;setStarPoints(p=>p+spEarned);setDailyProgress(p=>({...p,competes:p.competes+1}));
    gainRiderXP(won?(pl<=1?40:25):12,"race");
    // NPC stars also increase over time to create competition
    setGlobalNPCs(prev=>prev.map(n=>({...n,stars:n.stars+randInt(0,won?8:12)})));
    notify(horse.name+" competed! +"+spEarned+" Star Points");
  },[coins,activeDragon,clubPerk,playerClub,notify,gainRiderXP]);

  const trainHorse=useCallback((horse,stat)=>{if(coins<100){notify("Need 100 coins!","error");return;}setCoins(c=>c-100);const g=randInt(1,3);setHorses(prev=>prev.map(h=>h.id===horse.id?{...h,stats:{...h.stats,[stat]:clamp(h.stats[stat]+g,1,horse.isWinged?90:100)},fitness:clamp(h.fitness+2,0,100)}:h));notify(`+${g} ${stat}!`,"success");},[coins,notify]);
  const healHorse=useCallback((horse)=>{const cost=horse.injurySeverity*200;if(coins<cost){notify(`Need ${cost} coins!`,"error");return;}setCoins(c=>c-cost);setHorses(prev=>prev.map(h=>h.id===horse.id?{...h,injured:false,injurySeverity:0,injuryType:""}:h));notify("Healed!","success");},[coins,notify]);
  const transformToPegasus=useCallback((horse)=>{
    setPegasusUnlocked(true);
    setHorses(prev=>prev.map(h=>h.id===horse.id?{...h,isPegasus:true,classType:"pegasus"}:h));
    notify(`${horse.name} ascended to PEGASUS! Wings of light unfurl!`,"success");
  },[notify]);
  const buyFromMarket=useCallback((listing)=>{if(coins<listing.price){notify("Not enough coins!","error");return;}setCoins(c=>c-listing.price);setHorses(prev=>[...prev,{...listing.horse,source:"market",obtainedAt:Date.now()}]);setMarketListings(prev=>prev.filter(l=>l.id!==listing.id));setSalesLog(prev=>[{buyer:"You",horse:listing.horse.name,price:listing.price,at:Date.now()},...prev].slice(0,20));notify(`Purchased ${listing.horse.name}!`,"success");},[coins,notify]);
  const doTackSummon=useCallback((banner,multi=false)=>{const count=multi?5:1;const cost=banner.keyCost*count;if(silverKeys<cost){notify("Not enough Keys!","error");return;}if(banner.vipOnly&&vipLevel<1){notify("VIP required!","error");return;}setSilverKeys(k=>k-cost);const results=[];for(let i=0;i<count;i++)results.push(summonTack(banner.pool));setTackInventory(prev=>[...prev,...results]);setTackSummonResult(results);notify(`Summoned ${count} tack!`,"success");},[silverKeys,vipLevel,notify]);
  const equipTack=useCallback((hid,item)=>{setTackEquipped(prev=>{const e={...(prev[hid]||{})};e[item.type]=item;return{...prev,[hid]:e};});notify(`Equipped ${item.name}!`,"success");},[notify]);
  const unequipTack=useCallback((hid,type)=>{setTackEquipped(prev=>{const e={...(prev[hid]||{})};delete e[type];return{...prev,[hid]:e};});},[]);
  const getHorseWithTack=useCallback((horse)=>{if(!horse)return null;const eq=tackEquipped[horse.id]||{};const b={speed:0,stamina:0,jump:0,health:0,temperament:0,charisma:0,trainability:0};for(const s of Object.values(eq))if(s?.bonus)for(const[k,v]of Object.entries(s.bonus))if(b[k]!==undefined)b[k]+=v;
    // Dragon passive boost
    if(activeDragon&&activeDragon.tier!=="shard"){const db=activeDragon.dragonData?.statBoost||{};const tm=DRAGON_TIER_CONFIG[activeDragon.tier]?.multiplier||1;const bondMult=(activeDragon.bond||0)>=100?1.2:1;for(const[k,v]of Object.entries(db))if(b[k]!==undefined)b[k]+=Math.round(v*tm*bondMult);}
    const cap=horse.isWinged?90:horse.ascendedLineage?103:100;
    return{...horse,stats:{speed:clamp(horse.stats.speed+b.speed,0,cap),stamina:clamp(horse.stats.stamina+b.stamina,0,cap),jump:clamp(horse.stats.jump+b.jump,0,cap),
    health:clamp(horse.stats.health+b.health,0,100),temperament:clamp(horse.stats.temperament+b.temperament,0,100),charisma:clamp(horse.stats.charisma+b.charisma,0,100),trainability:clamp(horse.stats.trainability+b.trainability,0,100)}};},[tackEquipped,activeDragon]);

  // DRAGON ACTIONS
  const doDragonSummon=useCallback((multi=false)=>{
    if(!canAccessDragons){notify("Unlock Region 4 first!","error");return;}
    const count=multi?10:1;const cost=count*120;if(gems<cost){notify("Not enough gems!","error");return;}setGems(g=>g-cost);
    let dp=dragonPity,dpt=dragonPityTrue;const results=[];
    for(let i=0;i<count;i++){dp++;dpt++;let roll=Math.random()*100;let result;
      if(dpt>=40){result="trueDragon";dpt=0;dp=0;}
      else if(dp>=8){result="shard";dp=0;}
      else if(roll<6){result="trueDragon";dp=0;dpt=0;}
      else if(roll<35){result="shard";dp=0;}
      else if(roll<65){result="rareRelic";}
      else{result="commonRelic";}
      if(result==="trueDragon"){const type=pick(DRAGON_TYPES);const d=generateDragon(type.id,"young");setDragons(prev=>[...prev,d]);results.push({type:"dragon",dragon:d});}
      else if(result==="shard"){const type=pick(DRAGON_TYPES);setDragonShards(prev=>({...prev,[type.id]:(prev[type.id]||0)+1}));results.push({type:"shard",dragonType:type});}
      else if(result==="rareRelic"){setDragonEssences(prev=>prev+3);results.push({type:"rareRelic"});}
      else{setCoins(c=>c+500);results.push({type:"commonRelic"});}
    }
    setDragonPity(dp);setDragonPityTrue(dpt);
    notify(`Opened ${count} Elder Relics!`,"success");
    setTackSummonResult(null);setSummonResult(null);// Clear old results
    return results;// We'll handle display in component
  },[gems,canAccessDragons,dragonPity,dragonPityTrue,notify]);

  const forgeDragon=useCallback((typeId)=>{
    if((dragonShards[typeId]||0)<SHARDS_TO_FORGE){notify(`Need ${SHARDS_TO_FORGE} shards!`,"error");return;}
    setDragonShards(prev=>({...prev,[typeId]:prev[typeId]-SHARDS_TO_FORGE}));
    const d=generateDragon(typeId,"young");setDragons(prev=>[...prev,d]);
    notify(`Forged a ${d.name}!`,"success");
  },[dragonShards,notify]);

  const upgradeDragon=useCallback((dragon)=>{
    const tiers=["young","ancient","elder"];const idx=tiers.indexOf(dragon.tier);if(idx<0||idx>=tiers.length-1){notify("Already max tier!","error");return;}
    const cost=idx===0?6:15;if(dragonEssences<cost){notify(`Need ${cost} essences!`,"error");return;}
    setDragonEssences(prev=>prev-cost);const newTier=tiers[idx+1];const tc=DRAGON_TIER_CONFIG[newTier];
    setDragons(prev=>prev.map(d=>d.id===dragon.id?{...d,tier:newTier,maxEnergy:tc.energyCap,energy:tc.energyCap}:d));
    notify(`Dragon upgraded to ${tc.label}!`,"success");
  },[dragonEssences,notify]);

  const unlockRegion=useCallback((region)=>{
    if(coins<region.unlockCost){notify("Not enough coins!","error");return;}
    if(totalWins<region.winsRequired){notify(`Need ${region.winsRequired} total wins!`,"error");return;}
    setCoins(c=>c-region.unlockCost);setUnlockedRegions(prev=>[...prev,region.id]);setCurrentRegion(region.id);
    notify(`Unlocked ${region.name}!`,"success");
  },[coins,totalWins,notify]);

  // Set dragon-pegasus affinity (Ascended Lineage)
  const setDragonAffinity=useCallback((horseId,dragonId)=>{
    const dragon=dragons.find(d=>d.id===dragonId);if(!dragon)return;
    setHorses(prev=>prev.map(h=>{if(h.id!==horseId)return h;const aff=dragon.dragonData?.affinity;const isAscended=h.isPegasus&&aff;return{...h,dragonAffinity:aff,ascendedLineage:isAscended||false};}));
    if(dragons.find(d=>d.id===dragonId)){notify("Dragon affinity set!","success");}
  },[dragons,notify]);

  // RIDING
  // IAP Purchase handler - shows confirmation, will connect to StoreKit
  const handlePurchase=useCallback((productId,name,price)=>{
    setPurchaseModal({id:productId,name,price});
  },[]);
  const confirmPurchase=useCallback(()=>{
    if(!purchaseModal)return;
    // This is where StoreKit integration will go
    // For now, show that it would connect to App Store
    notify("App Store purchase flow will open for "+purchaseModal.name+" ("+purchaseModal.price+")","success");
    setPurchaseModal(null);
  },[purchaseModal,notify]);

  const startRiding=useCallback((horse)=>{if(horse.injured){notify("Horse is injured!","error");return;}setRideHorse(horse);setRiding(true);setRiderX(300);setRiderY(300);setRiderSpeed(0);setRiderStamina(100);setRiderGait("stand");setWorldCollectibles(genCollectibles());setWeather("clear");setTimeOfDay("day");setView("ride");if(Math.random()<0.15)setTimeout(()=>triggerLucky(),3000);},[notify,triggerLucky]);
  const stopRiding=useCallback(()=>{setRiding(false);setRideHorse(null);setView("stable");},[]);

  // Refs so riding game loop stays stable (no restarts on state changes)
  const riderXRef=useRef(riderX);riderXRef.current=riderX;
  const riderYRef=useRef(riderY);riderYRef.current=riderY;
  const rideHorseRef=useRef(rideHorse);rideHorseRef.current=rideHorse;

  useEffect(()=>{if(!riding||view!=="ride")return;
    // 3D ride view handles its own movement loop. We just need global key listeners.
    const handleKey=(e,down)=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"," "].includes(k)){e.preventDefault();e.stopPropagation();const mapped=k==="arrowup"?"w":k==="arrowdown"?"s":k==="arrowleft"?"a":k==="arrowright"?"d":k===" "?"shift":k;if(down)keysPressed.current.add(mapped);else keysPressed.current.delete(mapped);}};
    const kd=e=>handleKey(e,true);const ku=e=>handleKey(e,false);const blur=()=>keysPressed.current.clear();
    window.addEventListener("keydown",kd,true);window.addEventListener("keyup",ku,true);window.addEventListener("blur",blur);
    return()=>{keysPressed.current.clear();window.removeEventListener("keydown",kd,true);window.removeEventListener("keyup",ku,true);window.removeEventListener("blur",blur);};
  },[riding,view]);

  const[dragonSummonResults,setDragonSummonResults]=useState(null);

  const s={
    app:{minHeight:"100vh",background:"linear-gradient(170deg,#bfe4f5 0%,#d8eef0 25%,#e8f2e0 55%,#f4ecd8 100%)",color:"#4a3c28",fontFamily:"'Georgia','Times New Roman',serif",padding:"0 0 80px"},
    header:{padding:"14px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid rgba(180,150,90,0.25)",background:"linear-gradient(135deg,rgba(255,252,245,0.97),rgba(248,238,220,0.97))",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 16px rgba(120,100,60,0.12)",backdropFilter:"blur(20px)"},
    resources:{display:"flex",gap:12,fontSize:11,color:"#F0E8D8",fontFamily:"monospace",flexWrap:"wrap"},
    nav:{padding:"0",borderBottom:"1px solid rgba(180,150,90,0.2)",background:"linear-gradient(180deg,rgba(255,252,245,0.98),rgba(248,240,225,0.95))",backdropFilter:"blur(12px)",position:"relative",zIndex:40},
    nb:a=>({padding:"8px 14px",borderRadius:20,border:a?"1px solid rgba(212,175,85,0.35)":"1px solid transparent",cursor:"pointer",fontSize:10,fontWeight:600,fontFamily:"inherit",background:a?"linear-gradient(135deg,rgba(180,140,60,0.2),rgba(160,120,50,0.25))":"transparent",color:a?"#F0DEB8":"rgba(180,175,200,0.45)",boxShadow:a?"0 2px 12px rgba(180,140,60,0.15),inset 0 1px 0 rgba(255,255,255,0.05)":"none",transition:"all 0.3s",letterSpacing:"0.5px"}),
    cd:{background:"linear-gradient(145deg,rgba(255,255,255,0.92),rgba(248,244,234,0.95))",border:"1px solid rgba(180,150,90,0.2)",borderRadius:16,padding:16,boxShadow:"0 4px 16px rgba(120,100,60,0.1),inset 0 1px 0 rgba(255,255,255,0.6)",backdropFilter:"blur(8px)"},
    bt:(c,d)=>({padding:"10px 18px",borderRadius:22,border:"none",cursor:d?"not-allowed":"pointer",fontSize:11,fontWeight:700,fontFamily:"inherit",background:d?"rgba(190,180,165,0.6)":c,color:d?"rgba(120,105,85,0.7)":"white",opacity:d?0.5:1,boxShadow:d?"none":"0 4px 16px rgba(0,0,0,0.25),inset 0 1px 0 rgba(255,255,255,0.1)",transition:"all 0.3s",letterSpacing:"0.5px",textTransform:"uppercase",fontSize:10}),
    hc:r=>({background:"linear-gradient(145deg,rgba(24,22,45,0.85),rgba(18,16,38,0.9))",border:`2px solid ${RARITY_CONFIG[r]?.color||"#8B6C41"}40`,borderRadius:16,padding:12,cursor:"pointer",boxShadow:`0 4px 16px rgba(0,0,0,0.2),0 0 20px ${RARITY_CONFIG[r]?.color||"#8B6C41"}10`,transition:"all 0.2s",backdropFilter:"blur(8px)"}),
    nf:t=>({position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",padding:"12px 28px",borderRadius:24,fontSize:13,fontWeight:600,zIndex:200,background:t==="error"?"linear-gradient(135deg,rgba(184,64,64,0.95),rgba(160,40,40,0.95))":t==="success"?"linear-gradient(135deg,rgba(80,140,90,0.95),rgba(60,120,70,0.95))":"linear-gradient(135deg,rgba(90,75,120,0.95),rgba(70,55,100,0.95))",color:"white",boxShadow:"0 8px 32px rgba(0,0,0,0.3),inset 0 1px 0 rgba(255,255,255,0.1)",backdropFilter:"blur(16px)"}),
  };
  if(!loaded)return(<div style={{...s.app,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh",background:"linear-gradient(180deg,#1a1040 0%,#2a1850 40%,#0c0e1a 100%)",position:"relative",overflow:"hidden"}}>
    <style>{"@keyframes loadPulse{0%,100%{opacity:0.6}50%{opacity:1}}@keyframes loadBar{0%{width:5%}50%{width:70%}100%{width:95%}}@keyframes loadFadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}"}</style>
    <div style={{textAlign:"center",animation:"loadFadeIn 0.6s ease-out"}}>
      <div style={{fontSize:64,marginBottom:8,animation:"loadPulse 2s ease-in-out infinite"}}>{IC.horse(48)}</div>
      <div style={{fontSize:32,fontWeight:800,color:"#F0E8D0",letterSpacing:4,fontFamily:"Georgia,serif",textShadow:"0 2px 12px rgba(180,140,220,0.4)"}}>STAR RANCH</div>
      <div style={{color:"#6a5a42",fontSize:12,marginTop:8,letterSpacing:1,fontStyle:"italic"}}>Loading Willowmere...</div>
      <div style={{width:140,height:6,background:"rgba(0,0,0,0.08)",borderRadius:3,marginTop:20,overflow:"hidden",margin:"20px auto 0"}}>
        <div style={{height:"100%",background:"linear-gradient(90deg,#8B70C0,#D4A030,#B890E0)",borderRadius:3,animation:"loadBar 2s ease-in-out infinite"}}/>
      </div>
      <div style={{fontSize:9,color:"rgba(160,150,200,0.4)",marginTop:16,letterSpacing:1}}>v1.0.0</div>
    </div>
  </div>);
  // ===== TUTORIAL STEPS =====
  const TUTORIAL_STEPS=[
    {title:"Welcome to Willowmere",text:"Years ago, you had a riding accident. Your beloved horse, Stardust, ran away and was never found. Now you\'re returning to your family ranch in Cloverdale, determined to find him and become the Willowmere Champion.",icon:IC.horse()},
    {title:"Your Ranch",text:"This is your home base. Here you can see all your horses, check their stats, and manage your stable. You start with 3 horses \u2014 take good care of them!",icon:IC.home()},
    {title:"Horse Care \u2764\uFE0F",text:"Feed, groom, and water your horses regularly. Happy horses perform better in competitions! Build your bond to unlock special abilities and perks.",icon:IC.heart(12,"#E8C040")},
    {title:"Competitions",text:"Enter Cross Country and Show Jumping events to earn coins, ribbons, and Star Points. Work your way from Cloverdale to Stormridge for the Grand Championship!",icon:IC.horse()},
    {title:"Summoning",text:"Use Silver Keys and Gems to summon new horses. Rarer horses have better stats! Duplicate breeds give you Charmed Clovers for the Charm Exchange.",icon:IC.clover()},
    {title:"Your Journey Begins! \u2B50",text:"Explore Willowmere, compete in events, build your ranch, join a club, and search for Stardust. Good luck, rider!",icon:IC.sparkle()},
  ];

  // ===== MAIN MENU =====
  if(showMainMenu)return(<div style={{width:"100%",height:"100vh",position:"relative",overflow:"hidden",fontFamily:"Georgia,serif"}}>
    <style>{`
      @keyframes menuFadeIn{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
      @keyframes menuFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @keyframes menuPulse{0%,100%{opacity:0.6;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
      @keyframes menuSway{0%,100%{transform:rotate(-2deg) scaleX(1)}50%{transform:rotate(2deg) scaleX(-1)}}
      @keyframes menuTwinkle{0%,100%{opacity:0.2;transform:scale(0.8)}50%{opacity:1;transform:scale(1.2)}}
      @keyframes menuGlow{0%,100%{text-shadow:0 0 20px rgba(212,160,48,0.3),0 2px 10px rgba(0,0,0,0.5)}50%{text-shadow:0 0 40px rgba(212,160,48,0.6),0 2px 10px rgba(0,0,0,0.5)}}
      @keyframes menuCloudDrift{from{transform:translateX(-10%)}to{transform:translateX(110%)}}
      @keyframes menuSunRays{0%,100%{opacity:0.15}50%{opacity:0.3}}
      @keyframes btnShine{0%{background-position:-200% 0}100%{background-position:200% 0}}
      @keyframes horseIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
      @keyframes horseDrift{0%{transform:translateX(60vw)}100%{transform:translateX(-40vw)}}
      @keyframes legIdle{0%,100%{transform:rotate(0deg)}50%{transform:rotate(1deg)}}
      @keyframes legIdleB{0%,100%{transform:rotate(0deg)}50%{transform:rotate(-1deg)}}
      @keyframes legShift{0%,50%,100%{transform:rotate(0deg)}25%{transform:rotate(2deg)}75%{transform:rotate(-1deg)}}
      @keyframes legShiftB{0%,50%,100%{transform:rotate(0deg)}25%{transform:rotate(-2deg)}75%{transform:rotate(1deg)}}
      @keyframes maneFlow{0%,100%{d:path('M46 14 C51 20,54 32,56 44 C58 56,60 66,62 76')}50%{d:path('M46 14 C53 18,58 28,60 40 C62 52,66 62,70 72')}}
      @keyframes tailIdle{0%,100%{d:path('M144 62 C158 54,164 64,160 86 C158 102,156 114,162 128')}33%{d:path('M144 62 C160 50,168 60,164 82 C162 98,160 110,170 124')}66%{d:path('M144 62 C156 56,162 68,158 88 C156 104,154 116,158 130')}}
      @keyframes headGraze{0%,60%{transform:rotate(25deg) translateY(8px)}65%,68%{transform:rotate(12deg) translateY(4px)}72%,95%{transform:rotate(-5deg) translateY(-2px)}100%{transform:rotate(25deg) translateY(8px)}}
      @keyframes earFlick{0%,85%,92%,100%{transform:rotate(0deg)}88%{transform:rotate(-12deg)}}
      @keyframes jawChew{0%,3%,6%,9%,12%,15%,18%,21%,24%,27%,30%,33%,36%,39%,42%,45%,48%,51%,54%,57%,60%{transform:scaleY(1)}1.5%,4.5%,7.5%,10.5%,13.5%,16.5%,19.5%,22.5%,25.5%,28.5%,31.5%,34.5%,37.5%,40.5%,43.5%,46.5%,49.5%,52.5%,55.5%,58.5%{transform:scaleY(0.92)}}
      @keyframes grassWave{0%,100%{transform:skewX(-1deg)}50%{transform:skewX(1deg)}}
    `}</style>

    {/* ===== SKY — dramatic golden hour gradient ===== */}
    <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#0B0D1E 0%,#131640 12%,#1E1856 22%,#3A1E5E 32%,#6E2E62 42%,#B84848 52%,#D87040 60%,#E8A040 68%,#F0C860 76%,#F8E0A0 84%,#FFF8E0 92%,#FFF0C0 100%)"}}/>

    {/* ===== SUN — golden orb at horizon ===== */}
    <div style={{position:"absolute",bottom:"22%",left:"50%",transform:"translateX(-50%)",width:120,height:120,borderRadius:"50%",background:"radial-gradient(circle,#FFF8E0 0%,#F0D060 30%,#E8A020 60%,transparent 70%)",opacity:0.8,filter:"blur(8px)",animation:"menuSunRays 4s ease-in-out infinite"}}/>
    <div style={{position:"absolute",bottom:"22%",left:"50%",transform:"translateX(-50%)",width:60,height:60,borderRadius:"50%",background:"radial-gradient(circle,#FFFCF0 0%,#F8E080 50%,transparent 70%)",opacity:0.9,filter:"blur(2px)"}}/>

    {/* ===== SUN RAYS ===== */}
    <div style={{position:"absolute",bottom:"20%",left:"50%",transform:"translateX(-50%)",width:400,height:200,background:"radial-gradient(ellipse at 50% 100%,rgba(248,224,160,0.15) 0%,transparent 60%)",pointerEvents:"none"}}/>

    {/* ===== CLOUDS ===== */}
    {[{w:180,h:40,y:"18%",d:45,o:0.12},{w:120,h:30,y:"14%",d:60,o:0.08},{w:200,h:35,y:"22%",d:55,o:0.1},{w:100,h:25,y:"10%",d:70,o:0.06}].map((c,i)=>
      <div key={"cl"+i} style={{position:"absolute",top:c.y,width:c.w,height:c.h,borderRadius:"50%",background:"rgba(200,180,220,"+c.o+")",filter:"blur(12px)",animation:`menuCloudDrift ${c.d}s linear infinite`,animationDelay:`-${i*12}s`}}/>
    )}

    {/* ===== STARS (top of sky) ===== */}
    {Array.from({length:25}).map((_,i)=>{
      const x=5+Math.random()*90;const y=2+Math.random()*35;const s=1+Math.random()*2.5;const d=2+Math.random()*4;
      return <div key={"st"+i} style={{position:"absolute",left:`${x}%`,top:`${y}%`,width:s,height:s,borderRadius:"50%",background:"white",animation:`menuTwinkle ${d}s ease-in-out infinite`,animationDelay:`${Math.random()*d}s`}}/>;
    })}

    {/* ===== DISTANT MOUNTAINS (far layer) ===== */}
    <svg style={{position:"absolute",bottom:"18%",left:0,right:0,width:"100%",height:"30%"}} viewBox="0 0 400 120" preserveAspectRatio="none">
      <path d="M0 120 L0 70 Q30 30,60 55 Q80 20,100 50 Q130 10,160 45 Q180 25,200 40 Q230 15,260 50 Q280 30,300 55 Q330 20,360 48 Q380 35,400 60 L400 120Z" fill="#1A1030" opacity="0.7"/>
    </svg>

    {/* ===== NEAR MOUNTAINS ===== */}
    <svg style={{position:"absolute",bottom:"14%",left:0,right:0,width:"100%",height:"28%"}} viewBox="0 0 400 110" preserveAspectRatio="none">
      <path d="M0 110 L0 60 Q40 30,80 55 Q100 20,130 50 Q160 35,180 45 Q210 15,250 48 Q280 28,310 52 Q340 40,370 55 Q390 45,400 50 L400 110Z" fill="#1E1238" opacity="0.8"/>
    </svg>

    {/* ===== ROLLING HILLS (mid layer) ===== */}
    <svg style={{position:"absolute",bottom:"8%",left:0,right:0,width:"100%",height:"22%"}} viewBox="0 0 400 90" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A4820"/>
          <stop offset="100%" stopColor="#1A3018"/>
        </linearGradient>
      </defs>
      <path d="M0 90 L0 45 Q50 20,100 40 Q150 15,200 35 Q250 10,300 38 Q350 25,400 42 L400 90Z" fill="url(#hillGrad)"/>
      <path d="M0 90 L0 52 Q60 32,120 48 Q170 28,220 42 Q270 22,320 44 Q360 35,400 48 L400 90Z" fill="#223A18" opacity="0.7"/>
    </svg>

    {/* ===== FOREGROUND GROUND ===== */}
    <div style={{position:"absolute",bottom:0,left:0,right:0,height:"12%",background:"linear-gradient(180deg,#1A3018 0%,#152810 50%,#0E1E0A 100%)"}}/>

    {/* ===== GRASS TUFTS ===== */}
    <svg style={{position:"absolute",bottom:"8%",left:0,right:0,width:"100%",height:"8%",animation:"grassWave 3s ease-in-out infinite"}} viewBox="0 0 400 30" preserveAspectRatio="none">
      {Array.from({length:40}).map((_,i)=>{
        const x=i*10+Math.random()*8;const h=8+Math.random()*16;
        return <path key={"g"+i} d={`M${x} 30 Q${x+1} ${30-h},${x+3} 30`} stroke="#3A6030" strokeWidth="2" fill="none" opacity={0.3+Math.random()*0.3}/>;
      })}
    </svg>

    {/* ===== ANIMATED HORSE — grazing then looking up ===== */}
    <div style={{position:"absolute",bottom:"9%",left:"4%",animation:"horseIdle 3s ease-in-out infinite",zIndex:5}}>
      <svg width="200" height="200" viewBox="0 0 220 220" style={{filter:"drop-shadow(0 6px 24px rgba(0,0,0,0.5))",transform:"scaleX(-1)"}}>
        <defs>
          <linearGradient id="horseMenuGrad" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#2A1830" stopOpacity="0.92"/>
            <stop offset="100%" stopColor="#0E0818" stopOpacity="0.98"/>
          </linearGradient>
          <linearGradient id="horseManeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E0818"/>
            <stop offset="100%" stopColor="#1A1028"/>
          </linearGradient>
        </defs>

        {/* Far hind leg */}
        <g style={{transformOrigin:"138px 108px",animation:"legIdleB 4s ease-in-out infinite"}}>
          <path d="M138 108 C142 118,144 128,142 138 C140 148,136 156,134 164 L132 170 L128 186 L138 188 L140 182 C141 176,140 168,140 164 C142 156,144 148,146 140 C148 128,146 118,142 108" fill="url(#horseMenuGrad)" opacity="0.6"/>
          <ellipse cx="133" cy="187" rx="6" ry="3" fill="#0A0610" opacity="0.6"/>
        </g>
        {/* Far front leg */}
        <g style={{transformOrigin:"88px 112px",animation:"legIdle 4s ease-in-out infinite"}}>
          <path d="M88 112 C86 122,84 132,82 142 C81 148,80 154,78 162 L76 168 L72 184 L82 186 L84 180 C85 174,84 166,84 162 C86 154,88 146,89 138 C90 128,90 120,88 112" fill="url(#horseMenuGrad)" opacity="0.6"/>
          <ellipse cx="77" cy="185" rx="6" ry="3" fill="#0A0610" opacity="0.6"/>
        </g>

        {/* Tail (gentle swish) */}
        <path d="M144 62 C158 54,164 64,160 86 C158 102,156 114,162 128" stroke="url(#horseManeGrad)" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.95">
          <animate attributeName="d" values="M144 62 C158 54,164 64,160 86 C158 102,156 114,162 128;M144 62 C160 50,168 60,164 82 C162 98,160 110,170 124;M144 62 C156 56,162 68,158 88 C156 104,154 116,158 130;M144 62 C158 54,164 64,160 86 C158 102,156 114,162 128" dur="3s" repeatCount="indefinite"/>
        </path>
        <path d="M146 64 C160 56,162 66,158 88 C156 104,154 114,160 126" stroke="#1E1430" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.4">
          <animate attributeName="d" values="M146 64 C160 56,162 66,158 88 C156 104,154 114,160 126;M146 64 C162 52,166 62,162 84 C160 100,158 112,168 122;M146 64 C158 58,160 70,156 90 C154 106,152 118,156 128;M146 64 C160 56,162 66,158 88 C156 104,154 114,160 126" dur="3s" repeatCount="indefinite"/>
        </path>

        {/* Body */}
        <path d="M68 84 C64 74,68 64,76 60 C84 56,96 56,110 58 L132 58 C142 58,152 60,158 66 C164 72,164 80,160 88 C156 96,152 102,148 108 C142 114,132 116,120 116 C106 116,90 116,80 114 C70 112,66 106,64 98 C62 92,64 88,68 84 Z" fill="url(#horseMenuGrad)"/>
        <ellipse cx="104" cy="76" rx="22" ry="10" fill="rgba(60,40,80,0.15)"/>
        <path d="M76 62 C84 56,96 56,110 58 L132 58 C142 58,150 60,156 64" stroke="rgba(80,60,100,0.12)" strokeWidth="1.5" fill="none"/>

        {/* Neck */}
        <path d="M74 82 C70 70,64 52,58 40 C54 30,56 24,62 22 C68 20,74 26,76 36 C78 46,78 62,78 76 Z" fill="url(#horseMenuGrad)"/>

        {/* Head — grazes (rotated down) for 6s, then lifts to look at camera for 3s */}
        <g style={{transformOrigin:"58px 40px",animation:"headGraze 9s ease-in-out infinite"}}>
          <path d="M58 40 C54 30,46 22,40 20 C36 19,30 20,26 24 C22 28,22 34,24 38 C26 42,30 44,34 46 C40 48,50 46,58 40 Z" fill="url(#horseMenuGrad)"/>
          <ellipse cx="28" cy="30" rx="5" ry="5" fill="rgba(40,25,55,0.3)"/>
          {/* Chewing jaw */}
          <g style={{transformOrigin:"30px 38px",animation:"jawChew 9s ease-in-out infinite"}}>
            <path d="M26 36 C28 38,32 39,36 38" fill="url(#horseMenuGrad)"/>
          </g>
          {/* Eye with golden sunset glow */}
          <ellipse cx="42" cy="26" rx="4" ry="4.5" fill="#0A0610"/>
          <ellipse cx="42" cy="25" rx="3" ry="3.5" fill="#1A1028"/>
          <ellipse cx="43.5" cy="24" rx="2" ry="2.5" fill="#F8E080" opacity="0.8"/>
          <circle cx="44" cy="23" r="1.2" fill="white" opacity="0.7"/>
          <circle cx="40.5" cy="26.5" r="0.6" fill="white" opacity="0.3"/>
          <ellipse cx="26" cy="32" rx="1.8" ry="1.2" fill="#0A0610" opacity="0.4"/>
          {/* Ears (flick at different intervals) */}
          <g style={{transformOrigin:"52px 22px",animation:"earFlick 5s ease-in-out infinite"}}>
            <path d="M52 22 C50 12,46 6,48 4 C50 2,56 6,58 16 Z" fill="url(#horseMenuGrad)"/>
            <path d="M53 18 C51 12,50 8,51 6" stroke="rgba(60,40,80,0.2)" strokeWidth="1.5" fill="none"/>
          </g>
          <g style={{transformOrigin:"48px 20px",animation:"earFlick 7s ease-in-out infinite 2s"}}>
            <path d="M48 20 C47 12,44 7,45 5 C46.5 3.5,50 6,51 14 Z" fill="url(#horseMenuGrad)" opacity="0.7"/>
          </g>
        </g>

        {/* Mane (gentle flow) */}
        <path d="M46 14 C51 20,54 32,56 44 C58 56,60 66,62 76" stroke="url(#horseManeGrad)" strokeWidth="11" fill="none" strokeLinecap="round" opacity="0.95">
          <animate attributeName="d" values="M46 14 C51 20,54 32,56 44 C58 56,60 66,62 76;M46 14 C53 18,56 30,58 42 C60 54,63 64,66 74;M46 14 C49 22,52 34,54 46 C56 58,58 68,60 78;M46 14 C51 20,54 32,56 44 C58 56,60 66,62 76" dur="3s" repeatCount="indefinite"/>
        </path>
        <path d="M44 16 C49 22,52 34,54 46 C56 58,58 68,60 78" stroke="#1E1430" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.4">
          <animate attributeName="d" values="M44 16 C49 22,52 34,54 46 C56 58,58 68,60 78;M44 16 C51 20,54 32,56 44 C58 56,61 66,64 76;M44 16 C47 24,50 36,52 48 C54 60,56 70,58 80;M44 16 C49 22,52 34,54 46 C56 58,58 68,60 78" dur="3s" repeatCount="indefinite"/>
        </path>
        <path d="M48 16 C50 14,52 16,54 20" stroke="#0E0818" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8"/>

        {/* Near hind leg */}
        <g style={{transformOrigin:"144px 108px",animation:"legShift 6s ease-in-out infinite"}}>
          <path d="M144 108 C148 118,150 128,148 138 C146 148,142 156,140 164 L138 170 L134 186 L144 188 L146 182 C147 176,146 168,146 164 C148 156,150 148,152 140 C154 128,152 118,148 108" fill="url(#horseMenuGrad)"/>
          <ellipse cx="139" cy="187" rx="6" ry="3" fill="#0A0610"/>
          <ellipse cx="138" cy="186.5" rx="3.5" ry="1.8" fill="#120C1E" opacity="0.5"/>
        </g>
        {/* Near front leg */}
        <g style={{transformOrigin:"94px 112px",animation:"legShiftB 6s ease-in-out infinite"}}>
          <path d="M94 112 C92 122,90 132,88 142 C87 148,86 154,84 162 L82 168 L78 184 L88 186 L90 180 C91 174,90 166,90 162 C92 154,94 146,95 138 C96 128,96 120,94 112" fill="url(#horseMenuGrad)"/>
          <ellipse cx="83" cy="185" rx="6" ry="3" fill="#0A0610"/>
          <ellipse cx="82" cy="184.5" rx="3.5" ry="1.8" fill="#120C1E" opacity="0.5"/>
        </g>
      </svg>
    </div>
    {/* ===== FLOATING PARTICLES (fireflies / golden dust) ===== */}
    {Array.from({length:15}).map((_,i)=>{
      const x=10+Math.random()*80;const y=30+Math.random()*50;const s=2+Math.random()*3;const d=3+Math.random()*5;
      return <div key={"fl"+i} style={{position:"absolute",left:`${x}%`,top:`${y}%`,width:s,height:s,borderRadius:"50%",background:i%3===0?"#F0D060":"#E0C880",boxShadow:`0 0 ${s*2}px ${i%3===0?"#F0D060":"#E0C880"}`,animation:`menuFloat ${d}s ease-in-out infinite, menuTwinkle ${d*0.7}s ease-in-out infinite`,animationDelay:`${Math.random()*d}s`}}/>;
    })}

    {/* ===== LOGO & TITLE ===== */}
    <div style={{position:"absolute",top:"8%",left:"50%",transform:"translateX(-50%)",textAlign:"center",zIndex:10,animation:"menuFadeIn 1.2s ease-out"}}>
      {/* Decorative line */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:8}}>
        <div style={{width:40,height:1,background:"linear-gradient(90deg,transparent,#D4A030)"}}/>
        <div style={{fontSize:10,color:"#D4A030",letterSpacing:4,textTransform:"uppercase",fontWeight:600}}>Willowmere</div>
        <div style={{width:40,height:1,background:"linear-gradient(90deg,#D4A030,transparent)"}}/>
      </div>

      {/* Main title */}
      <div style={{position:"relative"}}>
        <div style={{fontSize:52,fontWeight:900,color:"#FFF8E0",letterSpacing:8,lineHeight:1,textShadow:"0 0 30px rgba(212,160,48,0.4),0 4px 12px rgba(0,0,0,0.6)",animation:"menuGlow 3s ease-in-out infinite"}}>STAR</div>
        <div style={{fontSize:22,fontWeight:700,color:"#D4A030",letterSpacing:12,marginTop:2,textShadow:"0 0 20px rgba(212,160,48,0.3),0 2px 8px rgba(0,0,0,0.5)"}}>RANCH</div>
      </div>

      {/* Subtitle with decorative divider */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:12}}>
        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 0L10 6H16L11 10L13 16L8 12L3 16L5 10L0 6H6Z" fill="#D4A030" opacity="0.6"/></svg>
        <div style={{fontSize:11,color:"#E8C880",letterSpacing:3,fontStyle:"italic",fontWeight:400}}>A Horse Adventure</div>
        <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 0L10 6H16L11 10L13 16L8 12L3 16L5 10L0 6H6Z" fill="#D4A030" opacity="0.6"/></svg>
      </div>
    </div>

    {/* ===== BUTTONS ===== */}
    <div style={{position:"absolute",bottom:"18%",left:0,right:0,margin:"0 auto",display:"flex",flexDirection:"column",gap:10,width:240,zIndex:10,animation:"menuFadeIn 1.5s ease-out 0.5s both"}}>
      <button style={{
        padding:"16px 28px",borderRadius:28,border:"2px solid rgba(212,175,85,0.5)",
        background:"linear-gradient(135deg,#D4A030 0%,#E8C040 40%,#D4A030 100%)",
        backgroundSize:"200% 100%",animation:"btnShine 3s linear infinite",
        color:"white",fontSize:16,fontWeight:800,cursor:"pointer",fontFamily:"Georgia,serif",
        letterSpacing:3,boxShadow:"0 4px 24px rgba(212,160,48,0.5),inset 0 2px 0 rgba(255,255,255,0.2)",
        textTransform:"uppercase",textShadow:"0 1px 4px rgba(0,0,0,0.3)"
      }} onClick={async()=>{setShowMainMenu(false);if(isNewPlayer)setShowTutorial(true);if(!musicStarted){try{await Tone.start();sfx.init();const eng=createMusicEngine();eng.start();eng.setVolume(-20+(musicVolume/100)*20);setMusicPlaying(true);setMusicStarted(true);}catch(e){console.log("Music init failed",e);}}}}>
        {isNewPlayer?"Begin Journey":"Continue"}
      </button>

      <button style={{
        padding:"11px 20px",borderRadius:22,
        border:"1px solid rgba(200,180,220,0.2)",
        background:"rgba(20,16,40,0.6)",backdropFilter:"blur(8px)",
        color:"#C8C0D8",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Georgia,serif",
        letterSpacing:2,boxShadow:"0 2px 12px rgba(0,0,0,0.2)",textTransform:"uppercase"
      }} onClick={()=>{setShowMainMenu(false);setView("settings");}}>
        {IC.gear(13)} Settings
      </button>

      {!isNewPlayer&&!confirmReset&&<button style={{
        padding:"7px 14px",borderRadius:16,border:"none",
        background:"rgba(220,60,60,0.1)",color:"#D98080",fontSize:10,
        fontWeight:500,cursor:"pointer",fontFamily:"inherit",letterSpacing:1
      }} onClick={()=>setConfirmReset(true)}>
        Reset Progress
      </button>}

      {confirmReset&&<div style={{display:"flex",flexDirection:"column",gap:8,background:"rgba(12,10,24,0.9)",borderRadius:16,padding:14,border:"1px solid rgba(220,60,60,0.3)"}}>
        <div style={{fontSize:11,color:"#E88080",fontWeight:600,textAlign:"center"}}>Delete ALL progress permanently?</div>
        <button style={{padding:"10px 20px",borderRadius:10,border:"none",background:"#D94040",color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}} onClick={async()=>{try{if(window.storage&&window.storage.delete){await Promise.allSettled([window.storage.delete("starbound-save"),window.storage.delete("starbound-backup")]);}}catch(e){}try{localStorage.removeItem("starbound-save");}catch(e){}setTimeout(()=>window.location.reload(),300);}}>YES, DELETE EVERYTHING</button>
        <button style={{padding:"7px 14px",borderRadius:10,border:"none",background:"rgba(60,55,90,0.3)",color:"#8a7a68",fontSize:10,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>setConfirmReset(false)}>Cancel</button>
      </div>}
    </div>

    {/* ===== VERSION FOOTER ===== */}
    <div style={{position:"absolute",bottom:8,left:"50%",transform:"translateX(-50%)",fontSize:9,color:"rgba(200,190,220,0.25)",letterSpacing:2,zIndex:10}}>v1.0 | Willowmere</div>
  </div>);


    // ===== TUTORIAL =====
  if(showTutorial)return(<div style={{...s.app,background:"linear-gradient(180deg,#1a1040 0%,#2a1850 40%,#0c0e1a 100%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh"}}>
    <div style={{background:"rgba(252,247,236,0.97)",borderRadius:24,padding:"30px 28px",maxWidth:380,width:"90%",boxSizing:"border-box",boxShadow:"0 8px 40px rgba(0,0,0,0.35)",textAlign:"center"}}>
      <div style={{fontSize:48,marginBottom:12}}>{TUTORIAL_STEPS[tutorialStep].icon}</div>
      <div style={{fontSize:18,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>{TUTORIAL_STEPS[tutorialStep].title}</div>
      <div style={{fontSize:12,color:"#6a5a42",lineHeight:1.6,marginBottom:20}}>{TUTORIAL_STEPS[tutorialStep].text}</div>
      <div style={{display:"flex",justifyContent:"center",gap:6,marginBottom:16}}>
        {TUTORIAL_STEPS.map((_,i)=><div key={i} style={{width:8,height:8,borderRadius:4,background:i===tutorialStep?"#D4A030":i<tutorialStep?"#B8860B":"rgba(160,140,100,0.2)"}}/>)}
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"center"}}>
        {tutorialStep>0&&<button style={{padding:"10px 20px",borderRadius:10,border:"1px solid rgba(160,140,100,0.2)",background:"rgba(240,232,218,0.9)",color:"#6a5a42",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600}} onClick={()=>setTutorialStep(t=>t-1)}>Back</button>}
        <button style={{padding:"10px 24px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:700,boxShadow:"0 2px 10px rgba(212,160,48,0.3)"}} onClick={()=>{if(tutorialStep<TUTORIAL_STEPS.length-1){setTutorialStep(t=>t+1);}else{setShowTutorial(false);setIsNewPlayer(false);}}}>{tutorialStep<TUTORIAL_STEPS.length-1?"Next":"Let\u2019s Ride!"}</button>
      </div>
      <button style={{marginTop:12,background:"none",border:"none",color:"#8a7a68",fontSize:10,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>{setShowTutorial(false);setIsNewPlayer(false);}}>Skip Tutorial</button>
    </div>
  </div>);

  return(
    <div style={s.app}>

      <style>{`@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}@keyframes glow{0%,100%{box-shadow:0 0 8px rgba(212,160,48,0.2)}50%{box-shadow:0 0 20px rgba(212,160,48,0.4)}}@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}*{box-sizing:border-box;margin:0;padding:0}button{transition:all 0.25s ease!important}button:hover{filter:brightness(1.15)!important;transform:translateY(-1px)!important}button:active{transform:translateY(0)!important;filter:brightness(0.95)!important}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:rgba(20,18,40,0.3);border-radius:3px}::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#6B5BA0,#D4A030);border-radius:3px}::selection{background:rgba(180,140,220,0.3);color:white}h2,h3{color:#F0E0C0!important}input,select,textarea{background:rgba(20,18,40,0.8)!important;color:#F0EBE0!important;border-color:rgba(120,100,180,0.25)!important}`}</style>
      {notification&&<div style={s.nf(notification.type)}>{notification.msg}</div>}
      {saveIndicator&&<div style={{position:"fixed",bottom:20,right:20,padding:"8px 16px",borderRadius:10,background:"rgba(74,122,58,0.95)",color:"white",fontSize:12,zIndex:200}}>Saved!</div>}
      {/* Daily Login Reward Popup */}
      {dailyReward&&<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500}} onClick={()=>setDailyReward(null)}>
        <div style={{background:"linear-gradient(135deg,rgba(40,50,35,0.98),rgba(30,40,25,0.98))",borderRadius:24,padding:"28px 24px",maxWidth:320,width:"85%",boxShadow:"0 8px 40px rgba(0,0,0,0.3)",textAlign:"center"}} onClick={e=>e.stopPropagation()}>
          <div style={{fontSize:40,marginBottom:4}}>{IC.gift(32)}</div>
          <div style={{fontSize:18,fontWeight:700,color:"#3a2e1c",fontFamily:"Georgia,serif"}}>Daily Login Reward!</div>
          <div style={{fontSize:12,color:"#D4A030",fontWeight:600,marginTop:4}}>Day {dailyReward.day} Streak {IC.fire(14)}</div>
          <div style={{display:"flex",justifyContent:"center",gap:16,marginTop:16,marginBottom:16}}>
            <div style={{textAlign:"center"}}><div style={{fontSize:24}}>{IC.coin(20)}</div><div style={{fontSize:14,fontWeight:700,color:"#D4A030"}}>{dailyReward.coins.toLocaleString()}</div><div style={{fontSize:9,color:"#8a7a68"}}>Coins</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:24}}>{IC.gem(16)}</div><div style={{fontSize:14,fontWeight:700,color:"#9B6DD7"}}>{dailyReward.gems}</div><div style={{fontSize:9,color:"#8a7a68"}}>Gems</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:24}}>{IC.star(16)}</div><div style={{fontSize:14,fontWeight:700,color:"#D4A030"}}>{dailyReward.sp}</div><div style={{fontSize:9,color:"#8a7a68"}}>Star Points</div></div>
          </div>
          <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:12}}>
            {[1,2,3,4,5,6,7].map(d=><div key={d} style={{width:28,height:28,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,background:d<=dailyReward.day?"linear-gradient(135deg,#D4A030,#E8C040)":"rgba(160,140,100,0.1)",color:d<=dailyReward.day?"white":"#B8A890"}}>{d}</div>)}
          </div>
          <div style={{fontSize:9,color:"#8a7a68",marginBottom:12}}>Log in daily for bigger rewards! Day 7 bonus: 5000 coins + 100 gems</div>
          <button style={{padding:"10px 32px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"Georgia,serif",boxShadow:"0 2px 12px rgba(212,160,48,0.4)"}} onClick={()=>setDailyReward(null)}>Collect!</button>
        </div>
      </div>}
      {saveError&&<div style={{position:"fixed",bottom:20,right:20,padding:"8px 16px",borderRadius:10,background:"rgba(220,38,38,0.9)",color:"white",fontSize:12,zIndex:200}}>{saveError}</div>}
      {/* Purchase Confirmation Modal */}
      {purchaseModal&&<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500}} onClick={()=>setPurchaseModal(null)}>
        <div style={{background:"linear-gradient(145deg,rgba(255,255,255,0.88),rgba(18,16,38,0.95))",borderRadius:20,padding:"24px 20px",maxWidth:300,width:"85%",boxShadow:"0 8px 40px rgba(0,0,0,0.3)",textAlign:"center"}} onClick={e=>e.stopPropagation()}>
          <svg width="40" height="40" viewBox="0 0 40 40" style={{marginBottom:8}}><rect x="5" y="12" width="30" height="22" rx="4" fill="#D4A030"/><rect x="3" y="8" width="34" height="8" rx="2" fill="#E8C040"/><rect x="18" y="8" width="4" height="26" fill="#B88010" opacity="0.3"/></svg>
          <div style={{fontSize:16,fontWeight:700,color:"#3a2e1c",fontFamily:"Georgia,serif"}}>{purchaseModal.name}</div>
          <div style={{fontSize:22,fontWeight:800,color:"#D4A030",margin:"8px 0"}}>{purchaseModal.price}</div>
          <div style={{fontSize:10,color:"#8a7a68",marginBottom:16}}>This purchase will be charged to your Apple ID account.</div>
          <div style={{display:"flex",gap:8,justifyContent:"center"}}>
            <button style={{padding:"10px 20px",borderRadius:10,border:"1px solid rgba(160,140,100,0.2)",background:"rgba(28,26,50,0.9)",color:"#8a7a68",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600}} onClick={()=>setPurchaseModal(null)}>Cancel</button>
            <button style={{padding:"10px 24px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:700,boxShadow:"0 2px 10px rgba(212,160,48,0.3)"}} onClick={confirmPurchase}>Confirm Purchase</button>
          </div>
        </div>
      </div>}
      {lastSavedAt>0&&!saveIndicator&&<div style={{position:"fixed",bottom:20,right:20,padding:"4px 10px",borderRadius:8,background:"rgba(20,28,40,0.8)",color:"#8a7a68",fontSize:9,zIndex:200}}>Last save: {Math.round((Date.now()-lastSavedAt)/1000)}s ago</div>}

      <div style={s.header}>
        <div style={{fontSize:16,fontWeight:700,letterSpacing:3,color:"#D4A030"}}>STAR RANCH</div>
        <div style={s.resources}>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><circle cx="6" cy="6" r="5" fill="#D4A030"/><text x="6" y="9" textAnchor="middle" fontSize="7" fill="#8B6010" fontWeight="bold">$</text></svg>{coins.toLocaleString()}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><polygon points="6,1 8,4 11,5 9,8 9.5,11 6,9.5 2.5,11 3,8 1,5 4,4" fill="#9B6DD7"/></svg>{gems}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><circle cx="5" cy="4" r="3" fill="none" stroke="#8B9DAF" strokeWidth="1.5"/><rect x="7" y="3.5" width="4" height="1.5" rx="0.5" fill="#8B9DAF"/></svg>{silverKeys}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><path d="M6 1 L8 4 L7 4 L9 7 L8 7 L10 11 L2 11 L4 7 L3 7 L5 4 L4 4 Z" fill="#D94040"/></svg>{dragonEssences}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><ellipse cx="6" cy="6" rx="4" ry="3" fill="#8B6840"/><ellipse cx="8" cy="4" rx="1.5" ry="2.5" fill="#8B6840" transform="rotate(-20,8,4)"/></svg>{horses.length}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><path d="M6 1 L8 4 L11 3 L9 6 L11 9 L8 8 L6 11 L4 8 L1 9 L3 6 L1 3 L4 4 Z" fill="#D94040"/></svg>{dragons.length}</span>
          <span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><path d="M6 1 L7.5 4 L11 4.5 L8.5 7 L9 10.5 L6 9 L3 10.5 L3.5 7 L1 4.5 L4.5 4 Z" fill="#D4A030"/></svg>{totalWins}</span>
          {charmedClovers>0&&<span><svg width="12" height="12" viewBox="0 0 12 12" style={{verticalAlign:"middle"}}><circle cx="4" cy="4" r="2.5" fill="#B8860B"/><circle cx="8" cy="4" r="2.5" fill="#B8860B"/><circle cx="6" cy="7" r="2.5" fill="#B8860B"/><rect x="5.5" y="8" width="1" height="3" fill="#B8860B"/></svg>{charmedClovers}</span>}
          {vipLevel>0&&<span style={{color:"#D4A030",fontWeight:700}}>VIP{vipLevel}</span>}{playerClub&&<span style={{color:playerClub.emblem}}>{playerClub.name.split(" ")[0]}</span>}{starPoints>0&&<span style={{color:"#D4A030"}}>SP:{starPoints}</span>}
          <span style={{color:"#8a7a68"}}>{(REGIONS.find(r=>r.id===currentRegion)||REGIONS[0]).name}</span>
          <span style={{cursor:"pointer",opacity:musicPlaying?1:0.4}} onClick={async()=>{if(!musicStarted){try{await Tone.start();sfx.init();const eng=createMusicEngine();eng.start();eng.setVolume(-20+(musicVolume/100)*20);setMusicPlaying(true);setMusicStarted(true);}catch(e){}}else if(musicPlaying){musicEngine?.stop();setMusicPlaying(false);}else{musicEngine?.start();setMusicPlaying(true);}}}>
            <svg width="14" height="14" viewBox="0 0 14 14" style={{verticalAlign:"middle"}}><rect x="1" y="5" width="3" height="4" rx="0.5" fill={musicPlaying?"#D4A030":"#666"}/><path d="M4 5L9 2V12L4 9Z" fill={musicPlaying?"#D4A030":"#666"}/>{musicPlaying?<><path d="M10.5 4C12 5.5 12 8.5 10.5 10" stroke="#D4A030" strokeWidth="1.2" fill="none"/><path d="M11.5 2.5C14 5 14 9 11.5 11.5" stroke="#D4A030" strokeWidth="1" fill="none" opacity="0.5"/></>:<line x1="10" y1="4" x2="13" y2="10" stroke="#888" strokeWidth="1.5"/>}</svg>
          </span>
        </div>
      </div>

      <div style={s.nav}>
        {(()=>{
          const primary=[
            {id:"stable",label:"Stable",icon:"🏡"},
            {id:"ride",label:"Ride",icon:"🐎"},
            {id:"compete",label:"Compete",icon:"🏆"},
            {id:"summon",label:"Summon",icon:"✨"},
            {id:"more",label:"Menu",icon:"☰"},
          ];
          const moreItems=[
            {section:"My Horses",items:[["stable","My Stable","🏡"],["breed","Breeding","🍼"],["care","Horse Care","💚"],["grooming","Grooming Spa","🧖"],["traitdex","Trait Collection","🧬"],["customize","Horse Style","💅"]]},
            {section:"Play",items:[["daily","Daily Rewards","🎁"],["jobs","Stable Jobs","💼"],["ride","Open World","🌍"],["compete","Competitions","🏆"],["treasure","Treasure Hunt","🗺️"],["quests","Quests","📜"],["fun","Mini-Games","🎲"]]},
            {section:"Discover",items:[["summon","Summon","✨"],["dragons","Dragons","🐉"],["pegasus","Pegasus","🦄"],["regions","Explore Map","🗺️"]]},
            {section:"Community",items:[["leaderboard","Leaderboards","🏆"],["clubs","Clubs","🏰"],["market","Market","🛒"]]},
            {section:"You",items:[["avatar","My Character","👤"],["tack","Tack & Gear","🎀"],["scrapbook","Album","📔"],["ranch","Build Ranch","🔨"]]},
            {section:"Game",items:[["shop","Shop","💎"],["settings","Settings","⚙️"]]},
          ];
          return <div>
            {/* Tab bar */}
            <div style={{display:"flex",gap:0,justifyContent:"space-around",alignItems:"center"}}>
              {primary.map(p=>{
                const active=p.id==="more"?showMoreMenu:view===p.id;
                return <button key={p.id} onClick={()=>{if(p.id==="more")setShowMoreMenu(!showMoreMenu);else{setView(p.id);setShowMoreMenu(false);try{sfx.click();}catch(e){}}}} style={{
                  flex:1,padding:"8px 4px",border:"none",cursor:"pointer",background:"transparent",fontFamily:"inherit",
                  display:"flex",flexDirection:"column",alignItems:"center",gap:2,
                  borderBottom:active?"2px solid #D4A030":"2px solid transparent",
                  transition:"all 0.2s"
                }}>
                  <span style={{fontSize:18,opacity:active?1:0.65,filter:active?"none":"grayscale(0.4)"}}>{p.icon}</span>
                  <span style={{fontSize:9,fontWeight:active?700:500,color:active?"#B8860B":"rgba(120,100,70,0.6)",letterSpacing:0.3}}>{p.label}</span>
                </button>;
              })}
            </div>
            {/* More menu drawer */}
            {showMoreMenu&&<div style={{position:"absolute",top:"100%",left:0,right:0,background:"linear-gradient(180deg,rgba(255,252,245,0.99),rgba(248,240,225,0.99))",borderTop:"1px solid rgba(180,150,90,0.2)",borderBottom:"1px solid rgba(180,150,90,0.25)",backdropFilter:"blur(16px)",padding:"14px 18px",maxHeight:"70vh",overflowY:"auto",zIndex:50,boxShadow:"0 8px 20px rgba(120,100,60,0.18)"}}>
              {moreItems.map(sec=><div key={sec.section} style={{marginBottom:14}}>
                <div style={{fontSize:9,color:"rgba(180,160,140,0.6)",fontWeight:700,letterSpacing:1.2,textTransform:"uppercase",marginBottom:8,paddingLeft:4}}>{sec.section}</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(96px,1fr))",gap:6}}>
                  {sec.items.map(([k,l,icon])=>{const active=view===k;
                    return <button key={k} onClick={()=>{setView(k);setShowMoreMenu(false);try{sfx.click();}catch(e){}}} style={{
                      padding:"10px 6px",borderRadius:14,border:active?"1px solid rgba(212,175,85,0.4)":"1px solid rgba(180,160,220,0.08)",cursor:"pointer",fontFamily:"inherit",
                      display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                      background:active?"linear-gradient(135deg,rgba(212,175,85,0.25),rgba(190,140,60,0.18))":"rgba(245,238,225,0.7)",
                      transition:"all 0.15s"
                    }}>
                      <span style={{fontSize:20}}>{icon}</span>
                      <span style={{fontSize:10,fontWeight:active?700:500,color:active?"#9a6b08":"#6a5a40"}}>{l}</span>
                    </button>;})}
                </div>
              </div>)}
              <button onClick={()=>setShowMoreMenu(false)} style={{width:"100%",padding:8,borderRadius:10,background:"rgba(200,180,140,0.3)",border:"1px solid rgba(180,150,90,0.2)",color:"#6a5a40",fontSize:10,cursor:"pointer",fontFamily:"inherit"}}>Close</button>
            </div>}
          </div>;
        })()}
      </div>
      <div style={{padding:"14px 18px",maxWidth:1000,margin:"0 auto"}}>

        {view==="stable"&&!selectedHorse&&(<div>
          {(()=>{const hr=new Date().getHours();const greet=hr<6?"The stable sleeps under starlight...":hr<10?"Good morning! The horses are waking up.":hr<14?"The sun is high over Willowmere.":hr<18?"A golden afternoon at the ranch.":hr<21?"Evening falls softly over the paddocks.":"The moonlight bathes the stable in silver.";
          const weathers=["☀️ Clear skies","🌤️ Partly cloudy","🌥️ Overcast","🌧️ Light rain","🌦️ Sun showers","🍃 Gentle breeze","🌸 Petals drifting","🦋 Butterflies everywhere","🌈 A rainbow appears!","⭐ Shooting stars tonight"];
          const wd=weathers[Math.floor(Date.now()/3600000)%weathers.length];
          return <div style={{textAlign:"center",marginBottom:8}}>
            <div style={{fontSize:10,color:"#8a7a68",fontStyle:"italic",marginBottom:2}}>{greet}</div>
            <div style={{fontSize:9,color:"#9a8568"}}>{wd}</div>
          </div>;})()}
          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",letterSpacing:1,textAlign:"center"}}>{IC.home(18)} Your Ranch</h2>
          <div style={{textAlign:"center",fontSize:10,color:"#8a7a68",marginBottom:4}}>{(REGIONS.find(r=>r.id===currentRegion)||REGIONS[0]).name}, Willowmere</div>
          <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(212,160,48,0.14),rgba(155,109,215,0.06))",padding:"10px 14px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:38,height:38,borderRadius:"50%",background:"linear-gradient(135deg,#D4A030,#E8C040)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:800,color:"white",boxShadow:"0 2px 8px rgba(212,160,48,0.4)"}}>{riderLevel}</div>
                <div>
                  <div style={{fontSize:13,fontWeight:800,color:"#4a3c28"}}>{playerAvatar.name||"Rider"} · Lv.{riderLevel}</div>
                  <div style={{fontSize:9,color:"#9B6DD7",fontWeight:600}}>{playerTitle}</div>
                </div>
              </div>
              <div style={{textAlign:"right",fontSize:9,color:"#8a7a68"}}>{IC.horse(12)} {horses.length} · {IC.star(11)} {starPoints}</div>
            </div>
            {/* Rider XP bar */}
            <div style={{height:8,background:"rgba(180,160,120,0.3)",borderRadius:4,overflow:"hidden"}}><div style={{width:Math.min(100,(riderXP/riderXPNeeded(riderLevel))*100)+"%",height:"100%",background:"linear-gradient(90deg,#D4A030,#E8C040)",borderRadius:4,transition:"width 0.4s"}}/></div>
            <div style={{fontSize:8,color:"#8a7a68",marginTop:2,textAlign:"right"}}>{riderXP} / {riderXPNeeded(riderLevel)} XP to Level {riderLevel+1}</div>
          </div>
          {charmedClovers>0&&<div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,122,58,0.15),rgba(255,255,255,0.88))",border:"1px solid rgba(74,122,58,0.15)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:20}}>{IC.clover(18)}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:700,color:"#B8860B"}}>Charmed Clovers: {charmedClovers}</div>
                <div style={{fontSize:9,color:"#8a7a68"}}>Earned from duplicate breed summons</div>
              </div>
            </div>
            <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
              <button style={{...s.bt("#B8860B",charmedClovers<5),fontSize:9,padding:"4px 10px"}} onClick={()=>{if(charmedClovers>=5){setCharmedClovers(c=>c-5);setCoins(c=>c+1000);notify("+1000 coins!","success")}}}>5 Clovers → 1000c</button>
              <button style={{...s.bt("#4A90D9",charmedClovers<10),fontSize:9,padding:"4px 10px"}} onClick={()=>{if(charmedClovers>=10){setCharmedClovers(c=>c-10);setGems(g=>g+50);notify("+50 gems!","success")}}}>10 Clovers → 50</button>
              <button style={{...s.bt("#D4A030",charmedClovers<25),fontSize:9,padding:"4px 10px"}} onClick={()=>{if(charmedClovers>=25){setCharmedClovers(c=>c-25);setSilverKeys(k=>k+5);notify("+5 Silver Keys!","success")}}}>25 Clovers → 5Key</button>
              <button style={{...s.bt("#9B6DD7",charmedClovers<50),fontSize:9,padding:"4px 10px"}} onClick={()=>{if(charmedClovers>=50){setCharmedClovers(c=>c-50);const h=generateHorse("elite");h.source="charm_exchange";h.name="Charmed "+h.breed;setHorses(p=>[...p,h]);notify("Charmed "+h.breed+" arrived!","legendary")}}}>50 Clovers → Elite Horse</button>
            </div>
          </div>}
          {horses.length>0&&<div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap",justifyContent:"center"}}>
            <button style={{...s.bt("#4A7A3A"),fontSize:10,padding:"5px 12px"}} onClick={()=>{const count=horses.filter(h=>(h.hunger||70)<80).length;if(count===0){notify("All horses are full!","info");return;}if(coins<count*20){notify("Not enough coins!","error");return;}setCoins(c=>c-count*20);setHorses(hs=>hs.map(h=>(h.hunger||70)<80?{...h,hunger:Math.min(100,(h.hunger||70)+25)}:h));notify("Fed "+count+" hungry horses! -"+(count*20)+" coins","success");}}>🍎 Feed All ({horses.filter(h=>(h.hunger||70)<80).length})</button>
            <button style={{...s.bt("#4A90D9"),fontSize:10,padding:"5px 12px"}} onClick={()=>{setHorses(hs=>hs.map(h=>({...h,grooming:Math.min(100,(h.grooming||70)+20),mood:Math.min(100,(h.mood||70)+5)})));notify("Groomed all horses! +20 grooming, +5 mood","success");}}>🪮 Groom All</button>
            <button style={{...s.bt("#E85080"),fontSize:10,padding:"5px 12px"}} onClick={()=>{setHorses(hs=>hs.map(h=>({...h,bond:Math.min(100,(h.bond||0)+3),mood:Math.min(100,(h.mood||70)+3)})));notify("Petted all horses! +3 bond, +3 mood","success");}}>❤️ Pet All</button>
            <button style={{...s.bt("#22a55e"),fontSize:10,padding:"5px 12px"}} onClick={()=>{
              const n=horses.length;const cost=n*150;
              if(coins<cost){notify("Need "+cost+" coins to train all","error");return;}
              setCoins(c=>c-cost);
              let totalLevels=0;
              setHorses(hs=>hs.map(h=>{
                let xp=(h.xp||0)+40;let lvl=h.level||1;
                while(xp>=lvl*30){xp-=lvl*30;lvl++;totalLevels++;}
                return{...h,xp,level:lvl,hunger:Math.min(100,(h.hunger||70)+15)};
              }));
              setStarPoints(p=>p+n*2);
              gainRiderXP(n*3,"train");
              try{sfx.levelUp();}catch(e){}
              notify("🍬 Trained all horses! +40 XP each"+(totalLevels>0?", "+totalLevels+" level-up"+(totalLevels!==1?"s":"")+"!":""),"success");
            }}>🍬 Train All ({horses.length*150}c)</button>
            <button style={{...s.bt(sellMode?"#D94040":"#9B6DD7"),fontSize:10,padding:"5px 12px"}} onClick={()=>{setSellMode(m=>!m);setSellSelected([]);}}>{sellMode?"✕ Cancel Sell":"💎 Sell for Gems"}</button>
          </div>}

          {/* SELL MODE BAR */}
          {sellMode&&horses.length>0&&(()=>{
            const gemValue=(h)=>({common:2,rare:5,elite:12,legendary:30,mythic:60}[h.rarity]||2)+Math.floor((h.level||1)/3);
            const total=sellSelected.reduce((s,id)=>{const h=horses.find(x=>x.id===id);return s+(h?gemValue(h):0);},0);
            return <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(155,109,215,0.12),rgba(255,255,255,0.9))",position:"sticky",top:70,zIndex:30}}>
              <div style={{fontSize:11,fontWeight:700,color:"#9B6DD7",marginBottom:4}}>💎 Tap horses to select them to sell for gems</div>
              <div style={{fontSize:9,color:"#8a7a68",marginBottom:8}}>Selected: {sellSelected.length} horse{sellSelected.length!==1?"s":""} · Total: 💎 {total} gems. You can't sell your last horse.</div>
              <div style={{display:"flex",gap:6}}>
                <button style={{...s.bt("#D94040",sellSelected.length===0||sellSelected.length>=horses.length),flex:1}} onClick={()=>{
                  if(sellSelected.length===0)return;
                  if(sellSelected.length>=horses.length){notify("You must keep at least one horse!","error");return;}
                  setGems(g=>g+total);
                  setHorses(hs=>hs.filter(h=>!sellSelected.includes(h.id)));
                  notify("Sold "+sellSelected.length+" horse"+(sellSelected.length!==1?"s":"")+" for "+total+" gems! 💎","success");
                  setSellSelected([]);setSellMode(false);try{sfx.coin();}catch(e){}
                }}>Sell {sellSelected.length} for 💎{total}</button>
                <button style={{...s.bt("#8a7a68"),padding:"8px 14px"}} onClick={()=>setSellSelected([])}>Clear</button>
              </div>
            </div>;
          })()}
          {horses.length===0?<div style={{...s.cd,textAlign:"center",padding:30,color:"#8a7a68"}}>No horses yet!</div>:
          <div>
            {horses.length>6&&<div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap",alignItems:"center"}}>
              <input value={horseSearch} onChange={e=>setHorseSearch(e.target.value)} placeholder="🔍 Search name or breed..." style={{flex:"1 1 160px",boxSizing:"border-box",padding:"8px 12px",borderRadius:10,border:"1px solid rgba(139,108,65,0.2)",fontSize:12,fontFamily:"inherit",background:"rgba(255,255,255,0.8)",color:"#3a2e1c"}}/>
              <select value={stableSort} onChange={e=>setStableSort(e.target.value)} style={{padding:"8px 10px",borderRadius:10,border:"1px solid rgba(139,108,65,0.2)",fontSize:11,fontFamily:"inherit",background:"rgba(255,255,255,0.8)",color:"#3a2e1c",cursor:"pointer"}}>
                <option value="rarity">Sort: Rarity</option>
                <option value="level">Sort: Level</option>
                <option value="name">Sort: Name</option>
                <option value="bond">Sort: Bond</option>
                <option value="speed">Sort: Speed</option>
              </select>
            </div>}
            {(()=>{
              const rOrder={mythic:5,legendary:4,elite:3,rare:2,common:1};
              const q=horseSearch.trim().toLowerCase();
              let list=q?horses.filter(h=>(h.name||"").toLowerCase().includes(q)||(h.breed||"").toLowerCase().includes(q)):horses;
              list=[...list].sort((a,b)=>{
                if(stableSort==="rarity")return((rOrder[b.rarity]||0)-(rOrder[a.rarity]||0))||((b.level||0)-(a.level||0));
                if(stableSort==="level")return(b.level||0)-(a.level||0);
                if(stableSort==="name")return(a.name||"").localeCompare(b.name||"");
                if(stableSort==="bond")return(b.bond||0)-(a.bond||0);
                if(stableSort==="speed")return(b.stats?.speed||0)-(a.stats?.speed||0);
                return 0;
              });
              if(list.length===0)return <div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>No horses match "{horseSearch}".</div>;
              return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:10}}>
            {list.map(h=>{
              const rc=RARITY_CONFIG[h.rarity]||{color:"#8B6C41"};
              const isPrecious=["legendary","mythic"].includes(h.rarity);
              const isSpecial=h.isPegasus||h.isWinged;
              const isSel=sellSelected.includes(h.id);
              return (
              <div key={h.id} style={{
                background:"rgba(255,255,255,0.92)",borderRadius:20,
                border:isSel?"3px solid #9B6DD7":`2px solid ${rc.color}${isPrecious?"":"40"}`,
                cursor:"pointer",overflow:"hidden",
                boxShadow:isSel?"0 0 18px rgba(155,109,215,0.6)":isPrecious?`0 6px 24px ${rc.color}55, 0 0 0 1px ${rc.color}33`:`0 4px 16px rgba(107,66,38,0.12)`,
                transition:"transform 0.15s, box-shadow 0.2s",position:"relative",
                opacity:sellMode&&!isSel?0.7:1
              }}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"}
              onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}
              onClick={()=>{
                if(sellMode){setSellSelected(p=>isSel?p.filter(id=>id!==h.id):[...p,h.id]);try{sfx.click();}catch(e){}return;}
                setSelectedHorse(h);setView("horse");try{sfx.whinny();}catch(e){}
              }}>
                {/* Sell-mode checkmark + gem value */}
                {sellMode&&<div style={{position:"absolute",top:6,right:6,zIndex:5,width:26,height:26,borderRadius:"50%",background:isSel?"#9B6DD7":"rgba(255,255,255,0.85)",border:"2px solid #9B6DD7",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"white",fontWeight:700}}>{isSel?"✓":""}</div>}
                {sellMode&&<div style={{position:"absolute",top:6,left:6,zIndex:5,padding:"2px 8px",borderRadius:10,background:"rgba(155,109,215,0.9)",fontSize:9,color:"white",fontWeight:700}}>💎 {({common:2,rare:5,elite:12,legendary:30,mythic:60}[h.rarity]||2)+Math.floor((h.level||1)/3)}</div>}
                {/* Horse portrait — dreamy rarity-tinted sky */}
                <div style={{background:`linear-gradient(170deg,${rc.color}28,${rc.color}10 50%,rgba(255,252,245,0.6))`,padding:"14px 0 6px",textAlign:"center",position:"relative"}}>
                  {/* Soft glow halo behind precious horses */}
                  {isPrecious&&<div style={{position:"absolute",top:"40%",left:"50%",transform:"translate(-50%,-50%)",width:120,height:120,borderRadius:"50%",background:`radial-gradient(circle,${rc.color}40,transparent 70%)`,pointerEvents:"none"}}/>}
                  <div style={{position:"relative",filter:isPrecious?`drop-shadow(0 0 10px ${rc.color}88)`:"none"}}>
                    <HorseSVG horse={h} size={130} animate/>
                  </div>
                  <div style={{position:"absolute",top:8,right:8}}><RarityStars rarity={h.rarity} size={10}/></div>
                  {isSpecial&&<div style={{position:"absolute",top:8,left:8,fontSize:16}}>{h.isPegasus?"🦄":"🪽"}</div>}
                  {h.personality&&<div style={{position:"absolute",top:30,left:8,padding:"2px 8px",borderRadius:10,background:"rgba(255,255,255,0.85)",fontSize:8,color:"#4a3c28",fontWeight:600,border:`1px solid ${rc.color}30`}}>{h.personality.name}</div>}
                  {/* Mood speech bubble */}
                  <div style={{position:"absolute",bottom:4,right:6,padding:"2px 7px",borderRadius:8,background:"rgba(255,255,255,0.9)",fontSize:8,color:"#8a7a68",border:"1px solid rgba(180,150,90,0.15)",maxWidth:84}}>
                    {(h.mood||70)>90?pick(["I'm SO happy!","Best day ever!","Love you! 💕","Wheee!"]):(h.mood||70)>60?pick(["Feeling good~","Nice weather!","Hay please?","*happy neigh*"]):(h.mood||70)>30?pick(["Meh...","Could be better","Need snacks","*sigh*"]):pick(["Feed me!!","So bored...","*grumpy*","Why?!"])}
                  </div>
                </div>
                {/* Name + info */}
                <div style={{padding:"8px 12px 10px"}}>
                  <div style={{fontWeight:700,fontSize:14,color:isPrecious?rc.color:"#3a2e1c",marginBottom:2}}>{h.name}</div>
                  {h.specialTrait&&h.specialTrait!=="none"&&(()=>{const t=HORSE_TRAITS.find(x=>x.id===h.specialTrait);return t?<div style={{display:"inline-block",fontSize:8,padding:"1px 6px",borderRadius:8,background:"rgba(155,109,215,0.15)",color:"#9B6DD7",fontWeight:700,marginBottom:3}}>{t.name}</div>:null;})()}
                  <div style={{fontSize:10,color:"#8a7a68",marginBottom:6}}>{h.breed} · Lv.{h.level}</div>
                  <div style={{display:"flex",gap:3,marginBottom:4}}>{[{v:h.stats?.speed||50,c:"#4A90D9"},{v:h.stats?.stamina||50,c:"#B8860B"},{v:h.stats?.jump||50,c:"#D4A030"}].map((s2,i)=>
                    <div key={i} style={{flex:1,height:4,background:"rgba(180,160,120,0.3)",borderRadius:2,overflow:"hidden"}}><div style={{width:`${s2.v}%`,height:"100%",background:s2.c,borderRadius:2}}/></div>
                  )}</div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#8a7a68"}}>
                    <span>{IC.heart(12,"#E85080")}{h.bond||0}</span>
                    <span>{IC.food(12)}{Math.round(h.hunger||70)}%</span>
                    <span>{IC.mood(12)}{Math.round(h.mood||70)}%</span>
                  </div>
                </div>
              </div>);})}
          </div>;
            })()}
          </div>}
        </div>)}

        {view==="horse"&&selectedHorse&&(()=>{const horse=horses.find(h=>h.id===selectedHorse.id)||selectedHorse;const moodText=horse.mood>90?"Ecstatic! ":horse.mood>70?"Happy":horse.mood>50?"Content":horse.mood>30?"Grumpy ":"Sad ";const hour=new Date().getHours();const bd=horse.bond||0;const md=horse.mood||70;
          const thoughts=md>80?(bd>60?[horse.name+" gazes at you lovingly.",horse.name+" nuzzles your hand gently.",horse.name+" does a happy little prance when they see you.",horse.name+" whinnies softly, like they're singing.",horse.name+" rests their head on your shoulder."]:[horse.name+" looks content and relaxed.",horse.name+" munches hay happily.",horse.name+" swishes their tail in the sunshine.",horse.name+" watches butterflies drift by."])
          :md>50?(bd>40?[horse.name+" looks at you with trusting eyes.",horse.name+" nudges you, hoping for a treat.",horse.name+" seems calm but could use some attention."]:[horse.name+" stands quietly, watching the world go by.",horse.name+" flicks an ear in your direction."])
          :[horse.name+" seems a little down today.",horse.name+" looks at you with hopeful eyes.",horse.name+" could really use some care and attention."];
          const funFact=thoughts[Math.floor(Date.now()/60000)%thoughts.length];return(
          <div>
            <button style={{background:"none",border:"none",color:"#8a7a68",cursor:"pointer",fontSize:13,marginBottom:10,fontFamily:"inherit",display:"flex",alignItems:"center",gap:4}} onClick={()=>{setSelectedHorse(null);setView("stable");}}>{IC.back()} Back to Ranch</button>
            {/* Portrait Card */}
            <div style={{background:"rgba(24,22,45,0.96)",borderRadius:20,overflow:"hidden",boxShadow:"0 4px 20px rgba(107,66,38,0.12)",marginBottom:12}}>
              <div style={{background:`linear-gradient(180deg,${RARITY_CONFIG[horse.rarity]?.color||"#8B6C41"}15,rgba(24,22,45,0.3))`,textAlign:"center",padding:"16px 0 8px"}}>
                <HorseSVG horse={horse} size={180} animate/>
                <div style={{marginTop:4}}><RarityStars rarity={horse.rarity} size={18}/></div>
              </div>
              <div style={{padding:"12px 20px 16px"}}>
                <div style={{textAlign:"center",marginBottom:12}}>
                  <h2 style={{fontSize:22,marginBottom:2,color:"#3a2e1c"}}>{horse.name}{horse.isPegasus?" ":""}{horse.isWinged?" ":""}</h2>
                  <div style={{fontSize:12,color:"#8a7a68"}}>{horse.breed} | {horse.coat.name} | {horse.gender} | Age {horse.age}</div>
                  {horse.personality&&<div style={{display:"inline-block",padding:"3px 12px",borderRadius:12,background:"rgba(180,140,60,0.15)",fontSize:10,color:"#B8860B",marginTop:4,fontWeight:600}}>{horse.personality.name} - {horse.personality.desc}</div>}
                  <div style={{fontSize:10,color:"#8a7a68",marginTop:4}}>Lv.{horse.level} | {horse.weight}lbs | {horse.classType}{horse.ascendedLineage?" ASCENDED":""}</div>
                </div>
                {/* Stats */}
                <div style={{marginBottom:12}}>
                  <StatBar label="Speed" value={horse.stats.speed} color="#4A90D9"/>
                  <StatBar label="Stamina" value={horse.stats.stamina} color="#B8860B"/>
                  <StatBar label="Jump" value={horse.stats.jump} color="#D4A030"/>
                  <StatBar label="Health" value={horse.stats.health} color="#D94040"/>
                  <StatBar label="Agility" value={horse.stats.temperament} color="#9B6DD7"/>
                  <StatBar label="Spirit" value={horse.stats.trainability} color="#38bdf8"/>
                  <StatBar label="Charisma" value={horse.stats.charisma} color="#E85080"/>
                </div>
                {/* Bond + care */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
                  {[{l:"Bond",v:horse.bond,e:"Bond",c:"#E85080"},{l:"Hunger",v:Math.round(horse.hunger||70),e:"Food",c:"#D4A030"},{l:"Thirst",v:Math.round(horse.thirst||70),e:"",c:"#4A90D9"},{l:"Mood",v:Math.round(horse.mood||70),e:"Mood",c:"#B8860B"}].map((s2,i)=>
                    <div key={i} style={{textAlign:"center",padding:6,borderRadius:10,background:"rgba(160,140,100,0.06)"}}>
                      <div style={{fontSize:16}}>{s2.e}</div>
                      <div style={{height:4,background:"rgba(60,55,90,0.35)",borderRadius:2,margin:"3px 0",overflow:"hidden"}}><div style={{width:`${s2.v}%`,height:"100%",background:s2.c,borderRadius:2}}/></div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>{s2.l} {s2.v}%</div>
                    </div>
                  )}
                </div>
                {/* W/L and traits */}
                {/* Bond Milestone */}
                {(()=>{const bm=getBondMilestone(horse.bond);const mastery=getBreedMastery(horses,horse.breed);return <div style={{marginBottom:8}}>
                  {bm&&<div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:8,background:"rgba(232,80,128,0.06)",marginBottom:4}}>
                    <span style={{fontSize:14}}>{bm.icon}</span>
                    <div><div style={{fontSize:10,fontWeight:600,color:"#E85080"}}>{bm.name} Bond</div><div style={{fontSize:8,color:"#8a7a68"}}>{bm.perk}</div></div>
                    <div style={{marginLeft:"auto",fontSize:8,color:"#8a7a68"}}>Next: {BOND_MILESTONES.find(m=>m.level>(horse.bond||0))?.level||"MAX"}%</div>
                  </div>}
                  <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:8,background:"rgba(60,55,90,0.2)"}}>
                    <span style={{fontSize:12}}></span>
                    <div><div style={{fontSize:10,fontWeight:600,color:mastery.color}}>{horse.breed} Mastery: {mastery.name}</div><div style={{fontSize:8,color:"#8a7a68"}}>{mastery.count} owned | {mastery.bonus}</div></div>
                  </div>
                </div>;})()}
                <div style={{fontSize:11,color:"#8a7a68",marginBottom:8}}>W/L: {horse.wins}/{horse.losses} | Fitness: {horse.fitness}% | XP: {horse.xp}/{horse.level*30}</div>
                {horse.traits.length>0&&<div style={{marginBottom:10,display:"flex",flexWrap:"wrap",gap:4}}>{horse.traits.map((t,i)=><span key={i} style={{padding:"3px 10px",borderRadius:14,fontSize:9,background:t.penalty?"rgba(220,38,38,0.1)":"rgba(180,140,60,0.12)",color:t.penalty?"#D94040":"#B8860B",fontWeight:500}}>{t.name}{t.bonus?" +"+t.bonus:""}{t.penalty?" "+t.penalty:""}</span>)}</div>}
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {horse.injured?<button style={s.bt("#D94040")} onClick={()=>healHorse(horse)}>{IC.heal(14)} Heal ({horse.injurySeverity*200}c)</button>:<div style={{display:"contents"}}>
                    <button style={s.bt("#4A90D9")} onClick={()=>trainHorse(horse,"speed")}>+Spd</button>
                    <button style={s.bt("#B8860B")} onClick={()=>trainHorse(horse,"stamina")}>+Sta</button>
                    <button style={s.bt("#D4A030")} onClick={()=>trainHorse(horse,"jump")}>+Jmp</button>
                    <button style={s.bt("#B8860B")} onClick={()=>startRiding(horse)}>Ride</button></div>}
                  {canTransformPegasus&&!horse.isPegasus&&!horse.isWinged&&<button style={s.bt("#9B6DD7")} onClick={()=>transformToPegasus(horse)}>Ascend</button>}
                </div>
                {horse.dragonAffinity&&<div style={{marginTop:8,fontSize:11,color:DRAGON_TYPES.find(d=>d.affinity===horse.dragonAffinity)?.color||"#8B9DAF"}}>Affinity: {horse.dragonAffinity}{horse.ascendedLineage?" (ASCENDED)":""}</div>}
                {horse.isPegasus&&dragons.filter(d=>d.tier!=="shard").length>0&&<div style={{marginTop:8}}><div style={{fontSize:10,color:"#8a7a68"}}>DRAGON AFFINITY</div>
                  <select onChange={e=>{if(e.target.value)setDragonAffinity(horse.id,e.target.value);}} defaultValue="" style={{fontSize:11,background:"rgba(60,55,90,0.35)",color:"#3a2e1c",border:"1px solid rgba(100,116,139,0.2)",borderRadius:4,padding:4}}>
                    <option value="">None</option>{dragons.filter(d=>d.tier!=="shard").map(d=><option key={d.id} value={d.id}>{d.name} ({d.dragonData?.affinity})</option>)}
                  </select></div>}

                {/* Quick Bond Actions */}
                <div style={{marginTop:12,padding:12,borderRadius:14,background:"linear-gradient(135deg,rgba(232,80,128,0.04),rgba(155,109,215,0.04))"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#E85080",marginBottom:8,textAlign:"center"}}>Spend Time Together</div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6}}>
                    {[
                      {name:"Treat",emoji:"🍎",bond:3,mood:5,msg:" munches happily!"},
                      {name:"Brush",emoji:"🪮",bond:2,mood:8,msg:"'s coat shines!"},
                      {name:"Whisper",emoji:"💕",bond:5,mood:3,msg:" nuzzles closer..."},
                      {name:"Play",emoji:"⚽",bond:4,mood:10,msg:" gallops with joy!"},
                    ].map(a=><div key={a.name} style={{textAlign:"center",cursor:"pointer",padding:"8px 4px",borderRadius:10,background:"rgba(240,232,218,0.7)",border:"1px solid rgba(139,108,65,0.08)",transition:"all 0.2s"}} onClick={()=>{
                      setHorses(hs=>hs.map(h=>h.id===horse.id?{...h,bond:Math.min(100,(h.bond||0)+a.bond),mood:Math.min(100,(h.mood||70)+a.mood)}:h));
                      notify(horse.name+a.msg+" +"+a.bond+" bond, +"+a.mood+" mood","success");try{sfx.bond();}catch(e){}
                    }}>
                      <div style={{fontSize:22,marginBottom:2}}>{a.emoji}</div>
                      <div style={{fontSize:9,color:"#5a6a7a"}}>{a.name}</div>
                      <div style={{fontSize:8,color:"#9a8568"}}>+{a.bond}❤️ +{a.mood}😊</div>
                    </div>)}
                  </div>
                </div>

                {/* Horse personality quote */}
                <div style={{marginTop:10,padding:"10px 14px",borderRadius:12,background:"rgba(240,232,218,0.6)",borderLeft:"3px solid #9B6DD7"}}>
                  <div style={{fontSize:10,color:"#5a6a7a",fontStyle:"italic",lineHeight:1.7}}>{funFact}</div>
                </div>

                {/* Rename */}
                <div style={{marginTop:10,display:"flex",gap:6,alignItems:"center"}}>
                  <input placeholder="Give a nickname..." defaultValue={horse.nickname||""} onBlur={e=>{
                    const nn=e.target.value.trim().slice(0,20);
                    setHorses(hs=>hs.map(h=>h.id===horse.id?{...h,nickname:nn||undefined}:h));
                    if(nn)notify(horse.name+" is now also known as \""+nn+"\"!","success");
                  }} style={{flex:1,padding:"6px 10px",borderRadius:8,border:"1px solid rgba(139,108,65,0.15)",background:"rgba(248,242,232,0.8)",fontSize:10,fontFamily:"inherit",color:"#4a3c28",outline:"none"}}/>
                  <div style={{fontSize:9,color:"#9a8568"}}>Nickname</div>
                </div>

              </div>
            </div></div>);})()}

        {view==="ride"&&(<div>
          {!riding?<div>
            <h2 style={{fontSize:24,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>{IC.globe(18)} Explore Evervale</h2>
            <div style={{fontSize:11,color:"#8a7a68",textAlign:"center",marginBottom:8}}>An open world of rolling countryside, forests, and show jumping arenas awaits.</div>
            <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,144,217,0.1),rgba(74,122,58,0.08))",textAlign:"center"}}>
              <div style={{fontSize:11,color:"#5a6a7a",lineHeight:1.7}}>🏇 <b>Show Jumping:</b> Gallop through 6 colorful jumps to complete the course<br/>🍎 <b>Forage:</b> Collect apples, berries & treasures across the land<br/>💨 <b>Free Ride:</b> WASD or arrows to move, hold Shift to gallop</div>
            </div>
            <div style={{fontSize:11,color:"#D4A030",textAlign:"center",marginBottom:10,fontWeight:600}}>Choose your horse and ride out!</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:10}}>
              {horses.filter(h=>!h.injured).map(h=><div key={h.id} style={{background:"rgba(255,255,255,0.85)",borderRadius:16,padding:12,cursor:"pointer",border:"2px solid rgba(139,108,65,0.15)",boxShadow:"0 2px 10px rgba(0,0,0,0.06)",transition:"all 0.2s"}} onClick={()=>startRiding(h)}>
                <div style={{display:"flex",alignItems:"center",gap:8}}><HorseSVG horse={h} size={55} animate/><div><div style={{fontWeight:700,fontSize:13,color:"#3a2e1c"}}>{h.name}</div><div style={{fontSize:10,color:"#8a7a68"}}>{h.breed}</div><RarityStars rarity={h.rarity} size={9}/></div></div>
                <div style={{marginTop:6,fontSize:9,color:"#D4A030",textAlign:"center",padding:"4px",borderRadius:8,background:"rgba(212,160,48,0.08)"}}>🐎 Ride {h.name}</div>
              </div>)}
              {horses.filter(h=>!h.injured).length===0&&<div style={{...s.cd,textAlign:"center",color:"#9a8568",fontSize:11,gridColumn:"1/-1"}}>All your horses are resting. Summon or heal a horse to ride!</div>}
            </div></div>
          :<ThreeDRideView
            horse={rideHorse}
            keysRef={keysPressed}
            stamina={riderStamina}
            setStamina={setRiderStamina}
            gait={riderGait}
            setGait={setRiderGait}
            onWildCaught={()=>{
              const wild=generateHorse(Math.random()<0.15?"elite":Math.random()<0.5?"rare":"common");
              wild.name="Wild "+wild.breed;wild.source="wild";wild.bond=10;
              setHorses(prev=>[...prev,wild]);
              setGems(g=>g+10);setStarPoints(p=>p+10);gainRiderXP(15,"wild");
              setRidingMessage("🐴 You befriended a wild horse! "+wild.name+" joins your stable!");
              notify("🐴 Wild horse befriended! +10💎","legendary");
              try{sfx.whinny();}catch(e){}
            }}
            onChestOpened={()=>{
              const loot=pick([{text:"+1500 coins!",coins:1500},{text:"+40 gems!",gems:40},{text:"+8 keys!",keys:8},{text:"+800c +20💎!",coins:800,gems:20},{text:"+15 clovers!",clovers:15}]);
              setCoins(c=>c+(loot.coins||0));if(loot.gems)setGems(g=>g+loot.gems);if(loot.keys)setSilverKeys(k=>k+loot.keys);if(loot.clovers)setCharmedClovers(c=>c+loot.clovers);
              gainRiderXP(10,"chest");
              setRidingMessage("📦 Treasure chest! "+loot.text);
              notify("📦 Hidden treasure! "+loot.text,"success");
              try{sfx.coin();}catch(e){}
            }}
            onCollect={(type)=>{
              if(type==="coin"){setCoins(c=>c+25);setGems(g=>g+1);setStarPoints(p=>p+1);setRidingMessage("+25 coins, +1 gem!");}
              else if(type==="gem"){setGems(g=>g+8);setRidingMessage("+8 gems!");}
              else if(type&&type.startsWith("jump_")){
                const n=parseInt(type.split("_")[1]);
                setCoins(c=>c+50);setGems(g=>g+2);setStarPoints(p=>p+5);
                if(n>=6){setRidingMessage("🏆 COURSE COMPLETE! +300c +25💎 +3🔑!");setCoins(c=>c+300);setGems(g=>g+25);setSilverKeys(k=>k+3);try{sfx.success();}catch(e){}}
                else{setRidingMessage("🐎 Jump "+n+"/6! +50c +2💎");try{sfx.coin();}catch(e){}}
              }
              else if(type&&type.startsWith("checkpoint_")){
                const n=parseInt(type.split("_")[1]);
                setCoins(c=>c+40);setGems(g=>g+2);setStarPoints(p=>p+3);
                if(n>=6){setRidingMessage("🏁 TRAIL COMPLETE! +250c +20💎 +3🔑!");setCoins(c=>c+250);setGems(g=>g+20);setSilverKeys(k=>k+3);try{sfx.success();}catch(e){}}
                else{setRidingMessage("🏁 Checkpoint "+n+"/6! +40c +2💎");try{sfx.coin();}catch(e){}}
              }
              else if(type&&type.startsWith("npc_")){
                const parts=type.slice(4).split("|");
                setRidingMessage("💬 "+parts[0]+": "+parts[1]);
                setStarPoints(p=>p+1);
                try{sfx.click();}catch(e){}
                setTimeout(()=>setRidingMessage(""),4000);return;
              }
              else if(type&&type.startsWith("skyring_")){
                const n=parseInt(type.split("_")[1]);
                setGems(g=>g+3);setStarPoints(p=>p+5);
                if(n>=5){setRidingMessage("🌟 SKY COURSE COMPLETE! +20 gems!");setGems(g=>g+20);try{sfx.success();}catch(e){}}
                else{setRidingMessage("☄️ Sky Ring "+n+"/5! +3 gems");try{sfx.coin();}catch(e){}}
              }
              else if(type==="cloudstar"){
                setGems(g=>g+10);setStarPoints(p=>p+10);setRidingMessage("⭐ Cloud Star found! +10 gems, +10 SP");try{sfx.success();}catch(e){}
              }
              else if(type&&type.startsWith("trick_")){
                const label=type.slice(6);
                setStarPoints(p=>p+8);setCoins(c=>c+30);
                setRidingMessage("✨ "+label+"! +8 SP, +30 coins");
              }
              else if(type&&type.startsWith("msg_")){
                setRidingMessage(type.slice(4));setTimeout(()=>setRidingMessage(""),2500);return;
              }
              else if(["apple","carrot","berry","spinach","pumpkin","oat","sugar"].includes(type)){
                setFoodInventory(p=>({...p,[type]:(p[type]||0)+1}));setStarPoints(p=>p+2);
                setRidingMessage("Found food!");}
              else{setRidingMessage("+1 item!");}
              setTimeout(()=>setRidingMessage(""),1500);
            }}
            ridingMessage={ridingMessage}
            onExit={stopRiding}
          />}
        </div>)}

        {view==="summon"&&(<div>
          {/* === DRAMATIC SUMMON OVERLAY === */}
          {summonStage!=="idle"&&(()=>{
            const rc=RARITY_CONFIG[summonBestRarity]||RARITY_CONFIG.common;
            const col=rc.color;
            const isRare=["elite","legendary","mythic"].includes(summonBestRarity);
            return <div style={{position:"fixed",inset:0,zIndex:200,background:"rgba(8,6,16,0.96)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:20}}>
              {summonStage==="charging"&&<div style={{textAlign:"center"}}>
                {/* Charging orb */}
                <div onClick={()=>setSummonStage("revealing")} style={{
                  width:160,height:160,borderRadius:"50%",margin:"0 auto",cursor:"pointer",position:"relative",
                  background:`radial-gradient(circle at 38% 35%, ${col}, ${col}88 40%, ${col}33 70%, transparent)`,
                  boxShadow:`0 0 60px ${col}, 0 0 120px ${col}66, inset 0 0 40px ${col}aa`,
                  animation:"summonShake 0.3s infinite",
                }}>
                  <div style={{position:"absolute",inset:0,borderRadius:"50%",border:`3px solid ${col}`,animation:"summonPulse 1s infinite"}}/>
                  <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",fontSize:60}}>{isRare?"⭐":"🥚"}</div>
                </div>
                {/* Orbiting sparkles */}
                <div style={{fontSize:14,color:col,fontWeight:800,marginTop:24,letterSpacing:2,animation:"summonPulse 0.8s infinite"}}>{isRare?"✨ SOMETHING SPECIAL... ✨":"A horse is arriving..."}</div>
                <button onClick={()=>setSummonStage("revealing")} style={{marginTop:20,padding:"12px 32px",borderRadius:16,background:`linear-gradient(135deg,${col},${col}aa)`,border:"2px solid rgba(255,255,255,0.3)",color:"white",fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 20px ${col}88`}}>TAP TO OPEN!</button>
              </div>}

              {summonStage==="revealing"&&summonResult&&(()=>{
                const revealCount=summonResult.length;
                const cur=summonRevealIdx;
                const h=summonResult[Math.min(cur,revealCount-1)];
                const hrc=RARITY_CONFIG[h.rarity]||RARITY_CONFIG.common;
                const hRare=["elite","legendary","mythic"].includes(h.rarity);
                return <div style={{textAlign:"center",width:"100%",maxWidth:340}}>
                  {revealCount>1&&<div style={{fontSize:11,color:"#8a7a68",marginBottom:10}}>{cur+1} of {revealCount}</div>}
                  {/* Burst reveal card */}
                  <div key={cur} style={{
                    background:`radial-gradient(circle at 50% 30%, ${hrc.color}30, rgba(18,14,30,0.98))`,
                    borderRadius:24,padding:"28px 20px",border:`3px solid ${hrc.color}`,
                    boxShadow:`0 0 50px ${hrc.color}${hRare?"99":"44"}`,
                    animation:"summonBurst 0.5s ease-out",
                  }}>
                    {hRare&&<div style={{fontSize:13,fontWeight:800,color:hrc.color,letterSpacing:3,marginBottom:8,animation:"summonPulse 0.7s infinite"}}>
                      {h.rarity==="mythic"?"🌟 MYTHIC! 🌟":h.rarity==="legendary"?"✨ LEGENDARY! ✨":"💫 ELITE! 💫"}
                    </div>}
                    <div style={{filter:`drop-shadow(0 0 16px ${hrc.color})`}}>
                      <HorseSVG horse={h} size={130} animate/>
                    </div>
                    <div style={{fontSize:18,fontWeight:800,color:hrc.color,marginTop:8}}>{h.name}</div>
                    <div style={{margin:"4px 0"}}><RarityStars rarity={h.rarity} size={14}/></div>
                    <div style={{fontSize:11,color:"#5a6a7a"}}>{h.breed}{h.isWinged?" · 🪽 WINGED!":""}</div>
                    <div style={{display:"flex",justifyContent:"center",gap:12,marginTop:8,fontSize:10,color:"#8a7a68"}}>
                      <span>⚡ {h.speed||h.baseSpeed||50}</span><span>💨 {h.stamina||h.baseStamina||50}</span><span>🦘 {h.jump||h.baseJump||50}</span>
                    </div>
                  </div>
                  {/* Next / Done button */}
                  <button onClick={()=>{
                    if(cur<revealCount-1){setSummonRevealIdx(cur+1);try{sfx.coin();}catch(e){}}
                    else{setSummonStage("idle");setSummonRevealIdx(0);}
                  }} style={{marginTop:18,padding:"12px 36px",borderRadius:16,background:cur<revealCount-1?"rgba(60,50,80,0.8)":"linear-gradient(135deg,#D4A030,#B8860B)",border:"2px solid rgba(255,255,255,0.25)",color:"white",fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:"inherit"}}>
                    {cur<revealCount-1?"NEXT →":"✓ AWESOME!"}
                  </button>
                  {revealCount>1&&cur<revealCount-1&&<button onClick={()=>{setSummonStage("idle");setSummonRevealIdx(0);}} style={{display:"block",margin:"10px auto 0",padding:"6px 16px",borderRadius:12,background:"transparent",border:"1px solid rgba(180,160,220,0.2)",color:"#7a6a55",fontSize:10,cursor:"pointer",fontFamily:"inherit"}}>Skip all</button>}
                </div>;
              })()}
              <style>{`@keyframes summonShake{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(-3px,2px) rotate(-2deg)}75%{transform:translate(3px,-2px) rotate(2deg)}}@keyframes summonPulse{0%,100%{opacity:1}50%{opacity:0.5}}@keyframes summonBurst{0%{transform:scale(0.3);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}`}</style>
            </div>;
          })()}

          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>✨ Summon Horses</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Open a stable door to discover a new horse!</div>

          {/* === WILD HORSE (KEY SUMMON) - the main free path === */}
          <div style={{...s.cd,marginBottom:14,textAlign:"center",padding:20,background:"radial-gradient(circle at 50% 35%, rgba(212,160,48,0.18), rgba(24,22,45,0.8))",border:"1px solid rgba(212,160,48,0.25)"}}>
            <div style={{fontSize:13,fontWeight:800,color:"#D4A030",letterSpacing:1,marginBottom:2}}>🚪 WILD HORSE STABLE</div>
            <div style={{fontSize:9,color:"#8a7a68",marginBottom:12}}>Use Keys (earned from quests & races) — totally free to play!</div>
            <div style={{width:100,height:100,borderRadius:18,margin:"0 auto 12px",background:"linear-gradient(160deg,#6a4a30,#3a2818)",border:"3px solid #8a6a48",boxShadow:"0 6px 20px rgba(0,0,0,0.4),inset 0 0 30px rgba(212,160,48,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:48,position:"relative"}}>
              🐎
              <div style={{position:"absolute",bottom:6,left:0,right:0,fontSize:9,color:"#D4A030",fontWeight:700}}>🔑 {silverKeys} keys</div>
            </div>
            <div style={{display:"flex",gap:10,justifyContent:"center"}}>
              <button style={{...s.bt("#D4A030",silverKeys<1),padding:"12px 22px",fontSize:13,borderRadius:14}} onClick={()=>doKeySummon(1)}>Open 1 Door<br/><span style={{fontSize:10,opacity:0.85}}>🔑 1 key</span></button>
              <button style={{...s.bt("linear-gradient(135deg,#B8860B,#8a6508)",silverKeys<10),padding:"12px 22px",fontSize:13,borderRadius:14}} onClick={()=>doKeySummon(10)}>Open 10 Doors<br/><span style={{fontSize:10,opacity:0.85}}>🔑 10 keys</span></button>
            </div>
            <div style={{fontSize:8,color:"#9a8568",marginTop:8}}>Pity: Elite in {20-pityCounter} · Legendary in {75-pityLegendary}</div>
            {(()=>{const day=Math.floor(Date.now()/86400000);const claimed=miniGameData["keyGift_"+day];
              return <div style={{marginTop:10,paddingTop:10,borderTop:"1px solid rgba(212,160,48,0.15)"}}>
                {claimed?<div style={{fontSize:10,color:"#22c55e",fontWeight:600}}>✅ Daily keys claimed — come back tomorrow!</div>:
                <button style={{...s.bt("#22c55e"),fontSize:11,padding:"8px 18px"}} onClick={()=>{const amt=5+Math.floor(Math.random()*4);setSilverKeys(k=>k+amt);setMiniGameData(d=>({...d,["keyGift_"+day]:true}));notify("🎁 +"+amt+" free keys!","success");}}>🎁 Claim {5}-{8} Free Keys Daily</button>}
              </div>;
            })()}
          </div>

          <div style={{textAlign:"center",fontSize:10,color:"#9a8568",marginBottom:10}}>— or use Gems for special breeds —</div>


          {/* Banner selector */}
          <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap",justifyContent:"center"}}>
            {BANNERS.filter(b=>!b.regionReq||unlockedRegions.includes(b.regionReq)).map(b=>(
              <button key={b.id} onClick={()=>setSelectedBanner(b)} style={{...s.cd,cursor:"pointer",border:`2px solid ${selectedBanner.id===b.id?b.color:"transparent"}`,padding:"8px 12px",textAlign:"center",minWidth:90,fontFamily:"inherit",color:"#3a2e1c",background:selectedBanner.id===b.id?`${b.color}15`:"rgba(248,242,232,0.78)"}}>
                <div style={{fontSize:24}}>{b.icon}</div><div style={{fontSize:10,fontWeight:600,color:b.color}}>{b.name}</div><div style={{fontSize:9,color:"#8a7a68"}}>💎{b.gemCost}</div>
                {b.wingedBanner&&<div style={{fontSize:8,color:"#60A0E0"}}>1% Winged 🪽</div>}
              </button>))}
          </div>

          {/* The big summon orb preview */}
          <div style={{...s.cd,marginBottom:12,textAlign:"center",padding:20,background:`radial-gradient(circle at 50% 40%, ${selectedBanner.color}15, rgba(248,242,232,0.82))`}}>
            <div style={{width:90,height:90,borderRadius:"50%",margin:"0 auto 10px",background:`radial-gradient(circle at 38% 35%, ${selectedBanner.color}, ${selectedBanner.color}55 60%, transparent)`,boxShadow:`0 0 30px ${selectedBanner.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40}}>{selectedBanner.icon}</div>
            <div style={{fontSize:13,fontWeight:700,color:selectedBanner.color}}>{selectedBanner.name} Orb</div>
            <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Tap summon below to open!</div>
          </div>

          {/* Summon buttons */}
          <div style={{display:"flex",gap:10,marginBottom:14,justifyContent:"center"}}>
            <button style={{...s.bt(selectedBanner.color,gems<selectedBanner.gemCost),padding:"14px 24px",fontSize:13,borderRadius:16}} onClick={()=>doSummon(selectedBanner)}>✨ Summon x1<br/><span style={{fontSize:10,opacity:0.85}}>💎 {selectedBanner.gemCost}</span></button>
            <button style={{...s.bt("linear-gradient(135deg,#9B6DD7,#7c3aed)",gems<Math.round(selectedBanner.gemCost*9)),padding:"14px 24px",fontSize:13,borderRadius:16}} onClick={()=>doSummon(selectedBanner,true)}>🌟 Summon x10<br/><span style={{fontSize:10,opacity:0.85}}>💎 {Math.round(selectedBanner.gemCost*9)}</span></button>
          </div>

          {/* Drop rates (collapsed, simple) */}
          <details style={{...s.cd,marginBottom:8}}>
            <summary style={{fontSize:11,fontWeight:600,color:"#4a3c28",cursor:"pointer"}}>What can I get? (drop rates)</summary>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:6,marginTop:10}}>
              {BREEDS.filter(b=>selectedBanner.breeds.includes(b.rarity)).map(breed=>{
                const rc=RARITY_CONFIG[breed.rarity];const rates={common:"60%",rare:"25%",elite:"10%",legendary:"4%",mythic:"1%"};
                return(<div key={breed.name} style={{padding:8,borderRadius:10,background:`${rc.color}10`,border:`1px solid ${rc.color}25`}}>
                  <div style={{fontSize:11,fontWeight:700,color:rc.color}}>{breed.name}</div>
                  <RarityStars rarity={breed.rarity} size={8}/>
                  <div style={{fontSize:8,color:rc.color,fontWeight:600,marginTop:2}}>~{rates[breed.rarity]}</div>
                </div>);
              })}
            </div>
          </details>
        </div>)}

        {view==="tack"&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>TACK (Keys: {silverKeys})</h2>
          <div style={{display:"flex",gap:6,marginBottom:14}}>{[["summon","Summon"],["inventory","Inv("+tackInventory.length+")"],["equip","Equip"]].map(([k,l])=><button key={k} style={s.nb(tackView===k)} onClick={()=>setTackView(k)}>{l}</button>)}</div>
          {tackView==="summon"&&<div>
            <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>{TACK_BANNERS.map(b=><button key={b.id} onClick={()=>setSelectedTackBanner(b)} style={{...s.cd,cursor:"pointer",border:`2px solid ${selectedTackBanner.id===b.id?b.color:"transparent"}`,padding:"8px",textAlign:"center",minWidth:90,fontFamily:"inherit",color:"#3a2e1c"}}><div style={{fontSize:20}}>{b.icon}</div><div style={{fontSize:10,color:b.color}}>{b.name}</div><div style={{fontSize:8,color:"#8a7a68"}}>{IC.key(10)} {b.keyCost}</div></button>)}</div>
            {/* Tack Drops Preview */}
            <div style={{...s.cd,marginBottom:14,background:"rgba(240,232,218,0.7)"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#4a3c28",marginBottom:8}}>Available Tack - {selectedTackBanner.name}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:6}}>
                {ALL_TACK.filter(t=>selectedTackBanner.pool.includes(t.rarity)).map(item=>{
                  const rc=RARITY_CONFIG[item.rarity];
                  return(<div key={item.id} style={{padding:8,borderRadius:10,background:`linear-gradient(135deg,${rc.color}10,${rc.color}05)`,border:`1px solid ${rc.color}20`}}>
                    <div style={{fontSize:10,fontWeight:700,color:rc.color}}>{item.name}</div>
                    <div style={{fontSize:8,color:"#8a7a68",textTransform:"uppercase"}}>{item.type.replace("_"," ")}</div>
                    <RarityStars rarity={item.rarity} size={7}/>
                    <div style={{fontSize:9,color:"#6a5a42",marginTop:3}}>{Object.entries(item.bonus).map(([stat,val])=>`+${val} ${stat}`).join(", ")}</div>
                  </div>);
                })}
              </div>
            </div>
            <div style={{display:"flex",gap:10,marginBottom:14}}><button style={s.bt("#9B6DD7",silverKeys<selectedTackBanner.keyCost)} onClick={()=>doTackSummon(selectedTackBanner)}>x1 ({IC.key(12)} {selectedTackBanner.keyCost})</button><button style={s.bt("#7c3aed",silverKeys<selectedTackBanner.keyCost*5)} onClick={()=>doTackSummon(selectedTackBanner,true)}>x5 ({IC.key(12)} {selectedTackBanner.keyCost*5})</button></div>
            {tackSummonResult&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:6}}>{tackSummonResult.map((item,i)=><div key={i} style={{...s.cd,textAlign:"center"}}><div style={{fontSize:9,color:"#8a7a68"}}>{item.type.replace("_"," ")}</div><div style={{fontWeight:600,fontSize:11,color:RARITY_CONFIG[item.rarity]?.color}}>{item.name}</div></div>)}</div>}
          </div>}
          {tackView==="inventory"&&<div>{tackInventory.length===0?<div style={{color:"#8a7a68",textAlign:"center",padding:20}}>No tack</div>:
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:6}}>{tackInventory.map((item,i)=><div key={item.uid||i} style={{...s.cd}}><div style={{fontSize:9,color:"#8a7a68"}}>{item.type.replace("_"," ")}</div><div style={{fontWeight:600,fontSize:11,color:RARITY_CONFIG[item.rarity]?.color}}>{item.name}</div></div>)}</div>}</div>}
          {tackView==="equip"&&<div>{horses.map(horse=><div key={horse.id} style={{...s.cd,marginBottom:8}}>
            <div style={{fontWeight:600,fontSize:12,marginBottom:6}}>{horse.name}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:4}}>{TACK_TYPES.map(type=>{const eq=tackEquipped[horse.id]?.[type];const avail=tackInventory.filter(t=>t.type===type&&!Object.values(tackEquipped).some(e=>Object.values(e).some(q=>q.uid===t.uid)));
              return <div key={type} style={{padding:5,borderRadius:6,background:"rgba(20,28,40,0.4)",border:"1px solid rgba(100,116,139,0.15)"}}>
                <div style={{fontSize:8,color:"#8a7a68",textTransform:"uppercase"}}>{type.replace("_"," ")}</div>
                {eq?<div><div style={{fontSize:10,color:RARITY_CONFIG[eq.rarity]?.color}}>{eq.name}</div><button onClick={()=>unequipTack(horse.id,type)} style={{fontSize:9,color:"#D94040",background:"none",border:"none",cursor:"pointer"}}>X</button></div>
                :avail.length>0?<select onChange={e=>{const it=avail.find(t=>t.uid===e.target.value);if(it)equipTack(horse.id,it);}} defaultValue="" style={{width:"100%",fontSize:9,background:"rgba(60,55,90,0.35)",color:"#3a2e1c",border:"1px solid rgba(100,116,139,0.2)",borderRadius:3,padding:2}}><option value="">-</option>{avail.map(t=><option key={t.uid} value={t.uid}>{t.name}</option>)}</select>
                :<div style={{fontSize:9,color:"#8a7a68"}}>-</div>}
              </div>})}</div></div>)}</div>}
        </div>)}

        {view==="breed"&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>BREED (500 coins)</h2>
          {activeDragon&&activeDragon.tier!=="shard"&&<div style={{fontSize:11,color:activeDragon.dragonData?.color,marginBottom:8}}>Dragon: {activeDragon.name} (+mutation, -10 energy)</div>}
          <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Pick a sire and dam. Best breeders (rarity & level) are listed first.</p>
          {/* Sticky Breed action bar at top */}
          <div style={{position:"sticky",top:60,zIndex:20,marginBottom:12}}>
            <button style={{...s.bt("#D4A030",!breedSire||!breedDam||coins<500),width:"100%",fontSize:13,padding:"12px"}} onClick={()=>{if(!breedSire||!breedDam){notify("Pick both a sire and a dam below!","info");return;}doBreed();}}>{breedSire&&breedDam?`🍼 Breed ${breedSire.name} × ${breedDam.name} (500c)`:`Select sire ${breedSire?"✓":"…"} & dam ${breedDam?"✓":"…"} below ↓`}</button>
          </div>
          <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:14}}>
            {(()=>{
              const rOrder={mythic:5,legendary:4,elite:3,rare:2,common:1};
              const sortBreed=(arr)=>[...arr].sort((a,b)=>((rOrder[b.rarity]||0)-(rOrder[a.rarity]||0))||((b.level||0)-(a.level||0)));
              const sires=sortBreed(horses.filter(h=>h.gender==="Stallion"&&!h.injured&&h.age>=2&&!h.isWinged));
              const dams=sortBreed(horses.filter(h=>h.gender==="Mare"&&!h.injured&&h.age>=2&&!h.isWinged));
              const col=(label,list,sel,setter,selColor)=><div style={{flex:1,minWidth:180}}>
                <div style={{fontSize:11,color:"#8a7a68",marginBottom:4}}>{label} ({list.length})</div>
                <div style={{maxHeight:"40vh",overflowY:"auto",paddingRight:2}}>
                  {list.length===0?<div style={{...s.cd,padding:10,fontSize:10,color:"#8a7a68",textAlign:"center"}}>No eligible {label.toLowerCase()}s (need age 2+).</div>:
                  list.map(h=><div key={h.id} onClick={()=>setter(h)} style={{...s.cd,marginBottom:4,cursor:"pointer",border:sel?.id===h.id?`2px solid ${selColor}`:"1px solid rgba(138,160,190,0.1)",padding:6}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}><HorseSVG horse={h} size={30}/>
                      <div style={{flex:1}}><div style={{fontSize:11,fontWeight:600}}>{h.name}</div>
                        <div style={{fontSize:8,color:RARITY_CONFIG[h.rarity]?.color,fontWeight:600}}>{h.rarity} · Lv.{h.level}</div></div>
                    </div></div>)}
                </div></div>;
              return <>{col("SIRE",sires,breedSire,setBreedSire,"#D4A030")}{col("DAM",dams,breedDam,setBreedDam,"#E85080")}</>;
            })()}
          </div>
          {breedResult&&<div style={{...s.cd,marginTop:14,textAlign:"center"}}><HorseSVG horse={breedResult} size={90} animate/><div style={{fontWeight:700,fontSize:14,color:RARITY_CONFIG[breedResult.rarity]?.color}}>{breedResult.name}{breedResult.isPegasus?" ":""}{breedResult.ascendedLineage?" \u2728":""}</div><RarityStars rarity={breedResult.rarity} size={12}/></div>}
        </div>)}

        {view==="compete"&&!compResult&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>{IC.trophy(18)} Events</h2>
          {activeDragon&&activeDragon.tier!=="shard"&&<div style={{fontSize:11,color:activeDragon.dragonData?.color,marginBottom:8}}>Dragon: {activeDragon.name} (passive boost active)</div>}
          {clubPerk&&<div style={{fontSize:10,color:"#B8860B",marginBottom:8}}>Club bonus: +{Math.round((clubPerk.coinMult-1)*100)}% coins, +{Math.round((clubPerk.xpMult-1)*100)}% XP</div>}
          {!selectedEvent?<div>
            <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Compete in Cross Country and Show Jumping events across Willowmere.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:8}}>
              {EVENT_TYPES.filter(e=>unlockedRegions.includes(e.region)).map(e=>(
                <div key={e.id} onClick={()=>setSelectedEvent(e)} style={{...s.cd,cursor:"pointer",borderColor:"rgba(139,108,65,0.25)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                    <span style={{fontSize:14}}>{e.type==="xc"?IC.horse():e.type==="sj"?IC.horse():IC.horse()}</span>
                    <div style={{fontWeight:700,fontSize:12,color:"#D4A030"}}>{e.name}</div>
                  </div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>{(REGIONS.find(r=>r.id===e.region)||{}).name||"Region "+e.region} | {e.stat.toUpperCase()}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:3}}>
                    <span style={{fontSize:10,color:"#8a7a68"}}>Entry: {e.entryFee}c</span>
                    <span style={{fontSize:8,padding:"2px 6px",borderRadius:4,background:e.type==="xc"?"rgba(180,140,60,0.12)":e.type==="sj"?"rgba(74,144,217,0.1)":"rgba(184,115,51,0.1)",color:e.type==="xc"?"#B8860B":e.type==="sj"?"#4A90D9":"#B87333",fontWeight:600}}>{e.type==="xc"?"Cross Country":e.type==="sj"?"Show Jumping":"Barrel Racing"}</span>
                  </div>
                  {e.ribbon==="star"&&<div style={{fontSize:9,color:"#D4A030",fontWeight:600,marginTop:2}}>{IC.star(10,"#D4A030")} Grand Championship Event</div>}
                  {e.requiresFlying&&<div style={{fontSize:9,color:"#9B6DD7"}}>Pegasus/Winged only</div>}
                  {e.requiresDragon&&<div style={{fontSize:9,color:"#D94040"}}>Dragon required (15 energy)</div>}
                  {/* Rewards Preview */}
                  <div style={{marginTop:6,padding:"5px 6px",borderRadius:6,background:"rgba(180,140,60,0.12)",border:"1px solid rgba(74,122,58,0.1)"}}>
                    <div style={{fontSize:8,fontWeight:700,color:"#B8860B",marginBottom:3}}>REWARDS (1st Place)</div>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap",fontSize:8,color:"#6a5a42"}}>
                      <span>{IC.coin(8)} {Math.round(e.entryFee*3)}+</span>
                      <span>{IC.gem(8)} {e.ribbon==="star"?20:e.ribbon==="gold"?10:5}</span>
                      <span>{IC.star(8)} {e.ribbon==="star"?50:e.ribbon==="gold"?25:15} XP</span>
                      <span style={{color:e.ribbon==="star"?"#D4A030":e.ribbon==="gold"?"#D4A030":e.ribbon==="silver"?"#8B9DAF":"#B87333"}}>{e.ribbon==="star"?"Star":e.ribbon==="gold"?"Gold":e.ribbon==="silver"?"Silver":"Bronze"} Ribbon</span>
                    </div>
                    {e.ribbon==="star"&&<div style={{fontSize:8,color:"#9B6DD7",marginTop:2}}>Chance: Dragon Essence, Rare Tack</div>}
                  </div>
                </div>))}
            </div></div>
          :<div>
            <button style={{background:"none",border:"none",color:"#8a7a68",cursor:"pointer",fontSize:12,marginBottom:8,fontFamily:"inherit"}} onClick={()=>{setSelectedEvent(null);setEventHorse(null);}}>Back to Events</button>
            <h3 style={{fontSize:14,color:"#D4A030",marginBottom:6}}>{selectedEvent.name} <span style={{fontSize:11,color:"#8a7a68"}}>({selectedEvent.stat} | Entry: {selectedEvent.entryFee})</span></h3>
            <p style={{color:"#8a7a68",fontSize:11,marginBottom:8}}>Select your horse to compete against 5 bot racers. Your best horse for this event is shown first ⭐</p>
            {/* Sticky action bar at top */}
            <div style={{position:"sticky",top:60,zIndex:20,marginBottom:10}}>
              <button style={{...s.bt("#D4A030",!eventHorse||coins<selectedEvent.entryFee),width:"100%",fontSize:13,padding:"12px"}} onClick={()=>{if(!eventHorse){notify("Tap a horse below to select it first!","info");return;}doCompete(eventHorse,selectedEvent);setSelectedEvent(null);setEventHorse(null);}}>{eventHorse?`🏁 Enter Race with ${eventHorse.name} (${selectedEvent.entryFee}c)`:"Select a horse below ↓"}</button>
            </div>
            {horses.length>6&&<input value={horseSearch} onChange={e=>setHorseSearch(e.target.value)} placeholder="🔍 Search by name or breed..." style={{width:"100%",boxSizing:"border-box",padding:"8px 12px",borderRadius:10,border:"1px solid rgba(139,108,65,0.2)",marginBottom:10,fontSize:12,fontFamily:"inherit",background:"rgba(255,255,255,0.8)",color:"#3a2e1c"}}/>}
            {(()=>{
              const stat=selectedEvent.stat;
              const eligible=horses.filter(h=>!h.injured&&(!selectedEvent.requiresFlying||(h.isPegasus||h.isWinged)));
              const q=horseSearch.trim().toLowerCase();
              const filtered=q?eligible.filter(h=>(h.name||"").toLowerCase().includes(q)||(h.breed||"").toLowerCase().includes(q)):eligible;
              // Sort best-for-this-event first (relevant stat desc, then level)
              const sorted=[...filtered].sort((a,b)=>((b.stats?.[stat]||0)-(a.stats?.[stat]||0))||((b.level||0)-(a.level||0)));
              const bestId=sorted[0]?.id;
              if(sorted.length===0)return <div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>No matching horses.{selectedEvent.requiresFlying?" This event needs a Pegasus/Winged horse.":""}</div>;
              return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8,maxHeight:"50vh",overflowY:"auto"}}>
                {sorted.map(h=>(
                  <div key={h.id} style={{...s.cd,cursor:"pointer",position:"relative",border:eventHorse?.id===h.id?"2px solid #4A7A3A":h.id===bestId?"2px solid #D4A030":"1px solid rgba(138,160,190,0.1)"}} onClick={()=>setEventHorse(h)}>
                    {h.id===bestId&&<div style={{position:"absolute",top:4,right:4,fontSize:8,padding:"2px 6px",borderRadius:8,background:"#D4A030",color:"white",fontWeight:700}}>⭐ BEST</div>}
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <HorseSVG horse={h} size={45}/>
                      <div><div style={{fontWeight:700,fontSize:11}}>{h.name}{h.isPegasus?" 🦄":""}{h.isWinged?" 🪽":""}</div>
                        <div style={{fontSize:9,color:"#8a7a68"}}>{h.breed} Lv.{h.level}</div>
                        <div style={{fontSize:10,color:RARITY_CONFIG[h.rarity]?.color,fontWeight:700}}>{stat}: {h.stats?.[stat]||0}</div></div>
                    </div></div>))}
              </div>;
            })()}
          </div>}
        </div>)}
        {view==="compete"&&compResult&&(<div style={{...s.cd,maxWidth:480,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:12}}>
            <div style={{fontSize:48,marginBottom:4}}>{compResult.placement<=1?IC.trophy():compResult.placement<=2?IC.ribbon(12,"#8B9DAF"):compResult.placement<=3?IC.ribbon(12,"#B87333"):IC.mood()}</div>
            <h3 style={{fontSize:22,color:compResult.won?"#D4A030":"#D94040",textShadow:compResult.placement<=1?"0 0 20px rgba(212,160,48,0.4)":"none"}}>{compResult.placement<=1?"GOLD RIBBON!":compResult.placement===2?"Silver Ribbon!":compResult.won?"Bronze Ribbon!":"No ribbon this time..."}</h3>
            <div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>{compResult.eventName}</div>
            <div style={{padding:"6px 12px",borderRadius:8,background:compResult.won?"rgba(74,122,58,0.08)":"rgba(220,60,60,0.06)",fontSize:11,color:compResult.won?"#B8860B":"#9a8568",fontStyle:"italic",marginBottom:4}}>
              {compResult.placement<=1?pick(["Absolute domination! The crowd goes WILD!","A performance for the ages! Legendary run!","Flawless victory! Nobody even came close!","The champion has spoken! What a race!"])
              :compResult.placement===2?pick(["SO close! Just inches behind the winner!","A photo finish! You almost had it!","Silver is nothing to sneeze at!","What a battle for the top spot!"])
              :compResult.won?pick(["Clutch finish! Snatched that podium spot!","The comeback was REAL!","Fought hard for that bronze!"])
              :pick(["The competition was fierce today...","Sometimes the horse just doesn't feel it","Shake it off — champions are built from losses","Every great rider has off days!"])}
            </div>
          </div>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:11,color:"#8a7a68",marginBottom:4}}>LEADERBOARD</div>
            {compResult.leaderboard.map((r,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 8px",borderRadius:6,marginBottom:2,background:r.isPlayer?"rgba(212,160,48,0.15)":"transparent"}}>
                <span style={{width:20,fontSize:12,fontWeight:700,color:i===0?"#D4A030":i<=2?"#4A90D9":"#5A6A80"}}>#{i+1}</span>
                <span style={{flex:1,fontSize:11,color:r.isPlayer?"#D4A030":"#C8D0D8",fontWeight:r.isPlayer?700:400}}>{r.name}{r.isPlayer?" (YOU)":""}</span>
                <span style={{fontSize:10,color:"#8a7a68"}}>{r.breed||""}</span>
                <span style={{fontSize:10,color:"#8a7a68",fontFamily:"monospace"}}>{Math.round(r.power)}</span>
              </div>))}
          </div>
          <div style={{display:"flex",gap:14,justifyContent:"center",margin:"10px 0"}}>
            <div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:700,color:"#D4A030"}}>+{compResult.coinGain}</div><div style={{fontSize:9,color:"#8a7a68"}}>Coins</div></div>
            {compResult.gemGain>0&&<div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:700,color:"#a855f7"}}>+{compResult.gemGain}</div><div style={{fontSize:9,color:"#8a7a68"}}>Gems</div></div>}
            <div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:700,color:"#22c55e"}}>+{compResult.xpGain}</div><div style={{fontSize:9,color:"#8a7a68"}}>XP</div></div>
            {compResult.dragonEssenceReward>0&&<div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:700,color:"#D94040"}}>+{compResult.dragonEssenceReward}</div><div style={{fontSize:9,color:"#8a7a68"}}>Ess</div></div>}
          </div>
          {compResult.injury&&<div style={{padding:"4px 12px",background:"rgba(239,68,68,0.15)",borderRadius:8,color:"#fca5a5",fontSize:12,textAlign:"center",margin:"8px 0"}}>{compResult.injuryType} (Sev:{compResult.severity})</div>}
          <div style={{display:"flex",gap:6,justifyContent:"center",marginTop:10}}><button style={s.bt("#a855f7")} onClick={()=>setCompResult(null)}>Race Again</button><button style={s.bt("#6B4A30")} onClick={()=>{setCompResult(null);setView("stable");}}>Stable</button></div>
        </div>)}

        {view==="dragons"&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>{IC.dragon()} DRAGONS</h2>
          {!canAccessDragons?<div style={{...s.cd,textAlign:"center",padding:30,color:"#8a7a68"}}>Unlock Region 2 to access Dragons!</div>:<div>
            <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>{[["roster","Roster("+dragons.length+")"],["summon","Summon"],["forge","Forge"],["bond","Bond"],["quests","Quests"],["battle","Battle"],["fly","Fly"],["active","Active"]].map(([k,l])=><button key={k} style={s.nb(dragonView===k)} onClick={()=>setDragonView(k)}>{l}</button>)}</div>
            <div style={{fontSize:11,color:"#8a7a68",marginBottom:10}}>{IC.fire()}Essences:{dragonEssences} | Shards: {Object.entries(dragonShards).filter(([,v])=>v>0).map(([k,v])=>`${k}:${v}`).join(" ")||"none"}</div>

            {dragonView==="roster"&&<div>
              {dragons.length===0?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>No dragons yet!</div>:
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:8}}>
                {dragons.map(d=>{const tc=DRAGON_TIER_CONFIG[d.tier];return(
                  <div key={d.id} style={{...s.cd,textAlign:"center",borderColor:`${d.dragonData?.color}30`}}>
                    <DragonSVG dragon={d} size={65}/><div style={{fontWeight:700,fontSize:11,color:d.dragonData?.color}}>{d.name}</div>
                    <div style={{fontSize:9,color:tc?.color}}>{tc?.label} Lv.{d.level}</div>
                    {d.tier!=="shard"&&<EnergyBar current={d.energy} max={d.maxEnergy}/>}
                    {d.tier!=="shard"&&d.tier!=="elder"&&<button style={{...s.bt("#D4A030"),marginTop:4,fontSize:9,padding:"4px 8px"}} onClick={()=>upgradeDragon(d)}>Upgrade</button>}
                  </div>);})}
              </div>}
            </div>}

            {dragonView==="summon"&&<div>
              <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Elder Relics: 120 gems | Shard pity: {8-dragonPity} | True Dragon pity: {40-dragonPityTrue}</p>
              <div style={{...s.cd,marginBottom:12,padding:10}}><div style={{fontSize:11,color:"#D94040",fontWeight:600}}>Elder Relics Banner</div><div style={{fontSize:10,color:"#8a7a68"}}>35% Common Relic (+500 coins) | 30% Rare Relic (+3 ess) | 29% Shard | 6% True Dragon</div></div>
              <div style={{display:"flex",gap:8,marginBottom:14}}>
                <button style={s.bt("#D94040",gems<120)} onClick={()=>{const r=doDragonSummon(false);if(r)setDragonSummonResults(r);}}>x1 (120)</button>
                <button style={s.bt("#D4A030",gems<1080)} onClick={()=>{const r=doDragonSummon(true);if(r)setDragonSummonResults(r);}}>x10 (1080)</button>
              </div>
              {dragonSummonResults&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:6}}>
                {dragonSummonResults.map((r,i)=><div key={i} style={{...s.cd,textAlign:"center"}}>
                  {r.type==="dragon"&&<div style={{display:"contents"}}><DragonSVG dragon={r.dragon} size={45}/><div style={{fontSize:10,fontWeight:700,color:r.dragon.dragonData?.color}}>TRUE DRAGON!</div></div>}
                  {r.type==="shard"&&<div style={{display:"contents"}}><div style={{fontSize:24}}>{r.dragonType?.icon}</div><div style={{fontSize:10,color:r.dragonType?.color}}>{r.dragonType?.name} Shard</div></div>}
                  {r.type==="rareRelic"&&<div style={{fontSize:10,color:"#4A90D9"}}>{IC.gem()}+3 Essence</div>}
                  {r.type==="commonRelic"&&<div style={{fontSize:10,color:"#8a7a68"}}>{IC.coin()}+500 Coins</div>}
                </div>)}</div>}
            </div>}

            {dragonView==="forge"&&<div>
              <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Combine {SHARDS_TO_FORGE} shards to forge a dragon.</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:8}}>
                {DRAGON_TYPES.map(dt=>{const count=dragonShards[dt.id]||0;return(
                  <div key={dt.id} style={{...s.cd,textAlign:"center",borderColor:`${dt.color}30`}}>
                    <div style={{fontSize:22}}>{dt.icon}</div><div style={{fontWeight:600,fontSize:11,color:dt.color}}>{dt.name}</div>
                    <div style={{fontSize:10,color:"#8a7a68"}}>{count}/{SHARDS_TO_FORGE}</div>
                    <div style={{height:4,background:"rgba(60,55,90,0.35)",borderRadius:2,margin:"4px 0"}}><div style={{width:`${(count/SHARDS_TO_FORGE)*100}%`,height:"100%",background:dt.color,borderRadius:2}}/></div>
                    <button style={{...s.bt(dt.color,count<SHARDS_TO_FORGE),fontSize:9,padding:"4px 8px"}} onClick={()=>forgeDragon(dt.id)} disabled={count<SHARDS_TO_FORGE}>Forge</button>
                  </div>);})}
              </div>
            </div>}

            {/* BOND - feed and level up dragons */}
            {dragonView==="bond"&&<div>
              <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Feed and bond with your dragons. Higher bond unlocks bigger stat boosts and faster energy regen!</p>
              {dragons.filter(d=>d.tier!=="shard").length===0?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>You need a hatched dragon to bond with.</div>:
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:8}}>
                {dragons.filter(d=>d.tier!=="shard").map(d=>{
                  const bond=d.bond||0;
                  const xp=d.xp||0;
                  const xpNeed=(d.level||1)*40;
                  return <div key={d.id} style={{...s.cd,borderColor:`${d.dragonData?.color}30`}}>
                    <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:6}}>
                      <DragonSVG dragon={d} size={48}/>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:700,fontSize:12,color:d.dragonData?.color}}>{d.name}</div>
                        <div style={{fontSize:9,color:"#8a7a68"}}>{DRAGON_TIER_CONFIG[d.tier]?.label} · Lv.{d.level||1}</div>
                      </div>
                    </div>
                    {/* Bond bar */}
                    <div style={{fontSize:9,color:"#E85080",marginBottom:2}}>❤️ Bond: {bond}/100</div>
                    <div style={{height:6,background:"rgba(180,160,120,0.3)",borderRadius:3,marginBottom:5,overflow:"hidden"}}><div style={{width:`${bond}%`,height:"100%",background:"linear-gradient(90deg,#E85080,#FF6090)",borderRadius:3}}/></div>
                    {/* XP bar */}
                    <div style={{fontSize:9,color:"#4A90D9",marginBottom:2}}>⭐ XP: {xp}/{xpNeed}</div>
                    <div style={{height:6,background:"rgba(180,160,120,0.3)",borderRadius:3,marginBottom:8,overflow:"hidden"}}><div style={{width:`${(xp/xpNeed)*100}%`,height:"100%",background:"linear-gradient(90deg,#4A90D9,#60B0F0)",borderRadius:3}}/></div>
                    {/* Feed button */}
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      <button style={{...s.bt("#D94040",coins<200),fontSize:9,padding:"5px 10px",flex:1}} onClick={()=>{
                        if(coins<200){notify("Need 200 coins","error");return;}
                        setCoins(c=>c-200);
                        setDragons(prev=>prev.map(dr=>{
                          if(dr.id!==d.id)return dr;
                          let nb=Math.min(100,(dr.bond||0)+8);
                          let nx=(dr.xp||0)+12;let nl=dr.level||1;
                          while(nx>=nl*40){nx-=nl*40;nl++;try{sfx.levelUp();}catch(e){}}
                          return{...dr,bond:nb,xp:nx,level:nl,energy:Math.min(dr.maxEnergy,dr.energy+10)};
                        }));
                        notify("🍖 "+d.name+" loved the meat! +8 bond, +12 XP, +10 energy","success");
                      }}>🍖 Feed Meat (200c)</button>
                    </div>
                    {bond>=100&&<div style={{marginTop:6,padding:"4px 8px",borderRadius:8,background:"rgba(232,80,128,0.12)",fontSize:9,color:"#E85080",fontWeight:700,textAlign:"center"}}>💖 SOULBONDED — +20% boost!</div>}
                  </div>;
                })}
              </div>}
            </div>}

            {/* QUESTS - daily dragon quests */}
            {dragonView==="quests"&&<div>
              <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Send your active dragon on quests! Each takes time but rewards essences, gems, and shards.</p>
              {!activeDragon||activeDragon.tier==="shard"?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>Set an active dragon in the Active tab to send on quests.</div>:
              <div>
                <div style={{...s.cd,marginBottom:10,padding:10,background:`linear-gradient(135deg,${activeDragon.dragonData?.color}20,rgba(255,255,255,0.85))`}}>
                  <div style={{display:"flex",gap:10,alignItems:"center"}}>
                    <DragonSVG dragon={activeDragon} size={50}/>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:13,color:activeDragon.dragonData?.color}}>{activeDragon.name}</div>
                      <div style={{fontSize:10,color:"#8a7a68"}}>Energy: {activeDragon.energy}/{activeDragon.maxEnergy}</div>
                      <EnergyBar current={activeDragon.energy} max={activeDragon.maxEnergy}/>
                    </div>
                  </div>
                </div>
                {(()=>{
                  const day=Math.floor(Date.now()/86400000);
                  const dq=[
                    {id:"scout",name:"Scout the Skies",icon:"🌤️",desc:"A short reconnaissance flight.",energy:10,reward:{essences:2,coins:300},color:"#4A90D9"},
                    {id:"hunt",name:"Hunt for Treasure",icon:"💰",desc:"Search a hidden cave for treasure.",energy:20,reward:{essences:4,coins:800,gems:5},color:"#D4A030"},
                    {id:"deep",name:"Deep Cavern Dive",icon:"🕳️",desc:"Venture deep into ancient caverns.",energy:35,reward:{essences:8,gems:15,shardChance:0.5},color:"#9B6DD7"},
                    {id:"legend",name:"Legendary Hunt",icon:"⚔️",desc:"Hunt a legendary beast (high risk).",energy:50,reward:{essences:14,gems:30,shardChance:0.8},color:"#D94040"},
                  ];
                  return dq.map(q=>{
                    const claimed=miniGameData["dragonQ_"+q.id+"_"+day];
                    const canDo=activeDragon.energy>=q.energy;
                    return <div key={q.id} style={{...s.cd,marginBottom:6,borderLeft:`3px solid ${q.color}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{fontSize:28}}>{q.icon}</span>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:700,fontSize:12,color:q.color}}>{q.name}</div>
                          <div style={{fontSize:9,color:"#8a7a68",marginTop:1}}>{q.desc}</div>
                          <div style={{fontSize:9,color:"#9a8568",marginTop:3}}>⚡ {q.energy} energy · Reward: {q.reward.essences}✨{q.reward.coins?" "+q.reward.coins+"c":""}{q.reward.gems?" "+q.reward.gems+"💎":""}{q.reward.shardChance?" "+Math.round(q.reward.shardChance*100)+"% shard":""}</div>
                        </div>
                        {claimed?<span style={{fontSize:10,color:"#22c55e",fontWeight:700}}>✅ Done</span>:
                        <button style={{...s.bt(q.color,!canDo),fontSize:10}} onClick={()=>{
                          if(activeDragon.energy<q.energy){notify("Not enough dragon energy!","error");return;}
                          setDragons(prev=>prev.map(d=>d.id===activeDragon.id?{...d,energy:d.energy-q.energy,xp:(d.xp||0)+Math.round(q.energy*0.6)}:d));
                          setActiveDragon(p=>p?{...p,energy:p.energy-q.energy}:null);
                          setDragonEssences(e=>e+q.reward.essences);
                          if(q.reward.coins)setCoins(c=>c+q.reward.coins);
                          if(q.reward.gems)setGems(g=>g+q.reward.gems);
                          let gotShard=false;
                          if(q.reward.shardChance&&Math.random()<q.reward.shardChance){
                            const type=pick(DRAGON_TYPES);
                            setDragonShards(p=>({...p,[type.id]:(p[type.id]||0)+1}));
                            gotShard=true;
                            notify("🐉 Quest complete! +"+q.reward.essences+"✨ + "+type.name+" Shard!","legendary");
                          }else{
                            notify("🐉 Quest complete! +"+q.reward.essences+" essences"+(q.reward.coins?" +"+q.reward.coins+"c":"")+(q.reward.gems?" +"+q.reward.gems+"💎":""),"success");
                          }
                          setMiniGameData(d=>({...d,["dragonQ_"+q.id+"_"+day]:true}));
                          try{sfx.success();}catch(e){}
                        }}>{canDo?"Send":"⚡Low"}</button>}
                      </div>
                    </div>;
                  });
                })()}
                <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginTop:6}}>🔄 Quests refresh daily.</div>
              </div>}
            </div>}


            {/* BATTLE - turn-based dragon arena */}
            {dragonView==="battle"&&<div>
              {!dragonBattle?<div>
                <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Choose a dragon and challenge an opponent! Win essences, gems, and glory.</p>
                {dragons.filter(d=>d.tier!=="shard").length===0?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>You need a hatched dragon to battle.</div>:
                <div>
                  {/* Pick your dragon */}
                  <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Your Champion</div>
                  <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:6,marginBottom:12}}>
                    {dragons.filter(d=>d.tier!=="shard").map(d=>{
                      const sel=battleDragonId===d.id;
                      return <div key={d.id} onClick={()=>setBattleDragonId(d.id)} style={{flexShrink:0,width:90,textAlign:"center",padding:8,borderRadius:12,cursor:"pointer",background:sel?`${d.dragonData?.color}20`:"rgba(255,255,255,0.6)",border:sel?`2px solid ${d.dragonData?.color}`:"1px solid rgba(138,160,190,0.15)"}}>
                        <DragonSVG dragon={d} size={40}/>
                        <div style={{fontSize:9,fontWeight:700,color:d.dragonData?.color}}>{d.name}</div>
                        <div style={{fontSize:8,color:"#8a7a68"}}>Lv.{d.level||1} · {DRAGON_TIER_CONFIG[d.tier]?.label}</div>
                      </div>;
                    })}
                  </div>
                  {/* Opponents */}
                  <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Choose Your Foe</div>
                  {[
                    {name:"Wild Stormling",icon:"\u26C8",lvl:2,hp:60,atk:10,reward:{essences:3,coins:400},color:"#4A90D9",kind:"wild"},
                    {name:"Cave Wyrm",icon:"\uD83D\uDC32",lvl:5,hp:110,atk:16,reward:{essences:6,coins:900,gems:5},color:"#9B6DD7",kind:"wild"},
                    {name:"Rival: ValkyrieStar's Dragon",icon:"\uD83D\uDD25",lvl:8,hp:170,atk:24,reward:{essences:10,gems:20,sp:30},color:"#D94040",kind:"rival"},
                    {name:"Ancient Elder Drake",icon:"\uD83D\uDC09",lvl:12,hp:260,atk:34,reward:{essences:18,gems:40,shard:true},color:"#D4A030",kind:"boss"},
                  ].map((foe,i)=>{
                    const myD=dragons.find(d=>d.id===battleDragonId);
                    return <div key={i} style={{...s.cd,marginBottom:6,borderLeft:`3px solid ${foe.color}`,opacity:myD?1:0.5}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{fontSize:26}}>{foe.icon}</span>
                        <div style={{flex:1}}>
                          <div style={{fontSize:12,fontWeight:700,color:foe.color}}>{foe.name}</div>
                          <div style={{fontSize:9,color:"#8a7a68"}}>Lv.{foe.lvl} · {foe.hp} HP · Reward: {foe.reward.essences}\u2728{foe.reward.coins?" "+foe.reward.coins+"c":""}{foe.reward.gems?" "+foe.reward.gems+"\uD83D\uDC8E":""}{foe.reward.shard?" + Shard!":""}</div>
                        </div>
                        <button style={{...s.bt(foe.color,!myD),fontSize:10}} onClick={()=>{
                          if(!myD){notify("Pick your dragon first!","error");return;}
                          const myMaxHP=80+(myD.level||1)*15+(DRAGON_TIER_CONFIG[myD.tier]?.multiplier||1)*30;
                          setDragonBattle({foe:{...foe,maxHp:foe.hp,curHp:foe.hp},myD,myMaxHP,myHp:myMaxHP,log:["A "+foe.name+" appears! "+myD.name+" roars!"],turn:"player",over:false,defending:false});
                        }}>Fight</button>
                      </div>
                    </div>;
                  })}
                </div>}
              </div>:(()=>{
                const b=dragonBattle;const myD=b.myD;
                const doPlayerMove=(move)=>{
                  if(b.turn!=="player"||b.over)return;
                  let log=[...b.log];let foeHp=b.foe.curHp;let myHp=b.myHp;let defending=false;
                  const myAtk=8+(myD.level||1)*2+(DRAGON_TIER_CONFIG[myD.tier]?.multiplier||1)*4;
                  if(move==="attack"){const dmg=myAtk+randInt(-3,5);foeHp-=dmg;log.push("\uD83D\uDD25 "+myD.name+" attacks for "+dmg+" damage!");}
                  else if(move==="special"){if(myD.energy<10){log.push("\u26A1 Not enough energy for a special!");}else{const dmg=Math.round(myAtk*1.8)+randInt(0,8);foeHp-=dmg;setDragons(p=>p.map(d=>d.id===myD.id?{...d,energy:Math.max(0,d.energy-10)}:d));log.push("\u2728 "+myD.name+" unleashes "+(myD.dragonData?.affinity||"dragon")+" breath for "+dmg+" damage!");}}
                  else if(move==="defend"){defending=true;myHp=Math.min(b.myMaxHP,myHp+Math.round(b.myMaxHP*0.12));log.push("\uD83D\uDEE1\uFE0F "+myD.name+" defends and recovers a little.");}
                  if(foeHp<=0){
                    log.push("\uD83C\uDF89 Victory! "+b.foe.name+" is defeated!");
                    const r=b.foe.reward;
                    setDragonEssences(e=>e+r.essences);if(r.coins)setCoins(c=>c+r.coins);if(r.gems)setGems(g=>g+r.gems);if(r.sp)setStarPoints(s=>s+r.sp);
                    if(r.shard){const t=pick(DRAGON_TYPES);setDragonShards(p=>({...p,[t.id]:(p[t.id]||0)+1}));log.push("\uD83D\uDC09 You won a "+t.name+" Shard!");}
                    setDragons(p=>p.map(d=>d.id===myD.id?{...d,xp:(d.xp||0)+15}:d));
                    setDragonBattle({...b,foe:{...b.foe,curHp:0},myHp,log,over:true,won:true});
                    try{sfx.success();}catch(e){}return;
                  }
                  setDragonBattle({...b,foe:{...b.foe,curHp:foeHp},myHp,log,turn:"foe",defending});
                  setTimeout(()=>{
                    setDragonBattle(prev=>{
                      if(!prev||prev.over)return prev;
                      let l=[...prev.log];let mh=prev.myHp;
                      let fdmg=prev.foe.atk+randInt(-4,6);if(prev.defending)fdmg=Math.round(fdmg*0.5);
                      mh-=fdmg;l.push("\uD83D\uDC32 "+prev.foe.name+" strikes for "+fdmg+" damage!");
                      if(mh<=0){l.push("\uD83D\uDC80 "+myD.name+" was defeated... Try a stronger dragon!");return{...prev,myHp:0,log:l,over:true,won:false};}
                      return{...prev,myHp:mh,log:l,turn:"player",defending:false};
                    });
                  },800);
                };
                return <div>
                  {/* Battle arena */}
                  <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(217,64,64,0.08),rgba(74,144,217,0.06))"}}>
                    {/* Foe */}
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                      <span style={{fontSize:32}}>{b.foe.icon}</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:11,fontWeight:700,color:b.foe.color}}>{b.foe.name}</div>
                        <div style={{height:10,background:"rgba(180,160,120,0.3)",borderRadius:5,overflow:"hidden"}}><div style={{width:`${Math.max(0,(b.foe.curHp/b.foe.maxHp)*100)}%`,height:"100%",background:"linear-gradient(90deg,#D94040,#FF6060)",transition:"width 0.3s"}}/></div>
                        <div style={{fontSize:8,color:"#8a7a68"}}>{Math.max(0,b.foe.curHp)}/{b.foe.maxHp} HP</div>
                      </div>
                    </div>
                    <div style={{textAlign:"center",fontSize:18,color:"#9a8568"}}>⚔️</div>
                    {/* Me */}
                    <div style={{display:"flex",alignItems:"center",gap:10,marginTop:8}}>
                      <DragonSVG dragon={myD} size={40}/>
                      <div style={{flex:1}}>
                        <div style={{fontSize:11,fontWeight:700,color:myD.dragonData?.color}}>{myD.name} (You)</div>
                        <div style={{height:10,background:"rgba(180,160,120,0.3)",borderRadius:5,overflow:"hidden"}}><div style={{width:`${Math.max(0,(b.myHp/b.myMaxHP)*100)}%`,height:"100%",background:"linear-gradient(90deg,#22c55e,#4ade80)",transition:"width 0.3s"}}/></div>
                        <div style={{fontSize:8,color:"#8a7a68"}}>{Math.max(0,b.myHp)}/{b.myMaxHP} HP · \u26A1{myD.energy}</div>
                      </div>
                    </div>
                  </div>
                  {/* Battle log */}
                  <div style={{...s.cd,marginBottom:10,maxHeight:110,overflowY:"auto",padding:8}}>
                    {b.log.slice(-6).map((l,i)=><div key={i} style={{fontSize:10,color:"#5a6a7a",padding:"2px 0"}}>{l}</div>)}
                  </div>
                  {/* Actions */}
                  {!b.over?<div style={{display:"flex",gap:6}}>
                    <button style={{...s.bt("#D94040"),flex:1,fontSize:11}} onClick={()=>doPlayerMove("attack")}>\uD83D\uDD25 Attack</button>
                    <button style={{...s.bt("#9B6DD7",myD.energy<10),flex:1,fontSize:11}} onClick={()=>doPlayerMove("special")}>\u2728 Special (10\u26A1)</button>
                    <button style={{...s.bt("#4A90D9"),flex:1,fontSize:11}} onClick={()=>doPlayerMove("defend")}>\uD83D\uDEE1\uFE0F Defend</button>
                  </div>:<button style={{...s.bt(b.won?"#22c55e":"#8a7a68"),width:"100%"}} onClick={()=>{setDragonBattle(null);setActiveDragon(p=>{const fresh=dragons.find(d=>d.id===myD.id);return fresh||p;});}}>{b.won?"\uD83C\uDFC6 Claim & Return":"Return"}</button>}
                </div>;
              })()}
            </div>}

            {/* FLY - dragon sky flight mini-adventure */}
            {dragonView==="fly"&&<div>
              {!dragonFlyGame?<div>
                <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Soar through the clouds on your dragon! Tap to flap and fly through rings to collect treasure. Faster dragons score more.</p>
                {dragons.filter(d=>d.tier!=="shard").length===0?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>You need a hatched dragon to fly.</div>:
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:6}}>
                  {dragons.filter(d=>d.tier!=="shard").map(d=>(
                    <div key={d.id} style={{...s.cd,textAlign:"center",cursor:"pointer",border:`1px solid ${d.dragonData?.color}30`}} onClick={()=>{
                      setDragonFlyGame({dragon:d,y:50,vy:0,dist:0,rings:0,gems:0,obstacles:[],t:0,over:false,started:false});
                    }}>
                      <DragonSVG dragon={d} size={42}/>
                      <div style={{fontSize:10,fontWeight:700,color:d.dragonData?.color}}>{d.name}</div>
                      <div style={{fontSize:8,color:"#8a7a68"}}>Fly!</div>
                    </div>))}
                </div>}
              </div>:<DragonFlyMiniGame game={dragonFlyGame} setGame={setDragonFlyGame} onEnd={(rings,gems)=>{setGems(g=>g+gems);setDragonEssences(e=>e+Math.floor(rings/3));notify("\uD83C\uDF1F Flight over! +"+gems+" gems, +"+Math.floor(rings/3)+" essences",rings>5?"success":"info");setDragons(p=>p.map(d=>d.id===dragonFlyGame.dragon.id?{...d,xp:(d.xp||0)+rings*2}:d));}}/>}
            </div>}

            {dragonView==="active"&&<div>
              <p style={{color:"#8a7a68",fontSize:11,marginBottom:10}}>Set active dragon for stat boosts, breeding, and Dragon Trials.</p>
              <div style={{...s.cd,marginBottom:10,padding:8}}><div style={{fontSize:11,fontWeight:600}}>Active: {activeDragon?<span style={{color:activeDragon.dragonData?.color}}>{activeDragon.name} ({DRAGON_TIER_CONFIG[activeDragon.tier]?.label})</span>:<span style={{color:"#8a7a68"}}>None</span>}</div>
                {activeDragon&&activeDragon.tier!=="shard"&&<EnergyBar current={activeDragon.energy} max={activeDragon.maxEnergy}/>}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:6}}>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center",border:!activeDragon?"2px solid #D4A030":"1px solid rgba(138,160,190,0.1)"}} onClick={()=>setActiveDragon(null)}><div style={{fontSize:11,color:"#8a7a68"}}>None</div></div>
                {dragons.filter(d=>d.tier!=="shard").map(d=>(
                  <div key={d.id} style={{...s.cd,cursor:"pointer",textAlign:"center",border:activeDragon?.id===d.id?`2px solid ${d.dragonData?.color}`:"1px solid rgba(138,160,190,0.1)"}} onClick={()=>setActiveDragon(d)}>
                    <DragonSVG dragon={d} size={45}/><div style={{fontSize:10,fontWeight:600,color:d.dragonData?.color}}>{d.name}</div>
                    <EnergyBar current={d.energy} max={d.maxEnergy}/></div>))}
              </div>
            </div>}
          </div>}
        </div>)}

        {view==="regions"&&(<div>
          <h2 style={{fontSize:20,marginBottom:4,color:"#4a3c28"}}>EVERVALE REGIONS</h2>
          <p style={{color:"#8a7a68",fontSize:11,marginBottom:14}}>Total wins: {totalWins} | Current: {(REGIONS.find(r=>r.id===currentRegion)||REGIONS[0]).name}</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8}}>
            {REGIONS.map(r=>{const unlocked=unlockedRegions.includes(r.id);return(
              <div key={r.id} style={{...s.cd,borderColor:unlocked?`${r.color}40`:"rgba(100,116,139,0.1)",opacity:unlocked?1:0.6}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                  <span style={{fontSize:22}}>{r.icon}</span>
                  <div><div style={{fontWeight:700,fontSize:12,color:r.color}}>{r.name}</div><div style={{fontSize:9,color:"#8a7a68"}}>Region {r.id}</div></div>
                </div>
                {unlocked?<div style={{fontSize:10,color:"#86efac"}}>Unlocked{currentRegion===r.id?" (Current)":""}</div>
                :<div><div style={{fontSize:9,color:"#8a7a68",marginBottom:4}}>{r.unlockCost.toLocaleString()} coins | {r.winsRequired} wins</div>
                  <button style={s.bt(r.color,coins<r.unlockCost||totalWins<r.winsRequired)} onClick={()=>unlockRegion(r)}>Unlock</button></div>}
                {r.id===4&&!unlocked&&<div style={{fontSize:8,color:"#D94040",marginTop:4}}>Unlocks: Dragons + Winged</div>}
              </div>);})}
          </div>
        </div>)}

        {view==="market"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>{IC.shop(18)} Marketplace</h2>
          <p style={{fontSize:11,color:"#8a7a68",textAlign:"center",marginBottom:10}}>Horses from trainers across Willowmere. Deals change daily!</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:8}}>
            {marketListings.map((l,idx)=>{
              const sellerNames=["Farmer Jack","Breeder Sue","Ranch Hand Tom","Trader Lily","Old McGee","Coach Rivera"];
              const comments={common:["Honest horse, honest price!","Good starter, treats included!","Friendly fella, great with kids"],rare:["This one's special, I tell ya!","Don't see these every day!","Premium bloodline right here"],elite:["*whispers* You won't find better","Champion potential, guaranteed","This horse has FIRE in its eyes"],legendary:["Once in a lifetime opportunity!","I shouldn't be selling this...","The stuff of legends, literally"],mythic:["I have CHILLS showing you this","This horse appeared in a dream I had","Rumor has it, it can fly... almost"]};
              const rComments=comments[l.horse.rarity]||comments.common;
              return(<div key={l.id} style={{...s.cd,borderColor:`${RARITY_CONFIG[l.horse.rarity]?.color}30`,background:["legendary","mythic"].includes(l.horse.rarity)?`linear-gradient(135deg,${RARITY_CONFIG[l.horse.rarity]?.color}08,rgba(255,255,255,0.9))`:"rgba(255,255,255,0.88)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <HorseSVG horse={l.horse} size={55} animate/>
                  <div style={{flex:1}}><div style={{fontWeight:700,fontSize:12}}>{l.horse.name}</div><div style={{fontSize:9,color:"#8a7a68"}}>{l.horse.breed}</div><RarityStars rarity={l.horse.rarity} size={9}/></div>
                </div>
                <div style={{padding:"4px 8px",borderRadius:6,background:"rgba(160,140,100,0.05)",fontSize:9,color:"#8a7a68",fontStyle:"italic",margin:"6px 0"}}>
                  {IC.farmer(14)} <b>{sellerNames[idx%sellerNames.length]}</b>: "{pick(rComments)}"
                </div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:13,fontWeight:700,color:"#D4A030"}}>{IC.coin(20)}{l.price.toLocaleString()}</span>
                  <button style={s.bt("#D4A030",coins<l.price)} onClick={()=>{buyFromMarket(l);if(Math.random()<0.2)triggerLucky();}}>Buy</button>
                </div>
              </div>)})}
          </div>
        </div>)}

        {view==="pegasus"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>{"✨"} Pegasus Ascension</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Transform your most worthy horse into a legendary winged being</div>

          {/* Lore card */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(155,109,215,0.1),rgba(74,144,217,0.06))",textAlign:"center",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,bottom:0,opacity:0.05,background:"repeating-linear-gradient(45deg,#9B6DD7 0px,transparent 2px,transparent 10px)"}}/>
            <div style={{fontSize:40,marginBottom:4}}>{"🦄"}</div>
            <div style={{fontSize:12,color:"#9B6DD7",fontWeight:700,marginBottom:6}}>The Legend of the Pegasus</div>
            <div style={{fontSize:10,color:"#5a6a7a",lineHeight:1.8,fontStyle:"italic",padding:"0 8px"}}>
              Long ago, the first horses of Willowmere gazed at the stars and wished for wings.
              The Sky Mother heard their wish and said: "Prove your bond with your rider is true,
              and I shall give you the sky." Complete the Celestial Trials to prove your worth.
            </div>
          </div>

          {/* Celestial Quests */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{fontSize:13,fontWeight:700,color:"#9B6DD7"}}>{"⭐"} Celestial Trials</div>
              <div style={{fontSize:11,color:celestialComplete>=2?"#22c55e":"#D4A030",fontWeight:700}}>{celestialComplete}/5 (need 2)</div>
            </div>
            {/* Progress bar */}
            <div style={{height:8,background:"rgba(0,0,0,0.2)",borderRadius:4,marginBottom:12,overflow:"hidden"}}>
              <div style={{height:"100%",width:(celestialComplete/2*100)+"%",maxWidth:"100%",background:celestialComplete>=2?"linear-gradient(90deg,#22c55e,#9B6DD7)":"linear-gradient(90deg,#D4A030,#9B6DD7)",borderRadius:4,transition:"width 0.5s"}}/>
            </div>
            {celestialQuests.map((q,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,padding:"6px 10px",borderRadius:10,background:q.done?"rgba(34,197,113,0.06)":"rgba(240,232,218,0.6)",border:"1px solid "+(q.done?"rgba(34,197,113,0.15)":"rgba(139,108,65,0.08)")}}>
                <span style={{fontSize:18}}>{q.done?"✅":"⬜"}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:11,color:q.done?"#86efac":"#5a6a7a",fontWeight:q.done?600:400}}>{q.name}</div>
                  <div style={{height:4,background:"rgba(60,55,90,0.35)",borderRadius:2,marginTop:3}}>
                    <div style={{width:`${Math.min(100,(q.progress/q.target)*100)}%`,height:"100%",background:q.done?"#22c55e":"#4A90D9",borderRadius:2,transition:"width 0.3s"}}/>
                  </div>
                </div>
                <span style={{fontSize:10,color:q.done?"#22c55e":"#8a7a68",fontWeight:600}}>{q.progress}/{q.target}</span>
              </div>))}
          </div>

          {/* Ascension Chamber */}
          {canTransformPegasus&&<div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(155,109,215,0.12),rgba(212,160,48,0.08))",textAlign:"center"}}>
            <div style={{fontSize:16,fontWeight:700,color:"#D4A030",marginBottom:6}}>{"🌟"} The Sky Mother Awaits!</div>
            <div style={{fontSize:11,color:"#5a6a7a",marginBottom:12}}>Tap a horse to transform them into a Pegasus forever!</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:8}}>
              {horses.filter(h=>!h.isPegasus).map(h=>(
                <div key={h.id} style={{...s.cd,textAlign:"center",cursor:"pointer",border:"2px solid rgba(155,109,215,0.3)",transition:"all 0.3s",background:"rgba(155,109,215,0.05)"}} onClick={()=>{
                    transformToPegasus(h);try{sfx.summon();}catch(e){}
                }}>
                  <HorseSVG horse={h} size={50}/>
                  <div style={{fontSize:10,fontWeight:600,color:"#4a3c28",marginTop:4}}>{h.name}</div>
                  <div style={{fontSize:9,color:"#9B6DD7"}}>Bond: {h.bond||0}</div>
                  <div style={{fontSize:9,color:"#D4A030",marginTop:2}}>Tap to Ascend</div>
                </div>
              ))}
            </div>
          </div>}

          {/* Already have pegasus */}
          {pegasusUnlocked&&<div style={{...s.cd,textAlign:"center",padding:14,background:"linear-gradient(135deg,rgba(155,109,215,0.1),rgba(212,160,48,0.08))"}}>
            <div style={{fontSize:40,marginBottom:4}}>{"🦄"}</div>
            <div style={{color:"#9B6DD7",fontWeight:700,fontSize:16}}>Pegasus Unlocked!</div>
            <div style={{fontSize:10,color:"#5a6a7a",marginTop:6,lineHeight:1.7}}>Your Pegasus has access to the Sky Realm, aerial competitions, and grants +10 power in all races.</div>
            {horses.filter(h=>h.isPegasus).map(h=><div key={h.id} style={{marginTop:10,padding:10,background:"rgba(155,109,215,0.06)",borderRadius:12}}>
              <HorseSVG horse={h} size={60}/>
              <div style={{fontSize:12,fontWeight:700,color:"#D4A030",marginTop:4}}>{h.name}</div>
              <div style={{fontSize:9,color:"#9B6DD7"}}>Winged Champion of Willowmere</div>
            </div>)}

            {/* Pegasus Powers */}
            <div style={{marginTop:14,textAlign:"left"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#D4A030",marginBottom:8,textAlign:"center"}}>Pegasus Powers</div>
              {[
                {name:"Sky Dash",desc:"+10 power in all competitions",emoji:"⚡",unlocked:true},
                {name:"Cloud Walk",desc:"Access to Sky Realm region",emoji:"☁️",unlocked:true},
                {name:"Star Dust",desc:"2x coins from aerial events",emoji:"✨",unlocked:true},
                {name:"Wind Shield",desc:"50% less injury chance in races",emoji:"🛡️",unlocked:horses.filter(h=>h.isPegasus).some(h=>(h.bond||0)>=60)},
                {name:"Aurora Wings",desc:"Boost all herd mood by +5 daily",emoji:"🌈",unlocked:horses.filter(h=>h.isPegasus).some(h=>(h.bond||0)>=80)},
                {name:"Celestial Bond",desc:"Can breed Pegasus foals",emoji:"💫",unlocked:horses.filter(h=>h.isPegasus).some(h=>(h.bond||0)>=90)},
              ].map(p=><div key={p.name} style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,padding:"6px 10px",borderRadius:10,background:p.unlocked?"rgba(34,197,113,0.06)":"rgba(240,232,218,0.7)",opacity:p.unlocked?1:0.5}}>
                <span style={{fontSize:18}}>{p.unlocked?p.emoji:"🔒"}</span>
                <div><div style={{fontSize:11,color:p.unlocked?"#4a3c28":"#9a8568",fontWeight:600}}>{p.name}</div>
                <div style={{fontSize:9,color:p.unlocked?"#8a7a68":"#9a8568"}}>{p.desc}</div></div>
              </div>)}
            </div>
          </div>}

          {/* SKY REALM - unlocked features */}
          {pegasusUnlocked&&<div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,144,217,0.1),rgba(200,168,255,0.08))"}}>
            <div style={{fontSize:14,fontWeight:700,color:"#9B6DD7",marginBottom:8,textAlign:"center"}}>☁️ Sky Realm</div>
            <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Exclusive activities for your winged companion</div>

            {/* Aerial Race */}
            <div style={{padding:12,borderRadius:12,background:"rgba(74,144,217,0.06)",marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{fontSize:12,fontWeight:700,color:"#4A90D9"}}>🏁 Cloud Sprint</div>
                <div style={{fontSize:9,color:"#8a7a68"}}>Race through the sky rings</div></div>
                <button style={{...s.bt("#4A90D9"),fontSize:10}} onClick={()=>{
                  const peg=horses.find(h=>h.isPegasus);
                  if(!peg){notify("Need a Pegasus!","error");return;}
                  const won=Math.random()>0.3;
                  if(won){setCoins(c=>c+200);setGems(g=>g+15);setStarPoints(p=>p+20);notify("☁️ Cloud Sprint WON! +200c +15💎 +20SP","success");}
                  else{setCoins(c=>c+50);notify("Good effort! +50 coins","info");}
                }}>Race (Free)</button>
              </div>
            </div>

            {/* Sky Blessing - daily */}
            <div style={{padding:12,borderRadius:12,background:"rgba(200,168,255,0.06)",marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{fontSize:12,fontWeight:700,color:"#9B6DD7"}}>🌟 Sky Mother's Blessing</div>
                <div style={{fontSize:9,color:"#8a7a68"}}>Daily gift from above</div></div>
                {(()=>{const day=Math.floor(Date.now()/86400000);const claimed=miniGameData["skyBless_"+day];
                  return claimed?<span style={{fontSize:10,color:"#22c55e",fontWeight:600}}>✅ Claimed</span>:
                  <button style={{...s.bt("#9B6DD7"),fontSize:10}} onClick={()=>{
                    setGems(g=>g+10);setCoins(c=>c+100);setStarPoints(p=>p+5);
                    setMiniGameData(d=>({...d,["skyBless_"+day]:true}));
                    notify("🌟 Sky blessing! +10💎 +100c +5SP","success");
                  }}>Claim</button>;
                })()}
              </div>
            </div>

            {/* Pegasus Roster */}
            <div style={{padding:12,borderRadius:12,background:"rgba(212,160,48,0.06)"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#D4A030",marginBottom:6}}>🦄 Your Pegasi: {horses.filter(h=>h.isPegasus).length}</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {horses.filter(h=>h.isPegasus).map(h=><div key={h.id} style={{textAlign:"center",padding:6,borderRadius:10,background:"rgba(155,109,215,0.08)"}}>
                  <HorseSVG horse={h} size={40}/>
                  <div style={{fontSize:9,color:"#4a3c28",fontWeight:600}}>{h.name}</div>
                  <div style={{fontSize:8,color:"#9B6DD7"}}>Bond {h.bond||0}</div>
                </div>)}
              </div>
              <div style={{fontSize:9,color:"#8a7a68",marginTop:8,textAlign:"center"}}>Ascend more horses to grow your winged herd!</div>
            </div>
          </div>}

          {/* Not ready yet */}
          {!canTransformPegasus&&!pegasusUnlocked&&<div style={{...s.cd,textAlign:"center",padding:14}}>
            <div style={{fontSize:30,marginBottom:4,filter:"grayscale(0.5)"}}>{"🦄"}</div>
            <div style={{fontSize:12,color:"#9a8568",fontWeight:600}}>Complete 2 Celestial Trials to unlock Ascension</div>
            <div style={{fontSize:10,color:"#9a8568",marginTop:4}}>You've completed {celestialComplete} so far. Keep going!</div>
          </div>}
        </div>)}

        

        {/* RANCH */}
        {view==="ranch"&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>{IC.home(18)} Your Ranch</h2>
          <div style={{fontSize:11,color:"#8a7a68",marginBottom:8}}>Ranch Beauty: {IC.star(16)}{ranchBeauty} | Title: {playerTitle}</div>

          {/* Pets */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.paw(14)} Pets</div>
            {pets.length>0&&<div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap"}}>{pets.map(p=><div key={p.id} style={{padding:"6px 12px",borderRadius:12,background:"rgba(60,55,90,0.3)",fontSize:12}}>{renderBadge(p.emoji)} {p.name}</div>)}</div>}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:6}}>
              {PET_TYPES.filter(p=>!pets.find(x=>x.id===p.id)).map(p=>(
                <div key={p.id} style={{...s.cd,textAlign:"center",cursor:"pointer"}} onClick={()=>adoptPet(p)}>
                  <div style={{fontSize:28}}>{renderBadge(p.emoji)}</div>
                  <div style={{fontWeight:600,fontSize:11}}>{p.name}</div>
                  <div style={{fontSize:9,color:"#8a7a68"}}>{p.desc}</div>
                  <div style={{fontSize:10,color:"#C8960A",marginTop:4}}>{p.cost} coins</div>
                </div>))}
            </div>
          </div>

          {/* Buildings */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.hammer(14)} Build</div>
            {ranchBuildings.length>0&&<div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>{ranchBuildings.map((b,i)=>{const item=RANCH_ITEMS.find(r=>r.id===b);return item?<span key={i} style={{padding:"4px 10px",borderRadius:10,background:"rgba(60,55,90,0.35)",fontSize:11}}>{item.icon} {item.name}</span>:null;})}</div>}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6}}>
              {RANCH_ITEMS.filter(r=>!ranchBuildings.includes(r.id)).map(r=>(
                <div key={r.id} style={{...s.cd,cursor:"pointer"}} onClick={()=>buildRanch(r)}>
                  <div style={{fontSize:24,textAlign:"center"}}>{r.icon}</div>
                  <div style={{fontWeight:600,fontSize:11,textAlign:"center"}}>{r.name}</div>
                  <div style={{fontSize:9,color:"#8a7a68",textAlign:"center"}}>{r.desc}</div>
                  <div style={{fontSize:10,color:"#C8960A",textAlign:"center",marginTop:4}}>{r.cost} coins</div>
                </div>))}
            </div>
          </div>

          {/* Horse Mastery */}
          <div style={{...s.cd}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.chart(14)} Horse Mastery</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:6}}>Own multiple of the same breed for bonus stat boosts!</div>
            {[...new Set(horses.map(h=>h.breed))].map(breed=>{const count=horses.filter(h=>h.breed===breed).length;const ml=MASTERY_LEVELS.find((_,i,a)=>!a[i+1]||a[i+1].count>count)||MASTERY_LEVELS[0];
              return count>=2?<div key={breed} style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,padding:"4px 8px",borderRadius:8,background:"rgba(160,140,100,0.06)"}}>
                <span style={{fontSize:11,fontWeight:600,color:"#4a3c28",flex:1}}>{breed}</span>
                <span style={{fontSize:10,color:"#8a7a68"}}>x{count}</span>
                <span style={{fontSize:9,padding:"2px 8px",borderRadius:8,background:"rgba(180,140,60,0.12)",color:"#B8860B"}}>{ml.name} +{ml.bonus}%</span>
              </div>:null;})}
          </div>
        </div>)}

        {/* QUESTS */}

        {/* ===== GROOMING SPA ===== */}

        {/* ===== TRAIT COLLECTION (Traitdex) ===== */}
        {view==="traitdex"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>🧬 Trait Collection</h2>
          {(()=>{
            const allTraits=HORSE_TRAITS.filter(t=>t.rare);
            // Which traits the player has discovered (owns a horse with it)
            const owned={};
            horses.forEach(h=>{if(h.specialTrait&&h.specialTrait!=="none")owned[h.specialTrait]=(owned[h.specialTrait]||0)+1;});
            const discoveredCount=allTraits.filter(t=>owned[t.id]).length;
            const pct=Math.round((discoveredCount/allTraits.length)*100);
            return <div>
              <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Discover all {allTraits.length} special traits by collecting & breeding horses!</div>
              {/* Progress */}
              <div style={{...s.cd,marginBottom:14,background:"linear-gradient(135deg,rgba(155,109,215,0.12),rgba(255,255,255,0.85))",textAlign:"center"}}>
                <div style={{fontSize:13,fontWeight:800,color:"#9B6DD7"}}>{discoveredCount} / {allTraits.length} Traits Discovered</div>
                <div style={{height:10,background:"rgba(180,160,120,0.3)",borderRadius:5,overflow:"hidden",margin:"8px 0 4px"}}><div style={{width:pct+"%",height:"100%",background:"linear-gradient(90deg,#9B6DD7,#C8A8F0)",borderRadius:5,transition:"width 0.5s"}}/></div>
                <div style={{fontSize:9,color:"#8a7a68"}}>{pct}% complete{pct===100?" — Trait Master! 🏆":""}</div>
              </div>
              {/* Milestone rewards */}
              <div style={{...s.cd,marginBottom:14}}>
                <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>🎁 Collection Milestones</div>
                {[
                  {need:3,key:"traitdex_3",label:"Discover 3 traits",coins:2000,gems:30,sp:0,extra:null},
                  {need:7,key:"traitdex_7",label:"Discover 7 traits",coins:5000,gems:75,sp:25,extra:null},
                  {need:11,key:"traitdex_11",label:"Discover 11 traits",coins:10000,gems:150,sp:50,extra:"5 keys",keys:5},
                  {need:14,key:"traitdex_14",label:"Discover ALL 14 — Trait Master!",coins:25000,gems:400,sp:150,extra:"Mythic horse + 20 keys",keys:20,horse:true},
                ].map(ms=>{
                  const reached=discoveredCount>=ms.need;
                  const claimed=claimedRewards.includes(ms.key);
                  return <div key={ms.key} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:10,marginBottom:5,background:claimed?"rgba(34,197,94,0.08)":reached?"rgba(212,160,48,0.1)":"rgba(240,232,218,0.5)",border:ms.need===14?"1px solid rgba(212,160,48,0.4)":"none"}}>
                    <span style={{fontSize:18}}>{ms.need===14?"🏆":"🎁"}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:11,fontWeight:700,color:ms.need===14?"#D4A030":"#4a3c28"}}>{ms.label}</div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>{ms.coins.toLocaleString()}c +{ms.gems}💎{ms.sp?" +"+ms.sp+"SP":""}{ms.extra?" + "+ms.extra:""}</div>
                    </div>
                    <span style={{fontSize:9,color:"#9a8568",fontWeight:600}}>{discoveredCount}/{ms.need}</span>
                    {claimed?<span style={{fontSize:10,color:"#22c55e",fontWeight:700}}>✅</span>:
                     reached?<button style={{...s.bt(ms.need===14?"linear-gradient(135deg,#D4A030,#E8C040)":"#9B6DD7"),fontSize:9,padding:"6px 10px"}} onClick={()=>{
                       setCoins(c=>c+ms.coins);setGems(g=>g+ms.gems);if(ms.sp)setStarPoints(p=>p+ms.sp);if(ms.keys)setSilverKeys(k=>k+ms.keys);
                       if(ms.horse){const champ=generateHorse("mythic");champ.name="Trailblazer";champ.bond=80;champ.specialTrait="champion";champ.source="traitmaster";setHorses(prev=>[...prev,champ]);}
                       setClaimedRewards(r=>[...r,ms.key]);
                       notify((ms.need===14?"🏆 TRAIT MASTER! ":"🎁 Milestone! ")+"+"+ms.coins.toLocaleString()+"c +"+ms.gems+"💎"+(ms.horse?" + Trailblazer the Mythic!":""),"legendary");
                       try{sfx.levelUp?sfx.levelUp():sfx.success();}catch(e){}
                     }}>Claim</button>:
                     <span style={{fontSize:9,color:"#9a8568"}}>🔒</span>}
                  </div>;
                })}
              </div>
              {/* Trait grid */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                {allTraits.map(t=>{
                  const count=owned[t.id]||0;
                  const has=count>0;
                  return <div key={t.id} style={{...s.cd,padding:"12px 10px",textAlign:"center",opacity:has?1:0.55,border:has?"2px solid #9B6DD7":"1px dashed rgba(139,108,65,0.3)",background:has?"linear-gradient(135deg,rgba(155,109,215,0.08),rgba(255,255,255,0.9))":"rgba(240,232,218,0.5)"}}>
                    <div style={{fontSize:26,marginBottom:4,filter:has?"none":"grayscale(1) opacity(0.5)"}}>{t.name.split(" ")[0]}</div>
                    <div style={{fontSize:11,fontWeight:700,color:has?"#9B6DD7":"#9a8568"}}>{has?t.name.split(" ").slice(1).join(" "):"???"}</div>
                    <div style={{fontSize:8,color:"#8a7a68",marginTop:3,minHeight:22}}>{has?t.desc:"Not yet discovered"}</div>
                    {has&&<div style={{fontSize:9,color:"#22a55e",fontWeight:700,marginTop:4}}>✓ {count} horse{count!==1?"s":""}</div>}
                  </div>;
                })}
              </div>
              {/* Your trait horses list */}
              {discoveredCount>0&&<div style={{marginTop:16}}>
                <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>🐴 Your Trait Horses</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                  {horses.filter(h=>h.specialTrait&&h.specialTrait!=="none").map(h=>{
                    const t=HORSE_TRAITS.find(x=>x.id===h.specialTrait);
                    return <div key={h.id} style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setSelectedHorse(h);setView("horse");}}>
                      <HorseSVG horse={h} size={50} animate/>
                      <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c"}}>{h.name}</div>
                      <div style={{fontSize:9,padding:"1px 6px",borderRadius:8,background:"rgba(155,109,215,0.15)",color:"#9B6DD7",fontWeight:700,display:"inline-block",marginTop:3}}>{t?.name}</div>
                    </div>;
                  })}
                </div>
              </div>}
            </div>;
          })()}
        </div>)}

        {view==="grooming"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>🧖 Grooming Spa</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:14}}>Pamper your horses to boost bond, mood & earn rewards!</div>
          {!groomGame?<div>
            {horses.length===0?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>Get a horse first!</div>:
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
              {horses.map(h=>(
                <div key={h.id} style={{...s.cd,textAlign:"center",cursor:"pointer",border:`1px solid ${RARITY_CONFIG[h.rarity]?.color}30`}} onClick={()=>setGroomGame({horse:h,step:0,score:0,tasks:["brush","wash","braid","hoof"],done:false})}>
                  <HorseSVG horse={h} size={50} animate/>
                  <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c"}}>{h.name}</div>
                  <div style={{fontSize:8,color:"#8a7a68"}}>Bond {h.bond||0} · Mood {Math.round(h.mood||70)}%</div>
                  <div style={{fontSize:9,color:"#9B6DD7",marginTop:2,fontWeight:600}}>Pamper →</div>
                </div>))}
            </div>}
          </div>:(()=>{
            const g=groomGame;
            const taskInfo={brush:{icon:"🪮",name:"Brush the coat",hint:"Tap when the meter is in the green zone!"},wash:{icon:"🚿",name:"Wash & rinse",hint:"Tap to scrub — keep it steady!"},braid:{icon:"🎀",name:"Braid the mane",hint:"Tap in rhythm!"},hoof:{icon:"✨",name:"Polish the hooves",hint:"Final touch!"}};
            if(g.done){
              const stars=g.score>=4?3:g.score>=2?2:1;
              return <div style={{...s.cd,textAlign:"center"}}>
                <HorseSVG horse={g.horse} size={90} animate/>
                <div style={{fontSize:16,fontWeight:800,color:"#9B6DD7",marginTop:6}}>{g.horse.name} looks gorgeous!</div>
                <div style={{fontSize:24,margin:"6px 0"}}>{"⭐".repeat(stars)}{"☆".repeat(3-stars)}</div>
                <div style={{fontSize:11,color:"#8a7a68",marginBottom:10}}>Pampering complete! +{stars*5} bond, +{stars*8} mood, +{stars*60} coins</div>
                <button style={{...s.bt("#9B6DD7"),width:"100%"}} onClick={()=>{
                  const day=Math.floor(Date.now()/86400000);
                  const firstToday=!miniGameData["groomedToday_"+day];
                  const perfect=g.score>=4;
                  let bonusC=0,bonusG=0;
                  if(firstToday)bonusC+=200;
                  if(perfect)bonusG+=5;
                  setHorses(prev=>prev.map(h=>h.id===g.horse.id?{...h,bond:Math.min(100,(h.bond||0)+stars*5),mood:Math.min(100,(h.mood||70)+stars*8),grooming:Math.min(100,(h.grooming||70)+30)}:h));
                  setCoins(c=>c+stars*60+bonusC);setStarPoints(p=>p+stars*3);if(bonusG)setGems(g2=>g2+bonusG);gainRiderXP(stars*4,"groom");
                  setMiniGameData(d=>({...d,["groomedToday_"+day]:true}));
                  notify("✨ "+g.horse.name+" pampered! +"+(stars*60+bonusC)+"c"+(perfect?" + 5💎 PERFECT!":"")+(firstToday?" (daily bonus!)":""),"success");setGroomGame(null);
                }}>Collect Rewards</button>
              </div>;
            }
            const task=g.tasks[g.step];const ti=taskInfo[task];
            return <div style={{...s.cd,textAlign:"center"}}>
              <div style={{fontSize:9,color:"#9B6DD7",fontWeight:600}}>STEP {g.step+1} OF {g.tasks.length}</div>
              <div style={{fontSize:40,margin:"8px 0"}}>{ti.icon}</div>
              <HorseSVG horse={g.horse} size={70} animate/>
              <div style={{fontSize:14,fontWeight:700,color:"#3a2e1c",marginTop:6}}>{ti.name}</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:12}}>{ti.hint}</div>
              <button style={{...s.bt("#22a55e"),width:"100%",fontSize:14,padding:"14px"}} onClick={()=>{
                const good=Math.random()<0.7; // 70% chance of a "great" tap
                const newScore=g.score+(good?1:0);
                try{good?sfx.success():sfx.click();}catch(e){}
                if(g.step+1>=g.tasks.length){setGroomGame({...g,score:newScore,done:true});}
                else{setGroomGame({...g,step:g.step+1,score:newScore});notify(good?"Perfect! ✨":"Good enough!","info");}
              }}>{ti.icon} Do it!</button>
              <button style={{...s.bt("#8a7a68"),width:"100%",marginTop:6,fontSize:11}} onClick={()=>setGroomGame(null)}>Cancel</button>
            </div>;
          })()}
        </div>)}

        {/* ===== TREASURE HUNT ===== */}
        {view==="treasure"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>🗺️ Treasure Hunt</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:14}}>Explore Willowmere's hidden spots for daily treasure!</div>
          {(()=>{
            const day=Math.floor(Date.now()/86400000);
            const huntsToday=miniGameData["treasureHunts_"+day]||0;
            const maxHunts=7;
            const hasSniffer=horses.some(h=>h.specialTrait==="treasure");
            const spots=[
              {name:"Whispering Cave",icon:"🕳️",color:"#9B6DD7"},
              {name:"Old Oak Hollow",icon:"🌳",color:"#22a55e"},
              {name:"Crystal Creek",icon:"💧",color:"#4A90D9"},
              {name:"Sunset Ridge",icon:"⛰️",color:"#E8884A"},
              {name:"Misty Meadow",icon:"🌸",color:"#E85080"},
              {name:"Abandoned Mill",icon:"🏚️",color:"#B8860B"},
              {name:"Moonlit Pond",icon:"🌙",color:"#6A5ACD"},
              {name:"Fox's Den",icon:"🦊",color:"#E8884A"},
              {name:"Wildflower Field",icon:"🌼",color:"#22a55e"},
              {name:"Hidden Waterfall",icon:"🏞️",color:"#4A90D9"},
            ];
            if(treasureState&&treasureState.revealed){
              const r=treasureState.reward;
              return <div style={{...s.cd,textAlign:"center"}}>
                <div style={{fontSize:50,margin:"10px 0"}}>{treasureState.spot.icon}</div>
                <div style={{fontSize:14,fontWeight:800,color:treasureState.spot.color}}>{treasureState.spot.name}</div>
                <div style={{fontSize:30,margin:"10px 0"}}>{r.jackpot?"💎🏆💎":"🎁"}</div>
                <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>{r.text}</div>
                <button style={{...s.bt("#D4A030"),width:"100%"}} onClick={()=>setTreasureState(null)}>Continue Exploring</button>
              </div>;
            }
            return <div>
              <div style={{...s.cd,marginBottom:12,textAlign:"center",background:"rgba(212,160,48,0.08)"}}>
                <div style={{fontSize:11,color:"#8a7a68"}}>Hunts remaining today</div>
                <div style={{fontSize:20,fontWeight:800,color:"#D4A030"}}>{Math.max(0,maxHunts-huntsToday)}/{maxHunts}</div>
                {hasSniffer&&<div style={{fontSize:9,color:"#9B6DD7",fontWeight:600,marginTop:2}}>💎 Treasure Sniffer in your stable — better luck!</div>}
              </div>
              {huntsToday>=maxHunts?<div style={{...s.cd,textAlign:"center",padding:20,color:"#8a7a68"}}>🌙 You've explored enough for today! Come back tomorrow for more treasure.</div>:
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                {spots.map((spot,i)=>(
                  <div key={i} style={{...s.cd,textAlign:"center",cursor:"pointer",border:`1px solid ${spot.color}40`}} onClick={()=>{
                    const roll=Math.random()-(hasSniffer?0.12:0);let reward;
                    if(roll<0.05)reward={jackpot:true,text:"JACKPOT! +2000c +50💎 + a free horse!",coins:2000,gems:50,horse:true};
                    else if(roll<0.25)reward={text:"+800 coins & 15 gems!",coins:800,gems:15};
                    else if(roll<0.45)reward={text:"+5 Silver Keys & 300 coins!",coins:300,keys:5};
                    else if(roll<0.65)reward={text:"+10 Charmed Clovers!",clovers:10};
                    else if(roll<0.85)reward={text:"+500 coins!",coins:500};
                    else reward={text:"+3 dragon essences & 200 coins!",coins:200,essences:3};
                    setCoins(c=>c+(reward.coins||0));if(reward.gems)setGems(g=>g+reward.gems);if(reward.keys)setSilverKeys(k=>k+reward.keys);if(reward.clovers)setCharmedClovers(c=>c+reward.clovers);if(reward.essences)setDragonEssences(e=>e+reward.essences);
                    if(reward.horse){const h=generateHorse(Math.random()<0.3?"elite":"rare");h.name="Found "+h.breed;h.source="treasure";setHorses(prev=>[...prev,h]);}
                    setMiniGameData(d=>({...d,["treasureHunts_"+day]:(d["treasureHunts_"+day]||0)+1}));
                    gainRiderXP(6,"treasure");
                    setTreasureState({spot,reward,revealed:true});
                    try{reward.jackpot?sfx.levelUp():sfx.success();}catch(e){}
                  }}>
                    <div style={{fontSize:36}}>{spot.icon}</div>
                    <div style={{fontSize:11,fontWeight:700,color:spot.color}}>{spot.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Search →</div>
                  </div>))}
              </div>}
            </div>;
          })()}
        </div>)}

        {/* ===== STABLE JOBS ===== */}
        {view==="jobs"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>💼 Stable Jobs</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:14}}>Take on jobs around Willowmere to earn steady income!</div>
          {(()=>{
            const day=Math.floor(Date.now()/86400000);
            const jobs=[
              {id:"muck",name:"Muck the Stalls",icon:"🧹",desc:"Clean out the stables.",pay:300,xp:4,color:"#B8860B"},
              {id:"deliver",name:"Hay Delivery",icon:"🚜",desc:"Deliver hay across the ranch.",pay:500,xp:6,color:"#22a55e"},
              {id:"train",name:"Train a Foal",icon:"🐴",desc:"Help train a young horse.",pay:700,xp:8,gems:3,color:"#4A90D9"},
              {id:"vet",name:"Assist the Vet",icon:"💉",desc:"Help care for sick horses.",pay:900,xp:10,gems:5,color:"#E85080"},
              {id:"guide",name:"Trail Guide",icon:"🥾",desc:"Lead a trail ride for visitors.",pay:1200,xp:12,gems:8,color:"#9B6DD7"},
              {id:"farrier",name:"Farrier's Helper",icon:"🔨",desc:"Help shoe the horses.",pay:850,xp:9,gems:4,color:"#8a7a68"},
              {id:"groom",name:"Show Groom",icon:"🎀",desc:"Prep horses for a big show.",pay:1000,xp:11,gems:6,color:"#E85080"},
              {id:"photo",name:"Ranch Photographer",icon:"📸",desc:"Take photos for the ranch website.",pay:600,xp:7,clovers:3,color:"#4A90D9"},
              {id:"lessons",name:"Riding Instructor",icon:"🏇",desc:"Teach beginners to ride.",pay:1400,xp:14,gems:10,color:"#D4A030"},
            ];
            return <div>
              <div style={{...s.cd,marginBottom:12,textAlign:"center",background:"rgba(34,165,94,0.08)"}}>
                <div style={{fontSize:10,color:"#8a7a68"}}>Each job can be done once per day · resets daily</div>
              </div>
              {jobs.map(job=>{
                const done=miniGameData["job_"+job.id+"_"+day];
                return <div key={job.id} style={{...s.cd,marginBottom:6,borderLeft:`3px solid ${job.color}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:28}}>{job.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12,fontWeight:700,color:job.color}}>{job.name}</div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>{job.desc}</div>
                      <div style={{fontSize:9,color:"#9a8568",marginTop:2}}>Pay: {job.pay}c · +{job.xp} Rider XP{job.gems?" · +"+job.gems+"💎":""}</div>
                    </div>
                    {done?<span style={{fontSize:10,color:"#22c55e",fontWeight:700}}>✅ Done</span>:
                    <button style={{...s.bt(job.color),fontSize:10}} onClick={()=>{
                      setCoins(c=>c+job.pay);if(job.gems)setGems(g=>g+job.gems);if(job.clovers)setCharmedClovers(c=>c+job.clovers);gainRiderXP(job.xp,"job");
                      setMiniGameData(d=>({...d,["job_"+job.id+"_"+day]:true}));
                      notify("💼 Job done! +"+job.pay+"c"+(job.gems?" +"+job.gems+"💎":""),"success");try{sfx.coin();}catch(e){}
                    }}>Work</button>}
                  </div>
                </div>;
              })}
            </div>;
          })()}
        </div>)}

        {view==="daily"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>🎁 Daily Rewards</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:14}}>Come back every day to collect all your free rewards!</div>

          {(()=>{
            const day=Math.floor(Date.now()/86400000);
            const keyClaimed=miniGameData["keyGift_"+day];
            const cloverClaimed=miniGameData["cloverDaily_"+day];
            const cookieClaimed=miniGameData["fortune_"+day];
            const wheelClaimed=dailyBonusClaimed;
            const totalAvailable=[keyClaimed,cloverClaimed,cookieClaimed,wheelClaimed].filter(x=>!x).length;
            return <div>
              {/* Summary banner */}
              <div style={{...s.cd,marginBottom:12,textAlign:"center",background:totalAvailable>0?"linear-gradient(135deg,rgba(212,160,48,0.15),rgba(155,109,215,0.06))":"rgba(74,122,58,0.08)"}}>
                {totalAvailable>0?<div style={{fontSize:13,fontWeight:700,color:"#D4A030"}}>🎉 You have {totalAvailable} reward{totalAvailable!==1?"s":""} to claim!</div>
                  :<div style={{fontSize:13,fontWeight:700,color:"#22c55e"}}>✅ All daily rewards claimed — see you tomorrow!</div>}
              </div>

              {/* DAILY PRIZE WHEEL */}
              <div style={{...s.cd,marginBottom:12,textAlign:"center",background:"linear-gradient(135deg,rgba(212,160,48,0.08),rgba(255,255,255,0.9))"}}>
                <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:6}}>{IC.dice(14)} Daily Prize Wheel</div>
                <div style={{fontSize:11,color:"#8a7a68",marginBottom:8}}>Spin once per day for free rewards!</div>
                {!wheelClaimed?<div>
                  <div style={{display:"flex",gap:4,justifyContent:"center",marginBottom:8,flexWrap:"wrap"}}>
                    {["500c","2000c","50g","150g","30SP","8 Keys","5🍀","Free Horse!","JACKPOT"].map((p,i)=>
                      <div key={i} style={{padding:"6px 10px",borderRadius:8,background:i===7?"linear-gradient(135deg,#9B6DD7,#7c3aed)":i===8?"linear-gradient(135deg,#D4A030,#E8C040)":"rgba(160,140,100,0.08)",color:i>=7?"white":"#3B2F20",fontSize:10,fontWeight:600}}>{p}</div>)}
                  </div>
                  <button style={{...s.bt("linear-gradient(135deg,#D4A030,#E8C040)"),padding:"10px 28px",fontSize:14}} onClick={()=>{
                    const roll=Math.random();let p;
                    if(roll<0.03){p={text:"JACKPOT! +5000c +200g +50SP!",coins:5000,gems:200,sp:50};}
                    else if(roll<0.08){p={text:"A free horse appeared!",horse:true};}
                    else{p=pick([{text:"+500 coins!",coins:500},{text:"+2000 coins!",coins:2000},{text:"+50 gems!",gems:50},{text:"+150 gems!",gems:150},{text:"+30 Star Points!",sp:30},{text:"+8 Silver Keys!",keys:8},{text:"+5 Charmed Clovers!",clovers:5},{text:"+1000 coins +50 gems!",coins:1000,gems:50}]);}
                    setCoins(c=>c+(p.coins||0));setGems(g=>g+(p.gems||0));if(p.sp)setStarPoints(s=>s+p.sp);if(p.keys)setSilverKeys(k=>k+p.keys);if(p.clovers)setCharmedClovers(c=>c+p.clovers);
                    if(p.horse){const h=generateHorse(Math.random()<0.3?"elite":"rare");h.source="wheel";h.name="Lucky "+h.breed;setHorses(prev=>[...prev,h]);}
                    setDailyBonusClaimed(true);notify(p.text,"success");try{sfx.wheel?sfx.wheel():sfx.success();}catch(e){}
                  }}>{IC.dice(14)} SPIN!</button>
                </div>
                :<div style={{padding:10,borderRadius:8,background:"rgba(74,122,58,0.08)",fontSize:12,color:"#22c55e",fontWeight:600}}>✅ Spun today! Come back tomorrow.</div>}
              </div>

              {/* QUICK DAILY GIFTS */}
              <div style={{...s.cd,marginBottom:12}}>
                <div style={{fontSize:13,fontWeight:700,color:"#3a2e1c",marginBottom:10}}>🎀 Free Daily Gifts</div>
                {/* Keys */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderRadius:10,background:"rgba(212,160,48,0.06)",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:24}}>🔑</span>
                    <div><div style={{fontSize:11,fontWeight:700,color:"#4a3c28"}}>Daily Keys</div><div style={{fontSize:9,color:"#8a7a68"}}>5-8 free summon keys</div></div></div>
                  {keyClaimed?<span style={{fontSize:11,color:"#22c55e",fontWeight:700}}>✅</span>:
                  <button style={{...s.bt("#D4A030"),fontSize:10}} onClick={()=>{const amt=5+Math.floor(Math.random()*4);setSilverKeys(k=>k+amt);setMiniGameData(d=>({...d,["keyGift_"+day]:true}));notify("🎁 +"+amt+" free keys!","success");}}>Claim</button>}
                </div>
                {/* Clovers */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderRadius:10,background:"rgba(74,122,58,0.06)",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:24}}>🍀</span>
                    <div><div style={{fontSize:11,fontWeight:700,color:"#4a3c28"}}>Daily Clovers</div><div style={{fontSize:9,color:"#8a7a68"}}>3-6 charmed clovers</div></div></div>
                  {cloverClaimed?<span style={{fontSize:11,color:"#22c55e",fontWeight:700}}>✅</span>:
                  <button style={{...s.bt("#22c55e"),fontSize:10}} onClick={()=>{const amt=3+Math.floor(Math.random()*4);setCharmedClovers(c=>c+amt);setMiniGameData(d=>({...d,["cloverDaily_"+day]:true}));notify("+"+amt+" Clovers! 🍀","success");}}>Claim</button>}
                </div>
                {/* Fortune cookie */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderRadius:10,background:"rgba(212,160,48,0.06)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:24}}>🥠</span>
                    <div><div style={{fontSize:11,fontWeight:700,color:"#4a3c28"}}>Fortune Cookie</div><div style={{fontSize:9,color:"#8a7a68"}}>A wish + coins</div></div></div>
                  {cookieClaimed?<span style={{fontSize:11,color:"#22c55e",fontWeight:700}}>✅</span>:
                  <button style={{...s.bt("#B8860B"),fontSize:10}} onClick={()=>{
                    const fortunes=["A rare horse will find you soon.","Today is lucky for racing!","Your bond with your horses grows stronger.","Adventure awaits beyond the meadow.","A new friend is on the way.","Great fortune favors the patient rider."];
                    const amt=100+Math.floor(Math.random()*200);setCoins(c=>c+amt);setMiniGameData(d=>({...d,["fortune_"+day]:true}));notify("🥠 "+pick(fortunes)+" (+"+amt+"c)","success");
                  }}>Open</button>}
                </div>
              </div>

              {/* LOGIN STREAK */}
              <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(155,109,215,0.08),rgba(255,255,255,0.9))"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <div style={{fontSize:14,fontWeight:700,color:"#9B6DD7"}}>🗓️ Login Streak</div>
                  <div style={{fontSize:11,color:"#D4A030",fontWeight:700}}>🔥 {loginStreak} day{loginStreak!==1?"s":""}</div>
                </div>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Log in every day for bigger rewards. Day 7 = a free Elite horse!</div>
                <div style={{display:"flex",gap:4,justifyContent:"space-between"}}>
                  {[{d:1,r:"500c",icon:"🪙"},{d:2,r:"30g",icon:"💎"},{d:3,r:"5🔑",icon:"🔑"},{d:4,r:"50g",icon:"💎"},{d:5,r:"10🍀",icon:"🍀"},{d:6,r:"100g",icon:"💎"},{d:7,r:"Horse!",icon:"🐴"}].map(dd=>{
                    const reached=((loginStreak-1)%7)+1>=dd.d;
                    const isToday=((loginStreak-1)%7)+1===dd.d;
                    return <div key={dd.d} style={{flex:1,textAlign:"center",padding:"8px 2px",borderRadius:10,background:isToday?"linear-gradient(135deg,#9B6DD7,#7c3aed)":reached?"rgba(155,109,215,0.12)":"rgba(160,140,100,0.06)",border:isToday?"2px solid #D4A030":"1px solid transparent"}}>
                      <div style={{fontSize:8,color:isToday?"white":"#9a8568",fontWeight:600}}>Day {dd.d}</div>
                      <div style={{fontSize:16,margin:"2px 0"}}>{reached?"✅":dd.icon}</div>
                      <div style={{fontSize:8,color:isToday?"white":reached?"#9B6DD7":"#9a8568",fontWeight:600}}>{dd.r}</div>
                    </div>;
                  })}
                </div>
              </div>
            </div>;
          })()}
        </div>)}
        {view==="quests"&&(<div>
          <h2 style={{fontSize:22,marginBottom:8,color:"#4a3c28",textAlign:"center"}}>{IC.scroll(18)} Quests & Prizes</h2>

          {/* STORY: The Search for Snowdrop */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(155,109,215,0.1),rgba(74,144,217,0.06))"}}>
            <div style={{fontSize:14,fontWeight:700,color:"#9B6DD7",marginBottom:4,textAlign:"center"}}>✨ The Search for Snowdrop</div>
            <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:10}}>Long ago you lost a magical foal named Snowdrop. Follow the trail to find your lost friend.</div>
            {(()=>{
              const steps=[
                {title:"A Faded Memory",desc:"Visit the open world and ride for the first time.",check:()=>true,reward:{coins:100,gems:5},hint:"Go to Ride and explore Evervale."},
                {title:"Hoofprints in the Meadow",desc:"Meet a rider in the open world who saw Snowdrop.",check:()=>true,reward:{coins:150,gems:8},hint:"Ride up to an NPC (the glowing markers)."},
                {title:"Follow the Trail",desc:"Complete the cross-country checkpoints to track Snowdrop's path.",check:()=>true,reward:{coins:200,gems:10},hint:"Ride through all 6 checkpoint rings in the east."},
                {title:"A Test of Worth",desc:"Win a competition to prove you're ready to reunite.",check:()=>horses.some(h=>h.wins>0),reward:{coins:300,gems:15},hint:"Win any race in Compete."},
                {title:"Reunion",desc:"Snowdrop returns to you — a beautiful Pegasus foal!",check:()=>true,reward:{coins:500,gems:30,horse:true},hint:"Claim your reward!"},
              ];
              const cur=storyMissions.snowdrop||0;
              if(cur>=steps.length){
                return <div style={{textAlign:"center",padding:8}}>
                  <div style={{fontSize:30}}>🦄</div>
                  <div style={{fontSize:12,color:"#22c55e",fontWeight:700}}>Snowdrop is home! Story complete.</div>
                  <div style={{fontSize:10,color:"#8a7a68",marginTop:4}}>Check your stable for your reunited friend.</div>
                </div>;
              }
              const step=steps[cur];
              const canClaim=step.check();
              return <div>
                <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:10}}>
                  {steps.map((_,i)=><div key={i} style={{width:i<cur?20:12,height:8,borderRadius:4,background:i<cur?"#22c55e":i===cur?"#9B6DD7":"rgba(122,107,90,0.25)",transition:"all 0.3s"}}/>)}
                </div>
                <div style={{padding:"10px 14px",borderRadius:12,background:"rgba(155,109,215,0.06)",borderLeft:"3px solid #9B6DD7"}}>
                  <div style={{fontSize:9,color:"#9B6DD7",fontWeight:600}}>CHAPTER {cur+1} OF {steps.length}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginTop:2}}>{step.title}</div>
                  <div style={{fontSize:10,color:"#5a6a7a",marginTop:4,lineHeight:1.6}}>{step.desc}</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:4,fontStyle:"italic"}}>💡 {step.hint}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
                    <span style={{fontSize:10,color:"#D4A030"}}>Reward: +{step.reward.coins}c +{step.reward.gems}💎{step.reward.horse?" + Snowdrop!":""}</span>
                    <button style={{...s.bt(canClaim?"#9B6DD7":"#9a8568",!canClaim),fontSize:10}} onClick={()=>{
                      if(!canClaim){notify("Complete the objective first!","error");return;}
                      setCoins(c=>c+step.reward.coins);setGems(g=>g+step.reward.gems);
                      if(step.reward.horse){const snow=generateHorse("legendary");snow.name="Snowdrop";snow.isPegasus=true;snow.classType="pegasus";snow.bond=80;snow.source="story";setHorses(p=>[...p,snow]);setPegasusUnlocked(true);notify("🦄 Snowdrop has returned to you!","legendary");}
                      else notify("Chapter complete! +"+step.reward.coins+"c +"+step.reward.gems+"💎","success");
                      setStoryMissions(m=>({...m,snowdrop:(m.snowdrop||0)+1}));
                    }}>{canClaim?"Claim":"Locked"}</button>
                  </div>
                </div>
              </div>;
            })()}
          </div>

          {/* STORY: The Champion's Path */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(212,160,48,0.1),rgba(232,128,74,0.06))"}}>
            <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:4,textAlign:"center"}}>🏆 The Champion's Path</div>
            <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:10}}>Rise from newcomer to legendary champion of Willowmere.</div>
            {(()=>{
              const steps=[
                {title:"The First Trophy",desc:"Win your very first competition.",check:()=>horses.some(h=>(h.wins||0)>=1),reward:{coins:200,gems:10},hint:"Win any race in Compete."},
                {title:"Proving Grounds",desc:"Win 5 competitions total.",check:()=>horses.reduce((s,h)=>s+(h.wins||0),0)>=5,reward:{coins:400,gems:20},hint:"Keep racing and winning."},
                {title:"Rising Star",desc:"Reach 300 Star Points.",check:()=>starPoints>=300,reward:{coins:600,gems:30},hint:"Earn SP from racing, riding, and bonding."},
                {title:"Train a Champion",desc:"Get a horse to level 10.",check:()=>horses.some(h=>(h.level||1)>=10),reward:{coins:800,gems:40},hint:"Train and care for a horse to raise its level."},
                {title:"Champion of Willowmere",desc:"Win 25 competitions and claim your crown!",check:()=>horses.reduce((s,h)=>s+(h.wins||0),0)>=25,reward:{coins:2000,gems:100,horse:true},hint:"Become the undisputed champion."},
              ];
              const cur=storyMissions.champion||0;
              if(cur>=steps.length)return <div style={{textAlign:"center",padding:8}}><div style={{fontSize:30}}>🏆</div><div style={{fontSize:12,color:"#22c55e",fontWeight:700}}>You are the Champion of Willowmere!</div></div>;
              const step=steps[cur];const canClaim=step.check();
              return <div>
                <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:10}}>{steps.map((_,i)=><div key={i} style={{width:i<cur?20:12,height:8,borderRadius:4,background:i<cur?"#22c55e":i===cur?"#D4A030":"rgba(160,140,100,0.25)"}}/>)}</div>
                <div style={{padding:"10px 14px",borderRadius:12,background:"rgba(212,160,48,0.06)",borderLeft:"3px solid #D4A030"}}>
                  <div style={{fontSize:9,color:"#D4A030",fontWeight:600}}>CHAPTER {cur+1} OF {steps.length}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginTop:2}}>{step.title}</div>
                  <div style={{fontSize:10,color:"#5a6a7a",marginTop:4,lineHeight:1.6}}>{step.desc}</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:4,fontStyle:"italic"}}>💡 {step.hint}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
                    <span style={{fontSize:10,color:"#D4A030"}}>+{step.reward.coins}c +{step.reward.gems}💎{step.reward.horse?" + Champion Horse!":""}</span>
                    <button style={{...s.bt(canClaim?"#D4A030":"#9a8568",!canClaim),fontSize:10}} onClick={()=>{
                      if(!canClaim){notify("Complete the objective first!","error");return;}
                      setCoins(c=>c+step.reward.coins);setGems(g=>g+step.reward.gems);
                      if(step.reward.horse){const champ=generateHorse("mythic");champ.name="Glory";champ.bond=70;champ.source="story";setHorses(p=>[...p,champ]);notify("🏆 Glory, your champion steed, joins you!","legendary");}
                      else notify("Chapter complete!","success");
                      setStoryMissions(m=>({...m,champion:(m.champion||0)+1}));
                    }}>{canClaim?"Claim":"Locked"}</button>
                  </div>
                </div>
              </div>;
            })()}
          </div>

          {/* STORY: The Lost Foal */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,144,217,0.1),rgba(34,197,94,0.05))"}}>
            <div style={{fontSize:14,fontWeight:700,color:"#4A90D9",marginBottom:4,textAlign:"center"}}>🐴 The Lost Foal</div>
            <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:10}}>A frightened foal is lost in the woods. Win its trust and bring it home.</div>
            {(()=>{
              const steps=[
                {title:"A Cry in the Woods",desc:"Explore the open world to search for the foal.",check:()=>true,reward:{coins:150,gems:5},hint:"Ride out into the Open World."},
                {title:"Gaining Trust",desc:"Forage 5 apples to coax the foal closer.",check:()=>true,reward:{coins:250,keys:3},hint:"Collect apples while riding."},
                {title:"A Gentle Heart",desc:"Reach bond 60 with any horse to prove you're kind.",check:()=>horses.some(h=>(h.bond||0)>=60),reward:{coins:400,gems:20},hint:"Groom and feed a horse to build bond."},
                {title:"Home at Last",desc:"The foal trusts you — welcome it to your stable!",check:()=>true,reward:{coins:500,gems:25,horse:true},hint:"Claim your new foal!"},
              ];
              const cur=storyMissions.lostfoal||0;
              if(cur>=steps.length)return <div style={{textAlign:"center",padding:8}}><div style={{fontSize:30}}>🐴</div><div style={{fontSize:12,color:"#22c55e",fontWeight:700}}>The lost foal is safe at home!</div></div>;
              const step=steps[cur];const canClaim=step.check();
              return <div>
                <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:10}}>{steps.map((_,i)=><div key={i} style={{width:i<cur?20:12,height:8,borderRadius:4,background:i<cur?"#22c55e":i===cur?"#4A90D9":"rgba(160,140,100,0.25)"}}/>)}</div>
                <div style={{padding:"10px 14px",borderRadius:12,background:"rgba(74,144,217,0.06)",borderLeft:"3px solid #4A90D9"}}>
                  <div style={{fontSize:9,color:"#4A90D9",fontWeight:600}}>CHAPTER {cur+1} OF {steps.length}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginTop:2}}>{step.title}</div>
                  <div style={{fontSize:10,color:"#5a6a7a",marginTop:4,lineHeight:1.6}}>{step.desc}</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:4,fontStyle:"italic"}}>💡 {step.hint}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
                    <span style={{fontSize:10,color:"#4A90D9"}}>+{step.reward.coins}c {step.reward.gems?"+"+step.reward.gems+"💎":""}{step.reward.keys?"+"+step.reward.keys+"🔑":""}{step.reward.horse?" + Foal!":""}</span>
                    <button style={{...s.bt(canClaim?"#4A90D9":"#9a8568",!canClaim),fontSize:10}} onClick={()=>{
                      if(!canClaim){notify("Complete the objective first!","error");return;}
                      setCoins(c=>c+step.reward.coins);if(step.reward.gems)setGems(g=>g+step.reward.gems);if(step.reward.keys)setSilverKeys(k=>k+step.reward.keys);
                      if(step.reward.horse){const foal=generateHorse("rare");foal.name="Pip";foal.bond=40;foal.source="story";setHorses(p=>[...p,foal]);notify("🐴 Pip the foal is home safe!","success");}
                      else notify("Chapter complete!","success");
                      setStoryMissions(m=>({...m,lostfoal:(m.lostfoal||0)+1}));
                    }}>{canClaim?"Claim":"Locked"}</button>
                  </div>
                </div>
              </div>;
            })()}
          </div>

          {/* COLLECTION MILESTONE TRACKS */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(212,160,48,0.1),rgba(255,255,255,0.85))"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:8}}>🏆 Collection Milestones</div>
            <div style={{fontSize:9,color:"#8a7a68",marginBottom:10}}>Hit these big goals for major one-time rewards!</div>
            {(()=>{
              const totalHorses=horses.length;
              const totalWins=horses.reduce((s,h)=>s+(h.wins||0),0);
              const totalDragons=dragons.filter(d=>d.tier!=="shard").length;
              const totalLegends=horses.filter(h=>h.rarity==="legendary"||h.rarity==="mythic").length;
              const tracks=[
                {icon:"🐴",name:"Horse Collector",cur:totalHorses,tiers:[
                  {at:10,key:"mh_horse10",coins:1500,gems:20},
                  {at:25,key:"mh_horse25",coins:4000,gems:50,keys:5},
                  {at:50,key:"mh_horse50",coins:10000,gems:120,keys:10},
                  {at:100,key:"mh_horse100",coins:30000,gems:300,keys:25,horse:"legendary"},
                ],color:"#9B6DD7"},
                {icon:"🏁",name:"Race Champion",cur:totalWins,tiers:[
                  {at:10,key:"mh_win10",coins:2000,gems:25},
                  {at:50,key:"mh_win50",coins:6000,gems:80,keys:5},
                  {at:100,key:"mh_win100",coins:15000,gems:180,keys:12},
                  {at:250,key:"mh_win250",coins:40000,gems:400,keys:30,horse:"mythic"},
                ],color:"#4A90D9"},
                {icon:"🐉",name:"Dragon Master",cur:totalDragons,tiers:[
                  {at:3,key:"mh_drag3",coins:3000,gems:40},
                  {at:6,key:"mh_drag6",coins:8000,gems:100,keys:8},
                  {at:10,key:"mh_drag10",coins:20000,gems:250,keys:20},
                ],color:"#D94040"},
                {icon:"✨",name:"Legend Hoarder",cur:totalLegends,tiers:[
                  {at:5,key:"mh_leg5",coins:4000,gems:60},
                  {at:15,key:"mh_leg15",coins:12000,gems:150,keys:10},
                  {at:30,key:"mh_leg30",coins:35000,gems:350,keys:25,horse:"mythic"},
                ],color:"#D4A030"},
              ];
              return tracks.map(tr=>{
                // find the next unclaimed tier
                const nextTier=tr.tiers.find(t=>!claimedRewards.includes(t.key));
                const allDone=!nextTier;
                const tier=nextTier||tr.tiers[tr.tiers.length-1];
                const reached=tr.cur>=tier.at;
                const pct=Math.min(100,(tr.cur/tier.at)*100);
                return <div key={tr.name} style={{padding:"8px 10px",borderRadius:10,marginBottom:6,background:"rgba(255,255,255,0.55)",borderLeft:`3px solid ${tr.color}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                    <span style={{fontSize:18}}>{tr.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:11,fontWeight:700,color:tr.color}}>{tr.name}</div>
                      <div style={{fontSize:8,color:"#8a7a68"}}>{allDone?"All milestones complete! 🏆":`Next: ${tier.at} (${tr.cur}/${tier.at}) → ${tier.coins.toLocaleString()}c +${tier.gems}💎${tier.keys?" +"+tier.keys+"🔑":""}${tier.horse?" + "+tier.horse+" horse!":""}`}</div>
                    </div>
                    {!allDone&&(reached?<button style={{...s.bt(tr.color),fontSize:9,padding:"6px 10px"}} onClick={()=>{
                      setCoins(c=>c+tier.coins);setGems(g=>g+tier.gems);if(tier.keys)setSilverKeys(k=>k+tier.keys);
                      if(tier.horse){const hz=generateHorse(tier.horse);hz.name=tier.horse==="mythic"?"Paragon":"Milestone";hz.bond=60;hz.source="milestone";setHorses(prev=>[...prev,hz]);}
                      setClaimedRewards(r=>[...r,tier.key]);
                      notify("🏆 Milestone! +"+tier.coins.toLocaleString()+"c +"+tier.gems+"💎"+(tier.horse?" + a "+tier.horse+" horse!":""),"legendary");
                      try{sfx.levelUp?sfx.levelUp():sfx.success();}catch(e){}
                    }}>Claim</button>:<span style={{fontSize:9,color:"#9a8568"}}>🔒</span>)}
                  </div>
                  {!allDone&&<div style={{height:5,background:"rgba(180,160,120,0.3)",borderRadius:3,overflow:"hidden"}}><div style={{width:pct+"%",height:"100%",background:tr.color,borderRadius:3}}/></div>}
                </div>;
              });
            })()}
          </div>

          {/* ACHIEVEMENTS */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>{IC.ribbon(14)} Achievements</div>
            {[{name:"First Steps",desc:"Own 1 horse",done:horses.length>=1,reward:"100c"},
              {name:"Stable Master",desc:"Own 10 horses",done:horses.length>=10,reward:"1000c+50g"},
              {name:"Horse Hoarder",desc:"Own 25 horses",done:horses.length>=25,reward:"3000c+100g"},
              {name:"Champion",desc:"Win 10 races",done:totalWins>=10,reward:"2000c"},
              {name:"Legend",desc:"Win 50 races",done:totalWins>=50,reward:"5000c+100g"},
              {name:"Unstoppable",desc:"Win 100 races",done:totalWins>=100,reward:"10000c+250g"},
              {name:"Dragon Tamer",desc:"Own a dragon",done:dragons.length>=1,reward:"500c"},
              {name:"Winged Wonder",desc:"Own a Pegasus",done:horses.some(h=>h.isPegasus),reward:"1000c+50g"},
              {name:"Social Butterfly",desc:"Have 5 friends",done:friends.length>=5,reward:"300c+20g"},
              {name:"Club Hero",desc:"Join a club",done:!!playerClub,reward:"500c"},
              {name:"Millionaire",desc:"Have 10000+ coins",done:coins>=10000,reward:"100g"},
              {name:"Tycoon",desc:"Have 100000+ coins",done:coins>=100000,reward:"500g"},
              {name:"Breeder",desc:"Breed 5 horses",done:horses.filter(h=>h.source==="bred").length>=5,reward:"2000c"},
              {name:"Explorer",desc:"Unlock 3 regions",done:unlockedRegions.length>=3,reward:"1500c+30g"},
              {name:"Best Friends",desc:"Reach bond 100 with a horse",done:horses.some(h=>(h.bond||0)>=100),reward:"2000c+40g"},
              {name:"Collector",desc:"Own a Mythic horse",done:horses.some(h=>h.rarity==="mythic"),reward:"3000c+80g"}
            ].map((a,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:"1px solid rgba(139,108,65,0.06)"}}>
              <div style={{width:24,height:24,borderRadius:6,background:a.done?"#B8860B":"rgba(160,140,100,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"white"}}>{a.done?"Done":"X"}</div>
              <div style={{flex:1}}><div style={{fontSize:11,fontWeight:600,color:a.done?"#B8860B":"#3B2F20"}}>{a.name}</div><div style={{fontSize:9,color:"#8a7a68"}}>{a.desc}</div></div>
              <div style={{fontSize:9,color:a.done?"#B8860B":"#B8A890"}}>{a.done?"Done!":a.reward}</div>
            </div>)}
          </div>

          {/* Story */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.book(14)} Story - Chapter {storyChapter}</div>
            {STORY_CHAPTERS.filter(c=>c.id<=storyChapter).map(ch=>{const done=ch.id<storyChapter||(ch.check(horses,totalWins));const current=ch.id===storyChapter;
              return(<div key={ch.id} style={{padding:10,borderRadius:12,marginBottom:6,background:done?"rgba(74,122,58,0.08)":current?"rgba(200,150,10,0.08)":"rgba(160,140,100,0.04)",border:current?"2px solid rgba(200,150,10,0.3)":"1px solid rgba(160,140,100,0.1)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontWeight:700,fontSize:12,color:done?"#B8860B":"#5A3E28"}}>{done?"Done ":current?"▶ ":""}Ch.{ch.id}: {ch.title}</div>
                  {done&&<span style={{fontSize:9,padding:"2px 8px",borderRadius:8,background:"rgba(180,140,60,0.15)",color:"#B8860B"}}>Complete</span>}
                </div>
                <div style={{fontSize:10,color:"#8a7a68",margin:"3px 0"}}>{ch.desc}</div>
                <div style={{fontSize:10,color:done?"#B8860B":"#B8A890"}}>Goal: {ch.goal}</div>
                {current&&!done&&ch.check(horses,totalWins)&&<button style={{...s.bt("#B8860B"),marginTop:6,fontSize:10}} onClick={()=>{setCoins(c=>c+ch.reward.coins);setGems(g=>g+(ch.reward.gems||0));if(ch.reward.title)setPlayerTitle(ch.reward.title);setStoryChapter(s=>Math.min(STORY_CHAPTERS.length,s+1));setStarPoints(p=>p+50);notify("Chapter "+ch.id+" complete! +"+ch.reward.coins+" coins","success");}}>Complete Chapter (+{ch.reward.coins}c +{ch.reward.gems}g)</button>}
              </div>);})}
          </div>

          {/* Daily Quests */}
          <div style={{...s.cd,marginBottom:12}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.scroll(14)} Daily Quests</div>
            {DAILY_QUESTS_TEMPLATE.map(q=>{const prog=Math.min(q.target,dailyProgress[q.track]||0);const done=prog>=q.target;
              return(<div key={q.id} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 8px",borderRadius:10,marginBottom:4,background:done?"rgba(74,122,58,0.06)":"transparent"}}>
                <div style={{width:24,height:24,borderRadius:8,background:done?"#B8860B":"rgba(160,140,100,0.12)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:10,fontWeight:700}}>{done?"Done":prog}</div>
                <div style={{flex:1}}><div style={{fontSize:11,color:"#4a3c28",fontWeight:done?400:600}}>{q.name}</div>
                  <div style={{height:4,background:"rgba(60,55,90,0.35)",borderRadius:2,marginTop:2}}><div style={{width:`${(prog/q.target)*100}%`,height:"100%",background:done?"#B8860B":"#C8960A",borderRadius:2}}/></div></div>
                <span style={{fontSize:9,color:"#8a7a68"}}>{q.reward.coins?q.reward.coins+"c ":""}{q.reward.gems?q.reward.gems+"g ":""}+{q.reward.sp}SP</span>
                {done&&<button style={{padding:"3px 8px",borderRadius:8,background:"#B8860B",color:"white",border:"none",fontSize:9,cursor:"pointer"}} onClick={()=>{if(q.reward.coins)setCoins(c=>c+q.reward.coins);if(q.reward.gems)setGems(g=>g+q.reward.gems);setStarPoints(p=>p+q.reward.sp);setDailyProgress(p=>({...p,[q.track]:-99}));notify("Quest reward claimed!","success");}}>Claim</button>}
              </div>);})}
          </div>

          {/* Weekly Event */}
          {weeklyEvent&&<div style={{...s.cd}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:4}}>{IC.ribbon()} Weekly Event: {weeklyEvent.name}</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Test your {weeklyEvent.stat}! Top finishers earn {IC.ribbon(14,"#D4A030")}Gold Ribbons and prizes.</div>
            <div style={{fontSize:9,color:"#D4A030",marginBottom:4}}>{IC.gear()} Ends in: {resetCountdown} (Monday 5PM CT)</div>
            <div style={{fontSize:10,color:"#C8960A"}}>Prize: {weeklyEvent.prize.coins} coins + {weeklyEvent.prize.sp} Star Points</div>
            <button style={{...s.bt("#C8960A"),marginTop:8}} onClick={()=>setView("compete")}>Enter Weekly Event</button>
          </div>}

          {/* Seasonal Festival */}
          <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(212,160,48,0.08),rgba(74,122,58,0.06))"}}>
            {(()=>{const month=new Date().getMonth();
              const festivals=[
                {name:"Frost Moon Festival",emoji:"❄️",desc:"The horses dance under icy moonlight. All grooming gives 2x bond!",color:"#4A90D9",reward:"Double bond from grooming"},
                {name:"Spring Blossom Race",emoji:"🌸",desc:"Cherry petals fall as the fastest horses compete for the Golden Blossom.",color:"#E85080",reward:"Race wins give +50% coins"},
                {name:"Spring Blossom Race",emoji:"🌸",desc:"The meadows are alive with color. Perfect time for breeding!",color:"#E85080",reward:"+20% legendary breed chance"},
                {name:"Summer Sun Championship",emoji:"☀️",desc:"The Grand Summer Championship brings riders from across Willowmere.",color:"#D4A030",reward:"All competitions give double XP"},
                {name:"Summer Sun Championship",emoji:"☀️",desc:"Long warm days mean happy, energetic horses!",color:"#D4A030",reward:"+10 mood to all horses daily"},
                {name:"Summer Sun Championship",emoji:"☀️",desc:"The hottest season — keep your horses hydrated!",color:"#D4A030",reward:"Treats give 2x bond"},
                {name:"Harvest Moon Gala",emoji:"🍂",desc:"The autumn harvest brings rare foraging treasures.",color:"#B8860B",reward:"Foraging finds rare items"},
                {name:"Harvest Moon Gala",emoji:"🍂",desc:"Golden leaves blanket the trails. A magical time for riding.",color:"#B8860B",reward:"+30% riding collectibles"},
                {name:"Harvest Moon Gala",emoji:"🍂",desc:"The horses seem extra grateful this season.",color:"#B8860B",reward:"Bond gains +3 from all sources"},
                {name:"Frost Moon Festival",emoji:"❄️",desc:"Snow falls softly on the stable rooftops.",color:"#4A90D9",reward:"Daily login gives 2x rewards"},
                {name:"Frost Moon Festival",emoji:"❄️",desc:"The Winter Starlight Show is coming! Dress your horses up!",color:"#4A90D9",reward:"Tack gives +2 competition power"},
                {name:"Frost Moon Festival",emoji:"❄️",desc:"A cozy winter month. The horses huddle close together.",color:"#4A90D9",reward:"Affirmations give 2x SP"},
              ];
              const f=festivals[month];
              return <div style={{textAlign:"center"}}>
                <div style={{fontSize:32,marginBottom:4}}>{f.emoji}</div>
                <div style={{fontSize:14,fontWeight:700,color:f.color,marginBottom:4}}>{f.name}</div>
                <div style={{fontSize:10,color:"#5a6a7a",lineHeight:1.7,fontStyle:"italic",marginBottom:8}}>{f.desc}</div>
                <div style={{display:"inline-block",padding:"4px 14px",borderRadius:12,background:"rgba(180,140,60,0.1)",fontSize:10,color:"#D4A030"}}>{"✨"} {f.reward}</div>
              </div>;
            })()}
          </div>

          {/* Random Daily Event */}
          <div style={{...s.cd,marginBottom:12}}>
            {(()=>{
              const day=Math.floor(Date.now()/86400000);
              const events=[
                {title:"Wandering Merchant",emoji:"🧳",desc:"A traveling merchant visits! They're offering rare treats at half price.",action:"Claim Gift",reward:()=>{setCoins(c=>c+100);notify("+100 coins from the merchant!","success");}},
                {title:"Lost Foal",emoji:"🐴",desc:"A lost foal wandered into your ranch! Caring for it earns you good karma.",action:"Help the Foal",reward:()=>{setStarPoints(sp=>sp+10);setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,(h.mood||70)+5)})));notify("+10 SP, all horses +5 mood!","success");}},
                {title:"Rainbow After Rain",emoji:"🌈",desc:"A beautiful rainbow appears over Willowmere! Your horses are inspired.",action:"Make a Wish",reward:()=>{setCoins(c=>c+50);setGems(g=>g+5);notify("+50 coins, +5 gems! Wish granted!","success");}},
                {title:"Butterfly Migration",emoji:"🦋",desc:"Thousands of butterflies pass through! The horses are mesmerized.",action:"Watch Together",reward:()=>{setHorses(hs=>hs.map(h=>({...h,bond:Math.min(100,(h.bond||0)+3),mood:Math.min(100,(h.mood||70)+8)})));notify("All horses +3 bond, +8 mood!","success");}},
                {title:"Mysterious Horseshoe",emoji:"🧲",desc:"You found a golden horseshoe half-buried in the paddock!",action:"Pick It Up",reward:()=>{setCoins(c=>c+200);notify("+200 coins! Lucky find!","success");}},
                {title:"Old Friend Visits",emoji:"👋",desc:"A rider from a distant land stops by to share stories and trade tips.",action:"Chat with Them",reward:()=>{setStarPoints(sp=>sp+5);setCoins(c=>c+75);notify("+5 SP, +75 coins from trading stories!","success");}},
                {title:"Moonlit Meadow",emoji:"🌙",desc:"The moon is especially bright tonight. Your horses seem peaceful.",action:"Take a Night Walk",reward:()=>{setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,(h.mood||70)+10)})));notify("All horses +10 mood from the peaceful walk!","success");}},
              ];
              const ev=events[day%events.length];
              const claimed=miniGameData["dailyEvent_"+day];
              return <div style={{textAlign:"center"}}>
                <div style={{fontSize:12,fontWeight:700,color:"#D4A030",marginBottom:6}}>{"📅"} Today's Event</div>
                <div style={{fontSize:28,marginBottom:4}}>{ev.emoji}</div>
                <div style={{fontSize:13,fontWeight:600,color:"#4a3c28",marginBottom:4}}>{ev.title}</div>
                <div style={{fontSize:10,color:"#5a6a7a",lineHeight:1.7,marginBottom:10}}>{ev.desc}</div>
                {claimed?<div style={{fontSize:10,color:"#22c55e",fontWeight:600}}>{"✅"} Claimed today!</div>:
                <button style={s.bt("#D4A030")} onClick={()=>{ev.reward();setMiniGameData(d=>({...d,["dailyEvent_"+day]:true}));}}>{ev.action}</button>}
              </div>;
            })()}
          </div>
        </div>)}

        {/* CLUBS */}
        {/* HORSE CARE */}
        {view==="care"&&(<div>
          <h2 style={{fontSize:20,marginBottom:8,color:"#4a3c28"}}>{IC.heart(18,"#B8860B")} Horse Care</h2>
          <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Season: {season} | Keep hunger, thirst, and grooming high for best performance.</div>
          {!careHorse?<div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:8}}>
              {horses.filter(h=>!h.retired).map(h=>{const avgCare=Math.round((h.hunger+h.thirst+h.grooming)/3);return(
                <div key={h.id} style={{...s.cd,cursor:"pointer",borderLeft:`3px solid ${avgCare>60?"#B8860B":avgCare>30?"#D4A030":"#D94040"}`}} onClick={()=>{setCareHorse(h);setCareTab("feed");}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <HorseSVG horse={h} size={50}/>
                    <div style={{flex:1}}><div style={{fontWeight:700,fontSize:12}}>{h.name} {h.injured?"(HURT)":""}</div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>{h.breed} | Age {h.age} | Mood: {h.mood}</div>
                      <div style={{display:"flex",gap:4,marginTop:3}}>
                        <div title="Hunger" style={{flex:1,height:4,background:"rgba(60,55,90,0.35)",borderRadius:2}}><div style={{width:`${h.hunger}%`,height:"100%",background:h.hunger>50?"#B8860B":h.hunger>25?"#D4A030":"#D94040",borderRadius:2}}/></div>
                        <div title="Thirst" style={{flex:1,height:4,background:"rgba(60,55,90,0.35)",borderRadius:2}}><div style={{width:`${h.thirst}%`,height:"100%",background:h.thirst>50?"#4A90D9":h.thirst>25?"#D4A030":"#D94040",borderRadius:2}}/></div>
                        <div title="Grooming" style={{flex:1,height:4,background:"rgba(60,55,90,0.35)",borderRadius:2}}><div style={{width:`${h.grooming}%`,height:"100%",background:h.grooming>50?"#9B6DD7":h.grooming>25?"#D4A030":"#D94040",borderRadius:2}}/></div>
                      </div>
                    </div></div></div>);})}
            </div>
            {horses.some(h=>h.retired)&&<div style={{marginTop:16}}><div style={{fontSize:12,color:"#8a7a68",marginBottom:6}}>RETIRED (Pasture)</div>
              {horses.filter(h=>h.retired).map(h=><div key={h.id} style={{...s.cd,opacity:0.6}}><div style={{display:"flex",alignItems:"center",gap:8}}><HorseSVG horse={h} size={40}/><div><span style={{fontSize:11}}>{h.name}</span><span style={{fontSize:9,color:"#8a7a68",marginLeft:6}}>Enjoying retirement</span></div></div></div>)}
            </div>}
          </div>
          :<div>
            <button style={{background:"none",border:"none",color:"#8a7a68",cursor:"pointer",fontSize:12,marginBottom:8,fontFamily:"inherit"}} onClick={()=>setCareHorse(null)}>Back</button>
            {(()=>{const h=horses.find(x=>x.id===careHorse.id)||careHorse;return(<div>
              <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:12}}>
                <div style={{textAlign:"center"}}><HorseSVG horse={h} size={120} animate/><div style={{fontWeight:700,fontSize:14,marginTop:2}}>{h.name}</div><div style={{fontSize:10,color:RARITY_CONFIG[h.rarity]?.color}}>{h.breed} | {h.gender} | Age {h.age}</div></div>
                <div style={{flex:1,minWidth:200}}>
                  <div style={{marginBottom:6}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10}}><span style={{color:"#B8860B"}}>Hunger</span><span style={{color:"#8a7a68"}}>{h.hunger}/100</span></div><div style={{height:8,background:"rgba(60,55,90,0.35)",borderRadius:4}}><div style={{width:`${h.hunger}%`,height:"100%",background:h.hunger>50?"#B8860B":"#D94040",borderRadius:4,transition:"width 0.3s"}}/></div></div>
                  <div style={{marginBottom:6}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10}}><span style={{color:"#4A90D9"}}>Thirst</span><span style={{color:"#8a7a68"}}>{h.thirst}/100</span></div><div style={{height:8,background:"rgba(60,55,90,0.35)",borderRadius:4}}><div style={{width:`${h.thirst}%`,height:"100%",background:h.thirst>50?"#4A90D9":"#D94040",borderRadius:4,transition:"width 0.3s"}}/></div></div>
                  <div style={{marginBottom:6}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10}}><span style={{color:"#9B6DD7"}}>Grooming</span><span style={{color:"#8a7a68"}}>{h.grooming}/100</span></div><div style={{height:8,background:"rgba(60,55,90,0.35)",borderRadius:4}}><div style={{width:`${h.grooming}%`,height:"100%",background:h.grooming>50?"#9B6DD7":"#D94040",borderRadius:4,transition:"width 0.3s"}}/></div></div>
                  <div style={{marginBottom:6}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10}}><span>Mood</span><span style={{color:"#8a7a68"}}>{h.mood>70?"Happy":h.mood>40?"Okay":"Stressed"} ({h.mood})</span></div><div style={{height:8,background:"rgba(60,55,90,0.35)",borderRadius:4}}><div style={{width:`${h.mood}%`,height:"100%",background:h.mood>70?"#D4A030":h.mood>40?"#8B9DAF":"#D94040",borderRadius:4,transition:"width 0.3s"}}/></div></div>
                  <div style={{display:"flex",gap:8,fontSize:10,color:"#8a7a68",marginTop:4}}><span>Fitness: {h.fitness}</span><span>Weight: {h.weight}kg</span>{h.injured&&<span style={{color:"#D94040"}}>{h.injuryType} (Sev:{h.injurySeverity})</span>}</div>
                </div>
              </div>
              <div style={{display:"flex",gap:4,marginBottom:10,flexWrap:"wrap"}}>{["feed","food","water","groom","vet","farrier"].map(t=><button key={t} onClick={()=>setCareTab(t)} style={{padding:"5px 12px",borderRadius:8,fontSize:11,border:"none",cursor:"pointer",fontFamily:"inherit",background:careTab===t?"rgba(212,160,48,0.2)":"rgba(20,28,40,0.5)",color:careTab===t?"#D4A030":"#8B9DAF",fontWeight:careTab===t?700:400}}>{t[0].toUpperCase()+t.slice(1)}</button>)}</div>

              {careTab==="feed"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Select feed to restore hunger and boost stats:</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6}}>
                  {FEED_TYPES.map(f=><div key={f.id} style={{...s.cd,cursor:"pointer"}} onClick={()=>feedHorse(h.id,f)}>
                    <div style={{fontWeight:600,fontSize:11}}>{f.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>{f.cost>0?f.cost+" coins":"Free"} | +{f.hunger} hunger</div>
                    {f.fitness&&<div style={{fontSize:9,color:"#B8860B"}}>+{f.fitness} fitness</div>}
                    {f.bond&&<div style={{fontSize:9,color:"#D4A030"}}>+{f.bond} bond</div>}
                    {f.statBoost&&<div style={{fontSize:9,color:"#4A90D9"}}>+{f.statBoost} {f.stat}</div>}
                  </div>)}</div></div>}

              {careTab==="water"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Fresh water is free and essential.</div>
                <button style={{...s.bt("#4A90D9"),fontSize:13,padding:"10px 24px"}} onClick={()=>waterHorse(h.id)}>Give Water (+40 thirst)</button>
                <div style={{fontSize:10,color:"#8a7a68",marginTop:6}}>Tip: Horses need water more often than food. Low thirst reduces fitness rapidly.</div></div>}

              
              {careTab==="food"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Feed with foraged food items for XP and stat boosts:</div>
                <button style={{...s.bt("#B8860B"),marginBottom:8}} onClick={forageFood}><svg width="14" height="14" viewBox="0 0 14 14" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 12Q2 8 2 4Q4 2 7 2Q10 2 12 4Q12 8 7 12Z" fill="#B8860B"/><line x1="7" y1="12" x2="7" y2="5" stroke="#3A6A2A" strokeWidth="1"/></svg> Forage for Food (+items & SP)</button>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:6}}>
                  {FOOD_ITEMS.map(f=><div key={f.id} style={{...s.cd,cursor:foodInventory[f.id]>0?"pointer":"default",opacity:foodInventory[f.id]>0?1:0.4}} onClick={()=>feedFood(h.id,f)}>
                    <div style={{fontSize:20,textAlign:"center"}}>{renderBadge(f.emoji)}</div>
                    <div style={{fontWeight:600,fontSize:11,textAlign:"center"}}>{f.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68",textAlign:"center"}}>x{foodInventory[f.id]||0} | +{f.xp}XP +{f.bond}bond</div>
                    {f.stat&&<div style={{fontSize:8,color:"#B8860B",textAlign:"center"}}>+{f.boost} {f.stat}</div>}
                  </div>)}</div></div>}

{careTab==="groom"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Grooming builds bond and improves charisma for dressage:</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6}}>
                  {GROOM_ACTIONS.map(g=><div key={g.id} style={{...s.cd,cursor:"pointer"}} onClick={()=>groomHorse(h.id,g)}>
                    <div style={{fontWeight:600,fontSize:11}}>{g.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>{g.cost>0?g.cost+" coins":"Free"} | +{g.groom} groom | {g.time}</div>
                    {g.bond&&<div style={{fontSize:9,color:"#D4A030"}}>+{g.bond} bond</div>}
                    {g.charisma&&<div style={{fontSize:9,color:"#9B6DD7"}}>+{g.charisma} charisma</div>}
                  </div>)}</div></div>}

              {careTab==="vet"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Veterinary services for health and injury treatment:</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:6}}>
                  {VET_SERVICES.map(v=><div key={v.id} style={{...s.cd,cursor:"pointer",borderLeft:v.id==="treat_injury"&&h.injured?"3px solid #D94040":"none"}} onClick={()=>vetVisit(h.id,v)}>
                    <div style={{fontWeight:600,fontSize:11}}>{v.name} <span style={{fontWeight:400,color:"#D4A030"}}>{v.cost}c</span></div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>{v.desc}</div>
                    {v.id==="treat_injury"&&h.injured&&<div style={{fontSize:9,color:"#D94040",marginTop:2}}>Will help with: {h.injuryType}</div>}
                  </div>)}</div></div>}

              {careTab==="farrier"&&<div><div style={{fontSize:11,color:"#8a7a68",marginBottom:6}}>Farrier work improves movement and prevents lameness:</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:6}}>
                  {FARRIER_SERVICES.map(f=><div key={f.id} style={{...s.cd,cursor:"pointer"}} onClick={()=>farrierVisit(h.id,f)}>
                    <div style={{fontWeight:600,fontSize:11}}>{f.name} <span style={{fontWeight:400,color:"#D4A030"}}>{f.cost}c</span></div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>{f.desc}</div>
                  </div>)}</div></div>}

              {h.age>=15&&!h.retired&&<button style={{...s.bt("#5A6A80"),marginTop:12,fontSize:10}} onClick={()=>{retireHorse(h.id);setCareHorse(null);}}>Retire to Pasture (age {h.age})</button>}
            </div>);})()}
          </div>}
        </div>)}

        {view==="clubs"&&(<div>
          <h2 style={{fontSize:22,marginBottom:8,color:"#4a3c28",textAlign:"center"}}>{IC.heart()} Clubs</h2>
          {playerClub?<div>
            <div style={{...s.cd,marginBottom:10,background:`linear-gradient(135deg,${playerClub.emblem}15,rgba(255,255,255,0.9))`,borderLeft:`4px solid ${playerClub.emblem}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                <div style={{width:52,height:52,borderRadius:14,background:`linear-gradient(135deg,${playerClub.emblem},${darken(playerClub.emblem,30)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:"white",boxShadow:`0 0 16px ${playerClub.emblem}40`}}>{playerClub.icon||playerClub.name[0]}</div>
                <div style={{flex:1}}><div style={{fontWeight:700,fontSize:18,color:"#3a2e1c"}}>{playerClub.name}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>Level {playerClub.level} {playerClub.perk?.name} | {playerClub.members} members | Treasury: {clubTreasury}c</div></div>
                <div style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:700,color:playerClub.emblem}}>{starPoints}</div><div style={{fontSize:8,color:"#8a7a68"}}>STAR PTS</div></div></div>
              <div style={{height:6,background:"rgba(60,55,90,0.35)",borderRadius:3,overflow:"hidden"}}><div style={{width:`${Math.min(100,(playerClub.xp/playerClub.xpToNext)*100)}%`,height:"100%",background:`linear-gradient(90deg,${playerClub.emblem},${darken(playerClub.emblem,-20)})`,borderRadius:3}}/></div>
              <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Club XP: {playerClub.xp}/{playerClub.xpToNext}</div>
              {playerClub.xp>=playerClub.xpToNext&&<button style={{...s.bt("#D4A030"),width:"100%",marginTop:6}} onClick={()=>{const nl=Math.min(5,playerClub.level+1);const np=CLUB_PERKS.find(p=>p.level===nl);setPlayerClub(p=>({...p,level:nl,perk:np||p.perk,xp:0,xpToNext:nl*200}));setCoins(c=>c+nl*500);setGems(g=>g+nl*10);notify("Club leveled to "+nl+"!","success");}}>Level Up!</button>}
            </div>
            <div style={{display:"flex",gap:3,marginBottom:10,flexWrap:"wrap"}}>
              {[["home","Home"],["boss","Boss"],["challenges","Challenges"],["leaderboard","Leaderboard"],["members","Members"]].map(([id,label])=>
                <button key={id} onClick={()=>setClubTab(id)} style={{padding:"6px 12px",borderRadius:12,border:"none",cursor:"pointer",fontSize:10,fontWeight:600,fontFamily:"inherit",background:clubTab===id?playerClub.emblem:"rgba(160,140,100,0.1)",color:clubTab===id?"white":"#9a8568"}}>{label}</button>)}
            </div>
            {clubTab==="home"&&<div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))",gap:6,marginBottom:10}}>
                {[{e:IC.coin(),l:`+${Math.round((playerClub.perk?.coinMult-1)*100)}% Coins`,c:"#B8860B"},{e:"\u2728",l:`+${Math.round(((playerClub.perk?.xpMult||1)-1)*100)}% XP`,c:"#4A90D9"},{e:"\u2694\uFE0F",l:"Boss Battles",c:"#D94040"},{e:IC.scroll(),l:"Club Chat",c:"#9B6DD7"}].map((p,i)=>
                  <div key={i} style={{padding:8,borderRadius:10,background:"rgba(248,242,232,0.85)",textAlign:"center"}}><div style={{fontSize:16}}>{p.e}</div><div style={{fontSize:9,fontWeight:600,color:p.c}}>{p.l}</div></div>)}
              </div>
              <div style={{display:"flex",gap:6,marginBottom:10}}>
                <button style={s.bt("#B8860B")} onClick={()=>{if(coins>=500){setCoins(c=>c-500);setPlayerClub(p=>p?{...p,xp:p.xp+25}:null);setClubTreasury(t=>t+500);setClubActivityLog(l=>[{id:uid(),text:"donated 500c",name:"You",time:Date.now()},...l.slice(0,20)]);notify("+25 Club XP!")}else notify("Need 500 coins","error")}}>Donate 500c</button>
                <button style={s.bt("#9B6DD7")} onClick={()=>{if(gems>=20){setGems(g=>g-20);setPlayerClub(p=>p?{...p,xp:p.xp+50}:null);setClubTreasury(t=>t+2000);notify("+50 Club XP!")}else notify("Need 20 gems","error")}}>Donate 20g</button></div>

              {/* === CLUB WAR === */}
              <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(217,64,64,0.1),rgba(212,160,48,0.06))",border:"1px solid rgba(217,64,64,0.2)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <div style={{fontSize:14,fontWeight:700,color:"#D94040"}}>⚔️ Club War</div>
                  <div style={{fontSize:9,color:"#8a7a68"}}>Ends Sunday · Top club wins!</div>
                </div>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Earn War Points for your club! Contribute below, then climb the live ranking against rival clubs.</div>
                {(()=>{
                  const myClub={name:playerClub.name,icon:playerClub.icon||"🏰",points:clubWarPoints,color:playerClub.emblem,isMine:true};
                  const board=[...clubWarRivals.map(r=>({...r})),myClub].sort((a,b)=>b.points-a.points);
                  const myRank=board.findIndex(c=>c.isMine)+1;
                  return <div>
                    <div style={{textAlign:"center",marginBottom:10,padding:"8px",borderRadius:10,background:"rgba(255,255,255,0.5)"}}>
                      <div style={{fontSize:9,color:"#8a7a68"}}>Your club's rank</div>
                      <div style={{fontSize:22,fontWeight:800,color:myRank===1?"#D4A030":"#D94040"}}>{myRank===1?"🥇 #1":"#"+myRank}</div>
                      <div style={{fontSize:11,color:"#3a2e1c",fontWeight:700}}>⚔️ {clubWarPoints} War Points</div>
                    </div>
                    {/* Live ranking */}
                    {board.map((c,i)=><div key={c.name} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",borderRadius:10,marginBottom:4,background:c.isMine?`${c.color}18`:"rgba(255,255,255,0.5)",border:c.isMine?`1px solid ${c.color}50`:"none"}}>
                      <span style={{fontSize:11,fontWeight:700,color:"#9a8568",width:20}}>#{i+1}</span>
                      <span style={{fontSize:18}}>{c.icon}</span>
                      <span style={{flex:1,fontSize:11,fontWeight:c.isMine?700:500,color:c.isMine?c.color:"#3a2e1c"}}>{c.name}{c.isMine?" (Yours)":""}</span>
                      <span style={{fontSize:11,fontWeight:700,color:"#D94040"}}>⚔️ {c.points}</span>
                    </div>)}
                    {/* Contribute */}
                    <div style={{display:"flex",gap:6,marginTop:10}}>
                      <button style={{...s.bt("#D94040"),flex:1,fontSize:10}} onClick={()=>{
                        const pts=randInt(30,60);setClubWarPoints(p=>p+pts);setPlayerClub(pc=>pc?{...pc,xp:pc.xp+15}:null);
                        setClubActivityLog(l=>[{id:uid(),text:"earned "+pts+" war points!",name:"You",time:Date.now()},...l.slice(0,20)]);
                        notify("⚔️ +"+pts+" War Points for the club!","success");try{sfx.success();}catch(e){}
                      }}>⚔️ Battle (free)</button>
                      <button style={{...s.bt("#D4A030",coins<300),flex:1,fontSize:10}} onClick={()=>{
                        if(coins<300){notify("Need 300 coins","error");return;}
                        setCoins(c=>c-300);const pts=randInt(80,130);setClubWarPoints(p=>p+pts);
                        notify("⚔️ +"+pts+" War Points!","success");try{sfx.coin();}catch(e){}
                      }}>Rally (300c)</button>
                    </div>
                    {myRank===1&&clubWarPoints>0&&<button style={{...s.bt("linear-gradient(135deg,#D4A030,#E8C040)"),width:"100%",marginTop:8,fontSize:11}} onClick={()=>{
                      setGems(g=>g+100);setCoins(c=>c+5000);setStarPoints(p=>p+50);
                      notify("🏆 Club War victory reward! +5000c +100💎 +50SP","legendary");
                      setClubWarPoints(0);setClubWarRivals(rv=>rv.map(r=>({...r,points:randInt(400,900)})));
                    }}>🏆 Claim #1 Victory Reward!</button>}
                  </div>;
                })()}
              </div>

              <div style={{...s.cd}}><div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Activity Feed</div>
                {clubActivityLog.slice(0,8).map((a,i)=><div key={a.id} style={{padding:"3px 0",borderBottom:"1px solid rgba(139,108,65,0.06)",fontSize:10,color:"#8a7a68"}}><b style={{color:"#3a2e1c"}}>{a.name}</b> {a.text} <span style={{fontSize:8,color:"#8a7a68"}}>{Math.round((Date.now()-a.time)/60000)}m ago</span></div>)}</div>
              <button style={{...s.bt("#D94040"),fontSize:10,marginTop:10}} onClick={()=>{setPlayerClub(null);notify("Left club")}}>Leave Club</button>
              {/* Customize Club */}
              <div style={{...s.cd,marginTop:10}}>
                <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>{IC.gear(18)} Customize Club</div>
                <div style={{marginBottom:6}}>
                  <div style={{fontSize:9,color:"#8a7a68",marginBottom:3}}>Icon</div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    {CLUB_ICONS.map(ic=><button key={ic} onClick={()=>setPlayerClub(p=>p?{...p,icon:ic}:null)} style={{width:30,height:30,borderRadius:8,border:`1px solid ${playerClub.icon===ic?"#D4A030":"rgba(139,108,65,0.1)"}`,background:playerClub.icon===ic?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>{ic}</button>)}
                  </div>
                </div>
                <div style={{marginBottom:6}}>
                  <div style={{fontSize:9,color:"#8a7a68",marginBottom:3}}>Color</div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                    {CLUB_EMBLEMS.map(c=><button key={c} onClick={()=>setPlayerClub(p=>p?{...p,emblem:c}:null)} style={{width:24,height:24,borderRadius:6,background:c,border:`2px solid ${playerClub.emblem===c?"white":"transparent"}`,cursor:"pointer"}}/>)}
                  </div>
                </div>
                <div>
                  <div style={{fontSize:9,color:"#8a7a68",marginBottom:3}}>Motto</div>
                  <input value={playerClub.motto||""} onChange={e=>setPlayerClub(p=>p?{...p,motto:e.target.value.slice(0,30)}:null)} maxLength={30}
                    style={{width:"100%",padding:"5px 8px",borderRadius:8,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:10,fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/>
                </div>
              </div>
            </div>}
            {clubTab==="boss"&&clubBoss&&<div style={{...s.cd,textAlign:"center"}}>
              <div style={{fontSize:40,marginBottom:4}}>{IC.horse(48)}</div>
              <div style={{fontSize:18,fontWeight:700,color:"#D94040"}}>{clubBoss.name}</div>
              <div style={{fontSize:11,color:"#8a7a68",marginBottom:10}}>Club Boss — Work together to defeat it!</div>
              <div style={{maxWidth:400,margin:"0 auto 12px"}}><div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#D94040",marginBottom:3}}><span>HP</span><span>{clubBossHP}/{clubBoss.maxHP}</span></div>
                <div style={{height:14,background:"rgba(60,55,90,0.35)",borderRadius:7,overflow:"hidden"}}><div style={{width:`${(clubBossHP/clubBoss.maxHP)*100}%`,height:"100%",background:"linear-gradient(90deg,#D94040,#FF6060)",borderRadius:7,transition:"width 0.5s"}}/></div></div>
              {clubBossHP>0?<div>
                <p style={{fontSize:10,color:"#8a7a68",margin:"8px 0"}}>Attack with your horses! Damage = avg stats + level.</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center"}}>
                  {horses.filter(h=>!h.injured).slice(0,6).map(h=>{const dmg=Math.round((h.stats.speed+h.stats.stamina+h.stats.jump)/3+h.level*2);
                    return <button key={h.id} style={{...s.bt(playerClub.emblem),fontSize:10}} onClick={()=>{
                      const ad=dmg+randInt(-5,15);setClubBossHP(hp=>{const n=Math.max(0,hp-ad);
                        if(n<=0){setCoins(c=>c+clubBoss.reward.coins);setGems(g=>g+clubBoss.reward.gems);setStarPoints(p=>p+clubBoss.reward.sp);
                          notify("Boss defeated! +"+clubBoss.reward.coins+"c +"+clubBoss.reward.gems+"g","success");
                          const bn=["Shadow Stallion","Iron Hooves","Storm Charger","Dark Mare","Nightmare","Thunder Beast"];
                          setTimeout(()=>{setClubBoss({name:pick(bn),maxHP:1000+playerClub.level*500,reward:{coins:5000+playerClub.level*1000,gems:100+playerClub.level*20,sp:200+playerClub.level*50}});setClubBossHP(1000+playerClub.level*500);},1500);}
                        return n;});
                      setPlayerClub(p=>p?{...p,xp:p.xp+5}:null);setStarPoints(p=>p+3);notify(h.name+" dealt "+ad+" damage!","success");
                      setClubActivityLog(l=>[{id:uid(),text:"dealt "+ad+" dmg with "+h.name,name:"You",time:Date.now()},...l.slice(0,20)]);
                      setTimeout(()=>{const nd=randInt(20,80);setClubBossHP(hp=>Math.max(0,hp-nd));setClubActivityLog(l=>[{id:uid(),text:"dealt "+nd+" dmg",name:pick(BOT_NAMES),time:Date.now()},...l.slice(0,20)]);},600);
                    }}>{h.name} (~{dmg})</button>})}</div>
              </div>:<div style={{padding:12,borderRadius:10,background:"rgba(180,140,60,0.15)",marginTop:10}}><div style={{fontSize:16,fontWeight:700,color:"#B8860B"}}>Boss Defeated!</div><div style={{fontSize:11,color:"#8a7a68"}}>A new boss approaches...</div></div>}
            </div>}
            {clubTab==="challenges"&&<div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c"}}>Club Challenges</div>
                <div style={{fontSize:9,color:"#8a7a68"}}>🔄 Refreshes daily</div>
              </div>
              {(()=>{
                const day=Math.floor(Date.now()/86400000);
                // Stable pseudo-random per day so progress doesn't flicker every render
                const seed=(n)=>{const x=Math.sin(day*97.13+n*41.7)*10000;return x-Math.floor(x);};
                const challenges=[
                  {id:"races",name:"Win 20 Races",icon:IC.horse(),target:20,progress:Math.min(20,totalWins),coins:3000,gems:50,sp:100},
                  {id:"care",name:"Care for 30 Horses",icon:"\u2764\uFE0F",target:30,progress:Math.min(30,12+Math.floor(seed(1)*16)),coins:2000,gems:30,sp:0},
                  {id:"breed",name:"Breed 10 Horses",icon:IC.horse(),target:10,progress:Math.min(10,4+Math.floor(seed(2)*6)),coins:4000,gems:60,sp:0},
                  {id:"forage",name:"Forage 50 Items",icon:"Forage",target:50,progress:Math.min(50,20+Math.floor(seed(3)*28)),coins:1500,gems:25,sp:0},
                  {id:"boss",name:"Deal 500 Boss Dmg",icon:"\u2694\uFE0F",target:500,progress:Math.min(500,(1000-clubBossHP)+Math.floor(seed(4)*200)),coins:5000,gems:80,sp:0},
                  {id:"donate",name:"Donate 5000c",icon:IC.coin(),target:5000,progress:Math.min(5000,clubTreasury+Math.floor(seed(5)*3000)),coins:2500,gems:40,sp:0},
                ];
                return challenges.map((ch)=>{
                  const pct=Math.min(100,(ch.progress/ch.target)*100);
                  const done=ch.progress>=ch.target;
                  const claimedToday=clubChallengeClaims[ch.id]===day;
                  return <div key={ch.id} style={{...s.cd,marginBottom:6,borderLeft:`3px solid ${claimedToday?"#22c55e":done?"#B8860B":"#D4A030"}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{fontSize:20}}>{ch.icon}</div>
                      <div style={{flex:1}}><div style={{fontWeight:600,fontSize:11,color:"#3a2e1c"}}>{ch.name}</div>
                        <div style={{height:6,background:"rgba(180,160,120,0.3)",borderRadius:3,marginTop:3}}><div style={{width:`${claimedToday?100:pct}%`,height:"100%",background:claimedToday?"#22c55e":done?"#B8860B":"linear-gradient(90deg,#D4A030,#E8C040)",borderRadius:3}}/></div>
                        <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>{claimedToday?"Done for today!":`${ch.progress}/${ch.target}`} · +{ch.coins}c +{ch.gems}g{ch.sp?` +${ch.sp}SP`:""}</div></div>
                      {claimedToday?<span style={{fontSize:10,color:"#22c55e",fontWeight:700}}>✅</span>:
                       done?<button style={s.bt("#B8860B")} onClick={()=>{setCoins(c=>c+ch.coins);setGems(g=>g+ch.gems);if(ch.sp)setStarPoints(p=>p+ch.sp);setClubChallengeClaims(cc=>({...cc,[ch.id]:day}));notify(`Claimed +${ch.coins}c +${ch.gems}g!`,"success");}}>Claim</button>:
                       <span style={{fontSize:9,color:"#9a8568"}}>In progress</span>}</div></div>;
                });
              })()}
            </div>}
            {clubTab==="leaderboard"&&<div>
              {/* Leaderboard Sub-Tabs */}
              <div style={{display:"flex",gap:3,marginBottom:10}}>
                {[["clubs","Clubs"],["riders","Riders"],["photos","Photos"],["titles","Title"]].map(([id,l])=>
                  <button key={id} onClick={()=>setLbTab(id)} style={{padding:"5px 10px",borderRadius:10,border:"none",cursor:"pointer",fontSize:9,fontWeight:600,fontFamily:"inherit",background:lbTab===id?"#D4A030":"rgba(160,140,100,0.08)",color:lbTab===id?"white":"#9a8568"}}>{l}</button>)}
              </div>

              {/* === CLUB RANKINGS === */}
              {lbTab==="clubs"&&<div>
                <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.trophy()} Club Championship</div>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>All member Star Points combined! Top clubs earn exclusive rewards each season.</div>

                {/* Club vs Club Rivalry */}
                {playerClub&&CLUB_RANKINGS.length>1&&(()=>{
                  const myIdx=CLUB_RANKINGS.findIndex(c=>c.isPlayer);
                  const rival=CLUB_RANKINGS[Math.max(0,myIdx-1)];
                  const gapSP=rival&&!rival.isPlayer?rival.totalSP-(playerClub?myClubSP:0):0;
                  return rival&&!rival.isPlayer?<div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(217,64,64,0.06),rgba(212,160,48,0.06))",border:"1px solid rgba(217,64,64,0.15)"}}>
                    <div style={{fontSize:11,fontWeight:700,color:"#D94040",marginBottom:6,textAlign:"center"}}>CLUB RIVALRY — Next Target</div>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12}}>
                      <div style={{textAlign:"center"}}>
                        <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${playerClub.emblem},${darken(playerClub.emblem,20)})`,margin:"0 auto 3px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"white"}}>{playerClub.icon||playerClub.name[0]}</div>
                        <div style={{fontSize:10,fontWeight:600,color:"#3a2e1c"}}>{playerClub.name.split(" ")[0]}</div>
                        <div style={{fontSize:12,fontWeight:700,color:playerClub.emblem}}>{myClubSP}</div>
                      </div>
                      <div style={{textAlign:"center"}}>
                        <div style={{fontSize:11,fontWeight:800,color:"#D94040"}}>VS</div>
                        <div style={{fontSize:9,color:"#8a7a68"}}>{gapSP>0?gapSP+" SP gap":"AHEAD!"}</div>
                      </div>
                      <div style={{textAlign:"center"}}>
                        <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${rival.emblem},${darken(rival.emblem,20)})`,margin:"0 auto 3px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"white"}}>{rival.icon||rival.name[0]}</div>
                        <div style={{fontSize:10,fontWeight:600,color:"#3a2e1c"}}>{rival.name.split(" ")[0]}</div>
                        <div style={{fontSize:12,fontWeight:700,color:rival.emblem}}>{rival.totalSP}</div>
                      </div>
                    </div>
                    <div style={{fontSize:9,color:"#8a7a68",textAlign:"center",marginTop:4}}>Every race and quest earns your club SP. Overtake them this week!</div>
                  </div>:null;
                })()}

                {/* Weekly reset timer */}
                <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(212,160,48,0.08),rgba(255,255,255,0.9))",border:"1px solid rgba(212,160,48,0.2)",textAlign:"center",padding:"8px 12px"}}>
                  <div style={{fontSize:9,color:"#8a7a68",textTransform:"uppercase",letterSpacing:1}}>Season Reset</div>
                  <div style={{fontSize:16,fontWeight:700,color:"#D4A030"}}>{resetCountdown||"Calculating..."}</div>
                  <div style={{fontSize:8,color:"#8a7a68"}}>Resets every Monday at 5:00 PM CT</div>
                </div>

                {/* Your club banner */}
                {playerClub&&<div style={{...s.cd,marginBottom:10,background:`linear-gradient(135deg,${playerClub.emblem}15,rgba(255,255,255,0.9))`,borderLeft:`4px solid ${playerClub.emblem}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:48,height:48,borderRadius:14,background:`linear-gradient(135deg,${playerClub.emblem},${darken(playerClub.emblem,30)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:700,color:"white"}}>{playerClub.icon||playerClub.name[0]}</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:14,color:"#3a2e1c"}}>{playerClub.name}</div>
                      <div style={{fontSize:10,color:"#8a7a68"}}>{playerClub.members} members | Combined SP: <b style={{color:playerClub.emblem}}>{myClubSP.toLocaleString()}</b></div>
                    </div>
                    <div style={{textAlign:"center",padding:"4px 12px",borderRadius:10,background:`${playerClub.emblem}15`}}>
                      <div style={{fontSize:16,fontWeight:700,color:playerClub.emblem}}>#{(CLUB_RANKINGS.findIndex(c=>c.isPlayer)+1)||"?"}</div>
                      <div style={{fontSize:8,color:"#8a7a68"}}>RANK</div>
                    </div>
                  </div>
                </div>}

                {/* Top 3 podium */}
                <div style={{display:"flex",gap:6,justifyContent:"center",alignItems:"flex-end",marginBottom:12,padding:"0 10px"}}>
                  {[1,0,2].map(idx=>{const club=CLUB_RANKINGS[idx];const heights=[140,110,90];const podH=heights[idx];
                    return <div key={idx} style={{flex:1,maxWidth:120,textAlign:"center"}}>
                      <div style={{width:44,height:44,borderRadius:12,background:`linear-gradient(135deg,${club.emblem},${darken(club.emblem,30)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"white",margin:"0 auto 4px",boxShadow:idx===0?`0 0 20px ${club.emblem}60`:"none"}}>{club.icon||club.name[0]}</div>
                      <div style={{fontSize:idx===0?12:10,fontWeight:700,color:"#3a2e1c"}}>{club.name.split(" ")[0]}</div>
                      <div style={{fontSize:9,color:club.emblem,fontWeight:600}}>{club.totalSP.toLocaleString()} SP</div>
                      <div style={{height:podH*0.3,background:`linear-gradient(180deg,${club.emblem}40,${club.emblem}10)`,borderRadius:"8px 8px 0 0",marginTop:4,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <span style={{fontSize:idx===0?24:18}}>{idx===0?IC.ribbon(12,"#D4A030"):idx===1?IC.ribbon(12,"#8B9DAF"):IC.ribbon(12,"#B87333")}</span>
                      </div>
                    </div>})}
                </div>

                {/* Full 100 club rankings - scrollable */}
                <div style={{fontSize:11,fontWeight:600,color:"#3a2e1c",marginBottom:4}}>All Rankings (Top 100)</div>
                <div style={{maxHeight:400,overflowY:"auto",borderRadius:10,border:"1px solid rgba(160,140,100,0.1)"}}>
                {CLUB_RANKINGS.slice(0,100).map((club,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:0,borderBottom:"1px solid rgba(160,140,100,0.06)",background:club.isPlayer?`${club.emblem}15`:i<3?`${club.emblem}05`:"transparent"}}>
                  <span style={{width:28,fontSize:i<10?12:10,fontWeight:700,color:i===0?"#D4A030":i===1?"#A0A8B8":i===2?"#B87333":"#9a8568",textAlign:"right"}}>#{i+1}</span>
                  <div style={{width:26,height:26,borderRadius:7,background:`linear-gradient(135deg,${club.emblem},${darken(club.emblem,20)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"white",flexShrink:0}}>{club.icon||club.name[0]}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:10,fontWeight:600,color:club.isPlayer?"#D4A030":"#3B2F20",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{club.name}{club.isPlayer?" (YOU)":""}</div>
                    <div style={{fontSize:7,color:"#8a7a68"}}>{club.members}m | {club.wins}w</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:11,fontWeight:700,color:i<3||club.isPlayer?club.emblem:"#9a8568"}}>{club.totalSP.toLocaleString()}</div>
                    <div style={{fontSize:7,color:TIER_COLORS[club.tier],textTransform:"uppercase"}}>{club.tier}</div>
                  </div>
                </div>)}
                </div>

                {/* Season rewards */}
                <div style={{...s.cd,marginTop:10,background:"linear-gradient(135deg,rgba(212,160,48,0.06),rgba(255,255,255,0.9))"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#D4A030",marginBottom:6}}>{IC.trophy()} Season Rewards (awarded Monday 5PM CT — {resetCountdown})</div>
                  {[{rank:"#1 Club",reward:"Exclusive Mythic Horse + 10000c + 500g per member",color:"#D4A030"},
                    {rank:"#2-3 Clubs",reward:"Legendary Horse + 5000c + 200g per member",color:"#A0A8B8"},
                    {rank:"#4-5 Clubs",reward:"Elite Horse + 2000c + 100g per member",color:"#B87333"}
                  ].map((r,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 0"}}>
                    <span style={{fontSize:10,fontWeight:700,color:r.color,minWidth:60}}>{r.rank}</span>
                    <span style={{fontSize:9,color:"#8a7a68"}}>{r.reward}</span>
                  </div>)}
                </div>
              </div>}

              {/* === RIDER RANKINGS === */}
              {lbTab==="riders"&&(()=>{const allR=[{name:"You",club:playerClub?.name||"",stars:starPoints,isPlayer:true,tier:starPoints>=500?"diamond":starPoints>=300?"platinum":starPoints>=150?"gold":starPoints>=75?"silver":"bronze",title:playerTitle},...globalNPCs];
                allR.sort((a,b)=>b.stars-a.stars);const myRank=allR.findIndex(r=>r.isPlayer)+1;
                return <div>
                  <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.horse()} Individual Rankings</div>
                  <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Top 3 earn exclusive champion horses!</div>
                  <div style={{fontSize:9,color:"#D4A030",marginBottom:8}}>{"\u23F0"} Resets in: {resetCountdown} (Monday 5PM CT)</div>
                  {/* Reward horses */}
                  <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
                    {REWARD_HORSES.map((rh,i)=>{const canClaim=myRank<=(i+1)&&starPoints>=rh.minStars&&!claimedRewards.includes(rh.name);const claimed=claimedRewards.includes(rh.name);
                      return <div key={i} style={{padding:8,borderRadius:12,background:i===0?"rgba(200,150,10,0.1)":"rgba(160,140,100,0.05)",textAlign:"center",border:`1px solid ${i===0?"rgba(200,150,10,0.25)":"rgba(139,108,65,0.1)"}`}}>
                        <div style={{fontSize:22}}>{i===0?IC.ribbon(12,"#D4A030"):i===1?IC.ribbon(12,"#8B9DAF"):IC.ribbon(12,"#B87333")}</div>
                        <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c"}}>{rh.name}</div>
                        <div style={{fontSize:8,color:RARITY_CONFIG[rh.rarity]?.color,fontWeight:600}}>{rh.rarity.toUpperCase()}</div>
                        {claimed?<div style={{fontSize:8,color:"#B8860B",fontWeight:600}}>CLAIMED \u2713</div>
                        :canClaim?<button style={{padding:"3px 8px",borderRadius:6,background:"#D4A030",border:"none",color:"white",fontSize:9,cursor:"pointer",marginTop:3,fontWeight:600}} onClick={()=>{const h=claimRewardHorse(rh);setHorses(p=>[...p,h]);setClaimedRewards(p=>[...p,rh.name]);notify("Claimed "+rh.name+"!","success")}}>CLAIM!</button>:null}
                      </div>})}</div>
                  {allR.slice(0,15).map((r,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 8px",borderRadius:8,marginBottom:2,background:r.isPlayer?"rgba(212,160,48,0.12)":i<3?"rgba(212,160,48,0.04)":"transparent",transition:"background 0.5s"}}>
                    <span style={{width:22,fontSize:i<3?13:11,fontWeight:700,color:i===0?"#D4A030":i===1?"#A0A8B8":i===2?"#B87333":"#9a8568"}}>#{i+1}</span>
                    <div style={{width:10,height:10,borderRadius:5,background:TIER_COLORS[r.tier]||"#5A6A80"}}/>
                    <span style={{flex:1,fontSize:11,color:r.isPlayer?"#D4A030":"#3B2F20",fontWeight:r.isPlayer?700:400}}>{r.name}{r.isPlayer?" (YOU)":""}</span>
                    <span style={{fontSize:8,color:"#8a7a68",maxWidth:70,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.club||""}</span>
                    {/* Live SP with trend indicator */}
                    <span style={{fontSize:12,fontWeight:700,color:i<3?"#D4A030":"#9a8568",fontFamily:"monospace",transition:"all 0.3s"}}>{r.stars}</span>
                    {r.lastChange&&r.lastChange!==0?<span style={{fontSize:8,fontWeight:700,color:r.lastChange>0?"#B8860B":"#D94040",minWidth:24,textAlign:"right"}}>{r.lastChange>0?"\u25B2":"▼"}{Math.abs(r.lastChange)}</span>:<span style={{minWidth:24,fontSize:8,color:"#8a7a68",textAlign:"right"}}>=</span>}
                    <span style={{fontSize:7,color:TIER_COLORS[r.tier],textTransform:"uppercase",minWidth:35}}>{r.tier}</span></div>)}
                  <div style={{fontSize:10,color:"#8a7a68",marginTop:8}}>Your rank: <b style={{color:"#D4A030"}}>#{myRank}</b> | SP: <b style={{color:"#D4A030"}}>{starPoints}</b></div>
                </div>;})()}

              {/* === PHOTO COMPETITION === */}
              {lbTab==="photos"&&<div>
                <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.scroll(14)} Photo Competition</div>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Vote for the best horse photos! Top voted wins an exclusive horse + 5000c.</div>
                <div style={{fontSize:9,color:"#D4A030",marginBottom:10}}>{"\u23F0"} Judging ends in: {resetCountdown} (Monday 5PM CT)</div>

                {/* Enter your horse */}
                <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,122,58,0.15),rgba(255,255,255,0.88))"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#B8860B",marginBottom:6}}>{IC.scroll(14)} Submit Your Horse</div>

                  {/* Horse picker */}
                  <div style={{fontSize:9,color:"#8a7a68",marginBottom:4}}>Pick a horse:</div>
                  <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:8,maxHeight:120,overflowY:"auto",padding:"4px 0"}}>
                    {horses.map(h=><button key={h.id} onClick={()=>setPhotoSubmitHorse(h)} style={{padding:"4px 8px",borderRadius:8,border:`2px solid ${photoSubmitHorse?.id===h.id?"#B8860B":"rgba(139,108,65,0.1)"}`,background:photoSubmitHorse?.id===h.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.9)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c",display:"flex",alignItems:"center",gap:4}}>
                      <div style={{width:8,height:8,borderRadius:4,background:RARITY_CONFIG[h.rarity]?.color||"#888"}}/>{h.name}
                    </button>)}
                  </div>

                  {/* Preview selected horse */}
                  {photoSubmitHorse&&<div style={{textAlign:"center",marginBottom:8,padding:10,borderRadius:12,background:"rgba(248,242,232,0.85)"}}>
                    <HorseSVG horse={photoSubmitHorse} size={100} animate/>
                    <div style={{fontWeight:700,fontSize:12,color:"#3a2e1c",marginTop:2}}>{photoSubmitHorse.name}</div>
                    <div style={{fontSize:9,color:RARITY_CONFIG[photoSubmitHorse.rarity]?.color}}>{photoSubmitHorse.breed} | {photoSubmitHorse.rarity}</div>
                  </div>}

                  {/* Caption input */}
                  <div style={{fontSize:9,color:"#8a7a68",marginBottom:4}}>Write a caption:</div>
                  <input value={photoCaption} onChange={e=>setPhotoCaption(e.target.value.slice(0,60))} placeholder="e.g. My beautiful champion!" maxLength={60}
                    style={{width:"100%",padding:"8px 12px",borderRadius:10,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:12,fontFamily:"inherit",outline:"none",boxSizing:"border-box",marginBottom:8}}/>

                  {/* Submit button */}
                  <button style={{...s.bt(photoSubmitHorse?"#B8860B":"#B8A890"),width:"100%",padding:"10px",fontSize:12}} onClick={()=>{
                    if(!photoSubmitHorse){notify("Pick a horse first!","error");return;}
                    const cap=photoCaption.trim()||pick(["My beautiful baby!","Look at this star \u2B50","Best horse in Willowmere!","Meet my pride and joy!","Champions don't rest"]);
                    const rarityBoost={common:80,rare:150,elite:220,legendary:300,mythic:380}[photoSubmitHorse.rarity]||100;
                    const newEntry={id:uid(),horseName:photoSubmitHorse.name,breed:photoSubmitHorse.breed,rarity:photoSubmitHorse.rarity,owner:"You",caption:cap,votes:rarityBoost+randInt(50,200),emoji:pick(["\u2B50","\u2B50","\u2728","\u2764","\u2605"]),coat:photoSubmitHorse.coat,horseAccessory:photoSubmitHorse.horseAccessory,maneStyle:photoSubmitHorse.maneStyle,tailStyle:photoSubmitHorse.tailStyle,customCoatDye:photoSubmitHorse.customCoatDye,customManeDye:photoSubmitHorse.customManeDye};
                    setPhotoComp(pc=>[...(pc||PHOTO_ENTRIES),newEntry].sort((a,b)=>b.votes-a.votes));
                    notify("Entered "+photoSubmitHorse.name+"! +5 SP","success");setStarPoints(p=>p+5);
                    setPhotoSubmitHorse(null);setPhotoCaption("");
                  }}>{IC.scroll(14)} Submit Entry</button>
                </div>

                {/* Featured photo */}
                {(()=>{const entries=(photoComp||PHOTO_ENTRIES).sort((a,b)=>b.votes-a.votes);const featured=entries[0];
                  return <div>
                    <div style={{...s.cd,marginBottom:10,overflow:"hidden",border:`2px solid ${RARITY_CONFIG[featured.rarity]?.color||"#D4A030"}40`}}>
                      <div style={{background:`linear-gradient(135deg,${RARITY_CONFIG[featured.rarity]?.color||"#D4A030"}10,rgba(240,232,218,0.7))`,padding:"16px 0",textAlign:"center",position:"relative"}}>
                        <HorseSVG horse={{coat:featured.coat,rarity:featured.rarity,breed:featured.breed,horseAccessory:featured.horseAccessory,maneStyle:featured.maneStyle,tailStyle:featured.tailStyle,customCoatDye:featured.customCoatDye,customManeDye:featured.customManeDye,id:featured.id}} size={140} animate/>
                        <div style={{position:"absolute",top:8,left:8,padding:"3px 10px",borderRadius:8,background:"#D4A030",color:"white",fontSize:9,fontWeight:700}}>{IC.star(12,"#D4A030")} FEATURED</div>
                        <div style={{position:"absolute",top:8,right:8,fontSize:20}}>{renderBadge(featured.emoji)}</div>
                      </div>
                      <div style={{padding:"10px 14px"}}>
                        <div style={{fontWeight:700,fontSize:14,color:"#3a2e1c"}}>{featured.horseName}</div>
                        <div style={{fontSize:10,color:RARITY_CONFIG[featured.rarity]?.color}}>{featured.breed} | {featured.rarity.toUpperCase()}</div>
                        <div style={{fontSize:11,color:"#4a3c28",fontStyle:"italic",margin:"4px 0"}}>\"{featured.caption}\"</div>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:4}}>
                          <span style={{fontSize:9,color:"#8a7a68"}}>by {featured.owner}</span>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <span style={{fontSize:12,fontWeight:700,color:"#D94040"}}>{"\u2764\uFE0F"} {featured.votes}</span>
                            <button style={{padding:"3px 10px",borderRadius:8,background:photoVoted[featured.id]?"rgba(220,60,60,0.1)":"#D94040",border:"none",color:photoVoted[featured.id]?"#D94040":"white",fontSize:9,cursor:"pointer",fontWeight:600,fontFamily:"inherit"}} onClick={()=>{if(!photoVoted[featured.id]){setPhotoVoted(v=>({...v,[featured.id]:true}));const up=(photoComp||PHOTO_ENTRIES).map(p=>{let v=p.votes;if(p.id===featured.id)v+=randInt(5,15);if(p.owner==="You")v+=randInt(3,12);else v+=randInt(0,4);return{...p,votes:v};}).sort((a,b)=>b.votes-a.votes);setPhotoComp(up);setStarPoints(p=>p+2);notify("+2 SP for voting!","success");}}}>{photoVoted[featured.id]?"Voted \u2713":"Vote"}</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* All entries grid */}
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:6}}>
                      {entries.slice(1).map((p,i)=><div key={p.id} style={{...s.cd,overflow:"hidden",padding:0}}>
                        <div style={{background:`linear-gradient(180deg,${RARITY_CONFIG[p.rarity]?.color||"#8B6C41"}08,rgba(24,22,45,0.3))`,padding:"8px 0",textAlign:"center"}}>
                          <HorseSVG horse={{coat:p.coat,rarity:p.rarity,breed:p.breed,horseAccessory:p.horseAccessory,maneStyle:p.maneStyle,tailStyle:p.tailStyle,customCoatDye:p.customCoatDye,customManeDye:p.customManeDye,id:p.id}} size={80} animate/>
                        </div>
                        <div style={{padding:"6px 8px"}}>
                          <div style={{fontWeight:700,fontSize:11,color:"#3a2e1c"}}>{p.horseName} {renderBadge(p.emoji)}</div>
                          <div style={{fontSize:8,color:RARITY_CONFIG[p.rarity]?.color}}>{p.rarity.toUpperCase()}</div>
                          <div style={{fontSize:9,color:"#8a7a68",fontStyle:"italic",margin:"2px 0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.caption}</div>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:3}}>
                            <span style={{fontSize:8,color:"#8a7a68"}}>{p.owner}</span>
                            <div style={{display:"flex",alignItems:"center",gap:4}}>
                              <span style={{fontSize:10,color:"#D94040",fontWeight:600}}>{"\u2764\uFE0F"}{p.votes}</span>
                              <button style={{padding:"2px 6px",borderRadius:6,background:photoVoted[p.id]?"rgba(220,60,60,0.08)":"rgba(220,60,60,0.1)",border:"none",color:"#D94040",fontSize:8,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>{if(!photoVoted[p.id]){setPhotoVoted(v=>({...v,[p.id]:true}));const up2=(photoComp||PHOTO_ENTRIES).map(x=>{let v=x.votes;if(x.id===p.id)v+=randInt(5,15);if(x.owner==="You")v+=randInt(3,12);else v+=randInt(0,4);return{...x,votes:v};}).sort((a,b)=>b.votes-a.votes);setPhotoComp(up2);setStarPoints(s=>s+2);notify("+2 SP!","success");}}}>{photoVoted[p.id]?"\u2713":"Vote"}</button>
                            </div>
                          </div>
                        </div>
                      </div>)}
                    </div>

                    {/* Competition rewards */}
                    <div style={{...s.cd,marginTop:10}}>
                      <div style={{fontSize:10,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.trophy()} Photo Comp Prizes (awarded Monday 5PM CT)</div>
                      {[{place:"1st",prize:"Exclusive Mythic \"Photogenic\" Horse + 5000c + 200g",color:"#D4A030"},
                        {place:"2nd",prize:"Legendary Horse + 3000c + 100g",color:"#A0A8B8"},
                        {place:"3rd",prize:"Elite Horse + 1500c + 50g",color:"#B87333"},
                        {place:"All Voters",prize:"+2 SP per vote cast",color:"#B8860B"}
                      ].map((r,i)=><div key={i} style={{display:"flex",gap:6,alignItems:"center",padding:"2px 0"}}>
                        <span style={{fontSize:9,fontWeight:700,color:r.color,minWidth:55}}>{r.place}</span>
                        <span style={{fontSize:9,color:"#8a7a68"}}>{r.prize}</span>
                      </div>)}
                    </div>
                  </div>;})()}
              </div>}

              {/* === CUSTOM TITLE === */}
              {lbTab==="titles"&&<div>
                <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.ribbon(14)} Your Title</div>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Your title shows on your profile, in clubs, and on leaderboards!</div>

                <div style={{...s.cd,marginBottom:12,textAlign:"center"}}>
                  <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Current Title</div>
                  <div style={{fontSize:18,fontWeight:700,color:"#D4A030",marginBottom:6}}>{playerTitle}</div>
                  {editingTitle?<div>
                    <input value={customTitleInput} onChange={e=>setCustomTitleInput(e.target.value.slice(0,20))} placeholder="Enter custom title..." maxLength={20}
                      style={{padding:"8px 14px",borderRadius:10,border:"2px solid #D4A030",background:"rgba(255,255,255,0.8)",fontSize:13,fontFamily:"inherit",outline:"none",textAlign:"center",width:"80%",marginBottom:6}}/>
                    <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                      <button style={s.bt("#B8860B")} onClick={()=>{if(customTitleInput.trim()){setPlayerTitle(customTitleInput.trim());setEditingTitle(false);notify("Title updated!","success");}}}> Save</button>
                      <button style={s.bt("#9a8568")} onClick={()=>setEditingTitle(false)}>Cancel</button>
                    </div>
                  </div>
                  :<button style={s.bt("#D4A030")} onClick={()=>{setEditingTitle(true);setCustomTitleInput(playerTitle);}}>{"\u270F\uFE0F"} Edit Title</button>}
                </div>

                {/* Preset titles */}
                <div style={{...s.cd}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>Preset Titles</div>
                  <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                    {CUSTOM_TITLES.map(t=><button key={t} onClick={()=>{setPlayerTitle(t);notify("Title: "+t,"success");}} style={{padding:"4px 10px",borderRadius:10,border:`1px solid ${playerTitle===t?"#D4A030":"rgba(139,108,65,0.15)"}`,background:playerTitle===t?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:9,fontFamily:"inherit",color:playerTitle===t?"#D4A030":"#5A3E28",fontWeight:playerTitle===t?700:400}}>{t}</button>)}
                  </div>
                  <div style={{marginTop:10,fontSize:10,color:"#8a7a68"}}>{IC.info(12)} Tip: Write your own custom title with the Edit button above!</div>
                </div>
              </div>}

            </div>}
            {clubTab==="members"&&<div>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:8}}>Members ({playerClub.members})</div>
              <div style={{...s.cd,marginBottom:4,borderLeft:"3px solid #D4A030"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,#D4A030,#B8960A)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"white"}}>{IC.star(12,"#D4A030")}</div>
                  <div style={{flex:1}}><div style={{fontWeight:700,fontSize:12,color:"#3a2e1c"}}>You</div><div style={{fontSize:9,color:"#8a7a68"}}>{playerTitle} | {horses.length} horses | {totalWins} wins</div></div>
                  <div style={{fontSize:13,fontWeight:700,color:"#D4A030"}}>{starPoints} SP</div></div></div>
              {BOT_NAMES.slice(0,Math.min(11,playerClub.members-1)).map((name,i)=>{const sp=randInt(20,400);const role=i===0?"Officer":i<3?"Veteran":"Member";
                return <div key={i} style={{...s.cd,marginBottom:3,padding:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:28,height:28,borderRadius:6,background:`${playerClub.emblem}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11}}>{IC.farmer(14)}</div>
                    <div style={{flex:1}}><div style={{fontWeight:600,fontSize:11,color:"#3a2e1c"}}>{name} <span style={{fontSize:8,color:playerClub.emblem}}>{role}</span></div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>{randInt(5,80)} wins | Online {randInt(1,24)}h ago</div></div>
                    <div style={{fontSize:10,fontWeight:600,color:"#8a7a68"}}>{sp} SP</div></div></div>})}</div>}
          </div>
          :<div>
            <h3 style={{fontSize:16,color:"#4a3c28",textAlign:"center",marginBottom:4}}>Welcome to Clubs!</h3>
            <p style={{color:"#8a7a68",fontSize:11,textAlign:"center",marginBottom:14}}>Create your own club or join an existing one for boss battles, chat, challenges, and leaderboard!</p>

            {/* CREATE YOUR OWN CLUB */}
            {!creatingClub?<div style={{...s.cd,marginBottom:14,textAlign:"center",background:"linear-gradient(135deg,rgba(212,160,48,0.06),rgba(255,255,255,0.9))",border:"2px dashed rgba(212,160,48,0.3)"}}>
              <div style={{fontSize:24,marginBottom:4}}>{IC.hammer()}</div>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:4}}>Create Your Own Club</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:8}}>Design your club from scratch — pick a name, icon, color, and motto!</div>
              <button style={{...s.bt("linear-gradient(135deg,#D4A030,#B8960A)"),padding:"10px 28px",fontSize:13}} onClick={()=>setCreatingClub(true)}>{IC.sparkle(14)} Create Club (1000 coins)</button>
            </div>
            :<div style={{...s.cd,marginBottom:14}}>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:10,textAlign:"center"}}>{IC.hammer()} Design Your Club</div>

              {/* Club Name */}
              <div style={{marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:600,color:"#3a2e1c",marginBottom:4}}>Club Name</div>
                <input value={newClubName} onChange={e=>setNewClubName(e.target.value.slice(0,24))} placeholder="Enter club name..." maxLength={24}
                  style={{width:"100%",padding:"8px 12px",borderRadius:10,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/>
              </div>

              {/* Club Icon */}
              <div style={{marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:600,color:"#3a2e1c",marginBottom:4}}>Club Icon</div>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {CLUB_ICONS.map(ic=><button key={ic} onClick={()=>setNewClubIcon(ic)} style={{width:36,height:36,borderRadius:10,border:`2px solid ${newClubIcon===ic?"#D4A030":"rgba(139,108,65,0.15)"}`,background:newClubIcon===ic?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center"}}>{ic}</button>)}
                </div>
              </div>

              {/* Club Color */}
              <div style={{marginBottom:10}}>
                <div style={{fontSize:11,fontWeight:600,color:"#3a2e1c",marginBottom:4}}>Club Color</div>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {CLUB_EMBLEMS.map(c=><button key={c} onClick={()=>setNewClubEmblem(c)} style={{width:32,height:32,borderRadius:8,background:c,border:`2px solid ${newClubEmblem===c?"white":"transparent"}`,cursor:"pointer",boxShadow:newClubEmblem===c?`0 0 8px ${c}60`:"none"}}/>)}
                </div>
              </div>

              {/* Club Motto */}
              <div style={{marginBottom:12}}>
                <div style={{fontSize:11,fontWeight:600,color:"#3a2e1c",marginBottom:4}}>Club Motto</div>
                <input value={newClubMotto} onChange={e=>setNewClubMotto(e.target.value.slice(0,30))} placeholder="Enter a motto..." maxLength={30}
                  style={{width:"100%",padding:"8px 12px",borderRadius:10,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:12,fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/>
              </div>

              {/* Preview */}
              <div style={{...s.cd,marginBottom:10,background:`linear-gradient(135deg,${newClubEmblem}15,rgba(255,255,255,0.9))`,borderLeft:`4px solid ${newClubEmblem}`}}>
                <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Preview</div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:48,height:48,borderRadius:14,background:`linear-gradient(135deg,${newClubEmblem},${darken(newClubEmblem,30)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:"white",boxShadow:`0 0 12px ${newClubEmblem}40`}}>{newClubIcon}</div>
                  <div><div style={{fontWeight:700,fontSize:16,color:"#3a2e1c"}}>{newClubName||"Your Club Name"}</div>
                    <div style={{fontSize:10,color:"#8a7a68"}}>"{newClubMotto||"Your motto here..."}"</div></div>
                </div>
              </div>

              <div style={{display:"flex",gap:6}}>
                <button style={{...s.bt(newClubEmblem),flex:1,padding:"10px"}} onClick={()=>{
                  if(!newClubName.trim()){notify("Enter a club name!","error");return;}
                  if(coins<1000){notify("Need 1000 coins to create a club!","error");return;}
                  setCoins(c=>c-1000);
                  const perk=CLUB_PERKS.find(p=>p.level===1);
                  setPlayerClub({id:uid(),name:newClubName.trim(),level:1,members:1+randInt(3,8),maxMembers:30,perk,xp:0,xpToNext:200,emblem:newClubEmblem,motto:newClubMotto.trim()||"We ride together!",icon:newClubIcon});
                  setCreatingClub(false);setNewClubName("");setNewClubMotto("");
                  notify("Created "+newClubName.trim()+"!","success");
                  // NPC members join
                  setTimeout(()=>{setClubActivityLog(l=>[{id:uid(),text:"created the club! Welcome everyone!",name:"You",time:Date.now()},{id:uid(),text:"joined the club! Let's go!",name:pick(BOT_NAMES),time:Date.now()},{id:uid(),text:"joined! This club looks awesome!",name:pick(BOT_NAMES),time:Date.now()},...l]);},500);
                }}>{IC.sparkle(14)} Create Club (1000c)</button>
                <button style={{...s.bt("#9a8568"),padding:"10px"}} onClick={()=>setCreatingClub(false)}>Cancel</button>
              </div>
            </div>}

            {/* OR JOIN */}
            <div style={{textAlign:"center",fontSize:12,color:"#8a7a68",marginBottom:10}}>{"— or join an existing club —"}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8}}>
              {availableClubs.map(c=><div key={c.id} style={{...s.cd,borderLeft:`4px solid ${c.emblem}`,cursor:"pointer"}} onClick={()=>{setPlayerClub({...c,xp:0,xpToNext:c.level*200,motto:pick(["Ride together!","Champions unite!","Best riders ever!","Giddyup!"]),icon:pick(CLUB_ICONS)});notify("Joined "+c.name+"!","success")}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <div style={{width:40,height:40,borderRadius:12,background:`linear-gradient(135deg,${c.emblem},${darken(c.emblem,30)})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"white"}}>{c.name[0]}</div>
                  <div><div style={{fontWeight:700,fontSize:13}}>{c.name}</div><div style={{fontSize:9,color:"#8a7a68"}}>Lv.{c.level} | {c.members} members</div></div></div>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {["+"+Math.round((c.perk?.coinMult-1)*100)+"% coins","Boss Battles","Club Chat"].map((t,i)=><span key={i} style={{padding:"2px 6px",borderRadius:6,background:"rgba(60,55,90,0.25)",fontSize:8,color:"#8a7a68"}}>{t}</span>)}</div>
                <button style={{...s.bt(c.emblem),width:"100%",marginTop:6}}>Join</button>
              </div>)}
            </div></div>}
        </div>)}

        {/* CUSTOMIZE */}
        {view==="customize"&&(<div>
          <h2 style={{fontSize:22,marginBottom:8,color:"#4a3c28",textAlign:"center"}}>{IC.sparkle(18)} Horse Salon</h2>
          {!customizeHorse?<div>
            <p style={{color:"#8a7a68",fontSize:11,textAlign:"center",marginBottom:10}}>Give your horses a complete makeover! Dye coats, style manes, add accessories and more.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:8}}>
              {horses.map(h=>(
                <div key={h.id} style={{...s.cd,cursor:"pointer",transition:"transform 0.15s",textAlign:"center",padding:"12px 8px"}} onClick={()=>{setCustomizeHorse(h);setCustomizeTab("coat");}}>
                  <HorseSVG horse={h} size={100} animate/>
                  <div style={{fontWeight:700,fontSize:12,color:"#3a2e1c",marginTop:4}}>{h.name}</div>
                  <div style={{fontSize:9,color:RARITY_CONFIG[h.rarity]?.color}}>{h.breed} | {h.rarity}</div>
                  <div style={{fontSize:8,color:"#8a7a68",marginTop:2}}>{h.customCoatDye?"Custom coat":"Natural"} | {h.maneStyle||"Natural"} mane</div>
                </div>))}
            </div></div>
          :<div>
            {(()=>{const horse=horses.find(h=>h.id===customizeHorse.id)||customizeHorse;
              const applyChange=(field,val,cost=0)=>{
                if(cost>0&&coins<cost){notify("Need "+cost+" coins!","error");return;}
                if(cost>0)setCoins(c=>c-cost);
                setHorses(p=>p.map(h=>h.id===customizeHorse.id?{...h,[field]:val}:h));
                setCustomizeHorse(p=>({...p,[field]:val}));
                if(cost>0)notify("Applied! (-"+cost+"c)","success");
              };
              return <div>
                <button style={{background:"none",border:"none",color:"#8a7a68",cursor:"pointer",fontSize:12,marginBottom:6,fontFamily:"inherit"}} onClick={()=>setCustomizeHorse(null)}>{IC.back()} Back to Horse Salon</button>

                {/* Horse Preview - large centered */}
                <div style={{...s.cd,textAlign:"center",marginBottom:10,background:"linear-gradient(180deg,rgba(136,187,221,0.12),rgba(255,255,255,0.9))",padding:"20px 0 14px",position:"relative"}}>
                  <HorseSVG horse={horse} size={180} animate/>
                  <div style={{position:"absolute",top:8,right:10}}><RarityStars rarity={horse.rarity} size={12}/></div>
                  <div style={{fontWeight:700,fontSize:18,color:"#3a2e1c",marginTop:6}}>{horse.name}</div>
                  <div style={{fontSize:11,color:RARITY_CONFIG[horse.rarity]?.color}}>{horse.breed} | Lv.{horse.level}</div>
                  {horse.horseAccessory&&horse.horseAccessory!=="none"&&<div style={{fontSize:10,color:"#D4A030",marginTop:2}}>{"\u2728"} Wearing: {(HORSE_ACCESSORIES.find(a=>a.id===horse.horseAccessory)||{}).name}</div>}
                  {/* Quick rename */}
                  <div style={{marginTop:6}}>
                    <input value={horse.name} onChange={e=>{const n=e.target.value.slice(0,20);applyChange("name",n,0);}}
                      style={{padding:"4px 12px",borderRadius:8,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:12,fontFamily:"inherit",outline:"none",textAlign:"center",width:160}}/>
                  </div>
                </div>

                {/* Category Tabs */}
                <div style={{display:"flex",gap:3,marginBottom:8,flexWrap:"wrap",justifyContent:"center"}}>
                  {[["coat","Coat"],["mane","Mane & Tail"],["markings","\u2B50 Markings"],["tack","Tack"],["accessories","Accessories"]].map(([id,l])=>
                    <button key={id} onClick={()=>setCustomizeTab(id)} style={{padding:"6px 12px",borderRadius:12,border:"none",cursor:"pointer",fontSize:9,fontWeight:600,fontFamily:"inherit",background:customizeTab===id?"#5A3E28":"rgba(160,140,100,0.08)",color:customizeTab===id?"white":"#9a8568"}}>{l}</button>)}
                </div>

                {/* COAT TAB */}
                {customizeTab==="coat"&&<div>
                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Coat Dye Color</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>200 coins each | Natural is free</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {DYE_COLORS.map(d=>(
                        <div key={d.id} onClick={()=>applyChange("customCoatDye",d.id==="natural"?null:d.id,d.id==="natural"?0:200)}
                          style={{width:32,height:32,borderRadius:8,background:d.hex||"linear-gradient(135deg,#8B4513,#CD853F)",border:`3px solid ${(horse.customCoatDye===d.id||(!horse.customCoatDye&&d.id==="natural"))?"#D4A030":"transparent"}`,cursor:"pointer",boxShadow:(horse.customCoatDye===d.id||(!horse.customCoatDye&&d.id==="natural"))?"0 0 8px rgba(212,160,48,0.4)":"0 1px 3px rgba(0,0,0,0.1)",position:"relative"}}>
                          {(horse.customCoatDye===d.id||(!horse.customCoatDye&&d.id==="natural"))&&<div style={{position:"absolute",bottom:-2,right:-2,width:12,height:12,borderRadius:6,background:"#B8860B",display:"flex",alignItems:"center",justifyContent:"center",fontSize:7,color:"white"}}>{"\u2713"}</div>}
                        </div>))}
                    </div>
                    <div style={{fontSize:10,color:"#8a7a68",marginTop:4}}>Current: <b>{horse.customCoatDye?(DYE_COLORS.find(d=>d.id===horse.customCoatDye)||{}).name:"Natural"}</b></div>
                  </div>
                </div>}

                {/* MANE & TAIL TAB */}
                {customizeTab==="mane"&&<div>
                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Mane Dye</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>200 coins each</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {DYE_COLORS.map(d=>(
                        <div key={d.id} onClick={()=>applyChange("customManeDye",d.id==="natural"?null:d.id,d.id==="natural"?0:200)}
                          style={{width:28,height:28,borderRadius:7,background:d.hex||"linear-gradient(135deg,#1a1008,#8B4513)",border:`3px solid ${(horse.customManeDye===d.id||(!horse.customManeDye&&d.id==="natural"))?"#D4A030":"transparent"}`,cursor:"pointer"}}/>))}
                    </div>
                    <div style={{fontSize:10,color:"#8a7a68",marginTop:4}}>Current: <b>{horse.customManeDye?(DYE_COLORS.find(d=>d.id===horse.customManeDye)||{}).name:"Natural"}</b></div>
                  </div>

                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Mane Style</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>Free to change!</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))",gap:4}}>
                      {MANE_STYLES.map(ms=>(
                        <button key={ms.id} onClick={()=>applyChange("maneStyle",ms.id,0)}
                          style={{padding:"8px",borderRadius:10,border:`2px solid ${(horse.maneStyle||"natural")===ms.id?"#D4A030":"rgba(139,108,65,0.1)"}`,background:(horse.maneStyle||"natural")===ms.id?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c",fontWeight:(horse.maneStyle||"natural")===ms.id?700:400}}>{ms.name}</button>))}
                    </div>
                  </div>

                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Tail Style</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>Free to change!</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))",gap:4}}>
                      {TAIL_STYLES.map(ts=>(
                        <button key={ts.id} onClick={()=>applyChange("tailStyle",ts.id,0)}
                          style={{padding:"8px",borderRadius:10,border:`2px solid ${(horse.tailStyle||"natural")===ts.id?"#D4A030":"rgba(139,108,65,0.1)"}`,background:(horse.tailStyle||"natural")===ts.id?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c",fontWeight:(horse.tailStyle||"natural")===ts.id?700:400}}>{ts.name}</button>))}
                    </div>
                  </div>
                </div>}

                {/* MARKINGS TAB */}
                {customizeTab==="markings"&&<div>
                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Face & Body Markings</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>Change your horse's markings | 150 coins each</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(90px,1fr))",gap:4}}>
                      {HORSE_MARKINGS.map(m=>(
                        <button key={m} onClick={()=>{applyChange("coat",{...horse.coat,marking:m},m==="none"?0:150);}}
                          style={{padding:"8px 6px",borderRadius:10,border:`2px solid ${(horse.coat?.marking||"none")===m?"#D4A030":"rgba(139,108,65,0.1)"}`,background:(horse.coat?.marking||"none")===m?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:9,fontFamily:"inherit",color:"#3a2e1c",textTransform:"capitalize",fontWeight:(horse.coat?.marking||"none")===m?700:400}}>
                          {m==="none"?"None":m.replace("_"," ")}
                        </button>))}
                    </div>
                    <div style={{fontSize:10,color:"#8a7a68",marginTop:6}}>Current: <b style={{textTransform:"capitalize"}}>{horse.coat?.marking||"none"}</b></div>
                  </div>

                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Marking Color</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>100 coins each</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {[{id:"#fff",name:"White"},{id:"#f5ead0",name:"Cream"},{id:"#e8d0a0",name:"Light"},{id:"#c8a060",name:"Golden"},{id:"#8B6840",name:"Brown"},{id:"#3B2F20",name:"Dark"},{id:"#1a1018",name:"Black"},{id:"#E888A0",name:"Pink"},{id:"#B8A8D8",name:"Lavender"}].map(c=>(
                        <div key={c.id} onClick={()=>applyChange("coat",{...horse.coat,markColor:c.id},100)}
                          style={{width:28,height:28,borderRadius:7,background:c.id,border:`3px solid ${horse.coat?.markColor===c.id?"#D4A030":"rgba(0,0,0,0.1)"}`,cursor:"pointer"}} title={c.name}/>))}
                    </div>
                  </div>
                </div>}

                {/* TACK TAB */}
                {customizeTab==="tack"&&<div>
                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Saddle & Bridle Color</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>100 coins each | Matches saddle, bridle, and reins</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:5}}>
                      {TACK_COLORS.map(tc=>(
                        <button key={tc.id} onClick={()=>{if(tc.id===(horse.tackColor||"brown"))return;applyChange("tackColor",tc.id,100);}}
                          style={{padding:"8px",borderRadius:10,border:`2px solid ${(horse.tackColor||"brown")===tc.id?"#D4A030":"rgba(139,108,65,0.1)"}`,background:(horse.tackColor||"brown")===tc.id?"rgba(212,160,48,0.1)":"rgba(24,22,45,0.8)",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                          <div style={{width:18,height:18,borderRadius:5,background:tc.hex,border:"1px solid rgba(0,0,0,0.1)"}}/>
                          <span style={{fontSize:10,color:"#3a2e1c"}}>{tc.name}</span>
                        </button>))}
                    </div>
                    <div style={{fontSize:10,color:"#8a7a68",marginTop:6}}>Current: <b>{(TACK_COLORS.find(t=>t.id===(horse.tackColor||"brown"))||{}).name}</b></div>
                  </div>
                </div>}

                {/* ACCESSORIES TAB */}
                {customizeTab==="accessories"&&<div>
                  <div style={{...s.cd,marginBottom:8}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:4}}>Horse Accessories</div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:6}}>Adorn your horse with special items! Prices shown below.</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:5}}>
                      {HORSE_ACCESSORIES.map(a=>{const owned=horse.horseAccessory===a.id||(a.id==="none"&&!horse.horseAccessory);
                        return <button key={a.id} onClick={()=>{if(owned)return;applyChange("horseAccessory",a.id,a.cost);}}
                          style={{padding:"10px 8px",borderRadius:12,border:`2px solid ${owned?"#B8860B":"rgba(139,108,65,0.1)"}`,background:owned?"rgba(74,122,58,0.08)":"rgba(24,22,45,0.8)",cursor:owned?"default":"pointer",fontFamily:"inherit",textAlign:"left"}}>
                          <div style={{fontSize:11,fontWeight:600,color:owned?"#B8860B":"#3B2F20"}}>{a.name}</div>
                          {a.cost>0&&<div style={{fontSize:9,color:owned?"#B8860B":"#D4A030",marginTop:2}}>{owned?"Equipped \u2713":a.cost+" coins"}</div>}
                          {a.id==="none"&&<div style={{fontSize:9,color:"#8a7a68"}}>Remove all</div>}
                        </button>})}
                    </div>
                  </div>

                  {/* Fun fact about the horse */}
                  <div style={{...s.cd,background:"linear-gradient(135deg,rgba(212,160,48,0.06),rgba(255,255,255,0.9))"}}>
                    <div style={{fontSize:11,fontWeight:700,color:"#D4A030",marginBottom:4}}>{IC.scroll()} {horse.name} says...</div>
                    <div style={{fontSize:11,color:"#4a3c28",fontStyle:"italic"}}>
                      {(horse.mood||70)>80?pick(["I feel SO pretty right now!","More ribbons please!","Am I the most beautiful horse in Willowmere?","Keep going, I love the attention!","*poses dramatically*"])
                      :(horse.mood||70)>50?pick(["This is nice, I guess...","Do I look okay?","I hope the other horses notice","Is that a new color? I kinda like it"])
                      :pick(["Can we do this later? I'm hungry...","*yawns* Are we done yet?","I'd rather be eating hay right now","Fine, make me pretty I guess"])}
                    </div>
                  </div>
                </div>}

              </div>;})()}
          </div>}
        </div>)}

        {/* SOCIAL */}
        {view==="leaderboard"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#3a2e1c",textAlign:"center"}}>🏆 Leaderboards</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:14}}>Compete across all rankings — Grand Rewards are handed out every Monday 5PM CT!</div>

          {/* ===== GRAND REWARDS CEREMONY ===== */}
          {(()=>{
            const now=Date.now();
            const nextC=getNextCeremony(now);
            const cid=ceremonyId(now);
            const grandKey="grandReward_"+cid;
            const alreadyClaimed=claimedRewards.includes(grandKey);
            // Compute the player's rank + reward on EVERY board
            const rarityScore={common:1,rare:3,elite:8,legendary:20,mythic:50};
            const pStats={
              stars:starPoints,
              wins:horses.reduce((s,h)=>s+(h.wins||0),0),
              bond:horses.reduce((s,h)=>s+(h.bond||0),0),
              wealth:coins,
              collection:horses.length,
              dragonCount:dragons.filter(d=>d.tier!=="shard").length,
              legendCount:horses.filter(h=>h.rarity==="legendary"||h.rarity==="mythic").length,
              levelSum:horses.reduce((s,h)=>s+(h.level||1),0),
              skyCount:horses.filter(h=>h.isPegasus||h.isWinged).length,
              fedSum:horses.reduce((s,h)=>s+(h.hunger||70),0),
              dragonPwr:dragons.filter(d=>d.tier!=="shard").reduce((s,d)=>s+(d.level||1),0),
              rarityScore:horses.reduce((s,h)=>s+(rarityScore[h.rarity]||1),0),
              topSpeed:horses.reduce((m,h)=>Math.max(m,h.stats?.speed||0),0),
              traitCount:horses.filter(h=>h.specialTrait&&h.specialTrait!=="none").length,
              riderLv:riderLevel,
              jobCount:Object.keys(miniGameData).filter(k=>k.startsWith("job_")).length,
              treasureCount:Object.keys(miniGameData).filter(k=>k.startsWith("treasureHunts_")).reduce((s,k)=>s+(miniGameData[k]||0),0),
              spaCount:Object.keys(miniGameData).filter(k=>k.startsWith("groomedToday_")).length,
            };
            const npcVal=(n,key)=>({stars:n.stars,wins:n.wins||0,bond:n.bond??Math.min(2000,Math.round(n.stars*0.4)),wealth:n.wealth??Math.round(n.stars*8),collection:n.collection??Math.min(120,Math.max(3,Math.round(Math.sqrt(n.stars)*1.1))),dragonCount:n.dragonCount??Math.min(40,Math.floor(Math.sqrt(n.stars)/3)),legendCount:n.legendCount??Math.min(60,Math.floor(Math.sqrt(n.stars)/2)),levelSum:n.levelSum??Math.min(3000,Math.round(n.stars/60)),skyCount:n.skyCount??Math.min(25,Math.floor(Math.sqrt(n.stars)/5)),fedSum:n.fedSum??Math.min(12000,Math.round(Math.sqrt(n.stars)*70)),dragonPwr:n.dragonPwr??Math.min(400,Math.floor(Math.sqrt(n.stars)*1.5)),rarityScore:n.rarityScore??Math.min(2500,Math.round(Math.sqrt(n.stars)*4)),topSpeed:n.topSpeed??Math.min(99,55+Math.round(Math.sqrt(n.stars)/2)),traitCount:n.traitCount??Math.min(80,Math.floor(Math.sqrt(n.stars)/2.5)),riderLv:n.riderLv??Math.min(60,Math.floor(Math.sqrt(n.stars)/2)),jobCount:n.jobCount??Math.min(300,Math.floor(n.stars/50)),treasureCount:n.treasureCount??Math.min(400,Math.floor(n.stars/40)),spaCount:n.spaCount??Math.min(200,Math.floor(n.stars/60))}[key]);
            const boardKeys=["stars","wins","bond","wealth","collection","dragonCount","legendCount","levelSum","skyCount","fedSum","dragonPwr","rarityScore","topSpeed","traitCount","riderLv","jobCount","treasureCount","spaCount"];
            const rankReward=(rank)=>{
              if(rank===1)return{coins:5000,gems:100,sp:50};
              if(rank<=3)return{coins:3000,gems:50,sp:25};
              if(rank<=10)return{coins:1500,gems:25,sp:10};
              if(rank<=25)return{coins:600,gems:10,sp:0};
              return null;
            };
            let totalC=0,totalG=0,totalSP=0,boardsRanked=0,bestRank=999;
            boardKeys.forEach(key=>{
              const myV=pStats[key];
              let better=0;globalNPCs.forEach(n=>{if(npcVal(n,key)>myV)better++;});
              const rank=better+1;
              const rw=rankReward(rank);
              if(rw){totalC+=rw.coins;totalG+=rw.gems;totalSP+=rw.sp;boardsRanked++;if(rank<bestRank)bestRank=rank;}
            });
            const ceremonyReady = true; // the most recent Monday 5PM CT has, by definition, already passed
            return <div style={{...s.cd,marginBottom:14,background:"linear-gradient(135deg,rgba(212,160,48,0.18),rgba(155,109,215,0.1))",border:"2px solid rgba(212,160,48,0.4)",textAlign:"center"}}>
              <div style={{fontSize:16,fontWeight:800,color:"#D4A030"}}>🏆 Grand Reward Ceremony</div>
              <div style={{fontSize:9,color:"#8a7a68",marginTop:2,marginBottom:8}}>Top 25 on each of the {boardKeys.length} boards earns rewards · Next ceremony in <b style={{color:"#9B6DD7"}}>{formatCountdown(nextC-now)}</b> (Mon 5PM CT)</div>
              {boardsRanked>0?<div>
                <div style={{display:"flex",justifyContent:"center",gap:14,marginBottom:10,flexWrap:"wrap"}}>
                  <div><div style={{fontSize:9,color:"#8a7a68"}}>Boards ranked</div><div style={{fontSize:15,fontWeight:800,color:"#22a55e"}}>{boardsRanked}/{boardKeys.length}</div></div>
                  <div><div style={{fontSize:9,color:"#8a7a68"}}>Best rank</div><div style={{fontSize:15,fontWeight:800,color:"#D4A030"}}>#{bestRank}</div></div>
                  <div><div style={{fontSize:9,color:"#8a7a68"}}>Total prize</div><div style={{fontSize:13,fontWeight:800,color:"#4a3c28"}}>{totalC.toLocaleString()}c {totalG}💎 {totalSP}SP</div></div>
                </div>
                {alreadyClaimed?<div style={{padding:10,borderRadius:10,background:"rgba(34,197,94,0.12)",fontSize:11,color:"#22c55e",fontWeight:700}}>✅ This week's Grand Rewards collected! Come back after next Monday 5PM CT.</div>:
                <button style={{...s.bt("linear-gradient(135deg,#D4A030,#E8C040)"),width:"100%",fontSize:13,padding:"12px"}} onClick={()=>{
                  setCoins(c=>c+totalC);setGems(g=>g+totalG);setStarPoints(p=>p+totalSP);
                  setClaimedRewards(r=>[...r,grandKey]);
                  notify("🏆 GRAND REWARDS! +"+totalC.toLocaleString()+"c +"+totalG+"💎 +"+totalSP+"SP across "+boardsRanked+" boards!","legendary");
                  try{sfx.levelUp?sfx.levelUp():sfx.success();}catch(e){}
                }}>🎁 Claim Grand Rewards!</button>}
              </div>:<div style={{fontSize:11,color:"#9a8568",padding:8}}>Climb into the Top 25 on any board to earn Grand Rewards!</div>}
            </div>;
          })()}
          <div>
            {/* Mode toggle */}
            <div style={{display:"flex",gap:4,marginBottom:12,background:"rgba(240,232,218,0.7)",padding:4,borderRadius:12,flexWrap:"wrap"}}>
              {[["stars","⭐ Stars"],["eventing","🏁 Eventing"],["bonding","❤️ Bonding"],["wealth","💰 Wealth"],["collection","🐴 Collection"],["dragons","🐉 Dragons"],["legends","✨ Legends"],["levels","📈 Levels"],["sky","🦄 Sky"],["fed","🍬 Best Fed"],["dragonpwr","⚡ Dragon Power"],["rarity","💎 Rarity"],["speed","🏇 Speed"],["traits","🧬 Traits"],["riderlvl","🏅 Rider Lv"],["jobs","💼 Worker"],["explorer","🗺️ Explorer"],["spa","🧖 Spa"]].map(([id,label])=>
                <button key={id} onClick={()=>setLbMode(id)} style={{flex:"1 1 30%",padding:"7px 4px",borderRadius:9,border:"none",cursor:"pointer",fontSize:10,fontWeight:lbMode===id?700:500,fontFamily:"inherit",background:lbMode===id?"linear-gradient(135deg,#D4A030,#B8860B)":"transparent",color:lbMode===id?"white":"#8a7a68"}}>{label}</button>)}
            </div>
            {(()=>{
              const playerWins=horses.reduce((s,h)=>s+(h.wins||0),0);
              const playerBond=horses.reduce((s,h)=>s+(h.bond||0),0);
              const playerDragons=dragons.filter(d=>d.tier!=="shard").length;
              const playerLegends=horses.filter(h=>h.rarity==="legendary"||h.rarity==="mythic").length;
              const playerLevels=horses.reduce((s,h)=>s+(h.level||1),0);
              const playerSky=horses.filter(h=>h.isPegasus||h.isWinged).length;
              const playerFed=horses.reduce((s,h)=>s+(h.hunger||70),0);
              const playerDragonPwr=dragons.filter(d=>d.tier!=="shard").reduce((s,d)=>s+(d.level||1),0);
              const rarityScore={common:1,rare:3,elite:8,legendary:20,mythic:50};
              const playerRarity=horses.reduce((s,h)=>s+(rarityScore[h.rarity]||1),0);
              const playerSpeed=horses.reduce((m,h)=>Math.max(m,h.stats?.speed||0),0);
              const playerTraits=horses.filter(h=>h.specialTrait&&h.specialTrait!=="none").length;
              const playerJobs=Object.keys(miniGameData).filter(k=>k.startsWith("job_")).length;
              const playerTreasures=Object.keys(miniGameData).filter(k=>k.startsWith("treasureHunts_")).reduce((s,k)=>s+(miniGameData[k]||0),0);
              const playerSpa=Object.keys(miniGameData).filter(k=>k.startsWith("groomedToday_")).length;
              const lbCfg={
                stars:{metric:"stars",unit:"⭐",title:"⭐ Star Points Champions",desc:"Ranked by total Star Points earned across everything.",color:"#D4A030"},
                eventing:{metric:"wins",unit:"🏁",title:"🏁 Eventing Championship",desc:"Ranked by total race & competition wins. Win races to climb!",color:"#4A90D9"},
                bonding:{metric:"bond",unit:"❤️",title:"❤️ Bonding Masters",desc:"Ranked by total bond across all your horses. Groom & pet to climb!",color:"#E85080"},
                wealth:{metric:"wealth",unit:"💰",title:"💰 Wealthiest Riders",desc:"Ranked by total coins. Race and trade to get rich!",color:"#B8860B"},
                collection:{metric:"collection",unit:"🐴",title:"🐴 Top Collectors",desc:"Ranked by number of horses owned. Summon & breed to climb!",color:"#9B6DD7"},
                dragons:{metric:"dragonCount",unit:"🐉",title:"🐉 Dragon Tamers",desc:"Ranked by number of dragons tamed. Summon & forge dragons to climb!",color:"#D94040"},
                legends:{metric:"legendCount",unit:"✨",title:"✨ Legendary Collectors",desc:"Ranked by legendary & mythic horses owned. Summon the rarest to climb!",color:"#9B6DD7"},
                levels:{metric:"levelSum",unit:"📈",title:"📈 Master Trainers",desc:"Ranked by total levels across all horses. Train and race to climb!",color:"#22a55e"},
                sky:{metric:"skyCount",unit:"🦄",title:"🦄 Sky Riders",desc:"Ranked by Pegasi & winged horses owned. Breed winged foals to climb!",color:"#60A0E0"},
                fed:{metric:"fedSum",unit:"🍬",title:"🍬 Best Caretakers",desc:"Ranked by how well-fed your horses are. Keep them happy and full!",color:"#E8884A"},
                dragonpwr:{metric:"dragonPwr",unit:"⚡",title:"⚡ Dragon Lords",desc:"Ranked by total dragon levels. Feed & battle dragons to climb!",color:"#D94040"},
                rarity:{metric:"rarityScore",unit:"💎",title:"💎 Rarity Hunters",desc:"Ranked by a rarity score of your whole collection. Rarer horses = more points!",color:"#9B6DD7"},
                speed:{metric:"topSpeed",unit:"🏇",title:"🏇 Speed Demons",desc:"Ranked by your fastest horse's speed stat. Train & breed for speed!",color:"#4A90D9"},
                traits:{metric:"traitCount",unit:"🧬",title:"🧬 Trait Collectors",desc:"Ranked by horses with special traits. Breed & summon for rare traits!",color:"#9B6DD7"},
                riderlvl:{metric:"riderLv",unit:"🏅",title:"🏅 Top Riders",desc:"Ranked by Rider Level. Do everything to level up your rider!",color:"#D4A030"},
                jobs:{metric:"jobCount",unit:"💼",title:"💼 Hardest Workers",desc:"Ranked by jobs completed. Work stable jobs daily to climb!",color:"#22a55e"},
                explorer:{metric:"treasureCount",unit:"🗺️",title:"🗺️ Master Explorers",desc:"Ranked by treasures found. Hunt treasure daily to climb!",color:"#E8884A"},
                spa:{metric:"spaCount",unit:"🧖",title:"🧖 Spa Masters",desc:"Ranked by grooming sessions. Pamper your horses daily!",color:"#E85080"},
              };
              const cfg=lbCfg[lbMode]||lbCfg.stars;
              const metric=cfg.metric;const unit=cfg.unit;
              const me={name:playerAvatar.name||"You",club:playerClub?.name||"",stars:starPoints,wins:playerWins,bond:playerBond,wealth:coins,collection:horses.length,dragonCount:playerDragons,legendCount:playerLegends,levelSum:playerLevels,skyCount:playerSky,fedSum:playerFed,dragonPwr:playerDragonPwr,rarityScore:playerRarity,topSpeed:playerSpeed,traitCount:playerTraits,riderLv:riderLevel,jobCount:playerJobs,treasureCount:playerTreasures,spaCount:playerSpa,isPlayer:true,title:playerTitle};
              // Give NPCs plausible values for the metrics derived from their stars
              const allR=[me,...globalNPCs.map(n=>({...n,bond:n.bond??Math.min(2000,Math.round(n.stars*0.4)),wealth:n.wealth??Math.round(n.stars*8),collection:n.collection??Math.min(120,Math.max(3,Math.round(Math.sqrt(n.stars)*1.1))),dragonCount:n.dragonCount??Math.min(40,Math.floor(Math.sqrt(n.stars)/3)),legendCount:n.legendCount??Math.min(60,Math.floor(Math.sqrt(n.stars)/2)),levelSum:n.levelSum??Math.min(3000,Math.round(n.stars/60)),skyCount:n.skyCount??Math.min(25,Math.floor(Math.sqrt(n.stars)/5)),fedSum:n.fedSum??Math.min(12000,Math.round(Math.sqrt(n.stars)*70)),dragonPwr:n.dragonPwr??Math.min(400,Math.floor(Math.sqrt(n.stars)*1.5)),rarityScore:n.rarityScore??Math.min(2500,Math.round(Math.sqrt(n.stars)*4)),topSpeed:n.topSpeed??Math.min(99,55+Math.round(Math.sqrt(n.stars)/2)),traitCount:n.traitCount??Math.min(80,Math.floor(Math.sqrt(n.stars)/2.5)),riderLv:n.riderLv??Math.min(60,Math.floor(Math.sqrt(n.stars)/2)),jobCount:n.jobCount??Math.min(300,Math.floor(n.stars/50)),treasureCount:n.treasureCount??Math.min(400,Math.floor(n.stars/40)),spaCount:n.spaCount??Math.min(200,Math.floor(n.stars/60))}))].sort((a,b)=>(b[metric]||0)-(a[metric]||0));
              const myRank=allR.findIndex(p=>p.isPlayer)+1;
              return <div>
                <div style={{...s.cd,marginBottom:10,textAlign:"center",background:`linear-gradient(135deg,${cfg.color}14,rgba(255,255,255,0.85))`}}>
                  <div style={{fontSize:12,fontWeight:700,color:cfg.color}}>{cfg.title}</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>{cfg.desc}</div>
                </div>
                {/* THIS BOARD'S REWARD (informational - claimed via Grand Rewards) */}
                {(()=>{
                  let reward;
                  if(myRank===1)reward={label:"🥇 #1 — 5000c +100💎 +50SP"};
                  else if(myRank<=3)reward={label:"🥉 Top 3 — 3000c +50💎 +25SP"};
                  else if(myRank<=10)reward={label:"Top 10 — 1500c +25💎 +10SP"};
                  else if(myRank<=25)reward={label:"Top 25 — 600c +10💎"};
                  else reward=null;
                  return <div style={{...s.cd,marginBottom:10,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 14px",background:`${cfg.color}10`}}>
                    <div>
                      <div style={{fontSize:9,color:"#8a7a68"}}>Your rank on this board</div>
                      <div style={{fontSize:16,fontWeight:800,color:cfg.color}}>#{myRank} <span style={{fontSize:11,color:"#4a3c28"}}>{unit} {me[metric]}</span></div>
                    </div>
                    {reward?<div style={{textAlign:"right"}}><div style={{fontSize:8,color:"#8a7a68"}}>Grand Reward share</div><div style={{fontSize:9,color:cfg.color,fontWeight:700}}>{reward.label}</div></div>
                      :<span style={{fontSize:9,color:"#9a8568"}}>Reach Top 25 to earn</span>}
                  </div>;
                })()}
                {/* Top 3 podium */}
                <div style={{display:"flex",gap:8,marginBottom:16,alignItems:"flex-end",justifyContent:"center"}}>
                  {[1,0,2].map(idx=>{const p=allR[idx];if(!p)return null;
                    const height=idx===0?100:idx===1?80:70;
                    const medal=idx===0?"🥇":idx===1?"🥈":"🥉";
                    return <div key={idx} style={{flex:1,maxWidth:110,textAlign:"center"}}>
                      <div style={{fontSize:24,marginBottom:4}}>{medal}</div>
                      <div style={{fontSize:11,fontWeight:700,color:p.isPlayer?cfg.color:"#4a3c28",marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}{p.isPlayer?" (You)":""}</div>
                      <div style={{fontSize:9,color:"#8a7a68",marginBottom:4}}>{unit} {p[metric]}</div>
                      <div style={{height,background:`linear-gradient(180deg,${idx===0?"#D4A030":idx===1?"#C8C8D8":"#B07840"},rgba(240,232,218,0.7))`,borderRadius:"10px 10px 0 0",border:p.isPlayer?`2px solid ${cfg.color}`:"1px solid rgba(180,160,220,0.15)"}}/>
                    </div>;
                  })}
                </div>
                {/* Rest of leaderboard */}
                <div style={{...s.cd,padding:6}}>
                  {allR.slice(3,25).map((p,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:10,background:p.isPlayer?`${cfg.color}1e`:"transparent",borderBottom:i<21?"1px solid rgba(139,108,65,0.06)":"none"}}>
                    <span style={{fontSize:11,color:"#9a8568",fontWeight:700,width:24}}>#{i+4}</span>
                    <div style={{width:28,height:28,borderRadius:"50%",background:"linear-gradient(135deg,#4A90D9,#9B6DD7)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:"white",fontWeight:700}}>{(p.name||"?")[0]}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:11,fontWeight:p.isPlayer?700:500,color:p.isPlayer?cfg.color:"#4a3c28",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}{p.isPlayer?" · You":""}</div>
                      <div style={{fontSize:8,color:"#9a8568"}}>{p.club||p.title}</div>
                    </div>
                    <div style={{fontSize:11,color:cfg.color,fontWeight:700}}>{unit} {p[metric]||0}</div>
                  </div>)}
                </div>
              </div>;
            })()}
          </div>

        </div>)}

        {view==="avatar"&&(<div>
          <h2 style={{fontSize:22,marginBottom:8,color:"#4a3c28",textAlign:"center"}}>{IC.farmer()} Character Studio</h2>

          {/* BIG AVATAR PREVIEW */}
          <div style={{...s.cd,textAlign:"center",marginBottom:10,background:"linear-gradient(180deg,rgba(60,80,100,0.2),rgba(40,55,35,0.85))",padding:"20px 0 12px",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:160,height:200,borderRadius:"50%",background:`radial-gradient(ellipse,${playerAvatar.outfit}18,transparent 70%)`,filter:"blur(20px)"}}/>
            <AvatarSVG avatar={playerAvatar} bootStyles={BOOT_STYLES} darkenFn={darken}/>
            <div style={{fontSize:18,fontWeight:700,color:"#3a2e1c",marginTop:6,letterSpacing:"0.5px"}}>{playerAvatar.name||playerTitle}</div>
            <div style={{fontSize:11,color:"#8a7a68",marginTop:2}}>{playerTitle} | {horses.length} Horses | {totalWins} Wins | {starPoints} SP</div>
            {/* Name input */}
            <input value={playerAvatar.name||""} onChange={e=>setPlayerAvatar(a=>({...a,name:e.target.value.slice(0,16)}))} placeholder="Your name..."
              style={{marginTop:6,padding:"4px 12px",borderRadius:8,border:"1px solid rgba(120,100,180,0.15)",background:"rgba(255,255,255,0.8)",fontSize:12,fontFamily:"inherit",outline:"none",textAlign:"center",width:140}}/>
          </div>

          {/* Category Tabs */}
          <div style={{display:"flex",gap:3,marginBottom:8,flexWrap:"wrap",justifyContent:"center"}}>
            {[["face","Face"],["hair","Hair"],["outfit","Outfit"],["boots","Boots"],["accessories","Acc."]].map(([id,l])=>
              <button key={id} onClick={()=>setAvatarTab(id)} style={{padding:"6px 14px",borderRadius:12,border:"none",cursor:"pointer",fontSize:10,fontWeight:600,fontFamily:"inherit",background:avatarTab===id?"#5A3E28":"rgba(160,140,100,0.08)",color:avatarTab===id?"white":"#9a8568"}}>{l}</button>)}
          </div>

          {/* FACE TAB */}
          {avatarTab==="face"&&<div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Skin Tone</div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {SKIN_TONES.map(sk=><button key={sk.id} onClick={()=>setPlayerAvatar(a=>({...a,skin:sk.id}))} style={{width:34,height:34,borderRadius:10,background:sk.id,border:`3px solid ${playerAvatar.skin===sk.id?"#B8860B":"transparent"}`,cursor:"pointer",boxShadow:playerAvatar.skin===sk.id?"0 0 8px rgba(74,122,58,0.3)":"none"}}/>)}
              </div>
            </div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Eye Color</div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {EYE_COLORS.map(e=><button key={e.id} onClick={()=>setPlayerAvatar(a=>({...a,eyes:e.id}))} style={{width:30,height:30,borderRadius:15,background:`radial-gradient(circle at 40% 40%,${darken(e.id,-40)},${e.id})`,border:`3px solid ${playerAvatar.eyes===e.id?"#B8860B":"transparent"}`,cursor:"pointer"}}>
                  <div style={{width:8,height:8,borderRadius:4,background:"#1A1018",margin:"8px auto 0"}}/>
                </button>)}
              </div>
            </div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Eye Shape</div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {EYE_SHAPES.map(e=><button key={e.id} onClick={()=>setPlayerAvatar(a=>({...a,eyeShape:e.id}))} style={{padding:"5px 12px",borderRadius:10,border:`2px solid ${playerAvatar.eyeShape===e.id?"#B8860B":"rgba(139,108,65,0.15)"}`,background:playerAvatar.eyeShape===e.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c"}}>{e.name}</button>)}
              </div>
            </div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Expression</div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {EXPRESSIONS.map(e=><button key={e.id} onClick={()=>setPlayerAvatar(a=>({...a,expression:e.id}))} style={{padding:"5px 12px",borderRadius:10,border:`2px solid ${playerAvatar.expression===e.id?"#B8860B":"rgba(139,108,65,0.15)"}`,background:playerAvatar.expression===e.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c"}}>{e.name}</button>)}
              </div>
            </div>
          </div>}

          {/* HAIR TAB */}
          {avatarTab==="hair"&&<div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Hair Style</div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {HAIR_STYLES.map(h=><button key={h.id} onClick={()=>setPlayerAvatar(a=>({...a,hair:h.id}))} style={{padding:"6px 12px",borderRadius:10,border:`2px solid ${playerAvatar.hair===h.id?"#B8860B":"rgba(139,108,65,0.15)"}`,background:playerAvatar.hair===h.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c"}}>{h.name}</button>)}
              </div>
            </div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Hair Color</div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {HAIR_COLORS.map(c=><button key={c.id} onClick={()=>setPlayerAvatar(a=>({...a,hairColor:c.id}))} title={c.name} style={{width:30,height:30,borderRadius:8,background:c.id,border:`3px solid ${playerAvatar.hairColor===c.id?"#B8860B":"transparent"}`,cursor:"pointer",boxShadow:playerAvatar.hairColor===c.id?"0 0 8px rgba(74,122,58,0.3)":"none"}}/>)}
              </div>
            </div>
          </div>}

          {/* OUTFIT TAB */}
          {avatarTab==="outfit"&&<div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Riding Outfit</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:5}}>
                {OUTFITS.map(o=><button key={o.id} onClick={()=>setPlayerAvatar(a=>({...a,outfit:o.id}))} style={{padding:"8px",borderRadius:12,border:`2px solid ${playerAvatar.outfit===o.id?"#B8860B":"rgba(139,108,65,0.1)"}`,background:playerAvatar.outfit===o.id?`${o.id}15`:"rgba(24,22,45,0.8)",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:20,height:20,borderRadius:6,background:o.id,flexShrink:0}}/>
                  <span style={{fontSize:10,color:"#3a2e1c"}}>{o.name}</span>
                </button>)}
              </div>
            </div>
          </div>}

          {/* BOOTS TAB */}
          {avatarTab==="boots"&&<div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Riding Boots</div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {BOOT_STYLES.map(b=><button key={b.id} onClick={()=>setPlayerAvatar(a=>({...a,boots:b.id}))} style={{padding:"8px 14px",borderRadius:10,border:`2px solid ${playerAvatar.boots===b.id?"#B8860B":"rgba(139,108,65,0.15)"}`,background:playerAvatar.boots===b.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.8)",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:16,height:12,borderRadius:3,background:b.color,border:"1px solid rgba(0,0,0,0.1)"}}/>
                  <span style={{fontSize:10,color:"#3a2e1c"}}>{b.name}</span>
                </button>)}
              </div>
            </div>
          </div>}

          {/* ACCESSORIES TAB */}
          {avatarTab==="accessories"&&<div>
            <div style={{...s.cd,marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c",marginBottom:6}}>Hat / Accessory</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:4}}>
                {HATS.map(h=><button key={h.id} onClick={()=>setPlayerAvatar(a=>({...a,hat:h.id}))} style={{padding:"6px 10px",borderRadius:10,border:`2px solid ${playerAvatar.hat===h.id?"#B8860B":"rgba(139,108,65,0.15)"}`,background:playerAvatar.hat===h.id?"rgba(180,140,60,0.12)":"rgba(24,22,45,0.8)",cursor:"pointer",fontSize:10,fontFamily:"inherit",color:"#3a2e1c",textAlign:"left"}}>{h.name}</button>)}
              </div>
            </div>
          </div>}
        </div>)}


        {/* ===== SHOP VIEW ===== */}
        {view==="shop"&&(<div>
          <h2 style={{fontSize:20,marginBottom:4,color:"#4a3c28",fontFamily:"Georgia,serif"}}>Shop</h2>
          <div style={{fontSize:10,color:"#8a7a68",marginBottom:12}}>Premium items and currency packs. Purchases are processed through the App Store.</div>

          {/* Shop Tabs */}
          <div style={{display:"flex",gap:4,marginBottom:12,flexWrap:"wrap"}}>
            {[["gems","Gems"],["coins","Coins"],["keys","Keys"],["charm","🍀 Charm"],["essence","Essence"],["vip","VIP"],["limited","Limited"],["exclusive","Exclusive"]].map(([id,label])=>
              <button key={id} style={{padding:"6px 12px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:shopTab===id?"#D4A030":"rgba(160,140,100,0.1)",color:shopTab===id?"white":"#9a8568"}} onClick={()=>setShopTab(id)}>{label}</button>)}
          </div>

          {/* GEM PACKS */}
          {shopTab==="gems"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#9B6DD7",marginBottom:8}}>Gem Packs</div>
            {[
              {id:"gems_small",name:"Pouch of Gems",amount:100,price:"$0.99",color:"#9B6DD7",bonus:""},
              {id:"gems_med",name:"Sack of Gems",amount:500,price:"$4.99",color:"#8855CC",bonus:"+50 bonus"},
              {id:"gems_large",name:"Chest of Gems",amount:1200,price:"$9.99",color:"#7744BB",bonus:"+200 bonus"},
              {id:"gems_xl",name:"Vault of Gems",amount:3000,price:"$19.99",color:"#6633AA",bonus:"+600 bonus"},
              {id:"gems_xxl",name:"Dragon Hoard",amount:8000,price:"$49.99",color:"#5522AA",bonus:"+2000 bonus"},
            ].map(pack=><div key={pack.id} style={{...s.cd,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${pack.color},${pack.color}99)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="20" height="20" viewBox="0 0 20 20"><polygon points="10,1 13,7 19,8 14,13 16,19 10,16 4,19 6,13 1,8 7,7" fill="white" opacity="0.9"/></svg>
                </div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c"}}>{pack.name}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>{pack.amount.toLocaleString()} gems {pack.bonus&&<span style={{color:"#B8860B",fontWeight:600}}>{pack.bonus}</span>}</div>
                </div>
              </div>
              <button style={{padding:"8px 16px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 2px 8px rgba(212,160,48,0.3)"}} onClick={()=>handlePurchase(pack.id,pack.name,pack.price)}>{pack.price}</button>
            </div>)}
          </div>}

          {/* COIN PACKS */}
          {shopTab==="coins"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:8}}>Coin Packs</div>
            {[
              {id:"coins_small",name:"Coin Purse",amount:5000,price:"$0.99",color:"#D4A030"},
              {id:"coins_med",name:"Gold Satchel",amount:25000,price:"$4.99",color:"#C89020",bonus:"+5,000 bonus"},
              {id:"coins_large",name:"Treasure Chest",amount:75000,price:"$9.99",color:"#B88010",bonus:"+15,000 bonus"},
              {id:"coins_xl",name:"King's Ransom",amount:200000,price:"$19.99",color:"#A07008",bonus:"+50,000 bonus"},
            ].map(pack=><div key={pack.id} style={{...s.cd,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${pack.color},${pack.color}88)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="white" opacity="0.9"/><text x="10" y="14" textAnchor="middle" fontSize="10" fill={pack.color} fontWeight="bold">$</text></svg>
                </div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c"}}>{pack.name}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>{pack.amount.toLocaleString()} coins {pack.bonus&&<span style={{color:"#B8860B",fontWeight:600}}>{pack.bonus}</span>}</div>
                </div>
              </div>
              <button style={{padding:"8px 16px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>handlePurchase(pack.id,pack.name,pack.price)}>{pack.price}</button>
            </div>)}
          </div>}

          {/* SILVER KEY PACKS */}
          {shopTab==="charm"&&<div>
            <div style={{...s.cd,marginBottom:12,background:"linear-gradient(135deg,rgba(74,122,58,0.12),rgba(212,160,48,0.08))",textAlign:"center"}}>
              <div style={{fontSize:28,marginBottom:4}}>🍀</div>
              <div style={{fontSize:16,fontWeight:700,color:"#B8860B"}}>Charm Exchange</div>
              <div style={{fontSize:22,fontWeight:800,color:"#22c55e",margin:"4px 0"}}>{charmedClovers} Clovers</div>
              <div style={{fontSize:10,color:"#8a7a68",lineHeight:1.6}}>Earn Charmed Clovers from duplicate summons, daily login, races, and quests. Trade them for great rewards — no real money needed!</div>
            </div>

            {/* Earn clovers */}
            <div style={{...s.cd,marginBottom:12}}>
              <div style={{fontSize:12,fontWeight:700,color:"#22c55e",marginBottom:8}}>🍀 Earn Free Clovers</div>
              {(()=>{const day=Math.floor(Date.now()/86400000);const claimed=miniGameData["cloverDaily_"+day];
                return <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 10px",borderRadius:10,background:"rgba(74,122,58,0.06)",marginBottom:6}}>
                  <div><div style={{fontSize:11,color:"#4a3c28",fontWeight:600}}>Daily Clover Gift</div><div style={{fontSize:9,color:"#8a7a68"}}>Free clovers every day!</div></div>
                  {claimed?<span style={{fontSize:10,color:"#22c55e",fontWeight:600}}>✅ Tomorrow</span>:
                  <button style={{...s.bt("#22c55e"),fontSize:10}} onClick={()=>{const amt=3+Math.floor(Math.random()*4);setCharmedClovers(c=>c+amt);setMiniGameData(d=>({...d,["cloverDaily_"+day]:true}));notify("+"+amt+" Clovers! 🍀","success");}}>Claim +3-6</button>}
                </div>;})()}
              <div style={{fontSize:9,color:"#8a7a68",padding:"0 4px"}}>You also earn clovers by: winning races (+2), completing daily quests (+1), and summoning duplicate breeds (+5).</div>
            </div>

            {/* Exchange options */}
            <div style={{fontSize:12,fontWeight:700,color:"#B8860B",marginBottom:8}}>Exchange Clovers</div>
            {[
              {cost:3,reward:"500 Coins",color:"#D4A030",act:()=>setCoins(c=>c+500)},
              {cost:5,reward:"30 Gems",color:"#9B6DD7",act:()=>setGems(g=>g+30)},
              {cost:8,reward:"3 Silver Keys",color:"#8B9DAF",act:()=>setSilverKeys(k=>k+3)},
              {cost:12,reward:"75 Gems",color:"#9B6DD7",act:()=>setGems(g=>g+75)},
              {cost:15,reward:"2000 Coins",color:"#D4A030",act:()=>setCoins(c=>c+2000)},
              {cost:25,reward:"Elite Horse",color:"#4A90D9",act:()=>{const h=generateHorse("elite");h.source="charm_exchange";h.name="Charmed "+h.breed;setHorses(p=>[...p,h]);}},
              {cost:40,reward:"150 Gems",color:"#9B6DD7",act:()=>setGems(g=>g+150)},
              {cost:60,reward:"Legendary Horse",color:"#D4A030",act:()=>{const h=generateHorse("legendary");h.source="charm_exchange";h.name="Charmed "+h.breed;setHorses(p=>[...p,h]);}},
            ].map((opt,i)=>{
              const can=charmedClovers>=opt.cost;
              return <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderRadius:10,background:"rgba(240,232,218,0.7)",marginBottom:6,opacity:can?1:0.55}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:14,color:"#22c55e",fontWeight:700}}>🍀 {opt.cost}</span>
                  <span style={{fontSize:11,color:"#8a7a68"}}>→</span>
                  <span style={{fontSize:12,color:opt.color,fontWeight:700}}>{opt.reward}</span>
                </div>
                <button style={{...s.bt(opt.color,!can),fontSize:10}} onClick={()=>{if(!can){notify("Not enough clovers!","error");return;}setCharmedClovers(c=>c-opt.cost);opt.act();notify("Got "+opt.reward+"! 🍀","success");}}>Trade</button>
              </div>;
            })}
          </div>}

          {shopTab==="keys"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#8B9DAF",marginBottom:8}}>Silver Key Packs</div>
            {[
              {id:"keys_small",name:"Key Ring",amount:5,price:"$1.99",color:"#8B9DAF"},
              {id:"keys_med",name:"Keysmith Bundle",amount:15,price:"$4.99",color:"#7A8C9E",bonus:"+3 bonus"},
              {id:"keys_large",name:"Master Key Set",amount:40,price:"$9.99",color:"#6A7C8E",bonus:"+10 bonus"},
            ].map(pack=><div key={pack.id} style={{...s.cd,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${pack.color},${pack.color}88)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="7" cy="7" r="4" fill="none" stroke="white" strokeWidth="1.5"/><rect x="10" y="6" width="8" height="2" rx="1" fill="white"/><rect x="15" y="6" width="2" height="5" rx="1" fill="white"/></svg>
                </div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c"}}>{pack.name}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>{pack.amount} keys {pack.bonus&&<span style={{color:"#B8860B",fontWeight:600}}>{pack.bonus}</span>}</div>
                </div>
              </div>
              <button style={{padding:"8px 16px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>handlePurchase(pack.id,pack.name,pack.price)}>{pack.price}</button>
            </div>)}
          </div>}

          {/* DRAGON ESSENCE PACKS */}
          {shopTab==="essence"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#D94040",marginBottom:8}}>Dragon Essence Packs</div>
            {[
              {id:"ess_small",name:"Ember Flask",amount:10,price:"$1.99",color:"#D94040"},
              {id:"ess_med",name:"Dragon Fire Vial",amount:30,price:"$4.99",color:"#C93030",bonus:"+5 bonus"},
              {id:"ess_large",name:"Inferno Reserve",amount:80,price:"$9.99",color:"#B92020",bonus:"+20 bonus"},
            ].map(pack=><div key={pack.id} style={{...s.cd,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${pack.color},${pack.color}88)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 2 L14 8 L12 8 L16 14 L13 14 L17 20 L3 20 L7 14 L4 14 L8 8 L6 8 Z" fill="white" opacity="0.9"/></svg>
                </div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#3a2e1c"}}>{pack.name}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>{pack.amount} essence {pack.bonus&&<span style={{color:"#B8860B",fontWeight:600}}>{pack.bonus}</span>}</div>
                </div>
              </div>
              <button style={{padding:"8px 16px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}} onClick={()=>handlePurchase(pack.id,pack.name,pack.price)}>{pack.price}</button>
            </div>)}
          </div>}

          {/* VIP MEMBERSHIP */}
          {shopTab==="vip"&&<div>
            {/* EARN VIP THROUGH PLAY */}
            <div style={{...s.cd,marginBottom:14,background:"linear-gradient(135deg,rgba(212,160,48,0.12),rgba(155,109,215,0.06))",border:"1px solid rgba(212,160,48,0.25)"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:2,textAlign:"center"}}>⭐ Earn VIP by Playing!</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:12,textAlign:"center"}}>No money needed — unlock VIP tiers with Star Points you've earned, or with gems.</div>
              {[
                {tier:1,name:"Silver VIP",color:"#8B9DAF",spReq:500,gemCost:600},
                {tier:2,name:"Gold VIP",color:"#D4A030",spReq:2000,gemCost:1800},
                {tier:3,name:"Diamond VIP",color:"#60A0E0",spReq:6000,gemCost:4000},
              ].map(v=>{
                const owned=vipLevel>=v.tier;
                const canEarnSP=starPoints>=v.spReq;
                const canBuyGems=gems>=v.gemCost;
                const prevOwned=vipLevel>=v.tier-1;
                return <div key={v.tier} style={{padding:"10px 12px",borderRadius:12,background:owned?`${v.color}18`:"rgba(255,255,255,0.5)",border:`1px solid ${v.color}30`,marginBottom:8,opacity:prevOwned||owned?1:0.6}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:owned?0:8}}>
                    <div style={{fontSize:13,fontWeight:700,color:v.color}}>{v.name}{owned?" ✓":""}</div>
                    {!owned&&<div style={{fontSize:9,color:"#8a7a68"}}>Reach {v.spReq} SP</div>}
                  </div>
                  {!owned&&<div>
                    {/* SP progress bar */}
                    <div style={{height:6,background:"rgba(180,160,120,0.3)",borderRadius:3,marginBottom:8,overflow:"hidden"}}>
                      <div style={{width:Math.min(100,(starPoints/v.spReq)*100)+"%",height:"100%",background:v.color,borderRadius:3}}/>
                    </div>
                    <div style={{fontSize:9,color:"#8a7a68",marginBottom:8}}>{Math.min(starPoints,v.spReq)}/{v.spReq} Star Points</div>
                    <div style={{display:"flex",gap:6}}>
                      <button disabled={!prevOwned||!canEarnSP} style={{flex:1,padding:"8px",borderRadius:9,border:"none",cursor:(prevOwned&&canEarnSP)?"pointer":"default",fontSize:10,fontWeight:700,fontFamily:"inherit",background:(prevOwned&&canEarnSP)?`linear-gradient(135deg,${v.color},${v.color}CC)`:"rgba(190,180,165,0.5)",color:(prevOwned&&canEarnSP)?"white":"rgba(120,105,85,0.7)"}} onClick={()=>{
                        if(!prevOwned){notify("Unlock the previous tier first!","error");return;}
                        if(!canEarnSP){notify(`Need ${v.spReq} Star Points`,"error");return;}
                        setVipLevel(v.tier);notify(`🎉 ${v.name} unlocked with Star Points!`,"success");try{sfx.levelUp?sfx.levelUp():sfx.success();}catch(e){}
                      }}>Claim Free (⭐{v.spReq})</button>
                      <button disabled={!prevOwned||!canBuyGems} style={{flex:1,padding:"8px",borderRadius:9,border:"none",cursor:(prevOwned&&canBuyGems)?"pointer":"default",fontSize:10,fontWeight:700,fontFamily:"inherit",background:(prevOwned&&canBuyGems)?"linear-gradient(135deg,#9B6DD7,#7c3aed)":"rgba(190,180,165,0.5)",color:(prevOwned&&canBuyGems)?"white":"rgba(120,105,85,0.7)"}} onClick={()=>{
                        if(!prevOwned){notify("Unlock the previous tier first!","error");return;}
                        if(!canBuyGems){notify(`Need ${v.gemCost} gems`,"error");return;}
                        setGems(g=>g-v.gemCost);setVipLevel(v.tier);notify(`🎉 ${v.name} unlocked!`,"success");try{sfx.success();}catch(e){}
                      }}>💎 {v.gemCost}</button>
                    </div>
                  </div>}
                </div>;
              })}
            </div>

            <div style={{fontSize:13,fontWeight:700,color:"#D4A030",marginBottom:8}}>VIP Membership</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Or support the game — VIP status is permanent. See all the perks below.</div>
            {[
              {id:"vip_silver",name:"Silver VIP",tier:1,price:"$4.99",color:"#8B9DAF",perks:["2x daily login rewards","Access to Silver-only summon banners","Silver nameplate in clubs","5% bonus coins from events","Exclusive Silver tack set"]},
              {id:"vip_gold",name:"Gold VIP",tier:2,price:"$14.99",color:"#D4A030",perks:["Everything in Silver VIP","3x daily login rewards","Access to Gold-only limited horses","Gold nameplate + profile frame","10% bonus coins from events","Exclusive Gold tack set","Priority in weekly events","1 free Silver Key daily"]},
              {id:"vip_diamond",name:"Diamond VIP",tier:3,price:"$29.99",color:"#60A0E0",perks:["Everything in Gold VIP","5x daily login rewards","Access to ALL exclusive content","Diamond nameplate + animated frame","20% bonus coins from events","Legendary tack set","3 free Silver Keys daily","Exclusive Diamond horse breed","Early access to new regions"]},
            ].map(vip=><div key={vip.id} style={{...s.cd,marginBottom:10,border:`2px solid ${vip.color}40`,background:`linear-gradient(135deg,${vip.color}08,${vip.color}03)`}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${vip.color},${vip.color}CC)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <svg width="18" height="18" viewBox="0 0 20 20"><path d="M10 1 L12.5 7 L19 7.5 L14 12 L15.5 19 L10 15.5 L4.5 19 L6 12 L1 7.5 L7.5 7 Z" fill="white"/></svg>
                  </div>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:vip.color}}>{vip.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>Tier {vip.tier} - Permanent</div>
                  </div>
                </div>
                <button style={{padding:"8px 18px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${vip.color},${vip.color}CC)`,color:"white",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 2px 10px ${vip.color}40`}} onClick={()=>handlePurchase(vip.id,vip.name,vip.price)}>{vipLevel>=vip.tier?"Owned":vip.price}</button>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>
                {vip.perks.map((p,i)=><div key={i} style={{fontSize:10,color:"#6a5a42",display:"flex",alignItems:"center",gap:6}}>
                  <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill={vip.color} opacity="0.2"/><path d="M3.5 6 L5.5 8 L8.5 4" stroke={vip.color} strokeWidth="1.5" fill="none"/></svg>
                  {p}
                </div>)}
              </div>
            </div>)}
          </div>}

          {/* LIMITED EDITION HORSES */}
          {shopTab==="limited"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#E85080",marginBottom:4}}>Limited Edition Horses</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Exclusive breeds available for a limited time. Once gone, they may never return.</div>
            {[
              {id:"ltd_frost",name:"Frostfire Stallion",breed:"Frostfire",rarity:"legendary",price:"$9.99",color:"#60A0E0",desc:"Born from glacial springs. Ice-blue coat with frost markings.",stats:{speed:88,stamina:82,jump:90,temperament:85,charisma:95},timeLeft:"2d 14h"},
              {id:"ltd_shadow",name:"Shadowmere",breed:"Shadowmere",rarity:"mythic",price:"$19.99",color:"#2A1A3A",desc:"A horse of legend. Midnight black with ethereal purple glow.",stats:{speed:95,stamina:90,jump:92,temperament:88,charisma:98},timeLeft:"5d 8h"},
              {id:"ltd_golden",name:"Golden Phoenix Mare",breed:"Phoenix",rarity:"legendary",price:"$14.99",color:"#D4A030",desc:"Radiant gold coat that shimmers in sunlight. Extremely rare.",stats:{speed:85,stamina:92,jump:86,temperament:90,charisma:96},timeLeft:"1d 3h"},
            ].map(horse=><div key={horse.id} style={{...s.cd,marginBottom:10,border:`2px solid ${horse.color}30`,overflow:"hidden"}}>
              <div style={{background:`linear-gradient(135deg,${horse.color}15,${horse.color}05)`,margin:"-10px -10px 10px",padding:"12px 10px",borderBottom:`1px solid ${horse.color}20`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:horse.color}}>{horse.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68",textTransform:"uppercase",letterSpacing:1}}>{horse.rarity} Edition</div>
                  </div>
                  <div style={{background:"#D94040",color:"white",padding:"3px 8px",borderRadius:6,fontSize:9,fontWeight:700}}>Ends: {horse.timeLeft}</div>
                </div>
              </div>
              <div style={{fontSize:10,color:"#6a5a42",marginBottom:8,lineHeight:1.5}}>{horse.desc}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:4,marginBottom:10}}>
                {Object.entries(horse.stats).map(([stat,val])=><div key={stat} style={{textAlign:"center"}}>
                  <div style={{fontSize:14,fontWeight:700,color:val>=90?"#B8860B":val>=80?"#D4A030":"#9a8568"}}>{val}</div>
                  <div style={{fontSize:7,color:"#8a7a68",textTransform:"uppercase"}}>{stat.slice(0,3)}</div>
                </div>)}
              </div>
              <button style={{width:"100%",padding:"10px",borderRadius:10,border:"none",background:`linear-gradient(135deg,${horse.color},${horse.color}CC)`,color:"white",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 2px 10px ${horse.color}30`}} onClick={()=>handlePurchase(horse.id,horse.name,horse.price)}>{horse.price} - Purchase</button>
            </div>)}
          </div>}

          {/* EXCLUSIVE ITEMS */}
          {shopTab==="exclusive"&&<div>
            <div style={{fontSize:13,fontWeight:700,color:"#9B6DD7",marginBottom:4}}>Exclusive Items</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Premium tack, ranch decorations, and cosmetics.</div>
            {[
              {id:"exc_tack_royal",name:"Royal Tack Collection",desc:"Gold-trimmed saddle, bridle, and leg wraps. +15% all stats.",price:"$4.99",color:"#D4A030",type:"Tack Set"},
              {id:"exc_tack_midnight",name:"Midnight Tack Collection",desc:"Sleek black tack with silver accents. +12% speed, +10% charisma.",price:"$3.99",color:"#2A2040",type:"Tack Set"},
              {id:"exc_ranch_fountain",name:"Crystal Fountain",desc:"A stunning centerpiece for your ranch. +20 ranch beauty.",price:"$2.99",color:"#60A0E0",type:"Ranch Decor"},
              {id:"exc_ranch_garden",name:"Enchanted Garden",desc:"Magical flower garden that never wilts. +15 ranch beauty.",price:"$1.99",color:"#B8860B",type:"Ranch Decor"},
              {id:"exc_title_legend",name:"Legendary Title Pack",desc:"Unlock 5 exclusive titles: Crown Champion, Willowmere Hero, Star Whisperer, Trail Legend, Ranch Royale.",price:"$1.99",color:"#E85080",type:"Cosmetic"},
              {id:"exc_avatar_bundle",name:"Premium Avatar Bundle",desc:"20 exclusive hairstyles, outfits, and accessories.",price:"$3.99",color:"#9B6DD7",type:"Cosmetic"},
              {id:"exc_starter_pack",name:"Starter Pack",desc:"500 gems, 10,000 coins, 5 Silver Keys, 1 Rare Horse, Royal Tack. Best value for new players!",price:"$4.99",color:"#4A90D9",type:"Bundle"},
            ].map(item=><div key={item.id} style={{...s.cd,marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,flex:1}}>
                <div style={{width:40,height:40,borderRadius:10,background:`linear-gradient(135deg,${item.color},${item.color}88)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <svg width="18" height="18" viewBox="0 0 20 20"><rect x="3" y="8" width="14" height="10" rx="2" fill="white" opacity="0.9"/><rect x="2" y="6" width="16" height="4" rx="1" fill="white"/><rect x="9" y="6" width="2" height="12" fill={item.color} opacity="0.3"/></svg>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#3a2e1c"}}>{item.name}</div>
                  <div style={{fontSize:9,color:"#8a7a68"}}>{item.desc}</div>
                  <div style={{fontSize:8,color:item.color,fontWeight:600,textTransform:"uppercase",marginTop:2}}>{item.type}</div>
                </div>
              </div>
              <button style={{padding:"8px 14px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#D4A030,#E8C040)",color:"white",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",flexShrink:0,marginLeft:8}} onClick={()=>handlePurchase(item.id,item.name,item.price)}>{item.price}</button>
            </div>)}
          </div>}

          {/* Purchase disclaimer */}
          <div style={{...s.cd,marginTop:8,background:"rgba(60,55,90,0.2)"}}>
            <div style={{fontSize:9,color:"#8a7a68",lineHeight:1.5,textAlign:"center"}}>
              All purchases are processed securely through the App Store. Prices shown in USD. Payment will be charged to your Apple ID account. Subscriptions auto-renew unless cancelled. By purchasing, you agree to Apple's Terms of Service.
            </div>
          </div>
        </div>)}


        {/* ===== FUN CENTER ===== */}
        {view==="fun"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>{"\u{1F3AA}"} Fun Center</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Mini-games, tricks, daily wheel & more!</div>

          <div style={{display:"flex",gap:3,marginBottom:10,flexWrap:"wrap",justifyContent:"center"}}>
            {[["games","Mini-Games"],["tricks","Horse Tricks"],["wheel","Lucky Wheel"],["journal","Journal"],["trivia","Horse Trivia"],["relax","Relax"]].map(([id,l])=>
              <button key={id} onClick={()=>setFunTab(id)} style={{padding:"6px 14px",borderRadius:12,border:"none",cursor:"pointer",fontSize:10,fontWeight:600,fontFamily:"inherit",background:funTab===id?"#D4A030":"rgba(160,140,100,0.08)",color:funTab===id?"white":"#9a8568"}}>{l}</button>)}
          </div>

          {/* MINI-GAMES */}
          {funTab==="games"&&<div>
            {!miniGameActive&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setMiniGameActive("horseshoe");setMiniGameScore(0);setMiniGameData({throws:0,hits:0});}}>
                <div style={{fontSize:32,marginBottom:4}}>{"\u{1F9F2}"}</div>
                <div style={{fontSize:13,fontWeight:700,color:"#4a3c28"}}>Horseshoe Toss</div>
                <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Aim & throw horseshoes!</div>
                <div style={{fontSize:10,color:"#D4A030",marginTop:4}}>Win up to 200 coins</div>
              </div>
              <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setMiniGameActive("apple");setMiniGameScore(0);setMiniGameData({caught:0,missed:0});}}>
                <div style={{fontSize:32,marginBottom:4}}>{"\u{1F34E}"}</div>
                <div style={{fontSize:13,fontWeight:700,color:"#4a3c28"}}>Apple Catch</div>
                <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Catch falling apples!</div>
                <div style={{fontSize:10,color:"#D4A030",marginTop:4}}>Win up to 150 coins</div>
              </div>
              <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{
                const icons=["\u{1F434}","\u{1F31F}","\u{1F34E}","\u{1F955}","\u{1F3C6}","\u{1F380}","\u{1F409}","\u{1F98B}"];
                const pairs=[...icons,...icons].sort(()=>Math.random()-0.5);
                setMiniGameActive("memory");setMiniGameScore(0);
                setMiniGameData({cards:pairs.map((icon,i)=>({id:i,icon,flipped:false,matched:false})),flipped:[],matches:0,moves:0});
              }}>
                <div style={{fontSize:32,marginBottom:4}}>{"\u{1F0CF}"}</div>
                <div style={{fontSize:13,fontWeight:700,color:"#4a3c28"}}>Memory Match</div>
                <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Match pairs of horse cards!</div>
                <div style={{fontSize:10,color:"#D4A030",marginTop:4}}>Win up to 250 coins</div>
              </div>
              <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setMiniGameActive("groom");setMiniGameScore(0);setMiniGameData({spots:[...Array(12)].map((_,i)=>({id:i,x:10+Math.random()*75,y:10+Math.random()*70,cleaned:false,size:10+Math.random()*8})),cleaned:0});}}>
                <div style={{fontSize:32,marginBottom:4}}>{"\u2728"}</div>
                <div style={{fontSize:13,fontWeight:700,color:"#4a3c28"}}>Speed Groom</div>
                <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Tap dirt spots fast!</div>
                <div style={{fontSize:10,color:"#D4A030",marginTop:4}}>Win 100 coins + grooming</div>
              </div>
            </div>}

            {/* HORSESHOE TOSS */}
            {miniGameActive==="horseshoe"&&<div style={s.cd}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <span style={{fontSize:12,color:"#D4A030",fontWeight:700}}>Score: {miniGameScore}</span>
                <span style={{fontSize:12,color:"#4a3c28"}}>Throws: {miniGameData.throws}/10</span>
              </div>
              <div style={{position:"relative",height:180,background:"linear-gradient(180deg,#87CEEB 0%,#4a7a38 65%,#3a5a28 100%)",borderRadius:14,overflow:"hidden",marginBottom:8}}>
                <div style={{position:"absolute",left:"50%",top:"25%",transform:"translateX(-50%)",width:6,height:50,background:"#8B6840",borderRadius:3}}/>
                <div style={{position:"absolute",left:"50%",top:"22%",transform:"translateX(-50%)",width:18,height:10,background:"#B08050",borderRadius:"50%"}}/>
                <div style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",width:80,height:40,border:"2px dashed rgba(212,160,48,0.4)",borderRadius:"50%"}}/>
                <div style={{position:"absolute",left:"50%",bottom:8,transform:"translateX(-50%)",fontSize:9,color:"white",background:"rgba(0,0,0,0.5)",padding:"2px 8px",borderRadius:6}}>Tap Throw!</div>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button style={{...s.bt("#D4A030"),flex:1}} onClick={()=>{
                  const accuracy=Math.random()*100;const pts=accuracy>80?25:accuracy>55?15:accuracy>25?5:0;
                  const nt=miniGameData.throws+1;
                  setMiniGameScore(sc=>sc+pts);setMiniGameData(d=>({...d,throws:nt,hits:d.hits+(pts>0?1:0)}));
                  if(nt>=10){const total=miniGameScore+pts;const reward=Math.floor(total*2);
                    setCoins(c=>c+reward);notify("Horseshoe Toss: "+total+"pts! Won "+reward+" coins!","success");
                    setTimeout(()=>setMiniGameActive(null),1200);}
                }}>Throw!</button>
                <button style={s.bt("#9a8568")} onClick={()=>setMiniGameActive(null)}>Quit</button>
              </div>
            </div>}

            {/* APPLE CATCH */}
            {miniGameActive==="apple"&&<div style={s.cd}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <span style={{fontSize:12,color:"#22c55e",fontWeight:700}}>Caught: {miniGameData.caught}</span>
                <span style={{fontSize:12,color:"#D94040"}}>Missed: {miniGameData.missed}/5</span>
              </div>
              <div style={{position:"relative",height:180,background:"linear-gradient(180deg,#87CEEB,#d4e5f7)",borderRadius:14,overflow:"hidden",marginBottom:8}}>
                <div style={{position:"absolute",left:"50%",top:0,transform:"translateX(-50%)",width:80,height:50,background:"#3a5c2e",borderRadius:"50%"}}/>
                <div style={{position:"absolute",left:"50%",top:35,transform:"translateX(-50%)",width:10,height:50,background:"#6B4A30"}}/>
                <div style={{position:"absolute",bottom:8,left:"50%",transform:"translateX(-50%)",fontSize:10,color:"#333",background:"rgba(255,255,255,0.6)",padding:"2px 8px",borderRadius:6}}>Tap Catch!</div>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button style={{...s.bt("#22c55e"),flex:1}} onClick={()=>{
                  const hit=Math.random()>0.25;
                  if(hit){setMiniGameData(d=>({...d,caught:d.caught+1}));setMiniGameScore(sc=>sc+10);}
                  else setMiniGameData(d=>({...d,missed:d.missed+1}));
                  if(!hit&&miniGameData.missed>=4){const reward=miniGameData.caught*10;setCoins(c=>c+reward);
                    if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,hunger:Math.min(100,h.hunger+5)})));
                    notify("Apple Catch: "+miniGameData.caught+" apples! +"+reward+" coins!","success");
                    setTimeout(()=>setMiniGameActive(null),1200);}
                }}>Catch!</button>
                <button style={s.bt("#9a8568")} onClick={()=>setMiniGameActive(null)}>Quit</button>
              </div>
            </div>}

            {/* MEMORY MATCH */}
            {miniGameActive==="memory"&&<div style={s.cd}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <span style={{fontSize:12,color:"#D4A030",fontWeight:700}}>Matches: {miniGameData.matches}/8</span>
                <span style={{fontSize:12,color:"#4a3c28"}}>Moves: {miniGameData.moves}</span>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:4,marginBottom:8}}>
                {miniGameData.cards?.map((card,i)=>(
                  <button key={card.id} style={{height:48,borderRadius:10,border:"2px solid "+(card.matched?"#22c55e30":"rgba(139,108,65,0.2)"),background:card.matched?"rgba(34,197,113,0.15)":card.flipped?"rgba(212,160,48,0.12)":"rgba(255,255,255,0.85)",cursor:card.matched?"default":"pointer",fontSize:18,fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center"}}
                    onClick={()=>{
                      if(card.matched||card.flipped||miniGameData.flipped.length>=2)return;
                      const nc=[...miniGameData.cards];nc[i]={...nc[i],flipped:true};
                      const nf=[...miniGameData.flipped,i];
                      if(nf.length===2){const[a,b]=nf;const match=nc[a].icon===nc[b].icon;
                        setTimeout(()=>{setMiniGameData(d=>{const c2=[...d.cards];
                          if(match){c2[a]={...c2[a],matched:true};c2[b]={...c2[b],matched:true};}
                          else{c2[a]={...c2[a],flipped:false};c2[b]={...c2[b],flipped:false};}
                          const nm=d.matches+(match?1:0);
                          if(nm>=8){const bonus=Math.max(50,250-d.moves*8);setCoins(cc=>cc+bonus);
                            notify("Memory Match done in "+(d.moves+1)+" moves! +"+bonus+" coins!","success");
                            setTimeout(()=>setMiniGameActive(null),1200);}
                          return{...d,cards:c2,flipped:[],matches:nm,moves:d.moves+1};});},600);
                        setMiniGameData(d=>({...d,cards:nc,flipped:nf}));
                      } else setMiniGameData(d=>({...d,cards:nc,flipped:nf}));
                    }}>{(card.flipped||card.matched)?card.icon:"?"}</button>
                ))}
              </div>
              <button style={{...s.bt("#9a8568"),width:"100%"}} onClick={()=>setMiniGameActive(null)}>Quit</button>
            </div>}

            {/* SPEED GROOM */}
            {miniGameActive==="groom"&&<div style={s.cd}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <span style={{fontSize:12,color:"#D4A030",fontWeight:700}}>Cleaned: {miniGameData.cleaned}/12</span>
              </div>
              <div style={{position:"relative",height:180,background:"linear-gradient(135deg,"+(horses[0]?.coat?.base||"#8B6840")+"40,"+(horses[0]?.coat?.base||"#8B6840")+"80)",borderRadius:14,overflow:"hidden",marginBottom:8}}>
                {miniGameData.spots?.map(spot=>(!spot.cleaned&&
                  <div key={spot.id} onClick={()=>{setMiniGameData(d=>{
                    const ns=d.spots.map(sp=>sp.id===spot.id?{...sp,cleaned:true}:sp);const nc=d.cleaned+1;
                    if(nc>=12){setCoins(c=>c+100);if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,grooming:Math.min(100,h.grooming+25)})));
                      notify("Speed Groom done! +100 coins, grooming boosted!","success");setTimeout(()=>setMiniGameActive(null),1200);}
                    return{...d,spots:ns,cleaned:nc};});
                  }} style={{position:"absolute",left:spot.x+"%",top:spot.y+"%",width:spot.size*2.2,height:spot.size*2.2,background:"radial-gradient(circle,#5a3a1a,#8a6a3a)",borderRadius:"50%",cursor:"pointer",border:"2px solid rgba(90,58,26,0.5)",opacity:0.8}}/>
                ))}
                {miniGameData.cleaned>=12&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.3)",fontSize:20,color:"#D4A030",fontWeight:700}}>Sparkling Clean!</div>}
              </div>
              <button style={{...s.bt("#9a8568"),width:"100%"}} onClick={()=>setMiniGameActive(null)}>Quit</button>
            </div>}
          </div>}

          {/* HORSE TRICKS */}
          {funTab==="tricks"&&<div>
            <div style={{...s.cd,marginBottom:10}}>
              <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:4}}>Teach Your Horse Tricks!</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:10}}>Higher bond = more tricks available. Each trick earns SP!</div>
              {horses.length===0?<div style={{fontSize:11,color:"#9a8568"}}>Get a horse first!</div>:
              horses.slice(0,5).map(horse=>{
                const learned=trickBook[horse.id]||[];
                const tricks=[
                  {id:"bow",name:"Bow",emoji:"\u{1F647}",sp:5,bond:15},{id:"rear",name:"Rear Up",emoji:"\u{1F434}",sp:10,bond:25},
                  {id:"spin",name:"Spin",emoji:"\u{1F300}",sp:8,bond:20},{id:"shake",name:"Shake",emoji:"\u{1F91D}",sp:5,bond:10},
                  {id:"kiss",name:"Kiss",emoji:"\u{1F48B}",sp:15,bond:45},{id:"dance",name:"Dance",emoji:"\u{1F483}",sp:20,bond:55},
                  {id:"count",name:"Count",emoji:"\u{1F522}",sp:25,bond:65},{id:"jump",name:"Ring Jump",emoji:"\u2B55",sp:30,bond:75},
                  {id:"moonwalk",name:"Moonwalk",emoji:"\u{1F319}",sp:50,bond:90},
                ];
                return <div key={horse.id} style={{background:"rgba(240,232,218,0.8)",borderRadius:12,padding:10,marginBottom:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                    <HorseSVG horse={horse} size={36}/>
                    <div><div style={{fontSize:11,fontWeight:700,color:"#4a3c28"}}>{horse.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>Bond: {horse.bond||0} | Tricks: {learned.length}</div></div>
                  </div>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{tricks.map(t=>{
                    const has=learned.includes(t.id);const can=(horse.bond||0)>=t.bond;
                    const training=trickTraining===horse.id+"_"+t.id;
                    return <button key={t.id} disabled={has||!can} onClick={()=>{
                      if(has||!can)return;setTrickTraining(horse.id+"_"+t.id);setTrickProgress(0);
                      const iv=setInterval(()=>{setTrickProgress(p=>{
                        if(p>=100){clearInterval(iv);
                          setTrickBook(tb=>({...tb,[horse.id]:[...(tb[horse.id]||[]),t.id]}));
                          setStarPoints(sp=>sp+t.sp);setHorses(hs=>hs.map(h=>h.id===horse.id?{...h,bond:Math.min(100,(h.bond||0)+3)}:h));
                          notify(horse.name+" learned "+t.name+"! +"+t.sp+" SP","success");setTrickTraining(null);return 0;}
                        return Math.min(100,p+12+Math.random()*15);});},300);
                    }} style={{padding:"3px 7px",borderRadius:7,border:"1px solid "+(has?"#22c55e30":can?"#D4A03030":"#7A6B5A20"),
                      background:has?"rgba(34,197,113,0.1)":training?"rgba(212,160,48,0.2)":"rgba(240,232,218,0.8)",
                      cursor:has||!can?"default":"pointer",fontSize:9,fontFamily:"inherit",
                      color:has?"#22c55e":can?"#4a3c28":"#9a8568",opacity:can||has?1:0.4}}>
                      {t.emoji} {t.name} {has?"\u2713":training?Math.min(100,Math.round(trickProgress))+"%":!can?"Bond "+t.bond:"+"+t.sp+"SP"}
                    </button>;})}
                  </div>
                  {trickTraining?.startsWith(horse.id+"_")&&<div style={{marginTop:5,height:5,background:"rgba(0,0,0,0.3)",borderRadius:3,overflow:"hidden"}}>
                    <div style={{height:"100%",width:Math.min(100,trickProgress)+"%",background:"linear-gradient(90deg,#D4A030,#22c55e)",borderRadius:3,transition:"width 0.3s"}}/></div>}
                </div>;})}
            </div>
          </div>}

          {/* LUCKY WHEEL */}
          {funTab==="wheel"&&<div style={{...s.cd,textAlign:"center"}}>
            <div style={{fontSize:16,fontWeight:700,color:"#D4A030",marginBottom:8}}>Daily Lucky Wheel</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:12}}>Spin once per day for free rewards!</div>
            <div style={{position:"relative",width:200,height:200,margin:"0 auto 16px"}}>
              <svg width="200" height="200" viewBox="0 0 200 200">
                {[{l:"50",c:"#D4A030"},{l:"1 Gem",c:"#9B6DD7"},{l:"100",c:"#22c55e"},{l:"3 Gems",c:"#E85080"},{l:"200",c:"#4A90D9"},{l:"5 SP",c:"#D94040"},{l:"500",c:"#B8860B"},{l:"10 Gem",c:"#FF8C69"}].map((seg,i)=>{
                  const a1=(i*45-90)*Math.PI/180,a2=((i+1)*45-90)*Math.PI/180,am=((i*45+22.5)-90)*Math.PI/180;
                  return <g key={i}>
                    <path d={"M100 100 L"+(100+80*Math.cos(a1))+" "+(100+80*Math.sin(a1))+" A80 80 0 0 1 "+(100+80*Math.cos(a2))+" "+(100+80*Math.sin(a2))+" Z"} fill={seg.c} opacity="0.65" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
                    <text x={100+50*Math.cos(am)} y={100+50*Math.sin(am)} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="7" fontWeight="700" transform={"rotate("+(i*45+22.5)+","+(100+50*Math.cos(am))+","+(100+50*Math.sin(am))+")"}>{seg.l}</text>
                  </g>;})}
                <circle cx="100" cy="100" r="18" fill="#1A1018" stroke="#D4A030" strokeWidth="2.5"/>
                <polygon points="100,18 95,28 105,28" fill="#D94040" stroke="white" strokeWidth="1"/>
              </svg>
              {wheelSpin&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"50%",background:"rgba(0,0,0,0.4)",color:"#D4A030",fontWeight:700,fontSize:13}}>Spinning...</div>}
            </div>
            {wheelResult&&<div style={{background:"rgba(212,160,48,0.1)",borderRadius:12,padding:10,marginBottom:10}}>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030"}}>You Won: {wheelResult}</div></div>}
            <button disabled={wheelSpin||(Date.now()-lastWheelSpin<86400000)} style={{...s.bt("#D4A030"),width:"100%",opacity:(wheelSpin||(Date.now()-lastWheelSpin<86400000))?0.5:1}} onClick={()=>{
              setWheelSpin(true);setWheelResult(null);try{sfx.wheel();}catch(e){}
              setTimeout(()=>{
                const rw=[[50,"50 Coins",c=>setCoins(x=>x+50)],[50,"50 Coins",c=>setCoins(x=>x+50)],[50,"50 Coins",c=>setCoins(x=>x+50)],
                  [1,"1 Gem",()=>setGems(g=>g+1)],[100,"100 Coins",()=>setCoins(x=>x+100)],[3,"3 Gems",()=>setGems(g=>g+3)],
                  [200,"200 Coins",()=>setCoins(x=>x+200)],[5,"5 SP",()=>setStarPoints(sp=>sp+5)],
                  [500,"500 Coins!",()=>setCoins(x=>x+500)],[10,"10 Gems!",()=>setGems(g=>g+10)]];
                const r=rw[Math.floor(Math.random()*rw.length)];r[2]();
                setWheelResult(r[1]);setWheelSpin(false);setLastWheelSpin(Date.now());
                notify("Lucky Wheel: "+r[1],"success");
              },2000);
            }}>{(Date.now()-lastWheelSpin<86400000)?"Come Back Tomorrow!":"Spin the Wheel!"}</button>
          </div>}

          {/* JOURNAL */}
          {funTab==="journal"&&<div style={s.cd}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:6}}>Horse Journal</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:8}}>Record memories with your horses!</div>
            <div style={{display:"flex",gap:4,marginBottom:10}}>
              <input id="jrnl" placeholder="Today my horse..." style={{flex:1,padding:"6px 10px",borderRadius:8,border:"1px solid rgba(139,108,65,0.15)",background:"rgba(255,255,255,0.8)",fontSize:11,fontFamily:"inherit",color:"#3a2e1c",outline:"none"}}/>
              <button style={s.bt("#D4A030")} onClick={()=>{const inp=document.getElementById("jrnl");if(!inp?.value?.trim())return;
                setHorseJournal(j=>[{id:Date.now(),text:inp.value.trim(),date:new Date().toLocaleDateString(),horse:horses[0]?.name||"My Horse"},...j].slice(0,50));
                inp.value="";notify("Journal entry saved!","success");}}>Add</button>
            </div>
            {horseJournal.length===0?<div style={{fontSize:11,color:"#9a8568",textAlign:"center",padding:16}}>No entries yet. Write about your adventures!</div>:
            <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:280,overflow:"auto"}}>
              {horseJournal.map(e=><div key={e.id} style={{background:"rgba(240,232,218,0.7)",borderRadius:10,padding:"8px 10px",borderLeft:"3px solid #D4A030"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                  <span style={{fontSize:10,color:"#D4A030",fontWeight:600}}>{e.horse}</span>
                  <span style={{fontSize:9,color:"#9a8568"}}>{e.date}</span></div>
                <div style={{fontSize:11,color:"#4a3c28",lineHeight:1.4}}>{e.text}</div>
              </div>)}</div>}
          </div>}

          {/* HORSE TRIVIA */}
          {funTab==="trivia"&&<div style={s.cd}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>Horse Trivia</div>
            {(()=>{const qs=[
              {q:"How many bones does a horse have?",a:["205","150","300","180"],c:0},
              {q:"What is a baby horse called?",a:["Foal","Cub","Pup","Kit"],c:0},
              {q:"How many gaits does a horse have?",a:["4","2","6","3"],c:0},
              {q:"What is the fastest horse breed?",a:["Thoroughbred","Arabian","Quarter Horse","Clydesdale"],c:0},
              {q:"How long do horses sleep per day?",a:["2-3 hours","8 hours","12 hours","6 hours"],c:0},
              {q:"What is a group of horses called?",a:["A herd","A pack","A flock","A school"],c:0},
              {q:"Horses can sleep standing up?",a:["True","False","Only foals","Only mares"],c:0},
              {q:"What is a horse's foot called?",a:["Hoof","Paw","Claw","Talon"],c:0},
              {q:"What unit measures horse height?",a:["Hands","Feet","Meters","Inches"],c:0},
              {q:"What is a female horse called?",a:["Mare","Doe","Hen","Cow"],c:0},
            ];const qi=Math.floor(Date.now()/86400000)%qs.length;const q=qs[qi];
            return <div>
              <div style={{fontSize:12,color:"#4a3c28",marginBottom:10,lineHeight:1.5}}>{q.q}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                {q.a.map((ans,i)=><button key={i} style={{padding:"10px",borderRadius:10,border:"2px solid rgba(139,108,65,0.15)",
                  background:miniGameData.triviaAnswer===i?(i===q.c?"rgba(34,197,113,0.2)":"rgba(217,64,64,0.2)"):"rgba(22,20,42,0.8)",
                  cursor:"pointer",fontSize:11,fontFamily:"inherit",color:"#4a3c28"}} onClick={()=>{
                  if(miniGameData.triviaAnswer!==undefined)return;setMiniGameData({triviaAnswer:i});
                  if(i===q.c){setCoins(cc=>cc+25);setStarPoints(sp=>sp+2);notify("Correct! +25 coins +2 SP","success");}
                  else notify("Nope! Answer: "+q.a[q.c],"error");
                }}>{ans}{miniGameData.triviaAnswer===i?(i===q.c?" \u2713":" \u2717"):""}</button>)}
              </div>
              <div style={{fontSize:9,color:"#9a8568",marginTop:8,textAlign:"center"}}>New question daily!</div>
            </div>;})()}
          </div>}

          {/* RELAX MODE */}
          {funTab==="relax"&&<div>
            {!relaxMode&&<div>
              <div style={{...s.cd,textAlign:"center",marginBottom:10,background:"linear-gradient(135deg,rgba(74,128,192,0.08),rgba(74,122,58,0.08))"}}>
                <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4}}>Take a moment to breathe</div>
                <div style={{fontSize:10,color:"#8a7a68"}}>Relax with your horse by your side</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("breathe");setBreathPhase("idle");setBreathCount(0);}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🌬️"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Breathing</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>4-7-8 calming breath cycle</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("box");setBreathPhase("idle");setBreathCount(0);}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🔲"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Box Breathing</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>4-4-4-4 steady rhythm</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("meditate");setMeditationTimer(0);setMeditationActive(false);}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🧘"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Guided Meditation</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Peaceful meadow visualization</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>setRelaxMode("affirmations")}>
                  <div style={{fontSize:32,marginBottom:6}}>{"💛"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Affirmations</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Kind words from your horse</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("gratitude");setMiniGameData(d=>({...d,gratList:d.gratList||[],gratDone:false}));}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🙏"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Gratitude</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Write 3 things you're thankful for</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("stargaze");setMiniGameData(d=>({...d,starPhase:0}));}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🌙"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Stargazing</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Watch the night sky with your horse</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("bodyscan");setMiniGameData(d=>({...d,scanStep:0}));}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🫧"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Body Scan</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Relax each part of your body</div>
                </div>
                <div style={{...s.cd,cursor:"pointer",textAlign:"center"}} onClick={()=>{setRelaxMode("coloring");setMiniGameData(d=>({...d,colorCells:Array(64).fill(null),colorPick:"#5a6a7a"}));}}>
                  <div style={{fontSize:32,marginBottom:6}}>{"🎨"}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#5a6a7a"}}>Mindful Coloring</div>
                  <div style={{fontSize:9,color:"#8a7a68",marginTop:2}}>Color a peaceful pattern</div>
                </div>
              </div>
            </div>}

            {/* 4-7-8 BREATHING */}
            {relaxMode==="breathe"&&<div style={{...s.cd,textAlign:"center",background:"linear-gradient(180deg,rgba(26,42,74,0.3),rgba(44,62,44,0.2))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4}}>4-7-8 Breathing</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:16}}>Breathe in 4s, hold 7s, breathe out 8s</div>

              {/* Animated breathing circle */}
              <div style={{position:"relative",width:180,height:180,margin:"0 auto 16px"}}>
                <svg width="180" height="180" viewBox="0 0 180 180">
                  <defs>
                    <radialGradient id="breathGrad">
                      <stop offset="0%" stopColor={breathPhase==="in"?"#4A90D9":breathPhase==="hold"?"#9B6DD7":"#22c55e"} stopOpacity="0.3"/>
                      <stop offset="100%" stopColor={breathPhase==="in"?"#4A90D9":breathPhase==="hold"?"#9B6DD7":"#22c55e"} stopOpacity="0"/>
                    </radialGradient>
                  </defs>
                  <circle cx="90" cy="90" r="80" fill="url(#breathGrad)"/>
                  <circle cx="90" cy="90" r={breathPhase==="in"?70:breathPhase==="hold"?70:breathPhase==="out"?35:50}
                    fill="none" stroke={breathPhase==="in"?"#4A90D9":breathPhase==="hold"?"#9B6DD7":breathPhase==="out"?"#22c55e":"#9a8568"}
                    strokeWidth="3" opacity="0.6" style={{transition:"r 1s ease-in-out"}}/>
                  <circle cx="90" cy="90" r={breathPhase==="in"?55:breathPhase==="hold"?55:breathPhase==="out"?25:40}
                    fill={breathPhase==="in"?"rgba(74,144,217,0.15)":breathPhase==="hold"?"rgba(155,109,215,0.15)":breathPhase==="out"?"rgba(34,197,113,0.15)":"rgba(122,107,90,0.1)"}
                    style={{transition:"all 1s ease-in-out"}}/>
                  <text x="90" y="85" textAnchor="middle" fill="#4a3c28" fontSize="16" fontWeight="700">
                    {breathPhase==="idle"?"Ready":breathPhase==="in"?"Breathe In":breathPhase==="hold"?"Hold":breathPhase==="out"?"Breathe Out":"..."}
                  </text>
                  <text x="90" y="105" textAnchor="middle" fill="#8a7a68" fontSize="12">
                    {breathPhase==="idle"?"":breathPhase==="in"?breathTimer+"s":breathPhase==="hold"?breathTimer+"s":breathTimer+"s"}
                  </text>
                </svg>
              </div>

              <div style={{fontSize:11,color:"#8a7a68",marginBottom:12}}>Cycles completed: {breathCount}</div>

              {breathPhase==="idle"?
                <button style={{...s.bt("#4A90D9"),width:"100%"}} onClick={()=>{
                  let phase="in",timer=4,cycles=0;
                  setBreathPhase("in");setBreathTimer(4);
                  const iv=setInterval(()=>{
                    timer--;
                    if(timer<=0){
                      if(phase==="in"){phase="hold";timer=7;setBreathPhase("hold");setBreathTimer(7);}
                      else if(phase==="hold"){phase="out";timer=8;setBreathPhase("out");setBreathTimer(8);}
                      else{cycles++;setBreathCount(cycles);
                        if(cycles>=5){clearInterval(iv);setBreathPhase("idle");
                          setCoins(c=>c+15);setStarPoints(sp=>sp+1);
                          if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+5)})));
                          notify("Breathing complete! +15 coins, +1 SP, horse mood boosted","success");return;}
                        phase="in";timer=4;setBreathPhase("in");setBreathTimer(4);}
                    } else setBreathTimer(timer);
                  },1000);
                }}>Begin (5 cycles)</button>
              :<div style={{fontSize:10,color:"#9a8568"}}>Breathe with the circle...</div>}

              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:8}} onClick={()=>{setRelaxMode(null);setBreathPhase("idle");}}>Back</button>
            </div>}

            {/* BOX BREATHING */}
            {relaxMode==="box"&&<div style={{...s.cd,textAlign:"center",background:"linear-gradient(180deg,rgba(26,42,74,0.3),rgba(44,62,44,0.2))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4}}>Box Breathing</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:16}}>In 4s, hold 4s, out 4s, hold 4s</div>

              <div style={{position:"relative",width:160,height:160,margin:"0 auto 16px"}}>
                <svg width="160" height="160" viewBox="0 0 160 160">
                  {/* Box outline */}
                  <rect x="20" y="20" width="120" height="120" rx="12" fill="none"
                    stroke={breathPhase==="in"?"#4A90D9":breathPhase==="hold"?"#9B6DD7":breathPhase==="out"?"#22c55e":breathPhase==="hold2"?"#D4A030":"#7A6B5A40"}
                    strokeWidth="3" opacity="0.5"/>
                  {/* Moving dot along the box */}
                  {breathPhase!=="idle"&&<circle
                    cx={breathPhase==="in"?20:breathPhase==="hold"?140:breathPhase==="out"?140:20}
                    cy={breathPhase==="in"?140-(breathTimer/4)*120:breathPhase==="hold"?20:breathPhase==="out"?20+(breathTimer/4)*120:140}
                    r="8" fill={breathPhase==="in"?"#4A90D9":breathPhase==="hold"?"#9B6DD7":breathPhase==="out"?"#22c55e":"#D4A030"}
                    style={{transition:"all 0.9s linear"}}/>}
                  {/* Labels on edges */}
                  <text x="10" y="85" textAnchor="middle" fill="#4A90D9" fontSize="8" transform="rotate(-90,10,85)">IN</text>
                  <text x="80" y="14" textAnchor="middle" fill="#9B6DD7" fontSize="8">HOLD</text>
                  <text x="152" y="85" textAnchor="middle" fill="#22c55e" fontSize="8" transform="rotate(90,152,85)">OUT</text>
                  <text x="80" y="152" textAnchor="middle" fill="#D4A030" fontSize="8">HOLD</text>
                  {/* Center text */}
                  <text x="80" y="75" textAnchor="middle" fill="#4a3c28" fontSize="14" fontWeight="700">
                    {breathPhase==="idle"?"Ready":breathPhase==="in"?"In":breathPhase==="hold"?"Hold":breathPhase==="out"?"Out":"Hold"}
                  </text>
                  <text x="80" y="95" textAnchor="middle" fill="#8a7a68" fontSize="18" fontWeight="700">{breathPhase!=="idle"?breathTimer:""}</text>
                </svg>
              </div>

              <div style={{fontSize:11,color:"#8a7a68",marginBottom:12}}>Cycles: {breathCount}/4</div>

              {breathPhase==="idle"?
                <button style={{...s.bt("#4A90D9"),width:"100%"}} onClick={()=>{
                  let phase="in",timer=4,cycles=0;
                  setBreathPhase("in");setBreathTimer(4);
                  const iv=setInterval(()=>{
                    timer--;
                    if(timer<=0){
                      if(phase==="in"){phase="hold";timer=4;setBreathPhase("hold");setBreathTimer(4);}
                      else if(phase==="hold"){phase="out";timer=4;setBreathPhase("out");setBreathTimer(4);}
                      else if(phase==="out"){phase="hold2";timer=4;setBreathPhase("hold2");setBreathTimer(4);}
                      else{cycles++;setBreathCount(cycles);
                        if(cycles>=4){clearInterval(iv);setBreathPhase("idle");
                          setCoins(c=>c+15);setStarPoints(sp=>sp+1);
                          if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+5)})));
                          notify("Box breathing complete! +15 coins, +1 SP","success");return;}
                        phase="in";timer=4;setBreathPhase("in");setBreathTimer(4);}
                    } else setBreathTimer(timer);
                  },1000);
                }}>Begin (4 cycles)</button>
              :<div style={{fontSize:10,color:"#9a8568"}}>Follow the dot around the box...</div>}
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:8}} onClick={()=>{setRelaxMode(null);setBreathPhase("idle");}}>Back</button>
            </div>}

            {/* GUIDED MEDITATION */}
            {relaxMode==="meditate"&&<div style={{...s.cd,background:"linear-gradient(180deg,rgba(26,42,74,0.3),rgba(44,62,44,0.2))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4,textAlign:"center"}}>Meadow Meditation</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:12,textAlign:"center"}}>A peaceful journey with your horse</div>

              {!meditationActive?<div>
                <div style={{fontSize:11,color:"#5a6a7a",lineHeight:1.8,marginBottom:16,textAlign:"center",fontStyle:"italic"}}>
                  Find a comfortable position. When you're ready, press begin and read each step slowly...
                </div>
                <button style={{...s.bt("#4A90D9"),width:"100%"}} onClick={()=>{setMeditationActive(true);setMeditationTimer(0);}}>Begin Meditation</button>
              </div>:
              <div>
                {(()=>{
                  const steps=[
                    {text:"Close your eyes and take three deep breaths. Feel the air fill your lungs, and slowly let it go...",icon:"🌬️"},
                    {text:"Imagine you're standing in a warm, sunlit meadow. The grass is soft beneath your feet. A gentle breeze touches your face...",icon:"🌾"},
                    {text:"You can hear birds singing in the distance. The sun warms your skin. Everything is peaceful...",icon:"🐦"},
                    {text:"Your horse walks up to you slowly, nuzzling your hand. You feel their warm breath. They're calm and happy to see you...",icon:"🐴"},
                    {text:"You rest your hand on their neck. Their coat is warm and soft. You can feel their steady heartbeat under your palm...",icon:"💛"},
                    {text:"Together, you walk through the meadow. Wildflowers in every color surround you. Butterflies dance in the air...",icon:"🦋"},
                    {text:"You find a spot under a big oak tree. You sit down in the shade. Your horse stands beside you, peaceful and content...",icon:"🌳"},
                    {text:"Listen to the sounds around you — the wind in the leaves, the rustle of grass, your horse's gentle breathing...",icon:"🍃"},
                    {text:"Feel gratitude for this quiet moment. For your horse. For yourself. You are exactly where you need to be...",icon:"✨"},
                    {text:"When you're ready, take one more deep breath. Slowly open your eyes. Carry this peace with you...",icon:"🌟"},
                  ];
                  return <div>
                    <div style={{display:"flex",justifyContent:"center",gap:3,marginBottom:12}}>
                      {steps.map((_,i)=><div key={i} style={{width:8,height:8,borderRadius:4,background:i<=meditationTimer?"#4A90D9":"rgba(122,107,90,0.3)",transition:"background 0.3s"}}/>)}
                    </div>
                    <div style={{minHeight:100,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",marginBottom:16}}>
                      <div style={{fontSize:36,marginBottom:10}}>{steps[Math.min(meditationTimer,9)].icon}</div>
                      <div style={{fontSize:12,color:"#5a6a7a",lineHeight:1.8,textAlign:"center",maxWidth:280,fontStyle:"italic"}}>
                        {steps[Math.min(meditationTimer,9)].text}
                      </div>
                    </div>
                    <div style={{display:"flex",gap:6}}>
                      {meditationTimer>0&&<button style={{...s.bt("#9a8568"),flex:1}} onClick={()=>setMeditationTimer(t=>Math.max(0,t-1))}>Previous</button>}
                      {meditationTimer<9?
                        <button style={{...s.bt("#4A90D9"),flex:1}} onClick={()=>setMeditationTimer(t=>t+1)}>Next</button>
                      :<button style={{...s.bt("#22c55e"),flex:1}} onClick={()=>{
                        setCoins(c=>c+25);setStarPoints(sp=>sp+2);
                        if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+10)})));
                        notify("Meditation complete! +25 coins, +2 SP, horse mood boosted!","success");
                        setMeditationActive(false);setRelaxMode(null);
                      }}>Finish</button>}
                    </div>
                  </div>;
                })()}
              </div>}
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:8}} onClick={()=>{setRelaxMode(null);setMeditationActive(false);}}>Back</button>
            </div>}

            {/* AFFIRMATIONS */}
            {relaxMode==="affirmations"&&<div style={{...s.cd,textAlign:"center",background:"linear-gradient(180deg,rgba(74,122,58,0.08),rgba(212,160,48,0.05))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:12}}>Words from Your Horse</div>

              {horses.length>0&&<div style={{marginBottom:12}}>
                <HorseSVG horse={horses[0]} size={80} animate/>
              </div>}

              {(()=>{
                const name=horses[0]?.name||"Your Horse";
                const affirmations=[
                  `${name} thinks you're the best rider in all of Willowmere.`,
                  `${name} is grateful you take such good care of them.`,
                  `Every time you visit, ${name}'s day gets brighter.`,
                  `${name} loves the adventures you go on together.`,
                  `You and ${name} make an amazing team.`,
                  `${name} trusts you completely. That bond is something special.`,
                  `Remember: ${name} doesn't care if you win every race. They just love spending time with you.`,
                  `${name} wants you to know that taking breaks is okay. Rest is part of the journey.`,
                  `The way you care for ${name} shows what a kind heart you have.`,
                  `${name} is proud of how far you've both come together.`,
                  `Even on tough days, ${name} will always be here waiting for you.`,
                  `You make ${name} feel safe and loved. That's the greatest gift.`,
                  `${name} says: "Take a deep breath. We've got this."`,
                  `The bond between you and ${name} grows stronger every day.`,
                  `${name} nuzzles you gently, as if to say: "I believe in you."`,
                ];
                const idx=(miniGameData.affirmIdx||0)%affirmations.length;
                return <div>
                  <div key={idx} style={{fontSize:14,color:"#4a3c28",lineHeight:2,marginBottom:20,fontStyle:"italic",padding:"0 10px",minHeight:80,animation:"fadeIn 1s ease-in"}}>
                    "{affirmations[idx]}"
                  </div>
                  <div style={{width:"100%",height:4,background:"rgba(0,0,0,0.2)",borderRadius:2,marginBottom:12,overflow:"hidden"}}>
                    <div key={"bar"+idx} style={{height:"100%",background:"linear-gradient(90deg,#D4A030,#c8daea)",borderRadius:2,animation:"fillBar 10s linear forwards"}}/>
                  </div>
                  <style>{`@keyframes fillBar{from{width:0%}to{width:100%}} @keyframes fadeIn{from{opacity:0}to{opacity:1}}`}</style>
                  {(()=>{
                    if(!miniGameData.affirmTimer){
                      const iv=setInterval(()=>{
                        setMiniGameData(d=>{
                          clearInterval(d.affirmTimer);
                          return{...d,affirmIdx:((d.affirmIdx||0)+1),affirmTimer:null};
                        });
                      },10000);
                      setTimeout(()=>setMiniGameData(d=>({...d,affirmTimer:iv})),0);
                    }
                    return null;
                  })()}
                  <button style={{...s.bt("#D4A030"),marginBottom:8}} onClick={()=>{
                    if(miniGameData.affirmTimer)clearInterval(miniGameData.affirmTimer);
                    setMiniGameData(d=>({...d,affirmIdx:((d.affirmIdx||0)+1),affirmTimer:null}));
                  }}>Skip to Next</button>
                </div>;
              })()}
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:4}} onClick={()=>setRelaxMode(null)}>Back</button>
            </div>}

            {/* GRATITUDE */}
            {relaxMode==="gratitude"&&<div style={{...s.cd,background:"linear-gradient(180deg,rgba(74,122,58,0.1),rgba(212,160,48,0.05))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4,textAlign:"center"}}>Gratitude Garden</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:14,textAlign:"center"}}>Write 3 things you're grateful for today. Watch your garden bloom.</div>

              {[0,1,2].map(i=>{
                const val=(miniGameData.gratList||[])[i]||"";
                const filled=val.length>0;
                return <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                  <div style={{fontSize:28,transition:"all 0.5s",filter:filled?"none":"grayscale(1) opacity(0.3)"}}>
                    {["🌷","🌻","🌸"][i]}
                  </div>
                  <input placeholder={["Something that made you smile...","Someone you appreciate...","A moment you enjoyed..."][i]}
                    value={val} onChange={e=>{
                      const v=e.target.value.slice(0,80);
                      setMiniGameData(d=>{const gl=[...(d.gratList||["","",""])];gl[i]=v;return{...d,gratList:gl};});
                    }}
                    style={{flex:1,padding:"8px 12px",borderRadius:10,border:"1px solid "+(filled?"rgba(34,197,113,0.3)":"rgba(139,108,65,0.15)"),background:filled?"rgba(34,197,113,0.06)":"rgba(255,255,255,0.8)",fontSize:11,fontFamily:"inherit",color:"#4a3c28",outline:"none",transition:"all 0.3s"}}/>
                </div>;
              })}

              {(miniGameData.gratList||[]).filter(x=>x&&x.trim()).length>=3&&!miniGameData.gratDone&&<div style={{textAlign:"center",marginTop:8}}>
                <button style={s.bt("#22c55e")} onClick={()=>{
                  setMiniGameData(d=>({...d,gratDone:true}));
                  setCoins(c=>c+20);setStarPoints(sp=>sp+2);
                  if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+8)})));
                  notify("Your gratitude garden is blooming! +20 coins, +2 SP","success");
                }}>Plant My Garden</button>
              </div>}

              {miniGameData.gratDone&&<div style={{textAlign:"center",marginTop:10}}>
                <div style={{fontSize:32,marginBottom:4}}>{"🌷🌻🌸"}</div>
                <div style={{fontSize:12,color:"#22c55e",fontWeight:600}}>Your garden is blooming beautifully today.</div>
                <div style={{fontSize:10,color:"#8a7a68",marginTop:4}}>Come back tomorrow to plant again.</div>
              </div>}

              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:12}} onClick={()=>setRelaxMode(null)}>Back</button>
            </div>}

            {/* STARGAZING */}
            {relaxMode==="stargaze"&&<div style={{...s.cd,background:"linear-gradient(180deg,#0a0e1a,#141828)",overflow:"hidden"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4,textAlign:"center"}}>Stargazing</div>
              <div style={{fontSize:10,color:"#6a7a9a",marginBottom:10,textAlign:"center"}}>Sit with your horse under the night sky</div>

              <div style={{position:"relative",height:220,borderRadius:14,overflow:"hidden",background:"linear-gradient(180deg,#060810 0%,#0c1428 40%,#1a2840 70%,#2a3828 90%,#1a2818 100%)",marginBottom:10}}>
                {[...Array(55)].map((_,i)=><div key={"st"+i} style={{
                  position:"absolute",left:(7+i*13.7)%96+"%",top:(3+i*11.3)%55+"%",
                  width:i%7===0?3:i%5===0?2:1.5,height:i%7===0?3:i%5===0?2:1.5,
                  borderRadius:"50%",background:i%11===0?"#ffe8a0":i%7===0?"#a0c8ff":"#ffffff",
                  opacity:0.3+Math.sin(i*0.7)*0.4,
                  animation:"twinkle "+(2+i%3)+"s ease-in-out "+(i*0.2%2)+"s infinite alternate"
                }}/>)}
                <div style={{position:"absolute",right:30,top:18,width:38,height:38,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,#f5f0d0,#d4c890)",boxShadow:"0 0 30px rgba(245,240,208,0.3)"}}/>
                <div style={{position:"absolute",right:34,top:20,width:22,height:26,borderRadius:"50%",background:"#0c1428",opacity:0.6}}/>
                <div style={{position:"absolute",left:"20%",top:"15%",width:40,height:1,background:"linear-gradient(90deg,rgba(255,255,255,0.8),transparent)",transform:"rotate(-25deg)",animation:"shootStar 8s linear infinite",opacity:0.7}}/>
                <div style={{position:"absolute",bottom:0,left:0,right:0,height:55}}>
                  <svg width="100%" height="55" viewBox="0 0 300 55" preserveAspectRatio="none">
                    <path d="M0 35 Q30 12 60 25 Q100 8 140 22 Q180 4 220 18 Q260 8 300 28 L300 55 L0 55Z" fill="#1a2818"/>
                    <path d="M0 45 Q50 28 100 38 Q150 22 200 32 Q250 25 300 40 L300 55 L0 55Z" fill="#141e14"/>
                  </svg>
                </div>
                <div style={{position:"absolute",bottom:18,left:"50%",transform:"translateX(-50%)"}}>
                  <svg width="70" height="50" viewBox="0 0 70 50">
                    <ellipse cx="35" cy="30" rx="18" ry="12" fill="#0a0e0a"/>
                    <path d="M20 28 Q18 18 22 12 Q24 10 26 12 L24 20" fill="#0a0e0a"/>
                    <path d="M15 32 L12 44 M22 34 L20 44 M48 34 L50 44 M42 32 L44 44" stroke="#0a0e0a" strokeWidth="3"/>
                    <path d="M50 26 Q55 22 52 18" stroke="#0a0e0a" strokeWidth="3" fill="none"/>
                    <circle cx="32" cy="14" r="5" fill="#0a0e0a"/>
                    <path d="M32 19 L32 26" stroke="#0a0e0a" strokeWidth="4"/>
                  </svg>
                </div>
                <style>{`@keyframes twinkle{0%{opacity:0.2;transform:scale(1)}100%{opacity:0.9;transform:scale(1.3)}}@keyframes shootStar{0%,90%{opacity:0;transform:translateX(0) rotate(-25deg)}92%{opacity:0.8}100%{opacity:0;transform:translateX(120px) rotate(-25deg)}}`}</style>
              </div>

              {(()=>{
                const stories=[
                  {name:"The Great Mare",text:"Ancient riders say the brightest stars form the shape of a great mare who gallops across the sky each night, watching over all horses below."},
                  {name:"The Foal's First Steps",text:"Three stars in a row mark where the sky foal took its first steps. Riders wish on them for good luck with newborn foals."},
                  {name:"The Golden Bridle",text:"A curved line of stars traces the Golden Bridle — legend says whoever finds it can speak to any horse and understand their heart."},
                  {name:"The Meadow of Stars",text:"The misty band of light across the sky is said to be an endless meadow where horses who have passed on run free forever."},
                  {name:"The Rider's Star",text:"The brightest star in the north is called the Rider's Star. Lost travelers follow it home. Your horse always seems to know the way."},
                  {name:"The Sleeping Filly",text:"A cluster of soft stars near the horizon is the Sleeping Filly. They say she dreams of spring and wildflowers, and when she wakes, winter ends."},
                  {name:"The Twin Colts",text:"Two bright stars that never separate — the Twin Colts. They remind us that the best journeys are the ones shared with a friend."},
                ];
                const si=(miniGameData.starPhase||0)%stories.length;
                const st=stories[si];
                return <div style={{textAlign:"center"}}>
                  <div style={{fontSize:11,color:"#D4A030",fontWeight:600,marginBottom:4}}>{st.name}</div>
                  <div style={{fontSize:11,color:"#8a9ab8",lineHeight:1.8,fontStyle:"italic",marginBottom:10,padding:"0 4px"}}>{st.text}</div>
                  <button style={{...s.bt("rgba(74,128,192,0.3)"),fontSize:10,color:"#5a6a7a"}} onClick={()=>setMiniGameData(d=>({...d,starPhase:(d.starPhase||0)+1}))}>Next Constellation</button>
                </div>;
              })()}
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:10}} onClick={()=>setRelaxMode(null)}>Back</button>
            </div>}

            {/* BODY SCAN */}
            {relaxMode==="bodyscan"&&<div style={{...s.cd,background:"linear-gradient(180deg,rgba(26,42,74,0.3),rgba(44,62,44,0.15))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4,textAlign:"center"}}>Body Scan</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:12,textAlign:"center"}}>Slowly relax each part of your body</div>

              {(()=>{
                const steps=[
                  {part:"Feet",emoji:"🦶",text:"Notice your feet on the ground. Gently wiggle your toes. Let all the tension in your feet melt away..."},
                  {part:"Legs",emoji:"🦵",text:"Feel your legs getting heavy and warm. Let your muscles relax from your ankles up to your knees, then your thighs..."},
                  {part:"Belly",emoji:"🫁",text:"Place your attention on your belly. Feel it rise and fall with each breath. Let it be soft and relaxed..."},
                  {part:"Hands",emoji:"🤲",text:"Notice your hands. Unclench your fingers. Let them rest gently, open and relaxed. Feel warmth spreading through them..."},
                  {part:"Shoulders",emoji:"💆",text:"Drop your shoulders away from your ears. Feel the tension release. Imagine warm sunlight melting away any tightness..."},
                  {part:"Face",emoji:"😌",text:"Relax your jaw. Unclench your teeth. Smooth your forehead. Let your eyes feel soft and heavy. Let your whole face be at peace..."},
                  {part:"Whole Body",emoji:"✨",text:"Now feel your whole body at once — calm, warm, heavy, and peaceful. You are safe. You are resting. Everything is okay..."},
                ];
                const si=Math.min(miniGameData.scanStep||0,steps.length-1);
                const st=steps[si];
                return <div>
                  <div style={{display:"flex",justifyContent:"center",gap:4,marginBottom:14}}>
                    {steps.map((_,i)=><div key={i} style={{width:i<=si?24:10,height:10,borderRadius:5,background:i<=si?"#4A90D9":"rgba(122,107,90,0.2)",transition:"all 0.5s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:6,color:"white"}}>{i<=si?steps[i].emoji:""}</div>)}
                  </div>
                  <div style={{textAlign:"center",marginBottom:16}}>
                    <div style={{fontSize:36,marginBottom:8}}>{st.emoji}</div>
                    <div style={{fontSize:13,color:"#D4A030",fontWeight:600,marginBottom:6}}>{st.part}</div>
                    <div style={{fontSize:12,color:"#5a6a7a",lineHeight:1.9,fontStyle:"italic",maxWidth:300,margin:"0 auto"}}>{st.text}</div>
                  </div>
                  <div style={{display:"flex",gap:6}}>
                    {si>0&&<button style={{...s.bt("#9a8568"),flex:1}} onClick={()=>setMiniGameData(d=>({...d,scanStep:Math.max(0,(d.scanStep||0)-1)}))}>Previous</button>}
                    {si<steps.length-1?
                      <button style={{...s.bt("#4A90D9"),flex:1}} onClick={()=>setMiniGameData(d=>({...d,scanStep:(d.scanStep||0)+1}))}>Next</button>
                    :<button style={{...s.bt("#22c55e"),flex:1}} onClick={()=>{
                      setCoins(c=>c+20);setStarPoints(sp=>sp+2);
                      if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+8)})));
                      notify("Body scan complete! +20 coins, +2 SP, feeling relaxed!","success");
                      setRelaxMode(null);
                    }}>Finish</button>}
                  </div>
                </div>;
              })()}
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:10}} onClick={()=>setRelaxMode(null)}>Back</button>
            </div>}

            {/* MINDFUL COLORING */}
            {relaxMode==="coloring"&&<div style={{...s.cd,background:"linear-gradient(180deg,rgba(74,122,58,0.06),rgba(155,109,215,0.04))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#5a6a7a",marginBottom:4,textAlign:"center"}}>Mindful Coloring</div>
              <div style={{fontSize:10,color:"#8a7a68",marginBottom:10,textAlign:"center"}}>Tap cells to color. No rules — just enjoy.</div>

              <div style={{display:"flex",gap:4,justifyContent:"center",marginBottom:10,flexWrap:"wrap"}}>
                {["#5a6a7a","#E85080","#D4A030","#9B6DD7","#22c55e","#4A90D9","#FF8C69","#F5DEB3","#D94040","#1a2818","#f0e8d4","#8B6840"].map(c=>
                  <div key={c} onClick={()=>setMiniGameData(d=>({...d,colorPick:c}))} style={{
                    width:22,height:22,borderRadius:6,background:c,cursor:"pointer",
                    border:miniGameData.colorPick===c?"3px solid white":"3px solid transparent",
                    boxShadow:miniGameData.colorPick===c?"0 0 8px rgba(255,255,255,0.3)":"none",transition:"all 0.2s"
                  }}/>
                )}
              </div>

              <div style={{display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:2,maxWidth:260,margin:"0 auto 12px",borderRadius:12,overflow:"hidden"}}>
                {(miniGameData.colorCells||Array(64).fill(null)).map((color,i)=>{
                  const row=Math.floor(i/8),col=i%8;
                  const dc=Math.sqrt(Math.pow(row-3.5,2)+Math.pow(col-3.5,2));
                  const shape=dc<2?"inner":dc<4?"circle":Math.abs(row-3.5)+Math.abs(col-3.5)<4?"diamond":"corner";
                  const base=shape==="inner"?"rgba(155,109,215,0.08)":shape==="circle"?"rgba(74,144,217,0.06)":shape==="diamond"?"rgba(74,122,58,0.06)":"rgba(22,20,42,0.3)";
                  return <div key={i} onClick={()=>{
                    setMiniGameData(d=>{const nc=[...(d.colorCells||Array(64).fill(null))];nc[i]=d.colorPick||"#5a6a7a";return{...d,colorCells:nc};});
                  }} style={{
                    width:"100%",aspectRatio:"1",borderRadius:shape==="inner"?8:shape==="circle"?6:4,
                    background:color||base,cursor:"pointer",transition:"background 0.2s",
                    border:"1px solid rgba(255,255,255,0.04)"
                  }}/>;
                })}
              </div>

              <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                <button style={{...s.bt("rgba(122,107,90,0.3)"),fontSize:10}} onClick={()=>setMiniGameData(d=>({...d,colorCells:Array(64).fill(null)}))}>Clear</button>
                <button style={{...s.bt("#22c55e"),fontSize:10}} onClick={()=>{
                  const filled=(miniGameData.colorCells||[]).filter(c=>c).length;
                  if(filled>=20){setCoins(c=>c+15);setStarPoints(sp=>sp+1);
                    if(horses.length>0)setHorses(hs=>hs.map(h=>({...h,mood:Math.min(100,h.mood+5)})));
                    notify("Beautiful artwork! +15 coins, +1 SP","success");
                  } else notify("Color at least 20 cells to save!","error");
                }}>Save Art</button>
              </div>
              <button style={{...s.bt("#9a8568"),width:"100%",marginTop:10}} onClick={()=>setRelaxMode(null)}>Back</button>
            </div>}
          </div>}
        </div>)}

        {/* ===== SCRAPBOOK / ALBUM ===== */}
        {view==="scrapbook"&&(<div>
          <h2 style={{fontSize:22,marginBottom:4,color:"#4a3c28",textAlign:"center"}}>{"📔"} My Album</h2>
          <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:12}}>Achievements, letters, dreams & memories</div>

          <div style={{display:"flex",gap:3,marginBottom:10,flexWrap:"wrap",justifyContent:"center"}}>
            {[["achieve","Achievements"],["letters","Horse Letters"],["fortune","Fortune"],["dreams","Dreams"],["milestones","Milestones"]].map(([id,l])=>
              <button key={id} onClick={()=>setFunTab(id)} style={{padding:"6px 14px",borderRadius:12,border:"none",cursor:"pointer",fontSize:10,fontWeight:600,fontFamily:"inherit",background:funTab===id?"#D4A030":"rgba(160,140,100,0.08)",color:funTab===id?"white":"#9a8568"}}>{l}</button>)}
          </div>

          {/* ACHIEVEMENTS */}
          {funTab==="achieve"&&<div>
            {(()=>{
              const allAch=[
                {id:"first_horse",name:"First Friend",desc:"Get your first horse",emoji:"🐴",check:()=>horses.length>=1},
                {id:"five_horses",name:"Growing Herd",desc:"Own 5 horses",emoji:"🐎",check:()=>horses.length>=5},
                {id:"ten_horses",name:"Horse Collector",desc:"Own 10 horses",emoji:"👑",check:()=>horses.length>=10},
                {id:"first_win",name:"Winner's Circle",desc:"Win your first race",emoji:"🏆",check:()=>horses.some(h=>h.wins>0)},
                {id:"ten_wins",name:"Champion",desc:"Win 10 races total",emoji:"🥇",check:()=>horses.reduce((s,h)=>s+h.wins,0)>=10},
                {id:"fifty_wins",name:"Legend",desc:"Win 50 races total",emoji:"⭐",check:()=>horses.reduce((s,h)=>s+h.wins,0)>=50},
                {id:"rich",name:"Moneybags",desc:"Have 5,000+ coins",emoji:"💰",check:()=>coins>=5000},
                {id:"mega_rich",name:"Tycoon",desc:"Have 25,000+ coins",emoji:"💎",check:()=>coins>=25000},
                {id:"first_breed",name:"Matchmaker",desc:"Breed your first foal",emoji:"🍼",check:()=>foals.length>=1},
                {id:"dragon_tamer",name:"Dragon Tamer",desc:"Own a dragon",emoji:"🐉",check:()=>dragons.length>=1},
                {id:"bond_max",name:"Soulmate",desc:"Max bond (100) with a horse",emoji:"💕",check:()=>horses.some(h=>(h.bond||0)>=100)},
                {id:"bond_50",name:"Best Friends",desc:"Reach 50 bond with a horse",emoji:"❤️",check:()=>horses.some(h=>(h.bond||0)>=50)},
                {id:"explorer",name:"Explorer",desc:"Unlock 3 regions",emoji:"🗺️",check:()=>unlockedRegions.length>=3},
                {id:"globe_trotter",name:"Globe Trotter",desc:"Unlock all 5 regions",emoji:"🌍",check:()=>unlockedRegions.length>=5},
                {id:"pegasus_found",name:"Touched the Sky",desc:"Obtain a Pegasus",emoji:"🦄",check:()=>pegasusUnlocked},
                {id:"club_member",name:"Social Butterfly",desc:"Join a club",emoji:"🏠",check:()=>!!playerClub},
                {id:"streak_7",name:"Dedicated",desc:"7 day login streak",emoji:"🔥",check:()=>loginStreak>=7},
                {id:"streak_30",name:"Devoted",desc:"30 day login streak",emoji:"💫",check:()=>loginStreak>=30},
                {id:"level_10",name:"Experienced",desc:"Get a horse to level 10",emoji:"📈",check:()=>horses.some(h=>h.level>=10)},
                {id:"level_25",name:"Master Trainer",desc:"Get a horse to level 25",emoji:"🎓",check:()=>horses.some(h=>h.level>=25)},
                {id:"mythic",name:"Mythic Discovery",desc:"Own a mythic rarity horse",emoji:"🌟",check:()=>horses.some(h=>h.rarity==="mythic")},
                {id:"legendary",name:"Legendary Find",desc:"Own a legendary horse",emoji:"✨",check:()=>horses.some(h=>h.rarity==="legendary")},
                {id:"star_100",name:"Rising Star",desc:"Earn 100 Star Points",emoji:"⭐",check:()=>starPoints>=100},
                {id:"star_500",name:"Superstar",desc:"Earn 500 Star Points",emoji:"🌟",check:()=>starPoints>=500},
              ];
              const unlocked=allAch.filter(a=>a.check());
              return <div>
                <div style={{...s.cd,marginBottom:10,textAlign:"center",background:"linear-gradient(135deg,rgba(212,160,48,0.08),rgba(155,109,215,0.05))"}}>
                  <div style={{fontSize:24,fontWeight:700,color:"#D4A030"}}>{unlocked.length}/{allAch.length}</div>
                  <div style={{fontSize:10,color:"#8a7a68"}}>Achievements Unlocked</div>
                  <div style={{height:6,background:"rgba(0,0,0,0.2)",borderRadius:3,marginTop:8,overflow:"hidden"}}>
                    <div style={{height:"100%",width:(unlocked.length/allAch.length*100)+"%",background:"linear-gradient(90deg,#D4A030,#22c55e)",borderRadius:3}}/>
                  </div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                  {allAch.map(a=>{const got=a.check();return <div key={a.id} style={{
                    ...s.cd,opacity:got?1:0.45,background:got?"rgba(34,197,113,0.06)":"rgba(240,232,218,0.8)",
                    borderColor:got?"rgba(34,197,113,0.2)":"rgba(139,108,65,0.1)"
                  }}>
                    <div style={{fontSize:22,marginBottom:2}}>{got?a.emoji:"🔒"}</div>
                    <div style={{fontSize:11,fontWeight:700,color:got?"#4a3c28":"#9a8568"}}>{a.name}</div>
                    <div style={{fontSize:9,color:got?"#8a7a68":"#9a8568"}}>{a.desc}</div>
                    {got&&<div style={{fontSize:8,color:"#22c55e",marginTop:2}}>Unlocked!</div>}
                  </div>;})}
                </div>
              </div>;
            })()}
          </div>}

          {/* HORSE LETTERS */}
          {funTab==="letters"&&<div>
            <div style={{...s.cd,marginBottom:10,textAlign:"center",background:"linear-gradient(135deg,rgba(232,80,128,0.06),rgba(212,160,48,0.04))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#E85080",marginBottom:4}}>{"💌"} Letters from Your Horses</div>
              <div style={{fontSize:10,color:"#8a7a68"}}>Your horses have written you something special</div>
            </div>
            {horses.length===0?<div style={{...s.cd,textAlign:"center",color:"#9a8568",fontSize:11}}>Get a horse first to receive letters!</div>:
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {horses.slice(0,5).map(horse=>{
                const bond=horse.bond||0;
                const letters=[
                  {bond:0,text:"Dear human, I'm still getting to know you but I already feel safe here. Thank you for choosing me. I promise I'll try my best. - "+horse.name},
                  {bond:20,text:"Hey! I've started to really like our time together. When you come to the stable, my ears perk up and my heart beats faster. You make me feel special. - "+horse.name},
                  {bond:40,text:"I wanted to tell you something. When it rains and I'm in the stable, I think about our rides together. You make even gray days feel sunny. You're my favorite person. - "+horse.name},
                  {bond:60,text:"Do you know what I dream about? Running through meadows with you, wind in my mane, not a care in the world. With you, I feel like I could gallop forever. - "+horse.name},
                  {bond:80,text:"I've never trusted anyone the way I trust you. When you're near, I don't feel afraid of anything. You're not just my rider — you're my best friend in the whole world. - "+horse.name},
                  {bond:95,text:"My dearest friend, I can't imagine my life without you. Every nuzzle, every ride, every quiet moment together — they're all treasures in my heart. I love you more than all the apples in Willowmere. Forever yours, "+horse.name},
                ];
                const available=letters.filter(l=>bond>=l.bond);
                const latest=available[available.length-1];
                return <div key={horse.id} style={{...s.cd,background:"linear-gradient(135deg,rgba(232,80,128,0.04),rgba(245,240,208,0.04))"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <HorseSVG horse={horse} size={40}/>
                    <div><div style={{fontSize:12,fontWeight:700,color:"#4a3c28"}}>{horse.name}</div>
                    <div style={{fontSize:9,color:"#8a7a68"}}>Bond: {bond} | Letters: {available.length}/{letters.length}</div></div>
                  </div>
                  <div style={{background:"rgba(245,240,208,0.04)",borderRadius:10,padding:"10px 14px",borderLeft:"3px solid #E85080"}}>
                    <div style={{fontSize:11,color:"#5a6a7a",lineHeight:1.8,fontStyle:"italic"}}>{latest.text}</div>
                  </div>
                  {available.length<letters.length&&<div style={{fontSize:9,color:"#9a8568",marginTop:4}}>Next letter at bond {letters[available.length].bond}...</div>}
                </div>;
              })}
            </div>}
          </div>}

          {/* FORTUNE COOKIES */}
          {funTab==="fortune"&&<div style={{...s.cd,textAlign:"center",background:"linear-gradient(180deg,rgba(212,160,48,0.08),rgba(184,134,11,0.04))"}}>
            <div style={{fontSize:16,fontWeight:700,color:"#D4A030",marginBottom:8}}>{"🥠"} Daily Fortune Cookie</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:16}}>Crack open a fortune cookie for wisdom and luck!</div>

            <div style={{fontSize:60,marginBottom:12,cursor:Date.now()-lastFortune>86400000?"pointer":"default",transition:"transform 0.3s",filter:Date.now()-lastFortune>86400000?"none":"grayscale(0.5)"}}
              onClick={()=>{
                if(Date.now()-lastFortune<86400000)return;
                const fortunes=[
                  "A great horse will come to you when you least expect it.",
                  "Patience with your herd will be rewarded tenfold.",
                  "The next race you enter holds a pleasant surprise.",
                  "Someone in Willowmere is talking about how kind you are.",
                  "Your luckiest day this week is just around the corner.",
                  "A bond you've been building is about to reach new heights.",
                  "The meadow holds a secret waiting for you to discover it.",
                  "Trust your horse — they know the trail better than you think.",
                  "A rare and beautiful creature will cross your path soon.",
                  "Your kindness to your horses ripples out farther than you know.",
                  "The stars are aligned for an incredible breeding result.",
                  "An old friend will surprise you in an unexpected way.",
                  "Your next adventure will be your most memorable yet.",
                  "The wind carries whispers of good fortune headed your way.",
                  "A dragon somewhere has noticed your courage.",
                ];
                const f=fortunes[Math.floor(Math.random()*fortunes.length)];
                setFortuneCookie(f);setLastFortune(Date.now());
                const bonus=Math.random()>0.5?{type:"coins",amt:25+Math.floor(Math.random()*50)}:{type:"sp",amt:1+Math.floor(Math.random()*3)};
                if(bonus.type==="coins")setCoins(c=>c+bonus.amt);else setStarPoints(sp=>sp+bonus.amt);
                notify("Fortune cookie: +"+bonus.amt+" "+(bonus.type==="coins"?"coins":"SP")+"!","success");
              }}>{"🥠"}</div>

            {fortuneCookie?<div style={{background:"rgba(245,240,208,0.06)",borderRadius:14,padding:"16px 20px",marginBottom:12,maxWidth:280,margin:"0 auto 12px"}}>
              <div style={{fontSize:12,color:"#4a3c28",lineHeight:1.8,fontStyle:"italic"}}>"{fortuneCookie}"</div>
            </div>:<div style={{fontSize:11,color:"#9a8568",marginBottom:12}}>{Date.now()-lastFortune<86400000?"Come back tomorrow for another fortune!":"Tap the cookie to crack it open!"}</div>}
          </div>}

          {/* DREAM JOURNAL */}
          {funTab==="dreams"&&<div>
            <div style={{...s.cd,marginBottom:10,background:"linear-gradient(135deg,rgba(74,128,192,0.08),rgba(155,109,215,0.06))"}}>
              <div style={{fontSize:14,fontWeight:700,color:"#9B6DD7",marginBottom:4,textAlign:"center"}}>{"💭"} Horse Dreams</div>
              <div style={{fontSize:10,color:"#8a7a68",textAlign:"center",marginBottom:10}}>Ever wonder what your horses dream about at night?</div>

              {horses.length===0?<div style={{textAlign:"center",color:"#9a8568",fontSize:11}}>Get a horse to see their dreams!</div>:
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {horses.slice(0,6).map(horse=>{
                  const bond=horse.bond||0;const mood=horse.mood||70;
                  const dreams=[
                    "running through an endless field of wildflowers, faster and freer than ever before",
                    "standing on top of a mountain, looking out over all of Willowmere as the sun rises",
                    "splashing through a crystal-clear stream, butterflies swirling all around",
                    "being groomed by gentle hands while soft music plays from somewhere far away",
                    "racing a shooting star across the night sky and almost winning",
                    "finding a hidden valley where all the grass tastes like apples",
                    "napping under a giant oak tree while "+((playerAvatar.name)||"their rider")+" reads a book nearby",
                    "being crowned champion at the Grand Championship, with flowers falling from the sky",
                    "playing tag with a baby dragon in a meadow of clover",
                    "discovering a secret waterfall that only horses can find",
                    "dancing in the moonlight with all the horses in the herd",
                    "flying high above the clouds on wings made of starlight",
                  ];
                  const di=(horse.id.charCodeAt(0)+Math.floor(Date.now()/86400000))%dreams.length;
                  const sleepy=mood>80?"sleeping peacefully":mood>50?"dozing quietly":"resting fitfully";
                  return <div key={horse.id} style={{background:"rgba(240,232,218,0.7)",borderRadius:12,padding:10,borderLeft:"3px solid #9B6DD7"}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                      <div style={{fontSize:9,color:"#9B6DD7",fontWeight:600}}>{horse.name} is {sleepy}...</div>
                    </div>
                    <div style={{fontSize:11,color:"#5a6a7a",lineHeight:1.7,fontStyle:"italic"}}>
                      {"💤"} {horse.name} is dreaming about {dreams[di]}...
                    </div>
                  </div>;
                })}
                <div style={{fontSize:9,color:"#9a8568",textAlign:"center"}}>Dreams change each day based on your horse's mood.</div>
              </div>}
            </div>
          </div>}

          {/* MILESTONES */}
          {funTab==="milestones"&&<div>
            <div style={{...s.cd,marginBottom:10}}>
              <div style={{fontSize:14,fontWeight:700,color:"#D4A030",marginBottom:8,textAlign:"center"}}>{"📅"} Journey Milestones</div>
              {(()=>{
                const tw=horses.reduce((s,h)=>s+h.wins,0);
                const tb=horses.reduce((s,h)=>s+(h.bond||0),0);
                const milestones=[
                  {label:"Horses Owned",value:horses.length,icon:"🐴",goal:[1,3,5,10,20]},
                  {label:"Total Races Won",value:tw,icon:"🏆",goal:[1,5,10,25,50,100]},
                  {label:"Star Points",value:starPoints,icon:"⭐",goal:[10,50,100,250,500,1000]},
                  {label:"Total Bond Points",value:tb,icon:"❤️",goal:[50,150,300,500,1000]},
                  {label:"Regions Explored",value:unlockedRegions.length,icon:"🗺️",goal:[1,2,3,4,5]},
                  {label:"Dragons Owned",value:dragons.length,icon:"🐉",goal:[1,2,3,5]},
                  {label:"Login Streak",value:loginStreak,icon:"🔥",goal:[3,7,14,30,60,100]},
                  {label:"Coins Lifetime",value:coins,icon:"💰",goal:[500,2000,5000,15000,50000]},
                ];
                return <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {milestones.map(m=>{
                    const nextGoal=m.goal.find(g=>g>m.value)||m.goal[m.goal.length-1];
                    const prevGoal=m.goal.filter(g=>g<=m.value);
                    const lastGoal=prevGoal.length>0?prevGoal[prevGoal.length-1]:0;
                    const pct=m.value>=nextGoal?100:Math.min(100,((m.value-lastGoal)/(nextGoal-lastGoal))*100);
                    const complete=m.value>=m.goal[m.goal.length-1];
                    return <div key={m.label} style={{background:"rgba(240,232,218,0.7)",borderRadius:12,padding:"10px 14px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                        <span style={{fontSize:11,color:"#4a3c28",fontWeight:600}}>{m.icon} {m.label}</span>
                        <span style={{fontSize:11,color:complete?"#22c55e":"#D4A030",fontWeight:700}}>{m.value}{complete?" MAX":"/"+nextGoal}</span>
                      </div>
                      <div style={{height:6,background:"rgba(0,0,0,0.2)",borderRadius:3,overflow:"hidden"}}>
                        <div style={{height:"100%",width:pct+"%",background:complete?"#22c55e":"linear-gradient(90deg,#D4A030,#E85080)",borderRadius:3,transition:"width 0.5s"}}/>
                      </div>
                      <div style={{display:"flex",gap:3,marginTop:4}}>
                        {m.goal.map((g,i)=><div key={i} style={{fontSize:8,padding:"1px 5px",borderRadius:4,
                          background:m.value>=g?"rgba(34,197,113,0.15)":"rgba(0,0,0,0.15)",
                          color:m.value>=g?"#22c55e":"#9a8568"}}>{g}</div>)}
                      </div>
                    </div>;
                  })}
                </div>;
              })()}
            </div>
          </div>}
        </div>)}

                {view==="settings"&&(<div>
          <h2 style={{fontSize:20,marginBottom:12,color:"#4a3c28"}}>{IC.gear(18)} Settings & Preferences</h2>
          
          {/* Music & Sound */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>
              <svg width="14" height="14" viewBox="0 0 14 14" style={{verticalAlign:"middle",marginRight:6}}><rect x="1" y="5" width="3" height="4" rx="0.5" fill="#D4A030"/><path d="M4 5L9 2V12L4 9Z" fill="#D4A030"/><path d="M10.5 4C12 5.5 12 8.5 10.5 10" stroke="#D4A030" strokeWidth="1.2" fill="none"/></svg>
              Music & Sound
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid rgba(160,140,100,0.08)"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Music</div><div style={{fontSize:9,color:"#8a7a68"}}>Calming ambient soundtrack</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:musicPlaying?"#B8860B":"rgba(160,140,100,0.15)",color:musicPlaying?"white":"#9a8568"}} onClick={async()=>{if(!musicStarted){try{await Tone.start();sfx.init();const eng=createMusicEngine();eng.start();eng.setVolume(-20+(musicVolume/100)*20);setMusicPlaying(true);setMusicStarted(true);}catch(e){}}else if(musicPlaying){musicEngine?.stop();setMusicPlaying(false);}else{musicEngine?.start();setMusicPlaying(true);}}}>{musicPlaying?"ON":"OFF"}</button>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Volume</div><div style={{fontSize:9,color:"#8a7a68"}}>{musicVolume}%</div></div>
              <input type="range" min="0" max="100" value={musicVolume} onChange={e=>{const v=Number(e.target.value);setMusicVolume(v);if(musicEngine){musicEngine.setVolume(v===0?-Infinity:-20+(v/100)*20);}}} style={{width:120,accentColor:"#D4A030"}}/>
            </div>
          </div>

          {/* Gameplay Preferences */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>{IC.gamepad(14)} Gameplay</div>
            {[
              {key:"animations",label:"Animations",desc:"Horse animations and visual effects"},
              {key:"showTips",label:"Show Tips",desc:"Helpful tips throughout the game"},
              {key:"confirmSummons",label:"Confirm Summons",desc:"Ask before spending gems on summons"},
              {key:"horseNicknames",label:"Horse Nicknames",desc:"Show custom names on horse cards"},
              {key:"autoFeed",label:"Auto-Feed Reminder",desc:"Remind when horses are hungry"},
            ].map(p=><div key={p.key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid rgba(160,140,100,0.08)"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>{p.label}</div><div style={{fontSize:9,color:"#8a7a68"}}>{p.desc}</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:preferences[p.key]?"#B8860B":"rgba(160,140,100,0.15)",color:preferences[p.key]?"white":"#9a8568"}} onClick={()=>updatePref(p.key,!preferences[p.key])}>{preferences[p.key]?"ON":"OFF"}</button>
            </div>)}
          </div>

          {/* Display Preferences */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>{IC.display(14)} Display</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid rgba(160,140,100,0.08)"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Compact UI</div><div style={{fontSize:9,color:"#8a7a68"}}>Smaller cards and reduced spacing</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:preferences.compactUI?"#B8860B":"rgba(160,140,100,0.15)",color:preferences.compactUI?"white":"#9a8568"}} onClick={()=>updatePref("compactUI",!preferences.compactUI)}>{preferences.compactUI?"ON":"OFF"}</button>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Text Size</div><div style={{fontSize:9,color:"#8a7a68"}}>Adjust game text size</div></div>
              <div style={{display:"flex",gap:4}}>
                {["small","normal","large"].map(sz=><button key={sz} style={{padding:"4px 10px",borderRadius:6,border:"none",fontSize:9,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:preferences.fontSize===sz?"#4A90D9":"rgba(160,140,100,0.1)",color:preferences.fontSize===sz?"white":"#9a8568",textTransform:"capitalize"}} onClick={()=>updatePref("fontSize",sz)}>{sz}</button>)}
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}><svg width="14" height="14" viewBox="0 0 14 14" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 1Q3 1 3 6L2 10H12L11 6Q11 1 7 1Z" fill="#D4A030"/><circle cx="7" cy="12" r="1.5" fill="#D4A030"/></svg> Notifications</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>In-Game Notifications</div><div style={{fontSize:9,color:"#8a7a68"}}>Pop-up notifications for events and rewards</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:preferences.notifications?"#B8860B":"rgba(160,140,100,0.15)",color:preferences.notifications?"white":"#9a8568"}} onClick={()=>updatePref("notifications",!preferences.notifications)}>{preferences.notifications?"ON":"OFF"}</button>
            </div>
          </div>

          {/* Save & Data */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}><svg width="14" height="14" viewBox="0 0 14 14" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="1" width="12" height="12" rx="1.5" fill="#4A90D9"/><rect x="3" y="1" width="8" height="5" fill="#2A6AB0"/><rect x="3" y="8" width="8" height="4" rx="1" fill="white"/></svg> Save & Data</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Auto-Save</div><div style={{fontSize:9,color:"#8a7a68"}}>Automatically save progress</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:autoSave?"#B8860B":"rgba(160,140,100,0.15)",color:autoSave?"white":"#9a8568"}} onClick={()=>setAutoSave(a=>!a)}>{autoSave?"ON":"OFF"}</button>
            </div>
            <button style={{...s.bt("#4A90D9"),width:"100%",marginBottom:8}} onClick={doSave}><svg width="14" height="14" viewBox="0 0 14 14" style={{display:"inline-block",verticalAlign:"middle"}}><rect x="1" y="1" width="12" height="12" rx="1.5" fill="#4A90D9"/><rect x="3" y="1" width="8" height="5" fill="#2A6AB0"/><rect x="3" y="8" width="8" height="4" rx="1" fill="white"/></svg> Save Now</button>
            {lastSavedAt>0&&<div style={{fontSize:9,color:"#8a7a68",textAlign:"center",marginBottom:8}}>Last saved: {new Date(lastSavedAt).toLocaleTimeString()}</div>}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontSize:12,color:"#3a2e1c",fontWeight:500}}>Hardcore Mode</div><div style={{fontSize:9,color:"#D94040"}}>Permanent horse death on severe injury</div></div>
              <button style={{padding:"4px 14px",borderRadius:8,border:"none",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit",background:hardcoreMode?"#D94040":"rgba(160,140,100,0.15)",color:hardcoreMode?"white":"#9a8568"}} onClick={()=>setHardcoreMode(h=>!h)}>{hardcoreMode?"ON":"OFF"}</button>
            </div>
          </div>

          {/* Account Info */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>{IC.chart(14)} Account Info</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8,fontSize:10,color:"#8a7a68"}}>
              <div>Horses: <b>{horses.length}</b></div><div>Total Wins: <b>{totalWins}</b></div>
              <div>Star Points: <b>{starPoints}</b></div><div>Story Chapter: <b>{storyChapter}/6</b></div>
              <div>Region: <b>{(REGIONS.find(r=>r.id===currentRegion)||REGIONS[0]).name}</b></div><div>Title: <b>{playerTitle}</b></div>
              <div>Dragons: <b>{dragons.length}</b></div><div>Clovers: <b>{charmedClovers}</b></div>
              <div>Club: <b>{playerClub?.name||"None"}</b></div><div>Login Streak: <b>{loginStreak}d</b></div>
            </div>
          </div>



          {/* About & Legal */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:10}}>{IC.info(14)} About Star Ranch</div>
            <div style={{fontSize:10,color:"#8a7a68",lineHeight:1.6,marginBottom:8}}>Star Ranch is a horse care and competition game set in the world of Willowmere. Raise horses, compete in events, explore the open world, and find your lost horse Stardust.</div>
            <div style={{fontSize:10,color:"#8a7a68",marginBottom:4}}>Version 1.0.0</div>
            <div style={{display:"flex",flexDirection:"column",gap:4,marginTop:6}}>
              <div style={{fontSize:9,color:"#8a7a68",lineHeight:1.5}}>All game progress is stored locally on your device. No personal data is collected or transmitted to external servers. In-app purchases are processed securely through the App Store. Rated 4+.</div>
              <div style={{fontSize:9,color:"#8a7a68"}}>{"\ud83d\udce7"} support@starranchgame.com</div>
              <div style={{fontSize:9,color:"#8a7a68"}}>{"\ud83d\udd12"} Privacy: All data stays on device</div>
            </div>
          </div>

          {/* Credits */}
          <div style={{...s.cd,marginBottom:10}}>
            <div style={{fontSize:13,fontWeight:700,color:"#4a3c28",marginBottom:8}}>{IC.credits(14)} Credits</div>
            <div style={{fontSize:10,color:"#8a7a68",lineHeight:1.6}}>Game Design & Development — Star Ranch Team<br/>3D Engine — Three.js (MIT License)<br/>UI Framework — React<br/>World — Willowmere: Cloverdale, Pinecrest Woods, Goldfields, Dusthaven, Stormridge</div>
          </div>

          {/* Main Menu */}
          <button style={{...s.bt("#9a8568"),width:"100%",marginTop:12}} onClick={()=>setShowMainMenu(true)}>{IC.home(14)} Main Menu</button>
        </div>)}

      </div>
    </div>
  );
}
