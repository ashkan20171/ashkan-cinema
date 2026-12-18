import React,{useState} from 'react';
import {Alert,ScrollView,StyleSheet,Text,TextInput,View,Pressable,Switch} from 'react-native';
import {colors} from '../theme/colors';
import {useUser} from '../store/user';
import {useWatchlist} from '../store/watchlist';
import {useHistory} from '../store/history';

export function ProfileScreen({navigation}:any) {
 const user=useUser(s=>s.user);
 const signUp=useUser(s=>s.signUp);
 const signIn=useUser(s=>s.signIn);
 const authLoading=useUser(s=>s.authLoading);
 const signOut=useUser(s=>s.signOut);
 const updateProfile=useUser(s=>s.updateProfile);
 const language=useUser(s=>s.language);
 const setLanguage=useUser(s=>s.setLanguage);
 const notifications=useUser(s=>s.notificationsEnabled);
 const setNotifications=useUser(s=>s.setNotifications);
 const watchCount=useWatchlist(s=>s.items.length);
 const historyCount=useHistory(s=>s.entries.length);
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [editing,setEditing]=useState(false);
 const [authMode,setAuthMode]=useState<'login'|'register'>('register');

 const submit=async()=>{
  const result=authMode==='register'?await signUp(name,email,password):await signIn(email,password);
  Alert.alert(result.ok?'ASHKAN CINEMA':'ورود/ثبت‌نام',result.message);
  if(result.ok){setName('');setEmail('');setPassword('');}
 };
 const saveProfile=async()=>{
  if(!user||!name.trim()||!email.trim()) {Alert.alert('خطا','نام و ایمیل را وارد کن.');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){Alert.alert('خطا','ایمیل معتبر نیست.');return;}
  const result=await updateProfile({name:name.trim()});
  Alert.alert(result.ok?'ذخیره شد':'خطا',result.message);
  if(result.ok)setEditing(false);
 };

 return <ScrollView style={s.root} contentContainerStyle={{paddingBottom:30}}>
  <Text style={s.title}>پروفایل من</Text>
  <View style={s.profile}>
   <View style={s.avatar}><Text style={s.avatarText}>{user?.name?.[0]?.toUpperCase()??'A'}</Text></View>
   <Text style={s.name}>{user?.name??'مهمان اشکان سینما'}</Text>
   <Text style={s.sub}>{user?.email??'برای ساخت پروفایل، حساب نمایشی بساز'}</Text>
   <View style={s.stats}><Stat label="علاقه‌مندی" value={watchCount}/><Stat label="تاریخچه" value={historyCount}/></View>
  </View>

  {!user?<View style={s.panel}>
   <Text style={s.panelTitle}>{authMode==='register'?'ساخت حساب کاربری':'ورود به حساب'}</Text>
   <Text style={s.helper}>حساب شما از طریق API به سرور متصل می‌شود. برای استفاده باید سرور مرحله دهم را اجرا کنی.</Text>
   {authMode==='register'&&<Field label="نام نمایشی" value={name} onChangeText={setName} placeholder="نام شما"/>}
   <Field label="ایمیل" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none"/>
   <Field label="رمز عبور" value={password} onChangeText={setPassword} placeholder="حداقل ۸ کاراکتر" secureTextEntry/>
   <Pressable disabled={authLoading} onPress={submit} style={[s.primary,authLoading&&{opacity:0.6}]}><Text style={s.primaryText}>{authLoading?'لطفاً صبر کن…':authMode==='register'?'ایجاد حساب':'ورود'}</Text></Pressable>
   <Pressable onPress={()=>setAuthMode(mode=>mode==='register'?'login':'register')} style={{marginTop:14,alignItems:'center'}}><Text style={s.link}>{authMode==='register'?'قبلاً حساب داری؟ ورود':'حساب نداری؟ ثبت‌نام'}</Text></Pressable>
  </View>:<View style={s.panel}>
   <View style={s.rowBetween}><Text style={s.panelTitle}>اطلاعات حساب</Text><Pressable onPress={()=>{setName(user.name);setEmail(user.email);setEditing(x=>!x);}}><Text style={s.link}>{editing?'لغو':'ویرایش'}</Text></Pressable></View>
   {editing?<><Field label="نام" value={name} onChangeText={setName}/><Pressable onPress={saveProfile} style={s.primary}><Text style={s.primaryText}>ذخیره تغییرات</Text></Pressable></>:<Text style={s.helper}>اطلاعات حساب شما از سرور دریافت می‌شود.</Text>}
   <Pressable onPress={()=>Alert.alert('خروج از حساب','از حساب کاربری خارج می‌شوی؟',[{text:'انصراف',style:'cancel'},{text:'خروج',style:'destructive',onPress:signOut}])} style={s.logout}><Text style={s.logoutText}>خروج از حساب</Text></Pressable>
  </View>}

  <Text style={s.sectionTitle}>تنظیمات برنامه</Text>
  <View style={s.panel}>
   <Text style={s.settingLabel}>زبان برنامه</Text>
   <View style={s.languageRow}>
    <Pressable onPress={()=>setLanguage('fa')} style={[s.languageOption,language==='fa'&&s.languageActive]}><Text style={[s.languageText,language==='fa'&&s.languageTextActive]}>فارسی</Text></Pressable>
    <Pressable onPress={()=>setLanguage('en')} style={[s.languageOption,language==='en'&&s.languageActive]}><Text style={[s.languageText,language==='en'&&s.languageTextActive]}>English</Text></Pressable>
   </View>
   <View style={s.settingRow}><View><Text style={s.settingLabel}>اعلان‌ها</Text><Text style={s.helper}>ترجیح دریافت اعلان‌ها</Text></View><Switch value={notifications} onValueChange={setNotifications} trackColor={{false:colors.border,true:colors.accent}} thumbColor={colors.white}/></View>
   <View style={s.settingRow}><View><Text style={s.settingLabel}>پوسته برنامه</Text><Text style={s.helper}>نسخه فعلی با تم تاریک طراحی شده است.</Text></View><Text style={s.badge}>تاریک</Text></View>
  </View>
  <Pressable onPress={()=>Alert.alert('پنل مدیریت','برای مدیریت محتوای برنامه وارد پنل محلی شو.',[{text:'انصراف',style:'cancel'},{text:'ورود به پنل',onPress:()=>navigation.navigate('Admin')}])} style={s.adminButton}><Text style={s.adminButtonText}>⚙  ورود به پنل مدیریت محتوا</Text></Pressable>
  <Text style={s.version}>ASHKAN CINEMA • نسخه ۱.۰.۰</Text>
 </ScrollView>;
}

function Stat({label,value}:{label:string;value:number}){return <View style={s.stat}><Text style={s.statValue}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>}
function Field({label,...props}:any){return <View style={s.field}><Text style={s.fieldLabel}>{label}</Text><TextInput {...props} placeholderTextColor={colors.muted} style={s.input}/></View>}

const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background,padding:20},title:{fontSize:24,fontWeight:'900',color:colors.text,marginTop:8},
 profile:{alignItems:'center',paddingVertical:25},avatar:{width:76,height:76,borderRadius:26,backgroundColor:colors.accentSoft,borderWidth:1,borderColor:colors.accent,alignItems:'center',justifyContent:'center'},avatarText:{color:colors.accent,fontSize:30,fontWeight:'900'},name:{color:colors.text,fontSize:18,fontWeight:'800',marginTop:13},sub:{color:colors.muted,fontSize:11,marginTop:5,textAlign:'center'},
 stats:{flexDirection:'row',gap:12,marginTop:18},stat:{backgroundColor:colors.surface,borderRadius:12,paddingHorizontal:22,paddingVertical:10,alignItems:'center',minWidth:100},statValue:{color:colors.accent,fontSize:17,fontWeight:'900'},statLabel:{color:colors.muted,fontSize:10,marginTop:3},
 panel:{backgroundColor:colors.surface,borderRadius:15,padding:16,borderWidth:1,borderColor:colors.border,marginBottom:18},panelTitle:{color:colors.text,fontSize:14,fontWeight:'900'},helper:{color:colors.muted,fontSize:10,lineHeight:18,marginTop:7},field:{marginTop:13},fieldLabel:{color:colors.muted,fontSize:11,marginBottom:6},input:{backgroundColor:colors.background,borderWidth:1,borderColor:colors.border,borderRadius:10,paddingHorizontal:12,paddingVertical:11,color:colors.text,textAlign:'right',fontSize:12},
 primary:{backgroundColor:colors.accent,borderRadius:10,padding:13,alignItems:'center',marginTop:17},primaryText:{color:'#17120A',fontSize:12,fontWeight:'900'},
 rowBetween:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},link:{color:colors.accent,fontSize:11,fontWeight:'800'},logout:{borderWidth:1,borderColor:'#713A42',borderRadius:10,padding:12,alignItems:'center',marginTop:16},logoutText:{color:'#E58B91',fontSize:12,fontWeight:'800'},
 sectionTitle:{color:colors.text,fontSize:16,fontWeight:'900',marginBottom:11},settingLabel:{color:colors.text,fontSize:12,fontWeight:'700'},languageRow:{flexDirection:'row',gap:9,marginTop:10},languageOption:{flex:1,borderRadius:9,borderWidth:1,borderColor:colors.border,padding:10,alignItems:'center'},languageActive:{backgroundColor:colors.accentSoft,borderColor:colors.accent},languageText:{color:colors.muted,fontSize:11},languageTextActive:{color:colors.accent,fontWeight:'900'},settingRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingTop:15,marginTop:13,borderTopWidth:1,borderTopColor:colors.border},badge:{color:colors.accent,backgroundColor:colors.accentSoft,paddingHorizontal:10,paddingVertical:5,borderRadius:8,fontSize:10},adminButton:{marginTop:12,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.accent,borderRadius:11,padding:14,alignItems:"center"},adminButtonText:{color:colors.accent,fontSize:12,fontWeight:"800"},version:{color:colors.muted,textAlign:'center',fontSize:10,marginTop:7}
});
