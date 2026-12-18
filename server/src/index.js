import 'dotenv/config';
import express from 'express';
import {createServer} from 'node:http';
import {WebSocketServer,WebSocket} from 'ws';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname=path.dirname(fileURLToPath(import.meta.url));
const PORT=Number(process.env.PORT||4000);
const HOST=process.env.HOST||'0.0.0.0';
const JWT_SECRET=process.env.JWT_SECRET||'';
if(JWT_SECRET.length<32) throw new Error('JWT_SECRET must contain at least 32 characters. Copy .env.example to .env and set a strong secret.');

const adapter=new JSONFile(path.join(__dirname,'../data/db.json'));
const db=new Low(adapter,{users:[],reviews:[],follows:[],notifications:[],blocks:[],reports:[],reviewReplies:[],reviewLikes:[],conversations:[],messages:[]});
await db.read();
db.data ||= {users:[],reviews:[]};
db.data.reviews ||= [];
db.data.follows ||= [];
db.data.notifications ||= [];
db.data.blocks ||= [];
db.data.reports ||= [];
db.data.reviewReplies ||= [];
db.data.reviewLikes ||= [];
db.data.conversations ||= [];
db.data.messages ||= [];
await db.write();

// Serialize writes so concurrent registrations do not overwrite one another.
let writeQueue=Promise.resolve();
const persist=()=>{writeQueue=writeQueue.then(()=>db.write());return writeQueue;};

const app=express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({origin:process.env.CORS_ORIGIN==='*'?true:(process.env.CORS_ORIGIN||'').split(',').filter(Boolean)}));
app.use(express.json({limit:'32kb'}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false}));

const registerSchema=z.object({
 name:z.string().trim().min(2).max(60),
 email:z.email().max(254),
 password:z.string().min(8).max(72)
});
const loginSchema=z.object({email:z.email().max(254),password:z.string().min(1).max(72)});
const profileSchema=z.object({name:z.string().trim().min(2).max(60)});
const normalizeEmail=email=>email.trim().toLowerCase();
const publicUser=user=>({id:user.id,name:user.name,email:user.email,role:user.role,createdAt:user.createdAt});
const createToken=user=>jwt.sign({sub:user.id,role:user.role},JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d',issuer:'ashkan-cinema-api',audience:'ashkan-cinema-app'});

async function bootstrapAdmin(){
 const email=process.env.BOOTSTRAP_ADMIN_EMAIL;
 const password=process.env.BOOTSTRAP_ADMIN_PASSWORD;
 if(!email||!password)return;
 if(password.length<12)throw new Error('BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters.');
 const normalized=normalizeEmail(email);
 if(db.data.users.some(user=>user.email===normalized))return;
 const passwordHash=await bcrypt.hash(password,12);
 db.data.users.push({id:randomUUID(),name:process.env.BOOTSTRAP_ADMIN_NAME||'Administrator',email:normalized,passwordHash,role:'admin',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
 await persist();
 console.log(`Bootstrap administrator created: ${normalized}`);
}
await bootstrapAdmin();

async function authenticate(req,res,next){
 const header=req.headers.authorization||'';
 const [scheme,token]=header.split(' ');
 if(scheme!=='Bearer'||!token)return res.status(401).json({message:'برای ادامه وارد حساب شو.'});
 try{
  const payload=jwt.verify(token,JWT_SECRET,{issuer:'ashkan-cinema-api',audience:'ashkan-cinema-app'});
  const user=db.data.users.find(item=>item.id===payload.sub);
  if(!user)return res.status(401).json({message:'حساب کاربری پیدا نشد.'});
  req.user=user;next();
 }catch{return res.status(401).json({message:'نشست معتبر نیست؛ دوباره وارد شو.'});}
}
const requireRole=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:'اجازه دسترسی به این بخش را نداری.'});


const tmdbBase='https://api.themoviedb.org/3';
const tmdbImage='https://image.tmdb.org/t/p';
const tmdbFetch=async(pathname,params={})=>{
 const token=process.env.TMDB_READ_ACCESS_TOKEN;
 const apiKey=process.env.TMDB_API_KEY;
 if(!token&&!apiKey)throw Object.assign(new Error('سرویس اطلاعات سینمایی پیکربندی نشده است.'),{status:503});
 const url=new URL(`${tmdbBase}${pathname}`);
 Object.entries(params).forEach(([key,value])=>{if(value!==undefined&&value!==null&&value!=='')url.searchParams.set(key,String(value));});
 if(!token)url.searchParams.set('api_key',apiKey);
 const response=await fetch(url,{headers:token?{Authorization:`Bearer ${token}`,accept:'application/json'}:{accept:'application/json'},signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Object.assign(new Error(response.status===404?'عنوان سینمایی پیدا نشد.':'دریافت اطلاعات از سرویس سینمایی ناموفق بود.'),{status:response.status===404?404:502});
 return response.json();
};
const imageUrl=(path,size='w500')=>path?`${tmdbImage}/${size}${path}`:null;
const publicTmdbMovie=item=>({
 id:String(item.id),title:item.title||item.name||'بدون عنوان',
 originalTitle:item.original_title||item.original_name||'',
 year:Number(String(item.release_date||item.first_air_date||'').slice(0,4))||0,
 rating:Number(item.vote_average||0),voteCount:Number(item.vote_count||0),
 synopsis:item.overview||'',genreIds:item.genre_ids||[],
 posterUrl:imageUrl(item.poster_path),backdropUrl:imageUrl(item.backdrop_path,'w1280'),
 releaseDate:item.release_date||item.first_air_date||null,
 mediaType:item.media_type||'movie'
});
const catalogLimiter=rateLimit({windowMs:60*1000,limit:40,standardHeaders:'draft-8',legacyHeaders:false});
app.get('/api/catalog/search',catalogLimiter,async(req,res,next)=>{
 try{
  const parsed=z.object({query:z.string().trim().min(1).max(100),page:z.coerce.number().int().min(1).max(5).default(1),type:z.enum(['movie','tv','multi']).default('movie')}).safeParse(req.query);
  if(!parsed.success)return res.status(400).json({message:'عبارت جستجو معتبر نیست.'});
  const {query,page,type}=parsed.data;
  const data=await tmdbFetch(`/search/${type}`,{query,page,include_adult:false,language:'fa-IR'});
  res.json({page:data.page,totalPages:Math.min(data.total_pages||0,5),totalResults:data.total_results||0,results:(data.results||[]).filter(x=>x.media_type!=='person').map(publicTmdbMovie)});
 }catch(error){next(error);}
});
app.get('/api/catalog/movie/:id',catalogLimiter,async(req,res,next)=>{
 try{
  const id=z.coerce.number().int().positive().safeParse(req.params.id);
  if(!id.success)return res.status(400).json({message:'شناسه فیلم معتبر نیست.'});
  let data;
  try{data=await tmdbFetch(`/movie/${id.data}`,{language:'fa-IR',append_to_response:'credits,videos,release_dates'});}
  catch(error){if(error.status!==502)throw error;data=await tmdbFetch(`/movie/${id.data}`,{language:'en-US',append_to_response:'credits,videos,release_dates'});}
  const director=(data.credits?.crew||[]).find(x=>x.job==='Director');
  const trailer=(data.videos?.results||[]).find(x=>x.site==='YouTube'&&x.type==='Trailer'&&x.official)|| (data.videos?.results||[]).find(x=>x.site==='YouTube'&&x.type==='Trailer');
  const cast=(data.credits?.cast||[]).slice(0,12).map(x=>({name:x.name,role:x.character,profileUrl:imageUrl(x.profile_path,'w185')}));
  const crew=(data.credits?.crew||[]).filter(x=>['Writer','Screenplay','Director of Photography','Original Music Composer'].includes(x.job)).slice(0,12).map(x=>({name:x.name,job:x.job}));
  const usRelease=(data.release_dates?.results||[]).find(x=>x.iso_3166_1==='US');
  const certification=usRelease?.release_dates?.find(x=>x.certification)?.certification||'';
  res.json({id:String(data.id),title:data.title,originalTitle:data.original_title,overview:data.overview||'',releaseDate:data.release_date||null,runtime:data.runtime||null,rating:Number(data.vote_average||0),voteCount:Number(data.vote_count||0),genres:(data.genres||[]).map(x=>x.name),countries:(data.production_countries||[]).map(x=>x.name),languages:(data.spoken_languages||[]).map(x=>x.english_name||x.name),posterUrl:imageUrl(data.poster_path),backdropUrl:imageUrl(data.backdrop_path,'w1280'),director:director?.name||null,cast,crew,productionCompanies:(data.production_companies||[]).map(x=>x.name),certification,trailerKey:trailer?.key||null});
 }catch(error){next(error);}
});

app.get('/api/health',(_req,res)=>res.json({status:'ok',service:'ashkan-cinema-api',time:new Date().toISOString()}));

app.post('/api/auth/register',async(req,res,next)=>{
 try{
  const parsed=registerSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:parsed.error.issues[0]?.message||'اطلاعات ثبت‌نام معتبر نیست.'});
  const {name,email,password}=parsed.data;
  const normalized=normalizeEmail(email);
  if(db.data.users.some(user=>user.email===normalized))return res.status(409).json({message:'این ایمیل قبلاً ثبت شده است.'});
  const passwordHash=await bcrypt.hash(password,12);
  const user={id:randomUUID(),name,email:normalized,passwordHash,role:'user',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
  db.data.users.push(user);await persist();
  res.status(201).json({token:createToken(user),user:publicUser(user)});
 }catch(error){next(error);}
});

app.post('/api/auth/login',async(req,res,next)=>{
 try{
  const parsed=loginSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'ایمیل و رمز عبور معتبر وارد کن.'});
  const user=db.data.users.find(item=>item.email===normalizeEmail(parsed.data.email));
  if(!user||!(await bcrypt.compare(parsed.data.password,user.passwordHash)))return res.status(401).json({message:'ایمیل یا رمز عبور اشتباه است.'});
  res.json({token:createToken(user),user:publicUser(user)});
 }catch(error){next(error);}
});

app.get('/api/auth/me',authenticate,(req,res)=>res.json({user:publicUser(req.user)}));
app.patch('/api/auth/profile',authenticate,async(req,res,next)=>{
 try{
  const parsed=profileSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'نام باید حداقل دو نویسه باشد.'});
  req.user.name=parsed.data.name;req.user.updatedAt=new Date().toISOString();
  await persist();
  res.json({user:publicUser(req.user)});
 }catch(error){next(error);}
});

app.get('/api/admin/users',authenticate,requireRole('admin'),(_req,res)=>{
 res.json({users:db.data.users.map(publicUser),total:db.data.users.length});
});
app.patch('/api/admin/users/:id/role',authenticate,requireRole('admin'),async(req,res,next)=>{
 try{
  const parsed=z.object({role:z.enum(['user','editor','admin'])}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'نقش انتخاب‌شده معتبر نیست.'});
  const target=db.data.users.find(user=>user.id===req.params.id);
  if(!target)return res.status(404).json({message:'کاربر پیدا نشد.'});
  if(target.id===req.user.id&&parsed.data.role!=='admin')return res.status(400).json({message:'نقش حساب مدیر فعلی را نمی‌توان از این مسیر تغییر داد.'});
  target.role=parsed.data.role;target.updatedAt=new Date().toISOString();await persist();
  res.json({user:publicUser(target)});
 }catch(error){next(error);}
});


const reviewSchema=z.object({
 contentType:z.enum(['movie','series']),
 contentId:z.string().trim().min(1).max(120),
 rating:z.number().int().min(1).max(10),
 comment:z.string().trim().min(3).max(1200)
});
const reviewUpdateSchema=z.object({
 rating:z.number().int().min(1).max(10),
 comment:z.string().trim().min(3).max(1200)
});
const reviewSummary=items=>({
 average:items.length?Number((items.reduce((sum,item)=>sum+item.rating,0)/items.length).toFixed(1)):0,
 count:items.length
});
const publicReview=review=>({
 id:review.id,contentType:review.contentType,contentId:review.contentId,
 rating:review.rating,comment:review.comment,createdAt:review.createdAt,
 updatedAt:review.updatedAt,user:{id:review.userId,name:review.userName}
});
const isBlocked=(a,b)=>db.data.blocks.some(item=>(item.blockerId===a&&item.blockedId===b)||(item.blockerId===b&&item.blockedId===a));
const notify=(userId,type,actorId,message,entityId=null)=>{
 if(!userId||userId===actorId)return;
 db.data.notifications.unshift({id:randomUUID(),userId,type,actorId,message,entityId,read:false,createdAt:new Date().toISOString()});
};
const publicNotification=item=>({...item,actor:(db.data.users.find(user=>user.id===item.actorId)?(()=>{const u=db.data.users.find(user=>user.id===item.actorId);return {id:u.id,name:u.name};})():null)});

app.get('/api/reviews', (req,res)=>{
 const contentType=req.query.contentType;
 const contentId=String(req.query.contentId||'').trim();
 if(!['movie','series'].includes(contentType)||!contentId)return res.status(400).json({message:'شناسه اثر معتبر نیست.'});
 const items=db.data.reviews.filter(item=>item.contentType===contentType&&item.contentId===contentId)
  .sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
 res.json({reviews:items.map(publicReview),summary:reviewSummary(items)});
});
app.post('/api/reviews',authenticate,async(req,res,next)=>{
 try{
  const parsed=reviewSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'امتیاز و متن نظر را بررسی کن.'});
  const data=parsed.data;
  const existing=db.data.reviews.find(item=>item.userId===req.user.id&&item.contentType===data.contentType&&item.contentId===data.contentId);
  if(existing)return res.status(409).json({message:'برای این اثر قبلاً نظر ثبت کرده‌ای؛ نظر قبلی را ویرایش کن.'});
  const now=new Date().toISOString();
  const review={id:randomUUID(),...data,userId:req.user.id,userName:req.user.name,createdAt:now,updatedAt:now};
  db.data.reviews.push(review);await persist();
  res.status(201).json({review:publicReview(review)});
 }catch(error){next(error);}
});
app.patch('/api/reviews/:id',authenticate,async(req,res,next)=>{
 try{
  const parsed=reviewUpdateSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'امتیاز باید بین ۱ تا ۱۰ و متن نظر معتبر باشد.'});
  const review=db.data.reviews.find(item=>item.id===req.params.id);
  if(!review)return res.status(404).json({message:'نظر پیدا نشد.'});
  if(review.userId!==req.user.id&&req.user.role!=='admin')return res.status(403).json({message:'فقط نویسنده یا مدیر می‌تواند این نظر را ویرایش کند.'});
  review.rating=parsed.data.rating;review.comment=parsed.data.comment;review.updatedAt=new Date().toISOString();
  if(review.userId===req.user.id)review.userName=req.user.name;
  await persist();res.json({review:publicReview(review)});
 }catch(error){next(error);}
});
app.delete('/api/reviews/:id',authenticate,async(req,res,next)=>{
 try{
  const index=db.data.reviews.findIndex(item=>item.id===req.params.id);
  if(index<0)return res.status(404).json({message:'نظر پیدا نشد.'});
  const review=db.data.reviews[index];
  if(review.userId!==req.user.id&&req.user.role!=='admin')return res.status(403).json({message:'اجازه حذف این نظر را نداری.'});
  db.data.reviews.splice(index,1);await persist();res.json({message:'نظر حذف شد.'});
 }catch(error){next(error);}
});
app.delete('/api/admin/reviews/:id',authenticate,requireRole('admin'),async(req,res,next)=>{
 try{
  const index=db.data.reviews.findIndex(item=>item.id===req.params.id);
  if(index<0)return res.status(404).json({message:'نظر پیدا نشد.'});
  db.data.reviews.splice(index,1);await persist();res.json({message:'نظر توسط مدیر حذف شد.'});
 }catch(error){next(error);}
});
app.get('/api/admin/reviews',authenticate,requireRole('admin'),(req,res)=>{
 const reviews=[...db.data.reviews].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
 res.json({reviews:reviews.map(publicReview),total:reviews.length});
});


// Social graph, community activity, notifications and moderation.
app.get('/api/social/users',authenticate,(req,res)=>{
 const query=String(req.query.q||'').trim().toLowerCase();
 const blocked=new Set(db.data.blocks.filter(x=>x.blockerId===req.user.id||x.blockedId===req.user.id).flatMap(x=>[x.blockerId,x.blockedId]));
 const users=db.data.users.filter(user=>user.id!==req.user.id&&!blocked.has(user.id)&&(!query||user.name.toLowerCase().includes(query)||user.email.includes(query)))
  .slice(0,60).map(user=>({id:user.id,name:user.name,role:user.role,followers:db.data.follows.filter(x=>x.followingId===user.id).length,following:db.data.follows.filter(x=>x.followerId===user.id).length,isFollowing:db.data.follows.some(x=>x.followerId===req.user.id&&x.followingId===user.id)}));
 res.json({users});
});
app.get('/api/social/users/:id',authenticate,(req,res)=>{
 const user=db.data.users.find(x=>x.id===req.params.id);
 if(!user)return res.status(404).json({message:'کاربر پیدا نشد.'});
 if(isBlocked(req.user.id,user.id))return res.status(404).json({message:'این پروفایل در دسترس نیست.'});
 const followers=db.data.follows.filter(x=>x.followingId===user.id).length;
 const following=db.data.follows.filter(x=>x.followerId===user.id).length;
 const reviews=db.data.reviews.filter(x=>x.userId===user.id).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,30);
 res.json({user:{id:user.id,name:user.name,role:user.role,createdAt:user.createdAt,followers,following,isFollowing:db.data.follows.some(x=>x.followerId===req.user.id&&x.followingId===user.id)},activity:reviews.map(publicReview)});
});
app.post('/api/social/follow/:id',authenticate,async(req,res,next)=>{
 try{
  const target=db.data.users.find(x=>x.id===req.params.id);
  if(!target||target.id===req.user.id)return res.status(400).json({message:'امکان دنبال‌کردن این کاربر وجود ندارد.'});
  if(isBlocked(req.user.id,target.id))return res.status(403).json({message:'به‌دلیل مسدودسازی امکان دنبال‌کردن وجود ندارد.'});
  if(db.data.follows.some(x=>x.followerId===req.user.id&&x.followingId===target.id))return res.status(409).json({message:'این کاربر را قبلاً دنبال کرده‌ای.'});
  db.data.follows.push({id:randomUUID(),followerId:req.user.id,followingId:target.id,createdAt:new Date().toISOString()});
  notify(target.id,'follow',req.user.id,`${req.user.name} شما را دنبال کرد.`);
  await persist();res.status(201).json({following:true});
 }catch(error){next(error);}
});
app.delete('/api/social/follow/:id',authenticate,async(req,res,next)=>{
 try{db.data.follows=db.data.follows.filter(x=>!(x.followerId===req.user.id&&x.followingId===req.params.id));await persist();res.json({following:false});}
 catch(error){next(error);}
});
app.get('/api/social/feed',authenticate,(req,res)=>{
 const followed=new Set(db.data.follows.filter(x=>x.followerId===req.user.id).map(x=>x.followingId));
 followed.add(req.user.id);
 const items=db.data.reviews.filter(x=>followed.has(x.userId)&&!isBlocked(req.user.id,x.userId))
  .sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,80);
 res.json({activity:items.map(publicReview)});
});
app.get('/api/notifications',authenticate,(req,res)=>{
 const items=db.data.notifications.filter(x=>x.userId===req.user.id).slice(0,100);
 res.json({notifications:items.map(publicNotification),unread:items.filter(x=>!x.read).length});
});
app.patch('/api/notifications/read-all',authenticate,async(req,res,next)=>{
 try{db.data.notifications.forEach(x=>{if(x.userId===req.user.id)x.read=true;});await persist();res.json({ok:true});}
 catch(error){next(error);}
});
app.post('/api/social/block/:id',authenticate,async(req,res,next)=>{
 try{
  const id=req.params.id;if(id===req.user.id||!db.data.users.some(x=>x.id===id))return res.status(400).json({message:'کاربر انتخاب‌شده معتبر نیست.'});
  if(!db.data.blocks.some(x=>x.blockerId===req.user.id&&x.blockedId===id))db.data.blocks.push({id:randomUUID(),blockerId:req.user.id,blockedId:id,createdAt:new Date().toISOString()});
  db.data.follows=db.data.follows.filter(x=>!((x.followerId===req.user.id&&x.followingId===id)||(x.followerId===id&&x.followingId===req.user.id)));
  await persist();res.json({blocked:true});
 }catch(error){next(error);}
});
app.delete('/api/social/block/:id',authenticate,async(req,res,next)=>{
 try{db.data.blocks=db.data.blocks.filter(x=>!(x.blockerId===req.user.id&&x.blockedId===req.params.id));await persist();res.json({blocked:false});}
 catch(error){next(error);}
});
app.post('/api/reports',authenticate,async(req,res,next)=>{
 try{
  const parsed=z.object({targetType:z.enum(['user','review']),targetId:z.string().min(1).max(120),reason:z.enum(['spam','abuse','inappropriate','other']),details:z.string().max(1000).optional()}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'اطلاعات گزارش معتبر نیست.'});
  db.data.reports.push({id:randomUUID(),reporterId:req.user.id,...parsed.data,status:'open',createdAt:new Date().toISOString()});
  await persist();res.status(201).json({message:'گزارش برای بررسی مدیر ثبت شد.'});
 }catch(error){next(error);}
});
app.post('/api/reviews/:id/like',authenticate,async(req,res,next)=>{
 try{
  const review=db.data.reviews.find(x=>x.id===req.params.id);if(!review)return res.status(404).json({message:'نظر پیدا نشد.'});
  if(isBlocked(req.user.id,review.userId))return res.status(403).json({message:'این محتوا در دسترس نیست.'});
  const index=db.data.reviewLikes.findIndex(x=>x.reviewId===review.id&&x.userId===req.user.id);
  let liked;
  if(index>=0){db.data.reviewLikes.splice(index,1);liked=false;}
  else{db.data.reviewLikes.push({id:randomUUID(),reviewId:review.id,userId:req.user.id});liked=true;notify(review.userId,'review_like',req.user.id,`${req.user.name} نظر شما را پسندید.`,review.id);}
  await persist();res.json({liked,count:db.data.reviewLikes.filter(x=>x.reviewId===review.id).length});
 }catch(error){next(error);}
});
app.post('/api/reviews/:id/replies',authenticate,async(req,res,next)=>{
 try{
  const parsed=z.object({comment:z.string().trim().min(1).max(600)}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'متن پاسخ معتبر نیست.'});
  const review=db.data.reviews.find(x=>x.id===req.params.id);if(!review)return res.status(404).json({message:'نظر پیدا نشد.'});
  if(isBlocked(req.user.id,review.userId))return res.status(403).json({message:'این محتوا در دسترس نیست.'});
  const reply={id:randomUUID(),reviewId:review.id,userId:req.user.id,userName:req.user.name,comment:parsed.data.comment,createdAt:new Date().toISOString()};
  db.data.reviewReplies.push(reply);notify(review.userId,'review_reply',req.user.id,`${req.user.name} به نظر شما پاسخ داد.`,review.id);
  await persist();res.status(201).json({reply:{...reply,user:{id:req.user.id,name:req.user.name}}});
 }catch(error){next(error);}
});
app.get('/api/reviews/:id/replies',(req,res)=>{
 const replies=db.data.reviewReplies.filter(x=>x.reviewId===req.params.id).map(x=>({id:x.id,comment:x.comment,createdAt:x.createdAt,user:{id:x.userId,name:x.userName}}));
 res.json({replies});
});
app.get('/api/admin/reports',authenticate,requireRole('admin'),(req,res)=>{
 res.json({reports:db.data.reports.filter(x=>x.status==='open').map(x=>({...x,reporter:publicUser(db.data.users.find(u=>u.id===x.reporterId)||{id:'',name:'حذف‌شده',email:'',role:'user',createdAt:''})}))});
});
app.patch('/api/admin/reports/:id',authenticate,requireRole('admin'),async(req,res,next)=>{
 try{const parsed=z.object({status:z.enum(['reviewed','dismissed'])}).safeParse(req.body);if(!parsed.success)return res.status(400).json({message:'وضعیت نامعتبر است.'});const report=db.data.reports.find(x=>x.id===req.params.id);if(!report)return res.status(404).json({message:'گزارش پیدا نشد.'});report.status=parsed.data.status;await persist();res.json({report});}
 catch(error){next(error);}
});


// Authenticated WebSocket connections for live message delivery.
const socketClients=new Map();
const broadcastToUser=(userId,payload)=>{
 const clients=socketClients.get(userId);
 if(!clients)return;
 const data=JSON.stringify(payload);
 for(const client of clients){if(client.readyState===WebSocket.OPEN)client.send(data);}
};
// Private one-to-one text messaging.
const conversationFor=(a,b)=>db.data.conversations.find(item=>item.participants.includes(a)&&item.participants.includes(b)&&item.participants.length===2);
const canMessage=(a,b)=>a!==b&&!isBlocked(a,b)&&db.data.users.some(user=>user.id===b);
const publicMessage=message=>({id:message.id,conversationId:message.conversationId,senderId:message.senderId,recipientId:message.recipientId,body:message.body,createdAt:message.createdAt,readAt:message.readAt});
app.get('/api/messages/conversations',authenticate,(req,res)=>{
 const conversations=db.data.conversations.filter(item=>item.participants.includes(req.user.id)).map(item=>{
  const otherId=item.participants.find(id=>id!==req.user.id),other=db.data.users.find(user=>user.id===otherId);
  const messages=db.data.messages.filter(message=>message.conversationId===item.id);
  const lastMessage=messages[messages.length-1]||null;
  const unread=messages.filter(message=>message.recipientId===req.user.id&&!message.readAt).length;
  return {id:item.id,updatedAt:item.updatedAt,participant:other?{id:other.id,name:other.name}:null,lastMessage:lastMessage?publicMessage(lastMessage):null,unread};
 }).filter(item=>item.participant&&!isBlocked(req.user.id,item.participant.id)).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
 res.json({conversations,totalUnread:conversations.reduce((sum,item)=>sum+item.unread,0)});
});
app.post('/api/messages/conversations/:userId',authenticate,async(req,res,next)=>{
 try{
  const targetId=req.params.userId;
  if(!canMessage(req.user.id,targetId))return res.status(403).json({message:'امکان شروع گفتگو با این کاربر وجود ندارد.'});
  let conversation=conversationFor(req.user.id,targetId);
  if(!conversation){const now=new Date().toISOString();conversation={id:randomUUID(),participants:[req.user.id,targetId].sort(),createdAt:now,updatedAt:now};db.data.conversations.push(conversation);await persist();}
  res.json({conversation:{id:conversation.id,participant:{id:targetId,name:db.data.users.find(user=>user.id===targetId).name}}});
 }catch(error){next(error);}
});
app.get('/api/messages/conversations/:id',authenticate,(req,res)=>{
 const conversation=db.data.conversations.find(item=>item.id===req.params.id&&item.participants.includes(req.user.id));
 if(!conversation)return res.status(404).json({message:'گفتگو پیدا نشد.'});
 const otherId=conversation.participants.find(id=>id!==req.user.id);
 if(isBlocked(req.user.id,otherId))return res.status(403).json({message:'این گفتگو در دسترس نیست.'});
 const messages=db.data.messages.filter(item=>item.conversationId===conversation.id).slice(-200).map(publicMessage);
 const participant=db.data.users.find(x=>x.id===otherId);
 res.json({messages,participant:participant?{id:participant.id,name:participant.name}:null});
});
app.post('/api/messages/conversations/:id',authenticate,async(req,res,next)=>{
 try{
  const parsed=z.object({body:z.string().trim().min(1).max(2000)}).safeParse(req.body);
  if(!parsed.success)return res.status(400).json({message:'متن پیام باید بین ۱ تا ۲۰۰۰ نویسه باشد.'});
  const conversation=db.data.conversations.find(item=>item.id===req.params.id&&item.participants.includes(req.user.id));
  if(!conversation)return res.status(404).json({message:'گفتگو پیدا نشد.'});
  const recipientId=conversation.participants.find(id=>id!==req.user.id);
  if(!canMessage(req.user.id,recipientId))return res.status(403).json({message:'ارسال پیام به این کاربر ممکن نیست.'});
  const now=new Date().toISOString(),message={id:randomUUID(),conversationId:conversation.id,senderId:req.user.id,recipientId,body:parsed.data.body,createdAt:now,readAt:null};
  db.data.messages.push(message);conversation.updatedAt=now;
  notify(recipientId,'new_message',req.user.id,`${req.user.name} برای شما پیام فرستاد.`,conversation.id);
  await persist();broadcastToUser(recipientId,{type:'message:new',message:publicMessage(message)});res.status(201).json({message:publicMessage(message)});
 }catch(error){next(error);}
});
app.patch('/api/messages/conversations/:id/read',authenticate,async(req,res,next)=>{
 try{
  const conversation=db.data.conversations.find(item=>item.id===req.params.id&&item.participants.includes(req.user.id));
  if(!conversation)return res.status(404).json({message:'گفتگو پیدا نشد.'});
  const now=new Date().toISOString();
  db.data.messages.forEach(message=>{if(message.conversationId===conversation.id&&message.recipientId===req.user.id&&!message.readAt)message.readAt=now;});
  await persist();
  const senderIds=new Set(db.data.messages.filter(message=>message.conversationId===conversation.id&&message.senderId!==req.user.id).map(message=>message.senderId));
  for(const senderId of senderIds)broadcastToUser(senderId,{type:'message:read',conversationId:conversation.id,readerId:req.user.id,readAt:now});
  res.json({ok:true});
 }catch(error){next(error);}
});

app.use((error,_req,res,_next)=>{
 console.error(error);
 res.status(error.status||500).json({message:error.status?error.message:'خطای داخلی سرور رخ داد.'});
});
const httpServer=createServer(app);
const wsServer=new WebSocketServer({noServer:true,maxPayload:16*1024});
httpServer.on('upgrade',(request,socket,head)=>{
 try{
  const url=new URL(request.url||'/',`http://${request.headers.host||'localhost'}`);
  if(url.pathname!=='/ws'){socket.destroy();return;}
  const token=url.searchParams.get('token');
  if(!token){socket.destroy();return;}
  const payload=jwt.verify(token,JWT_SECRET,{issuer:'ashkan-cinema-api',audience:'ashkan-cinema-app'});
  const user=db.data.users.find(item=>item.id===payload.sub);
  if(!user){socket.destroy();return;}
  wsServer.handleUpgrade(request,socket,head,ws=>{
   ws.userId=user.id;
   if(!socketClients.has(user.id))socketClients.set(user.id,new Set());
   socketClients.get(user.id).add(ws);
   ws.on('close',()=>{const clients=socketClients.get(user.id);clients?.delete(ws);if(clients?.size===0)socketClients.delete(user.id);});
   wsServer.emit('connection',ws,request);
  });
 }catch{socket.destroy();}
});
httpServer.listen(PORT,HOST,()=>console.log(`Ashkan Cinema API listening on http://${HOST}:${PORT} (WebSocket /ws)`));
