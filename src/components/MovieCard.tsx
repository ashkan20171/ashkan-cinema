import React from 'react';
import {Pressable,StyleSheet,Text,View} from 'react-native';
import type {Movie} from '../types/movie';
import {colors} from '../theme/colors';
import {MovieArtwork} from './MovieArtwork';

export function MovieCard({movie,onPress}:{movie:Movie;onPress:()=>void}) {
 return <Pressable onPress={onPress} style={({pressed})=>[s.card,pressed&&{opacity:.82}]}>
  <MovieArtwork movie={movie} style={s.poster}/>
  <View style={s.rating}><Text style={s.star}>★</Text><Text style={s.ratingText}>{movie.rating}</Text></View>
  <Text numberOfLines={1} style={s.title}>{movie.title}</Text><Text style={s.meta}>{movie.year} • {movie.genre}</Text>
 </Pressable>;
}
const s=StyleSheet.create({card:{width:132,marginRight:14},poster:{width:132,height:190,borderRadius:13},rating:{position:'absolute',top:9,right:8,flexDirection:'row',gap:4,backgroundColor:'#09090FCC',padding:5,borderRadius:8},star:{color:colors.accent,fontSize:11},ratingText:{color:colors.white,fontSize:11,fontWeight:'700'},title:{color:colors.text,fontSize:13,fontWeight:'700',marginTop:9},meta:{color:colors.muted,fontSize:11,marginTop:4}});
