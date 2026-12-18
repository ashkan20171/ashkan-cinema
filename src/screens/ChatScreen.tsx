import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Alert,KeyboardAvoidingView,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {colors} from '../theme/colors';
import {useUser} from '../store/user';
import {messagesApi,createMessagesSocket,type ChatMessage} from '../services/messagesApi';
export function ChatScreen({route,navigation}:any){
 const {conversationId,title}=route.params,token=useUser(s=>s.token),user=useUser(s=>s.user);
 const [messages,setMessages]=useState<ChatMessage[]>([]),[draft,setDraft]=useState(''),[loading,setLoading]=useState(true),[sending,setSending]=useState(false);
 const scroll=useRef<ScrollView>(null);
 const load=useCallback(async(initial=false)=>{if(!token)return;try{const result=await messagesApi.messages(token,conversationId);setMessages(result.messages);if(initial)setLoading(false);await messagesApi.markRead(token,conversationId);}catch(error){if(initial){setLoading(false);Alert.alert('خطا',error instanceof Error?error.message:'پیام‌ها دریافت نشدند.');}}},[token,conversationId]);
 useEffect(()=>{
  navigation.setOptions({title:title||'گفتگو'});load(true);
  if(!token)return;
  let socket:WebSocket|undefined,closed=false;
  try{
   socket=createMessagesSocket(token);
   socket.onmessage=event=>{
    try{
     const payload=JSON.parse(String(event.data));
     if(payload.type==='message:new'&&payload.message?.conversationId===conversationId){
      setMessages(current=>current.some(item=>item.id===payload.message.id)?current:[...current,payload.message]);
      messagesApi.markRead(token,conversationId).catch(()=>undefined);
     }else if(payload.type==='message:read'&&payload.conversationId===conversationId){
      setMessages(current=>current.map(item=>item.senderId===user?.id?{...item,readAt:payload.readAt}:item));
     }
    }catch{/* Ignore malformed socket frames. */}
   };
   socket.onerror=()=>{if(!closed)load(false);};
  }catch{/* Native WebSocket unavailable: REST refresh remains active. */}
  const fallback=setInterval(()=>{if(!socket||socket.readyState!==WebSocket.OPEN)load(false);},7000);
  return()=>{closed=true;clearInterval(fallback);socket?.close();};
 },[load,navigation,title,token,conversationId,user?.id]);
 const send=async()=>{const body=draft.trim();if(!body||!token||sending)return;setSending(true);try{const result=await messagesApi.send(token,conversationId,body);setMessages(current=>[...current.filter(x=>x.id!==result.message.id),result.message]);setDraft('');await messagesApi.markRead(token,conversationId);setTimeout(()=>scroll.current?.scrollToEnd({animated:true}),80);}catch(error){Alert.alert('ارسال پیام ناموفق بود',error instanceof Error?error.message:'اتصال به سرور برقرار نیست.');}finally{setSending(false);}};
 return <KeyboardAvoidingView style={s.root} behavior={Platform.OS==='ios'?'padding':undefined} keyboardVerticalOffset={90}>
  <View style={s.chatHeader}><View style={s.avatar}><Text style={s.avatarText}>{(title||'A').slice(0,1)}</Text></View><View><Text style={s.name}>{title}</Text><Text style={s.status}>گفتگوی خصوصی • پیام متنی</Text></View></View>
  {loading?<ActivityIndicator color={colors.accent} style={{flex:1}}/>:<ScrollView ref={scroll} style={s.messages} contentContainerStyle={s.messageContent} onContentSizeChange={()=>scroll.current?.scrollToEnd({animated:false})}>
   {messages.length===0&&<Text style={s.empty}>اولین پیام این گفتگو را ارسال کن.</Text>}
   {messages.map(message=>{const mine=message.senderId===user?.id;return <View key={message.id} style={[s.bubble,mine?s.mine:s.theirs]}><Text style={[s.body,mine&&s.mineBody]}>{message.body}</Text><View style={s.meta}><Text style={[s.time,mine&&s.mineTime]}>{new Date(message.createdAt).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}</Text>{mine&&<Text style={[s.receipt,message.readAt&&s.read]}>{message.readAt?'✓✓':'✓'}</Text>}</View></View>;})}
  </ScrollView>}
  <View style={s.composer}><TextInput value={draft} onChangeText={setDraft} placeholder="پیام خود را بنویس..." placeholderTextColor={colors.muted} multiline maxLength={2000} style={s.input}/><Pressable onPress={send} disabled={!draft.trim()||sending} style={[s.send,(!draft.trim()||sending)&&{opacity:.45}]}><Text style={s.sendText}>{sending?'…':'➤'}</Text></Pressable></View>
 </KeyboardAvoidingView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:colors.background},chatHeader:{flexDirection:'row',alignItems:'center',gap:11,padding:13,backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},avatar:{width:39,height:39,borderRadius:14,backgroundColor:colors.accentSoft,alignItems:'center',justifyContent:'center'},avatarText:{color:colors.accent,fontSize:17,fontWeight:'900'},name:{color:colors.text,fontSize:12,fontWeight:'900'},status:{color:colors.muted,fontSize:9,marginTop:3},messages:{flex:1},messageContent:{padding:14,paddingBottom:22},empty:{color:colors.muted,fontSize:11,textAlign:'center',marginTop:45},bubble:{maxWidth:'84%',paddingHorizontal:12,paddingTop:10,paddingBottom:7,borderRadius:14,marginBottom:9},mine:{alignSelf:'flex-end',backgroundColor:colors.accentSoft,borderBottomRightRadius:4},theirs:{alignSelf:'flex-start',backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderBottomLeftRadius:4},body:{color:colors.text,fontSize:12,lineHeight:20},mineBody:{color:'#F6E7C7'},meta:{flexDirection:'row',justifyContent:'flex-end',gap:5,marginTop:5,alignItems:'center'},time:{color:colors.muted,fontSize:8},mineTime:{color:'#B99B68'},receipt:{color:'#B99B68',fontSize:9},read:{color:'#6EB6E8'},composer:{flexDirection:'row',alignItems:'flex-end',gap:9,padding:11,backgroundColor:colors.surface,borderTopWidth:1,borderTopColor:colors.border},input:{flex:1,maxHeight:110,minHeight:42,paddingHorizontal:13,paddingVertical:10,borderRadius:13,backgroundColor:colors.background,borderWidth:1,borderColor:colors.border,color:colors.text,textAlign:'right',fontSize:12},send:{width:43,height:43,borderRadius:14,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},sendText:{color:'#17120A',fontSize:19,fontWeight:'900'}});
