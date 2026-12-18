import {create} from 'zustand';
import {createJSONStorage,persist} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Movie} from '../types/movie';
import type {Series} from '../types/catalog';
import {movies as initialMovies} from '../data/movies';
import {series as initialSeries} from '../data/series';

type CatalogState={
 movies:Movie[];
 series:Series[];
 saveMovie:(movie:Movie)=>void;
 deleteMovie:(id:string)=>void;
 saveSeries:(item:Series)=>void;
 updateSeries:(id:string,updater:(item:Series)=>Series)=>void;
 deleteSeries:(id:string)=>void;
 resetCatalog:()=>void;
};
export const useCatalog=create<CatalogState>()(persist((set)=>({
 movies:initialMovies,
 series:initialSeries,
 saveMovie:(movie)=>set(state=>({movies:state.movies.some(x=>x.id===movie.id)?state.movies.map(x=>x.id===movie.id?movie:x):[movie,...state.movies]})),
 deleteMovie:(id)=>set(state=>({movies:state.movies.filter(x=>x.id!==id)})),
 saveSeries:(item)=>set(state=>({series:state.series.some(x=>x.id===item.id)?state.series.map(x=>x.id===item.id?item:x):[item,...state.series]})),
 updateSeries:(id,updater)=>set(state=>({series:state.series.map(item=>item.id===id?updater(item):item)})),
 deleteSeries:(id)=>set(state=>({series:state.series.filter(x=>x.id!==id)})),
 resetCatalog:()=>set({movies:initialMovies,series:initialSeries})
}),{name:'ashkan-cinema-catalog',storage:createJSONStorage(()=>AsyncStorage)}));
