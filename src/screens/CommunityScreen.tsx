import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {colors} from '../theme/colors';
import {useUser} from '../store/user';
import {socialApi,type Notification,type SocialUser} from '../services/socialApi';
import type {Review} from '../services/reviewsApi';
import {messagesApi} from '../services/messagesApi';

export function CommunityScreen({navigation}:any){
 const token=useUser(s=>s.token),user=useUser(s=>s.user);
 const [people,setPeople]=useState<SocialUser[]>([]),[feed,setFeed]=useState<Review[]>([]),[notifications,setNotifications]=useState<Notification[]>([]);
 const [query,setQuery]=useState(''),[loading,setLoading]=useState(true),[unread,setUnread]=useState(0);
 const [busy,setBusy]=useState<string|null>(null);
 const load=useCallback(async()=>{
  if(!token)return;setLoading(true);
  try{const [u,f,n]=await Promise.all([socialApi.users(token,query),socialApi.feed(token),socialApi.notifications(token)]);setPeople(u.users);setFeed(f.activity);setNotifications(n.notifications.slice(0,4));setUnread(n.unread);}
  catch(e){Alert.alert('خطا در دریافت جامعه',e instanceof Error?e.message:'ارتباط با سرور برقرار نشد.');}
  finally{setLoading(false);}
 },[token,query]);
 useEffect(()=>{load();},[load]);
 const startChat=async(person:SocialUser)=>{try{const result=await messagesApi.open(token!,person.id);navigation.navigate('Chat',{conversationId:result.conversation.id,title:person.name});}catch(e){Alert.alert('خطا',e instanceof Error?e.message:'شروع گفتگو ممکن نیست.');}};
 const toggleFollow=async(person:SocialUser)=>{
  if(!token)return;setBusy(person.id);
  try{if(person.isFollowing)await socialApi.unfollow(token,person.id);else await socialApi.follow(token,person.id);await load();}
  catch(e){Alert.alert('خطا',e instanceof Error?e.message:'عملیات انجام نشد.');}
  finally{setBusy(null);}
 };
 const markRead=async()=>{if(!token)return;try{await socialApi.readAll(token);setUnread(0);setNotifications(items=>items.map(x=>({...x,read:true})));}catch{}};
 const report=(id:string,type:'user'|'review')=>Alert.alert('گزارش تخلف','دلیل گزارش را انتخاب کن.',[
  {text:'هرزنامه',onPress:()=>sendReport(id,type,'spam')},{text:'رفتار توهین‌آمیز',onPress:()=>sendReport(id,type,'abuse')},{text:'محتوای نامناسب',onPress:()=>sendReport(id,type,'inappropriate')},{text:'انصراف',style:'cancel'}
 ]);
 const sendReport=async(id:string,type:'user'|'review',reason:'spam'|'abuse'|'inappropriate')=>{try{await socialApi.report(token!,{targetType:type,targetId:id,reason});Alert.alert('ثبت شد','گزارش برای بررسی مدیر ارسال شد.');}catch(e){Alert.alert('خطا',e instanceof Error?e.message:'گزارش ارسال نشد.');}};
 const block=(id:string)=>Alert.alert('مسدودسازی کاربر','با مسدودسازی، ارتباط دوطرفه دنبال‌کردن قطع می‌شود.',[{text:'انصراف',style:'cancel'},{text:'مسدود کن',style:'destructive',onPress:async()=>{try{await socialApi.block(token!,id);await load();}catch(e){Alert.alert('خطا',e instanceof Error?e.message:'مسدودسازی انجام نشد.');}}}]);
 if(!user)return <View style={s.center}><Text style={s.empty}>برای ورود به جامعه سینمایی ابتدا وارد حساب کاربری شو.</Text></View>;
 return <ScrollView style={s.root} contentContainerStyle={s.content}>
  <View style={s.top}><View><Text style={s.eyebrow}>ASHKAN CINEMA COMMUNITY</Text><Text style={s.title}>جامعه سینمایی</Text></View><Pressable onPress={markRead} style={s.notice}><Text style={s.noticeText}>♢ {unread}</Text></Pressable></View>
  <Text style={s.section}>اعلان‌های اخیر</Text>
  {notifications.length===0?<Text style={s.muted}>اعلان تازه‌ای نداری.</Text>:notifications.map(n=><View key={n.id} style={s.noticeItem}><Text style={s.noticeMessage}>{n.message}</Text><Text style={s.mutedSmall}>{new Date(n.createdAt).toLocaleDateString('fa-IR')}</Text></View>)}
  <Text style={s.section}>پیدا کردن سینمادوستان</Text>
  <TextInput value={query} onChangeText={setQuery} placeholder="جستجوی نام کاربران..." placeholderTextColor={colors.muted} style={s.search}/>
  {loading?<ActivityIndicator color={colors.accent} style={{margin:20}}/>:people.length===0?<Text style={s.muted}>کاربری پیدا نشد.</Text>:people.map(person=><View key={person.id} style={s.person}>
   <Pressable style={s.personInfo} onPress={()=>navigation.navigate('PublicProfile',{userId:person.id})}><View style={s.avatar}><Text style={s.avatarText}>{person.name[0]}</Text></View><View style={{flex:1}}><Text style={s.personName}>{person.name}</Text><Text style={s.mutedSmall}>{person.followers} دنبال‌کننده • {person.following} دنبال‌شونده</Text></View></Pressable>
   <Pressable disabled={busy===person.id} onPress={()=>toggleFollow(person)} style={[s.follow,person.isFollowing&&s.following]}><Text style={[s.followText,person.isFollowing&&s.followingText]}>{busy===person.id?'…':person.isFollowing?'دنبال می‌کنی':'دنبال کردن'}</Text></Pressable>
   <Pressable onPress={()=>startChat(person)} style={s.more}><Text style={s.moreText}>✉</Text></Pressable>
   <Pressable onPress={()=>report(person.id,'user')} style={s.more}><Text style={s.moreText}>⋯</Text></Pressable>
   <Pressable onPress={()=>block(person.id)} style={s.more}><Text style={s.blockText}>×</Text></Pressable>
  </View>)}
  <Text style={s.section}>فعالیت دنبال‌شوندگان</Text>
  {feed.length===0?<Text style={s.muted}>هنوز فعالیتی وجود ندارد. کاربران موردعلاقه‌ات را دنبال کن.</Text>:feed.map(item=><View key={item.id} style={s.activity}><View style={s.activityTop}><Text style={s.personName}>{item.user.name}</Text><Text style={s.rating}>★ {item.rating}/10</Text></View><Text style={s.mutedSmall}>{item.contentType==='movie'?'فیلم':'سریال'} • {item.contentId}</Text><Text style={s.comment}>{item.comment}</Text><Pressable onPress={()=>report(item.id,'review')}><Text style={s.reportText}>گزارش نظر</Text></Pressable></View>)}
  <Text style={s.footer}>با احترام به دیگران، یک جامعه امن و دوست‌داشتنی بسازیم.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},content:{padding:18,paddingBottom:40},center:{flex:1,backgroundColor:colors.background,alignItems:'center',justifyContent:'center',padding:24},top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{color:colors.accent,fontSize:9,fontWeight:'900',letterSpacing:1.1},title:{color:colors.text,fontSize:23,fontWeight:'900',marginTop:6},notice:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:12,padding:11},noticeText:{color:colors.accent,fontWeight:'900'},section:{color:colors.text,fontSize:16,fontWeight:'900',marginTop:24,marginBottom:11},muted:{color:colors.muted,fontSize:11,lineHeight:20},mutedSmall:{color:colors.muted,fontSize:9,marginTop:4},noticeItem:{padding:12,borderRadius:10,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,marginBottom:7},noticeMessage:{color:colors.text,fontSize:11},search:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:11,padding:12,color:colors.text,textAlign:'right',fontSize:12,marginBottom:10},person:{flexDirection:'row',alignItems:'center',gap:7,padding:10,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:12,marginBottom:8},personInfo:{flex:1,flexDirection:'row',alignItems:'center',gap:9},avatar:{width:38,height:38,borderRadius:13,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},avatarText:{color:colors.accent,fontWeight:'900',fontSize:16},personName:{color:colors.text,fontSize:11,fontWeight:'800'},follow:{backgroundColor:colors.accent,borderRadius:8,paddingHorizontal:10,paddingVertical:8},followText:{color:'#17120A',fontSize:9,fontWeight:'900'},following:{backgroundColor:colors.surfaceRaised,borderWidth:1,borderColor:colors.border},followingText:{color:colors.text},more:{paddingHorizontal:5,paddingVertical:4},moreText:{color:colors.muted,fontSize:17},blockText:{color:'#E58B91',fontSize:17},activity:{padding:13,backgroundColor:colors.surface,borderRadius:12,borderWidth:1,borderColor:colors.border,marginBottom:9},activityTop:{flexDirection:'row',justifyContent:'space-between'},rating:{color:colors.accent,fontSize:10,fontWeight:'900'},comment:{color:'#D0CED8',fontSize:12,lineHeight:21,marginTop:9},reportText:{color:colors.muted,fontSize:9,marginTop:10},empty:{color:colors.muted,fontSize:12,textAlign:'center'},footer:{color:colors.muted,fontSize:10,textAlign:'center',marginTop:25}
});
