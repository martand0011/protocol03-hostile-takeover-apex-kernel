// RoomSync matching engine — rules-based, explainable, no ML, no random numbers.
// Weights are configurable in one place. Total = 100.
const WEIGHTS = { sleep:20, cleanliness:15, noise:15, guests:10, privacy:10, food:10, budget:20 };
const scale = (a,b)=> Math.max(0, 100 - Math.abs(a-b)/4*100); // 1-5 scales
function foodScore(a,b){
  if(a===b) return 100;
  if(a==='any'||b==='any') return 80;
  const veg=['vegetarian','vegan','eggetarian'];
  if(veg.includes(a)&&veg.includes(b)) return 70;
  return 0; // veg vs non-veg
}
function calculateCompatibility(A,B){
  const p=A.preferences, q=B.preferences;
  const breakdown={
    sleep: Math.round(Math.max(0,100-Math.abs(p.wakeHour-q.wakeHour)/6*100)),
    cleanliness: Math.round(scale(p.cleanliness,q.cleanliness)),
    noise: Math.round(scale(p.noise,q.noise)),
    guests: Math.round(scale(p.guests,q.guests)),
    privacy: Math.round(scale(p.privacy,q.privacy)),
    food: foodScore(p.food,q.food),
    budget: Math.round(Math.max(0,100-Math.abs(p.budget-q.budget)/10000*100))
  };
  const overallScore=Math.round(Object.entries(WEIGHTS).reduce((s,[k,w])=>s+breakdown[k]*w/100,0));
  const labels={sleep:'Sleep schedule',cleanliness:'Cleanliness',noise:'Noise',guests:'Guests',privacy:'Privacy',food:'Food',budget:'Budget'};
  const alignedHabits=[], frictionPoints=[], explanation=[];
  for(const k of Object.keys(WEIGHTS)){
    if(breakdown[k]>=80){ alignedHabits.push(labels[k]); explanation.push(`${labels[k]} aligns well (${breakdown[k]}/100).`); }
    else if(breakdown[k]<60){ frictionPoints.push(labels[k]); explanation.push(`${labels[k]} may cause friction (${breakdown[k]}/100) — discuss before moving in.`); }
    else explanation.push(`${labels[k]} is manageable (${breakdown[k]}/100).`);
  }
  const suggestions={guests:'How often can guests visit, and till what time?',cleanliness:'Who handles cleaning, and how often?',sleep:'What are the quiet hours?',noise:'Headphones after what time?',privacy:'How do we respect personal space?',food:'How is the kitchen shared?',budget:'How are rent and shared expenses divided?'};
  return { overallScore, breakdown, weights:WEIGHTS, alignedHabits, frictionPoints, explanation,
    discussionSuggestions: Object.keys(WEIGHTS).filter(k=>breakdown[k]<60).map(k=>suggestions[k]).concat(['How should shared expenses be divided?']) };
}
function rankMatches(current, profiles, filters={}){
  return profiles.filter(p=>p.id!==current.id && p.preferences)
    .filter(p=>!filters.city||p.city===filters.city)
    .filter(p=>!filters.maxBudget||p.preferences.budget<=+filters.maxBudget)
    .map(p=>({profile:p, ...calculateCompatibility(current,p)}))
    .filter(m=>!filters.minScore||m.overallScore>=+filters.minScore)
    .sort((a,b)=>b.overallScore-a.overallScore);
}
module.exports={WEIGHTS,calculateCompatibility,rankMatches};
