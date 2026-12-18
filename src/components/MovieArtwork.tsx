import React from 'react';
import {Image, StyleSheet, Text, View, type ImageStyle, type ViewStyle} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import type {Movie} from '../types/movie';
import {colors} from '../theme/colors';

const localArtwork: Record<string, {poster:any;backdrop:any}> = {
  '1': {poster:require('../../assets/movies/dune-poster.jpg'),backdrop:require('../../assets/movies/dune-backdrop.jpg')},
  '2': {poster:require('../../assets/movies/oppenheimer-poster.jpg'),backdrop:require('../../assets/movies/oppenheimer-backdrop.jpg')},
  '3': {poster:require('../../assets/movies/interstellar-poster.jpg'),backdrop:require('../../assets/movies/interstellar-backdrop.jpg')},
  '4': {poster:require('../../assets/movies/batman-poster.jpg'),backdrop:require('../../assets/movies/batman-backdrop.jpg')}
};

type Props = {movie:Movie;variant?:'poster'|'backdrop';style?:ImageStyle & ViewStyle};
export function MovieArtwork({movie,variant='poster',style}:Props) {
  const artwork=localArtwork[movie.id];
  const remoteUrl=variant==='poster'?movie.posterUrl:movie.backdropUrl;
  if(remoteUrl) return <Image source={{uri:remoteUrl}} style={[styles.image,style]} resizeMode="cover"/>;
  const source=artwork ? artwork[variant] : null;
  if (source) return <Image source={source} style={[styles.image,style]} resizeMode="cover"/>;
  return <View style={[styles.fallback,style]}>
    <LinearGradient colors={['#30213D','#11121D']} style={StyleSheet.absoluteFill}/>
    <Text style={styles.brand}>ASHKAN</Text>
    <Text style={styles.title}>{movie.title}</Text>
    <Text style={styles.meta}>{movie.year} • {movie.genre}</Text>
    <Text style={styles.mark}>✦</Text>
  </View>;
}
const styles=StyleSheet.create({
 image:{backgroundColor:colors.surfaceRaised},
 fallback:{overflow:'hidden',backgroundColor:colors.surfaceRaised,alignItems:'center',justifyContent:'center'},
 brand:{color:colors.accent,fontSize:11,fontWeight:'900',letterSpacing:2},
 title:{color:colors.text,fontSize:16,fontWeight:'900',textAlign:'center',paddingHorizontal:10,marginTop:12},
 meta:{color:colors.accent,fontSize:10,marginTop:9},
 mark:{color:colors.accent,fontSize:38,marginTop:12}
});
