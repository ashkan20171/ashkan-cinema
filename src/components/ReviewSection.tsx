import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {ActivityIndicator,Alert,Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import {colors} from '../theme/colors';
import {useUser} from '../store/user';
import {reviewsApi,type Review,type ReviewContentType,type ReviewSummary} from '../services/reviewsApi';
import {socialApi} from '../services/socialApi';

type Props={contentType:ReviewContentType;contentId:string};
export function ReviewSection({contentType,contentId}:Props){
 const token=useUser(s=>s.token),user=useUser(s=>s.user);
 const [reviews,setReviews]=useState<Review[]>([]);
 const [summary,setSummary]=useState<ReviewSummary>({average:0,count:0});
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
 const [rating,setRating]=useState(8),[comment,setComment]=useState('');
 const [editingId,setEditingId]=useState<string|null>(null);
 const [likedCounts,setLikedCounts]=useState<Record<string,number>>({});
 const [replyTarget,setReplyTarget]=useState<string|null>(null);
 const [replyDraft,setReplyDraft]=useState('');
 const [replies,setReplies]=useState<Record<string,{id:string;comment:string;user:{id:string;name:string}}[]>>({});
 const mine=useMemo(()=>reviews.find(item=>item.user.id===user?.id),[reviews,user?.id]);

 const load=useCallback(async()=>{
  setLoading(true);
  try{const result=await reviewsApi.list(contentType,contentId);setReviews(result.reviews);setSummary(result.summary);}
  catch(error){Alert.alert('دریافت نظرات ناموفق بود',error instanceof Error?error.message:'اتصال به سرور برقرار نشد.');}
  finally{setLoading(false);}
 },[contentType,contentId]);
 useEffect(()=>{load();},[load]);

 useEffect(()=>{
  if(mine&&!editingId){setRating(mine.rating);setComment(mine.comment);}
  if(!mine&&!editingId){setRating(8);setComment('');}
 },[mine,editingId]);

 const submit=async()=>{
  if(!token){Alert.alert('ورود لازم است','برای ثبت یا ویرایش نظر ابتدا وارد حساب کاربری شو.');return;}
  if(comment.trim().length<3){Alert.alert('متن کوتاه است','نظر باید حداقل ۳ نویسه داشته باشد.');return;}
  setSaving(true);
  try{
   if(editingId){await reviewsApi.update(token,editingId,{rating,comment:comment.trim()});}
   else{await reviewsApi.create(token,{contentType,contentId,rating,comment:comment.trim()});}
   setEditingId(null);await load();Alert.alert('انجام شد','نظر با موفقیت ذخیره شد.');
  }catch(error){Alert.alert('ذخیره نظر ناموفق بود',error instanceof Error?error.message:'خطای نامشخص');}
  finally{setSaving(false);}
 };
 const toggleLike=async(item:Review)=>{
  if(!token){Alert.alert('ورود لازم است','برای پسندیدن نظر ابتدا وارد حساب شو.');return;}
  try{const result=await socialApi.likeReview(token,item.id);setLikedCounts(current=>({...current,[item.id]:result.count}));}
  catch(error){Alert.alert('خطا',error instanceof Error?error.message:'ثبت پسندیدن انجام نشد.');}
 };
 const toggleReplies=async(item:Review)=>{
  if(replyTarget===item.id){setReplyTarget(null);return;}
  try{const result=await socialApi.replies(item.id);setReplies(current=>({...current,[item.id]:result.replies}));setReplyTarget(item.id);}
  catch(error){Alert.alert('خطا',error instanceof Error?error.message:'پاسخ‌ها دریافت نشدند.');}
 };
 const sendReply=async(item:Review)=>{
  if(!token){Alert.alert('ورود لازم است','برای پاسخ‌دادن ابتدا وارد حساب شو.');return;}
  if(!replyDraft.trim())return;
  try{await socialApi.addReply(token,item.id,replyDraft.trim());setReplyDraft('');const result=await socialApi.replies(item.id);setReplies(current=>({...current,[item.id]:result.replies}));}
  catch(error){Alert.alert('خطا',error instanceof Error?error.message:'پاسخ ارسال نشد.');}
 };
 const beginEdit=(item:Review)=>{setEditingId(item.id);setRating(item.rating);setComment(item.comment);};
 const remove=(item:Review)=>{
  if(!token)return;
  Alert.alert('حذف نظر','این نظر حذف شود؟',[{text:'انصراف',style:'cancel'},{text:'حذف',style:'destructive',onPress:async()=>{
   try{await reviewsApi.remove(token,item.id);await load();setEditingId(null);setComment('');}
   catch(error){Alert.alert('خطا',error instanceof Error?error.message:'حذف انجام نشد.');}
  }}]);
 };
 const date=(value:string)=>new Date(value).toLocaleDateString('fa-IR');

 return <View style={s.root}>
  <View style={s.headingRow}><Text style={s.heading}>نظرات کاربران</Text><Text style={s.count}>{summary.count} نظر</Text></View>
  <View style={s.summary}><Text style={s.average}>★ {summary.average.toFixed(1)}</Text><Text style={s.summaryText}>میانگین امتیاز کاربران از ۱۰</Text></View>
  <View style={s.form}>
   <Text style={s.formTitle}>{editingId?'ویرایش نظر شما':mine?'نظر ثبت‌شده شما':'نظر و امتیاز خود را ثبت کن'}</Text>
   <View style={s.stars}>{Array.from({length:10},(_,i)=>i+1).map(value=><Pressable key={value} onPress={()=>setRating(value)} style={[s.star,value<=rating&&s.starActive]}><Text style={[s.starText,value<=rating&&s.starTextActive]}>{value}</Text></Pressable>)}</View>
   <TextInput value={comment} onChangeText={setComment} placeholder="تجربه‌ات درباره این اثر را بنویس..." placeholderTextColor={colors.muted} multiline maxLength={1200} textAlignVertical="top" style={s.input}/>
   <View style={s.formActions}>
    {editingId!==null&&<Pressable onPress={()=>{setEditingId(null);setComment(mine?.comment??'');setRating(mine?.rating??8);}} style={s.secondary}><Text style={s.secondaryText}>انصراف</Text></Pressable>}
    <Pressable disabled={saving} onPress={submit} style={[s.submit,saving&&{opacity:.6}]}><Text style={s.submitText}>{saving?'در حال ذخیره…':editingId?'ذخیره تغییرات':mine?'ثبت نظر جدید':'ارسال نظر'}</Text></Pressable>
   </View>
   {!user&&<Text style={s.helper}>برای ارسال نظر باید وارد حساب کاربری شوی.</Text>}
  </View>
  {loading?<ActivityIndicator color={colors.accent} style={{margin:20}}/>:reviews.length===0?<Text style={s.empty}>هنوز نظری ثبت نشده است. اولین نفر باش!</Text>:reviews.map(item=><View key={item.id} style={s.review}>
   <View style={s.reviewTop}><View style={s.avatar}><Text style={s.avatarText}>{item.user.name.slice(0,1)}</Text></View><View style={{flex:1}}><Text style={s.name}>{item.user.name}</Text><Text style={s.date}>{date(item.createdAt)}</Text></View><Text style={s.reviewRating}>★ {item.rating}/10</Text></View>
   <Text style={s.reviewComment}>{item.comment}</Text>
   <View style={s.reviewActions}>
    <Pressable onPress={()=>toggleLike(item)}><Text style={s.actionEdit}>♡ پسندیدن {likedCounts[item.id]!==undefined?`(${likedCounts[item.id]})`:''}</Text></Pressable>
    <Pressable onPress={()=>toggleReplies(item)}><Text style={s.actionEdit}>پاسخ‌ها</Text></Pressable>
    {user?.id===item.user.id&&<><Pressable onPress={()=>beginEdit(item)}><Text style={s.actionEdit}>ویرایش</Text></Pressable><Pressable onPress={()=>remove(item)}><Text style={s.actionDelete}>حذف</Text></Pressable></>}
   </View>
   {replyTarget===item.id&&<View style={{marginTop:10}}>
    {(replies[item.id]??[]).map(reply=><View key={reply.id} style={{paddingVertical:7,borderTopWidth:1,borderTopColor:colors.border}}><Text style={s.name}>{reply.user.name}</Text><Text style={s.reviewComment}>{reply.comment}</Text></View>)}
    <TextInput value={replyDraft} onChangeText={setReplyDraft} placeholder="پاسخ خود را بنویس..." placeholderTextColor={colors.muted} style={s.input}/>
    <Pressable onPress={()=>sendReply(item)} style={[s.submit,{alignSelf:'flex-start',marginTop:8}]}><Text style={s.submitText}>ارسال پاسخ</Text></Pressable>
   </View>}
  </View>)}
 </View>;
}
const s=StyleSheet.create({
 root:{marginTop:25},headingRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},heading:{color:colors.text,fontSize:17,fontWeight:'900'},count:{color:colors.muted,fontSize:10},
 summary:{marginTop:12,padding:14,borderRadius:12,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,flexDirection:'row',alignItems:'center',gap:12},average:{color:colors.accent,fontSize:22,fontWeight:'900'},summaryText:{color:colors.muted,fontSize:11},
 form:{marginTop:13,padding:14,borderRadius:13,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},formTitle:{color:colors.text,fontSize:12,fontWeight:'800'},stars:{flexDirection:'row',flexWrap:'wrap',gap:5,marginTop:12},star:{width:27,height:29,borderRadius:7,alignItems:'center',justifyContent:'center',backgroundColor:colors.background,borderWidth:1,borderColor:colors.border},starActive:{backgroundColor:colors.accentSoft,borderColor:colors.accent},starText:{color:colors.muted,fontSize:10},starTextActive:{color:colors.accent,fontWeight:'900'},
 input:{marginTop:12,minHeight:88,padding:11,borderRadius:9,backgroundColor:colors.background,borderWidth:1,borderColor:colors.border,color:colors.text,fontSize:12,textAlign:'right'},formActions:{flexDirection:'row',justifyContent:'flex-end',gap:9,marginTop:11},submit:{backgroundColor:colors.accent,paddingHorizontal:17,paddingVertical:11,borderRadius:9},submitText:{color:'#17120A',fontSize:11,fontWeight:'900'},secondary:{borderWidth:1,borderColor:colors.border,paddingHorizontal:14,paddingVertical:10,borderRadius:9},secondaryText:{color:colors.muted,fontSize:11},helper:{color:colors.muted,fontSize:10,marginTop:10},empty:{color:colors.muted,fontSize:11,textAlign:'center',padding:20},
 review:{marginTop:10,padding:13,borderRadius:12,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},reviewTop:{flexDirection:'row',alignItems:'center',gap:9},avatar:{width:34,height:34,borderRadius:12,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},avatarText:{color:colors.accent,fontWeight:'900'},name:{color:colors.text,fontSize:11,fontWeight:'800'},date:{color:colors.muted,fontSize:9,marginTop:3},reviewRating:{color:colors.accent,fontSize:11,fontWeight:'900'},reviewComment:{color:'#D0CED8',fontSize:12,lineHeight:21,marginTop:12},reviewActions:{flexDirection:'row',gap:18,marginTop:11},actionEdit:{color:colors.accent,fontSize:10,fontWeight:'800'},actionDelete:{color:'#E58B91',fontSize:10,fontWeight:'800'}
});
