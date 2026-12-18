import {create} from 'zustand';
import {createJSONStorage,persist} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Movie} from '../types/movie';

export type HistoryEntry={movie:Movie;lastOpenedAt:number;progress:number;positionSeconds:number};
type HistoryState={
 entries:HistoryEntry[];
 record:(movie:Movie)=>void;
 updateProgress:(movieId:string,progress:number)=>void;
 updatePlayback:(movieId:string,positionSeconds:number,durationSeconds:number)=>void;
 clear:()=>void;
};
export const useHistory=create<HistoryState>()(persist((set)=>({
 entries:[],
 record:(movie)=>set(state=>({
  entries:[{movie,lastOpenedAt:Date.now(),progress:state.entries.find(x=>x.movie.id===movie.id)?.progress??0,positionSeconds:state.entries.find(x=>x.movie.id===movie.id)?.positionSeconds??0},...state.entries.filter(x=>x.movie.id!==movie.id)].slice(0,12)
 })),
 updateProgress:(movieId,progress)=>set(state=>({
  entries:state.entries.map(entry=>entry.movie.id===movieId?{...entry,progress:Math.max(0,Math.min(100,progress))}:entry)
 })),
 updatePlayback:(movieId,positionSeconds,durationSeconds)=>set(state=>({
  entries:state.entries.map(entry=>entry.movie.id===movieId?{
   ...entry,
   positionSeconds:Math.max(0,positionSeconds),
   progress:durationSeconds>0?Math.max(0,Math.min(100,(positionSeconds/durationSeconds)*100)):entry.progress,
   lastOpenedAt:Date.now()
  }:entry)
 })),
 clear:()=>set({entries:[]})
}),{name:'ashkan-cinema-history',storage:createJSONStorage(()=>AsyncStorage)}));
