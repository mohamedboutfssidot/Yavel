// Market data for "us" (extracted from the original single-file prototype).
import {D3,D1} from '../core/d3.js';

export const areas=[['Mission',D1('Mission')],['SoMa',D1('SoMa')],['Marina',D1('Marina')]];
const LANGMIX={en:90,fr:5,ar:5},H12=1;
export {LANGMIX as langMix};
export const h12=H12;
export const quick=[['Coffee','coffee',{en:'Coffee nearby',fr:'Café à proximité',ar:'قهوة قريبة'}],['Ride','ride',{en:'Ride now',fr:'Course maintenant',ar:'رحلة الآن'}],['Hotel','hotel',{en:'Hotel tonight',fr:'Hôtel ce soir',ar:'فندق الليلة'}],['Charging','charg',{en:'EV charging',fr:'Recharge électrique',ar:'شحن كهربائي'}],['Delivery','delivery',{en:'Fast delivery',fr:'Livraison rapide',ar:'توصيل سريع'}],['Gas','gas',{en:'Gas station',fr:'Station-service',ar:'محطة وقود'}],['Pharmacy','pharm',{en:'Pharmacy nearby',fr:'Pharmacie proche',ar:'صيدلية قريبة'}],['Movies','movie',{en:'Movies tonight',fr:'Cinéma ce soir',ar:'سينما الليلة'}]];
const PLANS=[['boost',7,19],['plus',30,59],['max',90,149]],money=p=>'$'+p;
export {PLANS as plans,money};
const CITY='San Francisco',CITYFULL='San Francisco, CA';
export {CITY as city,CITYFULL as cityFull};
export const example={name:'Sunset Roasters',cat:'food',desc:'Specialty coffee and fresh pastries in the heart of the Mission.',url:'https://sunsetroasters.example',mail:'alex.morgan@example.com'};
export const hours='6:00 AM - 11:00 PM';

// --- demo catalogue, generator config, notifications and initial state ---
const E=(id,n,c,r,rv,d,p,f,q,g,desc,u,ex)=>({id,n,c,r,rv,d,p,f,q,sp:0,g,o:1,ex:ex?1:0,t:D1(desc),u:u+'.example',a:1});
const S=[
E(1,'Bay Ride Taxi','transport',4.8,218,.4,90,92,92,'$','Taxi available within minutes, payment handled by the partner.','bayride'),
E(2,'Muni Express Shuttle','transport',4.1,74,.9,70,80,76,'$','Neighborhood shuttles and airport transfers.','muniexpress'),
E(3,'Burger Barn','food',4.5,96,.7,92,85,88,'$$','House burgers and shakes, fast delivery.','burgerbarn'),
E(4,'Mission Table','food',4.7,152,1.1,80,90,94,'$$','Seasonal California cuisine with a sunny patio.','missiontable'),
E(5,'Golden Gate Suites','hotel',4.9,312,1.3,84,90,95,'$$$','Five-star hotel with spa, rooftop pool and airport shuttle on request.','goldengatesuites'),
E(6,'Pacific Fuel & Charge','fuel',4.2,54,.5,60,82,74,'$','Gas and fast EV charging, open 24/7 with a shop.','pacificfuel'),
E(7,'Redwood Trek Tours','travel',4.6,88,4.0,72,87,89,'$$','Guided hikes and day trips from the city.','redwoodtrek'),
E(8,'The Garden Kitchen','food',4.6,203,.6,78,88,90,'$$','Farm-to-table lunch in a hidden garden.','gardenkitchen'),
E(9,'Marina Guesthouse','hotel',4.8,141,.9,70,92,93,'$$$','Boutique guesthouse with a courtyard and breakfast included.','marinaguesthouse'),
E(10,'Nob Hill Palace','hotel',4.9,260,1.8,75,93,96,'$$$$','Historic hotel with gardens and a fine-dining restaurant.','nobhillpalace'),
E(11,'Uber','transport',4.4,520,.5,96,86,88,'$$','Ride-hailing and delivery in one app.','uber',1),
E(12,'Lyft','transport',4.3,410,.6,90,84,85,'$$','Rides, bikes and scooters across the city.','lyft',1),
E(13,'Waymo','transport',4.5,300,.8,80,90,89,'$$','Fully autonomous rides in select areas.','waymo',1),
E(14,'Hertz','transport',4.1,260,2.4,86,82,80,'$$$','Car rentals for any trip, pick up or delivered.','hertz',1),
E(15,'Avis','transport',4.1,240,2.6,84,82,80,'$$$','Car rentals and long-term subscriptions.','avis',1),
E(16,"McDonald's",'food',4.2,980,.5,98,88,82,'$','Burgers, fries and quick meals, dine in or delivery.','mcdonalds',1),
E(17,'Starbucks','food',4.4,610,.3,94,88,86,'$$','Coffee, drinks and light bites.','starbucks',1),
E(18,'Chipotle','food',4.3,540,.8,90,86,84,'$','Burritos and bowls made to order.','chipotle',1),
E(19,"Domino's Pizza",'food',4.3,450,1.1,90,85,83,'$$','Pizza made to order, delivery and carryout.','dominos',1),
E(20,'Chick-fil-A','food',4.5,500,1.4,92,90,88,'$','Chicken sandwiches and nuggets, drive-thru and delivery.','chickfila',1),
E(21,'DoorDash','food',4.2,700,.4,95,82,81,'$$','Order from local restaurants and shops.','doordash',1),
E(22,'Uber Eats','food',4.2,680,.4,95,82,81,'$$','Food and grocery delivery from nearby places.','ubereats',1),
E(23,'Subway','food',4.0,380,1.0,88,84,78,'$','Sandwiches and salads made your way.','subway',1),
E(24,'Hilton','hotel',4.6,420,2.6,85,92,91,'$$$$','International hotel chain for business and leisure stays.','hilton',1),
E(25,'Marriott','hotel',4.6,390,2.2,84,92,90,'$$$$','Hotel brands worldwide with a loyalty program.','marriott',1),
E(26,'Hyatt','hotel',4.6,310,1.9,80,92,91,'$$$$','Upscale hotels and resorts.','hyatt',1),
E(27,'Airbnb','hotel',4.5,900,1.2,94,86,87,'$$$','Homes and unique stays hosted by locals.','airbnb',1),
E(28,'Holiday Inn','hotel',4.2,330,3.0,82,86,82,'$$','Reliable stays for families and business trips.','holidayinn',1),
E(29,'Expedia','travel',4.4,800,2.0,92,86,86,'$$','Flights, hotels and trips in one place.','expedia',1),
E(30,'Booking.com','travel',4.5,1200,2.0,96,87,87,'$$','Book stays, flights and car rentals worldwide.','booking',1),
E(31,'Delta Air Lines','travel',4.4,860,4.5,90,87,86,'$$$','Domestic and international flights.','delta',1),
E(32,'United Airlines','travel',4.2,830,4.5,90,85,83,'$$$','Flights across the US and worldwide.','united',1),
E(33,'Southwest Airlines','travel',4.3,780,4.5,88,86,84,'$$','Low-fare flights with flexible booking.','southwest',1),
E(34,'Kayak','travel',4.4,600,2.0,86,85,85,'$$','Compare flights, hotels and rental cars.','kayak',1),
E(35,'Shell','fuel',4.3,260,.9,86,88,85,'$$','Gas stations with a shop and car services.','shell',1),
E(36,'Chevron','fuel',4.3,250,1.0,86,88,85,'$$','Fuel, convenience store and rewards.','chevron',1),
E(37,'BP','fuel',4.2,230,1.3,84,86,83,'$$','Fuel and everyday essentials.','bp',1),
E(38,'ChargePoint','fuel',4.2,420,.7,88,84,83,'$$','Find and use EV chargers across networks.','chargepoint',1),
E(39,'EVgo','fuel',4.1,310,1.1,84,83,81,'$$','Fast EV charging for everyday drivers.','evgo',1),
E(40,'Mission Care Clinic','health',4.7,170,.8,70,93,92,'$$$','Primary care and same-day appointments.','missioncare'),
E(41,'CVS Pharmacy','health',4.1,520,.4,92,86,82,'$','Pharmacy, health essentials and walk-in care.','cvs',1),
E(42,'Walgreens','health',4.0,480,.6,90,85,80,'$','Pharmacy and everyday health products.','walgreens',1),
E(43,'One Medical','health',4.5,260,1.5,76,90,88,'$$$','Membership primary care with same-day visits.','onemedical',1),
E(44,'Corner Market','shopping',4.6,130,.4,70,90,89,'$$','Neighborhood groceries and local goods.','cornermarket'),
E(45,'Walmart','shopping',4.1,700,3.5,94,84,81,'$','Groceries, electronics and everyday essentials.','walmart',1),
E(46,'Target','shopping',4.3,620,2.8,92,86,84,'$$','Home, style and groceries in one stop.','target',1),
E(47,'Whole Foods Market','shopping',4.4,540,1.6,88,88,87,'$$$','Natural and organic groceries.','wholefoods',1),
E(48,'Best Buy','shopping',4.3,410,3.2,86,86,84,'$$','Electronics, appliances and tech support.','bestbuy',1),
E(49,'Fog City Spa','beauty',4.8,210,1.1,74,92,94,'$$$','Massage, facials and a quiet steam room.','fogcityspa'),
E(50,'Sephora','beauty',4.5,420,1.4,92,88,87,'$$$','Beauty and fragrance, in store and online.','sephora',1),
E(51,'Ulta Beauty','beauty',4.4,360,2.0,88,86,85,'$$','Makeup, skin care and salon services.','ulta',1),
E(52,'Planet Fitness','beauty',4.1,300,1.2,86,84,80,'$','Affordable gyms for every fitness level.','planetfitness',1),
E(53,'Presidio Escape Rooms','fun',4.7,120,3.0,62,90,91,'$$','Escape rooms for friends and families.','presidioescape'),
E(54,'AMC Theatres','fun',4.2,540,2.5,88,85,83,'$$','Movies in premium formats.','amc',1),
E(55,'Ticketmaster','fun',4.0,600,2.0,90,80,78,'$$','Tickets for concerts, sports and live events.','ticketmaster',1),
E(56,'Bay Fix-It Pros','home',4.6,100,1.2,66,90,89,'$$','Handyman repairs, plumbing and painting.','bayfixit'),
E(57,'TaskRabbit','home',4.4,380,1.0,90,86,85,'$$','Book help for moving, cleaning and repairs.','taskrabbit',1),
E(58,'The Home Depot','home',4.3,450,3.4,90,86,84,'$$','Tools, materials and home improvement.','homedepot',1),
E(59,'Handy','home',4.2,260,1.0,82,84,82,'$$','Book trusted pros for home services.','handy',1)
].map(s=>({...s,sp:[1,4,5,10].includes(s.id)?1:0}));
const GEN={W:{health:[['Bay','Mission','Sunset','Presidio','Marina','Golden'],['Care Clinic','Pharmacy','Family Health','Urgent Care','Dental','Wellness Center']],shopping:[['Corner','Union','Maple','Harbor','Market','Sunny','Village'],['Market','Goods','Grocer','Mercantile','Outlet','Supply']],beauty:[['Fog City','Bay','Velvet','Golden','Pacific','Lotus'],['Spa','Salon','Barber','Nails','Studio','Skin Bar']],fun:[['Presidio','Bay','Ferry','Mission','Cable','Fillmore'],['Cinema','Escape Rooms','Bowl','Comedy Club','Arcade','Theater']],home:[['Bay','Fix-It','Golden','Quick','Pro','Neighbor'],['Plumbing','Cleaning','Repairs','Handyman','Painting','Movers']],transport:[['Bay','Harbor','Summit','Golden','Cable','Sunset','Presidio','Embarcadero'],['Cab','Shuttle','Rides','Rentals','Scooters']],food:[['Corner','Union','Maple','Sunny','Market','Harvest','Lakeside','Copper','Juniper','Oak'],['Diner','Kitchen','Grill','Bakery','Taqueria','Bistro']],hotel:[['Harbor','Union Square','Lakeview','Bayside','Hillcrest','Fog City','Cable Car'],['Inn','Suites','Lodge','Hotel','House','Retreat']],travel:[['Pacific','Sierra','Bay Area','Napa','Coastal'],['Tours','Adventures','Escapes','Getaways']],fuel:[['Bayview','Mission','Fillmore','Embarcadero','Sunset','Richmond'],['Gas','Fuel','Charge','Energy','Express','Station','Stop']]},D:{health:D1('Primary care, pharmacy and wellness, book with the partner.'),shopping:D1('Local shop with delivery and pickup.'),beauty:D1('Beauty and wellness care by appointment.'),fun:D1('Leisure and entertainment, book with the partner.'),home:D1('Home services with trained pros, book online.'),transport:D1('Local transport service, booking with the partner.'),food:D1('Local cuisine, dine in or take away.'),hotel:D1('Stay with breakfast, booking with the partner.'),travel:D1('Guided excursions and organized stays.'),fuel:D1('Service station with a shop.')},G:{health:'$$',shopping:'$$',beauty:'$$',fun:'$$',home:'$$',transport:'$',food:'$$',hotel:'$$$',travel:'$$',fuel:'$'},T0:{health:14,shopping:22,beauty:16,fun:12,home:12,transport:24,food:48,hotel:20,travel:16,fuel:14}};
const NCUR=59;
const N=[{s:1,m:D1('Bay Ride Taxi: a driver is available 3 min away.'),w:'ago5m',r:0},{s:5,m:D1('Golden Gate Suites: weekend offer available from tonight.'),w:'ago1h',r:0},{s:4,m:D1("Mission Table: today's menu is online."),w:'ago3h',r:0},{s:6,m:D1('Pacific Fuel & Charge: open 24/7 near you.'),w:'yday',r:1},{s:7,m:D1("Redwood Trek Tours: 3 spots left for Saturday's hike."),w:'yday',r:1}];
const freshAdd=()=>({plan:'none',name:'',cat:'food',desc:'',area:'Mission',url:'',price:'$$',hrs:'6:00 AM - 11:00 PM',mail:'',pv:0,err:{},done:null});
const st={spId:0,sm:{plan:'plus'},locState:'ask',sp:null,user:{name:'Alex Morgan',user:'alexm',email:'alex.morgan@example.com',phone:'+1 415 555 0100',city:'San Francisco'},sw:{rec:1,loc:1,act:0,twofa:0,n_offers:1,n_remind:1,n_activity:1,n_email:0},dev:['this','ios'],hist:['taxi','burger','hotel'],recent:[1,3,5],faq:-1,sq:'',sc:0,ok:{},pw:{cur:'',new:'',conf:''},rtxt:'',add:freshAdd(),lang:'en',theme:'light',scr:'splash',ob:0,tab:'home',detail:null,cc:null,q:'',fl:{o:0,n:0,t:0},favs:new Set(),ps:{sec:'overview',svc:0,range:7,pg:null,tone:'friendly',hl:[0,1],kw:'',gen:'',gseed:0,exp:'',msg:'',fn:'',fd:'',fh:'',fu:'',fg:'',err:{}},studio:{on:false,pg:null,edit:0,q:'',n:30,taps:0,t0:0,msg:'',confirm:0,draft:null,exp:'',sn:'',si:''},uc:{},lo:{},fv:{q:'',sort:'use',cat:null,n:15},rv:{cat:null,n:15},nt:N.map(n=>({...n})),opens:0,mode:'login',admin:false};
export {S as services,GEN as gen,NCUR as ncur,N as notifications,freshAdd,st as initialState};

export const label='USA \u00b7 $';
export const strings={"en":{"ui":{"f_near":"Under 2 mi","r4s":"San Francisco, CA","km":"mi"}},"fr":{"ui":{"f_near":"Moins de 2 mi","r4s":"San Francisco, CA","km":"mi"}},"ar":{"ui":{"f_near":"أقل من 2 ميل","r4s":"سان فرانسيسكو، كاليفورنيا","km":"ميل"}}};

// Market values that the single-file prototype injected at boot (@@Pn@@ markers)
export const defHrs='6:00 AM - 11:00 PM';
export const priceChips=['$','$$','$$$','$$$$'];
export const demoEmail='alex.morgan@example.com';
export const devHere='San Francisco', devOther='New York';
