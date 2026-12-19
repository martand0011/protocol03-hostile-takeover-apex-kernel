// Fictional demo data only.
const P=(id,name,role,city,bio,wakeHour,cleanliness,noise,guests,privacy,food,budget)=>({id,name,role,city,bio,photo:'',preferences:{wakeHour,cleanliness,noise,guests,privacy,food,budget,smoking:'no',workEnvironment:'quiet study'}});
const profiles=[
 P('demo','Aarav (Demo You)','Student','Bhopal','Early riser, CSE student.',6,5,1,1,3,'vegetarian',12000),
 P('p2','Bhavya','Student','Bhopal','Early riser, loves guests.',6.5,5,1,4,3,'vegetarian',12000),
 P('p3','Kabir','Young Professional','Indore','Night owl developer.',11,2,5,5,2,'non-vegetarian',18000),
 P('p4','Diya','Student','Bhopal','Quiet, tidy, book lover.',6.5,5,1,2,4,'vegetarian',11000),
 P('p5','Eshan','Freelancer','Pune','Flexible schedule designer.',9,3,3,3,3,'any',15000),
 P('p6','Farah','Young Professional','Bhopal','Morning yoga, clean kitchen.',6,4,2,2,3,'eggetarian',13000),
 P('p7','Gaurav','Night Shift Worker','Delhi','Sleeps in daytime.',15,3,2,1,5,'non-vegetarian',10000),
 P('p8','Heena','Student','Indore','Social, music-friendly.',8,3,4,5,2,'any',9000),
 P('p9','Ishaan','Student','Bhopal','Budget-first, relaxed cleaning.',10,2,4,4,2,'non-vegetarian',7000),
 P('p10','Jiya','Freelancer','Bhopal','Vegan, high privacy.',7,5,1,1,5,'vegan',14000),
];
const rooms=[
 ['r1','Sunny 2BHK near campus','Bhopal','Kolar Road',12000,20000,2,['WiFi','Furnished','Kitchen'],'Furnished'],
 ['r2','Quiet PG room','Bhopal','MP Nagar',8000,10000,3,['WiFi','Meals'],'Semi-furnished'],
 ['r3','Premium flat share','Indore','Vijay Nagar',15000,30000,2,['AC','WiFi','Parking'],'Furnished'],
 ['r4','Budget shared room','Bhopal','Hoshangabad Road',6000,6000,4,['WiFi'],'Unfurnished'],
 ['r5','Studio for professionals','Pune','Hinjewadi',18000,36000,1,['AC','Gym','WiFi'],'Furnished'],
 ['r6','Student hostel room','Delhi','Laxmi Nagar',9000,9000,3,['Meals','WiFi'],'Semi-furnished'],
 ['r7','Green view 3BHK','Bhopal','Arera Colony',14000,25000,3,['Balcony','WiFi','Kitchen'],'Furnished'],
 ['r8','Cozy 1RK','Indore','Palasia',10000,15000,2,['WiFi','Kitchen'],'Semi-furnished'],
].map(([id,title,city,location,rent,deposit,occupants,amenities,furnishing])=>({id,title,city,location,rent,deposit,occupants,amenities,furnishing,description:'Fictional sample listing for demo only.',image:'',isDemo:true,available:true}));
module.exports={profiles,rooms};
