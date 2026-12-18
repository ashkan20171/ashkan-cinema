import React from 'react';
import {ScrollView,StyleSheet,Text,View} from 'react-native';
import {MovieCard} from '../components/MovieCard';
import {useWatchlist} from '../store/watchlist';
import {colors} from '../theme/colors';
export function WatchlistScreen({navigation}:any) {
 const items=useWatchlist(x=>x.items);
 return <View style={s.root}><Text style={s.title}>لیست تماشای من</Text><Text style={s.sub}>فیلم‌ها پس از بستن برنامه هم اینجا باقی می‌مانند.</Text>
 {items.length===0?<View style={s.empty}><Text style={s.icon}>♡</Text><Text style={s.emptyTitle}>هنوز چیزی ذخیره نکردی</Text><Text style={s.sub}>از صفحه جزئیات فیلم آن را به علاقه‌مندی‌ها اضافه کن.</Text></View>:<ScrollView contentContainerStyle={s.grid}>{items.map(m=><MovieCard key={m.id} movie={m} onPress={()=>navigation.navigate('MovieDetails',{movie:m})}/>)}</ScrollView>}</View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:colors.background,paddingTop:25},title:{color:colors.text,fontSize:24,fontWeight:'900',paddingHorizontal:20},sub:{color:colors.muted,fontSize:12,paddingHorizontal:20,marginTop:7},empty:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:30},icon:{fontSize:48,color:colors.accent,marginBottom:12},emptyTitle:{color:colors.text,fontWeight:'800',fontSize:17,marginBottom:8},grid:{padding:20,flexDirection:'row',flexWrap:'wrap',gap:15}});
