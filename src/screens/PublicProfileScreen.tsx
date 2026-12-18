import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import {colors} from '../theme/colors';
import {useUser} from '../store/user';
import {socialApi} from '../services/socialApi';
import {messagesApi} from '../services/messagesApi';
import type {Review} from '../services/reviewsApi';
export function PublicProfileScreen({route}:any){
 const token=useUser(s=>s.token),id=route.params.userId;
 const [profile,setProfile]=useState<any>(null),[activity,setActivity]=useState<Review[]>([]),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{if(!token)return;setLoading(true);try{const data=await socialApi.profile(token,id);setProfile(data.user);setActivity(data.activity);}catch(e){Alert.alert('خطا',e instanceof Error?e.message:'پروفایل دریافت نشد.');}finally{setLoading(false);}},[token,id]);
 useEffect(()=>{load();},[load]);
 const startChat=async()=>{try{const result=await messagesApi.open(token!,id);navigation.navigate('Chat',{conversationId:result.conversation.id,title:profile.name});}catch(e){Alert.alert('امکان شروع گفتگو نیست',e instanceof Error?e.message:'خطای ارتباط با سرور.');}};
 const follow=async()=>{try{if(profile.isFollowing)await socialApi.unfollow(token!,id);else await socialApi.follow(token!,id);await load();}catch(e){Alert.alert('خطا',e instanceof Error?e.message:'عملیات انجام نشد.');}};
 if(loading)return <View style={s.center}><ActivityIndicator color={colors.accent}/></View>;
 if(!profile)return <View style={s.center}><Text style={s.text}>پروفایل در دسترس نیست.</Text></View>;
 return <ScrollView style={s.root} contentContainerStyle={s.content}>
  <View style={s.hero}><View style={s.avatar}><Text style={s.avatarText}>{profile.name[0]}</Text></View><Text style={s.name}>{profile.name}</Text><Text style={s.role}>{profile.role==='admin'?'مدیر':'عضو اشکان سینما'}</Text>
   <View style={s.stats}><View><Text style={s.statNum}>{profile.followers}</Text><Text style={s.statLabel}>دنبال‌کننده</Text></View><View><Text style={s.statNum}>{profile.following}</Text><Text style={s.statLabel}>دنبال‌شونده</Text></View><View><Text style={s.statNum}>{activity.length}</Text><Text style={s.statLabel}>فعالیت</Text></View></View>
   <View style={{flexDirection:'row',gap:9,marginTop:18}}>
    <Pressable onPress={follow} style={[s.follow,profile.isFollowing&&s.following,{marginTop:0}]}><Text style={[s.followText,profile.isFollowing&&s.followingText]}>{profile.isFollowing?'لغو دنبال‌کردن':'＋ دنبال کردن'}</Text></Pressable>
    <Pressable onPress={startChat} style={[s.follow,{marginTop:0,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.accent}]}><Text style={[s.followText,{color:colors.accent}]}>✉ پیام</Text></Pressable>
   </View>
  </View>
  <Text style={s.heading}>فعالیت‌های سینمایی</Text>
  {activity.length===0?<Text style={s.text}>هنوز فعالیتی ثبت نشده است.</Text>:activity.map(item=><View key={item.id} style={s.card}><Text style={s.rating}>★ {item.rating}/10</Text><Text style={s.meta}>{item.contentType==='movie'?'فیلم':'سریال'} • {item.contentId}</Text><Text style={s.comment}>{item.comment}</Text></View>)}
 </ScrollView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:colors.background},content:{padding:18,paddingBottom:40},center:{flex:1,backgroundColor:colors.background,alignItems:'center',justifyContent:'center'},hero:{alignItems:'center',padding:20,backgroundColor:colors.surface,borderRadius:16,borderWidth:1,borderColor:colors.border},avatar:{width:78,height:78,borderRadius:26,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},avatarText:{color:colors.accent,fontSize:30,fontWeight:'900'},name:{color:colors.text,fontSize:20,fontWeight:'900',marginTop:12},role:{color:colors.muted,fontSize:10,marginTop:5},stats:{flexDirection:'row',gap:36,marginTop:20},statNum:{color:colors.accent,fontSize:18,fontWeight:'900',textAlign:'center'},statLabel:{color:colors.muted,fontSize:10,marginTop:3},follow:{marginTop:18,backgroundColor:colors.accent,paddingHorizontal:28,paddingVertical:11,borderRadius:10},followText:{color:'#17120A',fontSize:11,fontWeight:'900'},following:{backgroundColor:colors.background,borderWidth:1,borderColor:colors.border},followingText:{color:colors.text},heading:{color:colors.text,fontSize:16,fontWeight:'900',marginTop:24,marginBottom:12},text:{color:colors.muted,fontSize:11},card:{backgroundColor:colors.surface,borderRadius:12,borderWidth:1,borderColor:colors.border,padding:13,marginBottom:9},rating:{color:colors.accent,fontWeight:'900',fontSize:11},meta:{color:colors.muted,fontSize:9,marginTop:4},comment:{color:colors.text,fontSize:12,lineHeight:21,marginTop:9}});
