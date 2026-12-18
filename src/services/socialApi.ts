import {API_BASE_URL} from '../config/api';
import type {Review} from './reviewsApi';
export type SocialUser={id:string;name:string;role:string;followers:number;following:number;isFollowing:boolean};
export type Notification={id:string;type:string;message:string;read:boolean;createdAt:string;actor?:{id:string;name:string}|null};
async function request<T>(path:string,token:string,options:RequestInit={}):Promise<T>{
 const response=await fetch(`${API_BASE_URL}${path}`,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...(options.headers??{})}});
 const body=await response.json().catch(()=>({message:'پاسخ سرور قابل خواندن نیست.'}));
 if(!response.ok)throw new Error(body.message||`خطای سرور (${response.status})`);
 return body as T;
}
export const socialApi={
 users:(token:string,q='')=>request<{users:SocialUser[]}>(`/social/users?q=${encodeURIComponent(q)}`,token),
 feed:(token:string)=>request<{activity:Review[]}>(`/social/feed`,token),
 profile:(token:string,id:string)=>request<{user:SocialUser&{createdAt:string};activity:Review[]}>(`/social/users/${encodeURIComponent(id)}`,token),
 follow:(token:string,id:string)=>request<{following:boolean}>(`/social/follow/${encodeURIComponent(id)}`,token,{method:'POST'}),
 unfollow:(token:string,id:string)=>request<{following:boolean}>(`/social/follow/${encodeURIComponent(id)}`,token,{method:'DELETE'}),
 notifications:(token:string)=>request<{notifications:Notification[];unread:number}>('/notifications',token),
 readAll:(token:string)=>request<{ok:boolean}>('/notifications/read-all',token,{method:'PATCH'}),
 block:(token:string,id:string)=>request<{blocked:boolean}>(`/social/block/${encodeURIComponent(id)}`,token,{method:'POST'}),
 report:(token:string,data:{targetType:'user'|'review';targetId:string;reason:'spam'|'abuse'|'inappropriate'|'other';details?:string})=>request<{message:string}>('/reports',token,{method:'POST',body:JSON.stringify(data)}),
 likeReview:(token:string,id:string)=>request<{liked:boolean;count:number}>(`/reviews/${encodeURIComponent(id)}/like`,token,{method:'POST'}),
 replies:(id:string)=>fetch(`${API_BASE_URL}/reviews/${encodeURIComponent(id)}/replies`).then(r=>r.json()) as Promise<{replies:{id:string;comment:string;createdAt:string;user:{id:string;name:string}}[]}>,
 addReply:(token:string,id:string,comment:string)=>request<{reply:unknown}>(`/reviews/${encodeURIComponent(id)}/replies`,token,{method:'POST',body:JSON.stringify({comment})})
};
