const AU_KM = 149597870.7;
const DAY_MS = 86400000;
const PLANETS = [
  {slug:"mercury",name:"Mercury",type:"planet",order:1,horizonsId:"199",radiusKm:2439.7,massKg:3.3011e23,gravity:3.7,dayHours:1407.6,yearDays:87.969,moons:0,albedo:0.142,description:"The smallest planet and the closest planet to the Sun.",color:"#9b9186",elements:[0.38709927,0.00000037,0.20563593,0.00001906,7.00497902,-0.00594749,252.25032350,149472.67411175,77.45779628,0.16047689,48.33076593,-0.12534081]},
  {slug:"venus",name:"Venus",type:"planet",order:2,horizonsId:"299",radiusKm:6051.8,massKg:4.8675e24,gravity:8.87,dayHours:5832.5,yearDays:224.701,moons:0,albedo:0.689,description:"A rocky planet with a dense carbon-dioxide atmosphere and extreme surface temperatures.",color:"#d8a66a",elements:[0.72333566,0.00000390,0.00677672,-0.00004107,3.39467605,-0.00078890,181.97909950,58517.81538729,131.60246718,0.00268329,76.67984255,-0.27769418]},
  {slug:"earth",name:"Earth",type:"planet",order:3,horizonsId:"399",radiusKm:6371.0,massKg:5.97237e24,gravity:9.80665,dayHours:23.9345,yearDays:365.256,moons:1,albedo:0.306,description:"Our home planet; the only world currently known to support life.",color:"#4d8fe8",elements:[1.00000261,0.00000562,0.01671123,-0.00004392,-0.00001531,-0.01294668,100.46457166,35999.37244981,102.93768193,0.32327364,0,-0.0]},
  {slug:"mars",name:"Mars",type:"planet",order:4,horizonsId:"499",radiusKm:3389.5,massKg:6.4171e23,gravity:3.721,dayHours:24.623,yearDays:686.98,moons:2,albedo:0.25,description:"A cold, dusty rocky world with the largest volcano known in the Solar System.",color:"#c96b4b",elements:[1.52371034,0.00001847,0.09339410,0.00007882,1.84969142,-0.00813131,-4.55343205,19140.30268499,-23.94362959,0.44441088,49.55953891,-0.29257343]},
  {slug:"jupiter",name:"Jupiter",type:"planet",order:5,horizonsId:"599",radiusKm:69911,massKg:1.8982e27,gravity:24.79,dayHours:9.925,yearDays:4332.59,moons:95,albedo:0.538,description:"The largest planet, a gas giant with a vast system of moons.",color:"#c99a72",elements:[5.20288700,-0.00011607,0.04838624,-0.00013253,1.30439695,-0.00183714,34.39644051,3034.74612775,14.72847983,0.21252668,100.47390909,0.20469106]},
  {slug:"saturn",name:"Saturn",type:"planet",order:6,horizonsId:"699",radiusKm:58232,massKg:5.6834e26,gravity:10.44,dayHours:10.656,yearDays:10759.22,moons:146,albedo:0.499,description:"A gas giant famous for its extensive rings made mostly of ice particles.",color:"#d9bd82",elements:[9.53667594,-0.00125060,0.05386179,-0.00050991,2.48599187,0.00193609,49.95424423,1222.49362201,92.59887831,-0.41897216,113.66242448,-0.28867794]},
  {slug:"uranus",name:"Uranus",type:"planet",order:7,horizonsId:"799",radiusKm:25362,massKg:8.6810e25,gravity:8.87,dayHours:17.24,yearDays:30688.5,moons:28,albedo:0.488,description:"An ice giant with an extreme axial tilt and a blue-green atmosphere.",color:"#80c9d4",elements:[19.18916464,-0.00196176,0.04725744,-0.00004397,0.77263783,-0.00242939,313.23810451,428.48202785,170.95427630,0.40805281,74.01692503,0.04240589]},
  {slug:"neptune",name:"Neptune",type:"planet",order:8,horizonsId:"899",radiusKm:24622,massKg:1.02413e26,gravity:11.15,dayHours:16.11,yearDays:60182,moons:16,albedo:0.442,description:"A distant ice giant with very fast winds and a deep blue appearance.",color:"#4169c9",elements:[30.06992276,0.00026291,0.00859048,0.00005105,1.77004347,0.00035372,-55.12002969,218.45945325,44.96476227,-0.32241464,131.78422574,-0.00508664]}
];

const rad = d => d * Math.PI / 180;
const norm = d => ((d % 360) + 360) % 360;
function julianDay(date) { return date.getTime() / DAY_MS + 2440587.5; }
function keplerPosition(p, date) {
  const e = p.elements;
  const T = (julianDay(date) - 2451545.0) / 36525;
  const a = e[0] + e[1] * T, ecc = e[2] + e[3] * T;
  const inc = e[4] + e[5] * T, L = e[6] + e[7] * T;
  const peri = e[8] + e[9] * T, node = e[10] + e[11] * T;
  const omega = peri - node;
  const M = rad(norm(L - peri));
  let E = M;
  for (let i = 0; i < 12; i++) {
    const delta = (E - ecc * Math.sin(E) - M) / (1 - ecc * Math.cos(E));
    E -= delta;
    if (Math.abs(delta) < 1e-12) break;
  }
  const xp = a * (Math.cos(E) - ecc);
  const yp = a * Math.sqrt(1 - ecc * ecc) * Math.sin(E);
  const w = rad(omega), O = rad(node), I = rad(inc);
  const x = (Math.cos(w)*Math.cos(O)-Math.sin(w)*Math.sin(O)*Math.cos(I))*xp + (-Math.sin(w)*Math.cos(O)-Math.cos(w)*Math.sin(O)*Math.cos(I))*yp;
  const y = (Math.cos(w)*Math.sin(O)+Math.sin(w)*Math.cos(O)*Math.cos(I))*xp + (-Math.sin(w)*Math.sin(O)+Math.cos(w)*Math.cos(O)*Math.cos(I))*yp;
  const z = Math.sin(w)*Math.sin(I)*xp + Math.cos(w)*Math.sin(I)*yp;
  return {xAu:x,yAu:y,zAu:z,distanceAu:Math.hypot(x,y,z)};
}
function validDate(value, fallback) {
  if (!value) return fallback;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw Object.assign(new Error("Invalid date. Use YYYY-MM-DD or an ISO date."), {status:400});
  return d;
}
function send(res, status, body) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Methods","GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.statusCode = status;
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control", status < 400 ? "public, s-maxage=300, stale-while-revalidate=600" : "no-store");
  if (status === 204 || res.__head) res.end();
  else res.end(JSON.stringify(body));
}
async function fetchJson(url, timeoutMs=11000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url,{signal:controller.signal,headers:{"Accept":"application/json","User-Agent":"Trove-Solar-System-API/1.0"}});
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error("Upstream provider returned HTTP " + response.status),{status:502,upstreamStatus:response.status});
    if (data && data.error) throw Object.assign(new Error(String(data.error)),{status:502});
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw Object.assign(new Error("JPL request timed out. Try again shortly."),{status:504});
    throw err;
  } finally { clearTimeout(timer); }
}
function apiError(err) {
  const status = Number(err.status) || 500;
  return {ok:false,error:{code:status===400?"BAD_REQUEST":status===404?"NOT_FOUND":status===504?"UPSTREAM_TIMEOUT":"UPSTREAM_ERROR",message:status>=500?"The astronomy data provider is temporarily unavailable. Please retry.":err.message}};
}
async function route(req,res) {
  if (req.method === "OPTIONS") return send(res,204,{});
  res.__head = req.method === "HEAD";
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow","GET, HEAD");
    return send(res,405,{ok:false,error:{code:"METHOD_NOT_ALLOWED",message:"Only GET is supported."}});
  }
  const url = new URL(req.url,"https://api.trove.local");
  const routedPath = url.searchParams.get("path");
  const path = routedPath ? "/api/" + routedPath.split("/").filter(Boolean).join("/") : (url.pathname.endsWith("/") ? url.pathname.slice(0,-1) : url.pathname);
  if (path === "/api" || path === "/api/health" || path === "/health") {
    return send(res,200,{ok:true,service:"Trove Solar System API",version:"1.0.0",status:"healthy",providers:["NASA/JPL Horizons","NASA/JPL Small-Body Database"],positionModel:"JPL Keplerian approximate elements (1800-2050)",timestamp:new Date().toISOString()});
  }
  if (path === "/api/bodies") {
    return send(res,200,{ok:true,count:PLANETS.length,bodies:PLANETS.map(({elements,...p})=>p),source:"Curated reference dataset; physical values are approximate reference values."});
  }
  if (path === "/api/bodies/detail") {
    const slug = (url.searchParams.get("slug") || "").toLowerCase();
    const p = PLANETS.find(x=>x.slug===slug || x.horizonsId===slug);
    if (!p) return send(res,404,{ok:false,error:{code:"BODY_NOT_FOUND",message:"Planet not found. Use one of: "+PLANETS.map(x=>x.slug).join(", ")}});
    const {elements,...body} = p;
    return send(res,200,{ok:true,body,source:"Curated reference dataset"});
  }
  if (path === "/api/positions") {
    const date = validDate(url.searchParams.get("date"),new Date());
    const year = date.getUTCFullYear();
    if (year < 1800 || year > 2050) throw Object.assign(new Error("Approximate position model is valid for dates from 1800 through 2050. Use /api/ephemeris for JPL Horizons data outside this range."),{status:400});
    const positions = PLANETS.map(p=>({slug:p.slug,name:p.name,...keplerPosition(p,date),model:"JPL Keplerian approximate elements",referenceFrame:"J2000 ecliptic",date:date.toISOString()}));
    return send(res,200,{ok:true,date:date.toISOString(),units:{position:"AU",distance:"AU",distanceKm:"km"},accuracyNote:"Approximate heliocentric positions derived from JPL Keplerian elements. These are not precision ephemerides.",positions:positions.map(p=>({...p,distanceKm:p.distanceAu*AU_KM}))});
  }
  if (path === "/api/ephemeris") {
    const target = url.searchParams.get("target");
    if (!target || !/^[0-9A-Za-z _()+-]{1,40}$/.test(target)) throw Object.assign(new Error("A valid Horizons target is required."),{status:400});
    const start = validDate(url.searchParams.get("start"),new Date());
    const stop = validDate(url.searchParams.get("stop"),new Date(start.getTime()+5*DAY_MS));
    if (stop <= start || stop-start > 31*DAY_MS) throw Object.assign(new Error("stop must be after start and the range cannot exceed 31 days."),{status:400});
    const step = url.searchParams.get("step") || "1 d";
    if (!/^(1|2|3|4|5|6|12|24) h$|^(1|2|3|5|7|10) d$/.test(step)) throw Object.assign(new Error("Unsupported step. Use 1,2,3,4,5,6,12,24 h or 1,2,3,5,7,10 d."),{status:400});
    const q = new URLSearchParams({format:"json",COMMAND:"'"+target+"'",OBJ_DATA:"'YES'",MAKE_EPHEM:"'YES'",EPHEM_TYPE:"'VECTORS'",CENTER:"'500@10'",START_TIME:"'"+start.toISOString().slice(0,10)+"'",STOP_TIME:"'"+stop.toISOString().slice(0,10)+"'",STEP_SIZE:"'"+step+"'",VEC_TABLE:"'2'",OUT_UNITS:"'AU-D'",REF_PLANE:"'ECLIPTIC'",REF_SYSTEM:"'J2000'",CSV_FORMAT:"'YES'"});
    const data = await fetchJson("https://ssd.jpl.nasa.gov/api/horizons.api?"+q.toString(),13000);
    if (data.error) throw Object.assign(new Error(data.error),{status:502});
    return send(res,200,{ok:true,provider:"NASA/JPL Horizons",query:{target,start:start.toISOString(),stop:stop.toISOString(),step,center:"Sun",referencePlane:"ECLIPTIC",referenceSystem:"J2000"},signature:data.signature || null,result:data.result || null,raw:data});
  }
  if (path === "/api/small-bodies/search") {
    const q = (url.searchParams.get("q") || "").trim();
    if (q.length < 2 || q.length > 80) throw Object.assign(new Error("q must contain 2 to 80 characters."),{status:400});
    const params = new URLSearchParams({sstr:q,"phys-par":"true","ca-data":"true"});
    const data = await fetchJson("https://ssd-api.jpl.nasa.gov/sbdb.api?"+params.toString());
    return send(res,200,{ok:true,provider:"NASA/JPL SBDB",query:q,data});
  }
  if (path === "/api/small-bodies/detail") {
    const designation = (url.searchParams.get("designation") || "").trim();
    if (!designation || designation.length > 80) throw Object.assign(new Error("designation is required and must be at most 80 characters."),{status:400});
    const params = new URLSearchParams({des:designation,"phys-par":"true","ca-data":"true","alt-des":"true","cd-epoch":"true"});
    const data = await fetchJson("https://ssd-api.jpl.nasa.gov/sbdb.api?"+params.toString());
    return send(res,200,{ok:true,provider:"NASA/JPL SBDB",designation,data});
  }
  if (path === "/api/small-bodies/query") {
    const rawLimit = Number(url.searchParams.get("limit") || 10);
    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) throw Object.assign(new Error("limit must be an integer from 1 to 50."),{status:400});
    const params = new URLSearchParams({fields:"spkid,full_name,kind,pdes,name,class,neo,pha,moid,epoch,e,a,q,i,om,w,ma,per,ad,H,diameter",sort:"-moid",limit:String(rawLimit)});
    const neo = url.searchParams.get("neo");
    if (neo === "1" || neo === "true") params.set("sb-group","neo");
    const kind = url.searchParams.get("kind");
    if (kind === "asteroid" || kind === "comet") params.set("sb-kind",kind==="asteroid"?"a":"c");
    const data = await fetchJson("https://ssd-api.jpl.nasa.gov/sbdb_query.api?"+params.toString());
    return send(res,200,{ok:true,provider:"NASA/JPL SBDB Query",filters:{neo:neo||null,kind:kind||null,limit:rawLimit},data});
  }
  return send(res,404,{ok:false,error:{code:"NOT_FOUND",message:"Route not found."},availableRoutes:["/api/health","/api/bodies","/api/bodies/detail?slug=mars","/api/positions?date=2026-12-10","/api/ephemeris?target=499&start=2026-12-10&stop=2026-12-15","/api/small-bodies/search?q=Apophis","/api/small-bodies/detail?designation=99942","/api/small-bodies/query?neo=1&limit=10"]});
}
export const config = { maxDuration: 15 };

export default async function handler(req,res) {
  try { await route(req,res); }
  catch (err) { const out=apiError(err); return send(res,out.error.code==="BAD_REQUEST"?400:out.error.code==="UPSTREAM_TIMEOUT"?504:out.error.code==="NOT_FOUND"?404:err.status===502?502:500,out); }
}
