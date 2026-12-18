import {create} from 'zustand';
import {createJSONStorage,persist} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Movie} from '../types/movie';

type State={
 items:Movie[];
 toggle:(movie:Movie)=>void;
 has:(id:string)=>boolean;
};
export const useWatchlist=create<State>()(persist((set,get)=>({
 items:[],
 toggle:(movie)=>set(state=>({items:state.items.some(item=>item.id===movie.id)?state.items.filter(item=>item.id!==movie.id):[...state.items,movie]})),
 has:(id)=>get().items.some(item=>item.id===id)
}),{name:'ashkan-cinema-watchlist',storage:createJSONStorage(()=>AsyncStorage)}));
