import {API_BASE_URL} from '../config/api';

export type ApiUser={id:string;name:string;email:string;role:'user'|'editor'|'admin'};
export type AuthResult={token:string;user:ApiUser};

async function request<T>(path:string,options:RequestInit={},token?:string):Promise<T>{
 const response=await fetch(`${API_BASE_URL}${path}`,{
  ...options,
  headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}) ,...(options.headers??{})}
 });
 const body=await response.json().catch(()=>({message:'پاسخ سرور قابل خواندن نیست.'}));
 if(!response.ok) throw new Error(body.message||`خطای سرور (${response.status})`);
 return body as T;
}
export const authApi={
 register:(name:string,email:string,password:string)=>request<AuthResult>('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})}),
 login:(email:string,password:string)=>request<AuthResult>('/auth/login',{method:'POST',body:JSON.stringify({email,password})}),
 me:(token:string)=>request<{user:ApiUser}>('/auth/me',{},token),
 updateProfile:(token:string,name:string)=>request<{user:ApiUser}>('/auth/profile',{method:'PATCH',body:JSON.stringify({name})},token)
};
