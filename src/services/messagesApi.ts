import {API_BASE_URL} from '../config/api';
export type ChatMessage={id:string;conversationId:string;senderId:string;recipientId:string;body:string;createdAt:string;readAt:string|null};
export type Conversation={id:string;updatedAt:string;participant:{id:string;name:string};lastMessage:ChatMessage|null;unread:number};
async function request<T>(path:string,token:string,options:RequestInit={}):Promise<T>{
 const response=await fetch(`${API_BASE_URL}${path}`,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...(options.headers??{})}});
 const body=await response.json().catch(()=>({message:'پاسخ سرور قابل خواندن نیست.'}));
 if(!response.ok)throw new Error(body.message||`خطای سرور (${response.status})`);
 return body as T;
}
export const messagesApi={
 list:(token:string)=>request<{conversations:Conversation[];totalUnread:number}>('/messages/conversations',token),
 open:(token:string,userId:string)=>request<{conversation:{id:string;participant:{id:string;name:string}}}>(`/messages/conversations/${encodeURIComponent(userId)}`,token,{method:'POST'}),
 messages:(token:string,id:string)=>request<{messages:ChatMessage[];participant:{id:string;name:string}|null}>(`/messages/conversations/${encodeURIComponent(id)}`,token),
 send:(token:string,id:string,body:string)=>request<{message:ChatMessage}>(`/messages/conversations/${encodeURIComponent(id)}`,token,{method:'POST',body:JSON.stringify({body})}),
 markRead:(token:string,id:string)=>request<{ok:boolean}>(`/messages/conversations/${encodeURIComponent(id)}/read`,token,{method:'PATCH'})
};

export function createMessagesSocket(token:string):WebSocket{
 const base=API_BASE_URL.replace(/\\/$/,'').replace(/\\/api$/,'');
 const socketUrl=base.replace(/^https:/,'wss:').replace(/^http:/,'ws:')+`/ws?token=${encodeURIComponent(token)}`;
 return new WebSocket(socketUrl);
}
