import {create} from 'zustand';
import {createJSONStorage,persist} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type PreferenceState={
  favoriteGenres:string[];
  setFavoriteGenres:(genres:string[])=>void;
  toggleGenre:(genre:string)=>void;
};
export const usePreferences=create<PreferenceState>()(persist((set)=>({
  favoriteGenres:[],
  setFavoriteGenres:(favoriteGenres)=>set({favoriteGenres}),
  toggleGenre:(genre)=>set(state=>({
    favoriteGenres:state.favoriteGenres.includes(genre)
      ?state.favoriteGenres.filter(item=>item!==genre)
      :[...state.favoriteGenres,genre]
  }))
}),{name:'ashkan-cinema-preferences',storage:createJSONStorage(()=>AsyncStorage)}));
