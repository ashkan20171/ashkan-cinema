import {create} from 'zustand';
import {createJSONStorage,persist} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {authApi,type ApiUser} from '../services/authApi';

type UserState={
 user:ApiUser|null;
 token:string|null;
 authLoading:boolean;
 language:'fa'|'en';
 notificationsEnabled:boolean;
 signIn:(email:string,password:string)=>Promise<{ok:boolean;message:string}>;
 signUp:(name:string,email:string,password:string)=>Promise<{ok:boolean;message:string}>;
 signOut:()=>Promise<void>;
 restoreSession:()=>Promise<void>;
 updateProfile:(profile:{name:string;email?:string})=>Promise<{ok:boolean;message:string}>;
 setLanguage:(language:'fa'|'en')=>void;
 setNotifications:(enabled:boolean)=>void;
};
const cleanEmail=(value:string)=>value.trim().toLowerCase();

export const useUser=create<UserState>()(persist((set,get)=>({
 user:null,token:null,authLoading:false,language:'fa',notificationsEnabled:true,
 signIn:async(email,password)=>{
  if(!email.trim()||!password.trim())return {ok:false,message:'ایمیل و رمز عبور را وارد کن.'};
  set({authLoading:true});
  try{
   const result=await authApi.login(cleanEmail(email),password);
   await SecureStore.setItemAsync('ashkan-auth-token',result.token);
   set({user:result.user,token:result.token,authLoading:false});
   return {ok:true,message:'با موفقیت وارد حساب شدی.'};
  }catch(error){set({authLoading:false});return {ok:false,message:error instanceof Error?error.message:'ورود ناموفق بود.'};}
 },
 signUp:async(name,email,password)=>{
  if(!name.trim()||!email.trim()||!password.trim())return {ok:false,message:'تمام فیلدها الزامی هستند.'};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return {ok:false,message:'فرمت ایمیل معتبر نیست.'};
  if(password.length<8)return {ok:false,message:'رمز عبور باید حداقل ۸ کاراکتر باشد.'};
  set({authLoading:true});
  try{
   const result=await authApi.register(name.trim(),cleanEmail(email),password);
   await SecureStore.setItemAsync('ashkan-auth-token',result.token);
   set({user:result.user,token:result.token,authLoading:false});
   return {ok:true,message:'حساب کاربری با موفقیت ساخته شد.'};
  }catch(error){set({authLoading:false});return {ok:false,message:error instanceof Error?error.message:'ثبت‌نام ناموفق بود.'};}
 },
 signOut:async()=>{
  await SecureStore.deleteItemAsync('ashkan-auth-token');
  set({user:null,token:null});
 },
 restoreSession:async()=>{
  const token=await SecureStore.getItemAsync('ashkan-auth-token');
  if(!token){set({user:null,token:null});return;}
  try{const result=await authApi.me(token);set({user:result.user,token});}
  catch{await SecureStore.deleteItemAsync('ashkan-auth-token');set({user:null,token:null});}
 },
 updateProfile:async(profile)=>{
  const token=get().token;
  if(!token)return {ok:false,message:'ابتدا وارد حساب شو.'};
  try{const result=await authApi.updateProfile(token,profile.name);set({user:result.user});return {ok:true,message:'پروفایل در سرور به‌روزرسانی شد.'};}
  catch(error){return {ok:false,message:error instanceof Error?error.message:'ذخیره پروفایل ناموفق بود.'};}
 },
 setLanguage:(language)=>set({language}),
 setNotifications:(notificationsEnabled)=>set({notificationsEnabled})
}),{name:'ashkan-cinema-user-settings',storage:createJSONStorage(()=>AsyncStorage),partialize:(state)=>({language:state.language,notificationsEnabled:state.notificationsEnabled}) as UserState}));
