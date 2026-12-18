import React, {useEffect, useMemo, useState} from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View
} from 'react-native';
import {useCatalog} from '../store/catalog';
import {MovieCard} from '../components/MovieCard';
import {colors} from '../theme/colors';
import type {Movie} from '../types/movie';
import {movieDetails} from '../data/movieDetails';
import {searchRemoteMovies,toMovie,type RemoteMovie} from '../services/catalogApi';

type YearFilter = 'all'|'recent'|'classic';
type SortMode = 'recommended'|'rating'|'newest'|'oldest'|'az';

const yearFilters: {label:string;value:YearFilter}[] = [
  {label:'همه سال‌ها',value:'all'},
  {label:'۲۰۲۰ به بعد',value:'recent'},
  {label:'قبل از ۲۰۲۰',value:'classic'}
];
const sortOptions: {label:string;value:SortMode}[] = [
  {label:'پیشنهادی',value:'recommended'},
  {label:'بالاترین امتیاز',value:'rating'},
  {label:'جدیدترین',value:'newest'},
  {label:'قدیمی‌ترین',value:'oldest'},
  {label:'الفبایی',value:'az'}
];

function matchesQuery(movie:Movie, query:string) {
  const normalized=query.trim().toLocaleLowerCase();
  if (!normalized) return true;
  const extra=movieDetails[movie.id];
  const searchable=[
    movie.title,movie.genre,String(movie.year),movie.synopsis,
    extra?.director,extra?.country,extra?.language,extra?.ageRating,
    ...(extra?.tags??[]),
    ...(extra?.cast??[]).flatMap(person=>[person.name,person.role]),
    ...(extra?.crew??[])
  ].filter((value):value is string=>Boolean(value));
  return searchable.some(value=>value.toLocaleLowerCase().includes(normalized));
}

export function SearchScreen({navigation}:any) {
  const movies=useCatalog(s=>s.movies);
  const genres=['همه',...Array.from(new Set(movies.map(movie=>movie.genre)))];
  const [query,setQuery]=useState('');
  const [selectedGenre,setSelectedGenre]=useState('همه');
  const [yearFilter,setYearFilter]=useState<YearFilter>('all');
  const [sortMode,setSortMode]=useState<SortMode>('recommended');
  const [recentSearches,setRecentSearches]=useState<string[]>([]);
  const [showFilters,setShowFilters]=useState(false);
  const [remoteResults,setRemoteResults]=useState<RemoteMovie[]>([]);
  const [remoteLoading,setRemoteLoading]=useState(false);
  const [remoteError,setRemoteError]=useState('');
  useEffect(()=>{
    const term=query.trim();
    if(term.length<2){setRemoteResults([]);setRemoteError('');setRemoteLoading(false);return;}
    let active=true;
    const timer=setTimeout(async()=>{
      setRemoteLoading(true);setRemoteError('');
      try{
        const data=await searchRemoteMovies(term,'movie');
        if(active)setRemoteResults(data.results);
      }catch(error){
        if(active){setRemoteResults([]);setRemoteError(error instanceof Error?error.message:'جستجوی آنلاین ناموفق بود.');}
      }finally{if(active)setRemoteLoading(false);}
    },550);
    return ()=>{active=false;clearTimeout(timer);};
  },[query]);

  const results=useMemo(()=>{
    const filtered=movies.filter(movie=>{
      const genreMatch=selectedGenre==='همه'||movie.genre===selectedGenre;
      const yearMatch=yearFilter==='all'||
        (yearFilter==='recent'&&movie.year>=2020)||
        (yearFilter==='classic'&&movie.year<2020);
      return genreMatch&&yearMatch&&matchesQuery(movie,query);
    });
    const sorted=[...filtered];
    switch(sortMode) {
      case 'rating': sorted.sort((a,b)=>Number(b.rating)-Number(a.rating)); break;
      case 'newest': sorted.sort((a,b)=>b.year-a.year); break;
      case 'oldest': sorted.sort((a,b)=>a.year-b.year); break;
      case 'az': sorted.sort((a,b)=>a.title.localeCompare(b.title,'fa')); break;
    }
    return sorted;
  },[movies,query,selectedGenre,yearFilter,sortMode]);

  const submitSearch=(value=query)=>{
    const term=value.trim();
    if(!term) return;
    setRecentSearches(previous=>[term,...previous.filter(item=>item!==term)].slice(0,5));
    setQuery(term);
  };
  const resetFilters=()=>{
    setSelectedGenre('همه');
    setYearFilter('all');
    setSortMode('recommended');
  };
  const hasActiveFilters=selectedGenre!=='همه'||yearFilter!=='all'||sortMode!=='recommended';

  return <View style={s.root}>
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <Text style={s.title}>کشف دنیای سینما</Text>
        <Text style={s.subtitle}>جستجو در عنوان، بازیگران، کارگردان و اطلاعات تولید</Text>
      </View>

      <View style={s.searchBox}>
        <Text style={s.searchIcon}>⌕</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={()=>submitSearch()}
          returnKeyType="search"
          placeholder="فیلم، بازیگر، کارگردان، عوامل یا سال..."
          placeholderTextColor={colors.muted}
          style={s.input}
          textAlign="right"
        />
        {query.length>0&&<Pressable onPress={()=>setQuery('')} hitSlop={10}><Text style={s.clear}>×</Text></Pressable>}
      </View>

      {recentSearches.length>0&&query.length===0&&<View style={s.recentBlock}>
        <View style={s.rowBetween}>
          <Text style={s.smallHeading}>جستجوهای اخیر</Text>
          <Pressable onPress={()=>setRecentSearches([])}><Text style={s.clearHistory}>پاک کردن</Text></Pressable>
        </View>
        <View style={s.chipWrap}>{recentSearches.map(term=><Pressable key={term} onPress={()=>setQuery(term)} style={s.recentChip}><Text style={s.recentText}>↺  {term}</Text></Pressable>)}</View>
      </View>}

      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>ژانرها</Text>
        <Pressable onPress={()=>setShowFilters(value=>!value)} style={[s.filterButton,showFilters&&s.filterButtonActive]}>
          <Text style={[s.filterButtonText,showFilters&&s.filterButtonTextActive]}>⚙ فیلترها</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.genreList}>
        {genres.map(genre=><Chip key={genre} label={genre} active={selectedGenre===genre} onPress={()=>setSelectedGenre(genre)}/>)}
      </ScrollView>

      {showFilters&&<View style={s.filterPanel}>
        <Text style={s.filterTitle}>سال انتشار</Text>
        <View style={s.chipWrap}>{yearFilters.map(item=><Chip key={item.value} label={item.label} active={yearFilter===item.value} onPress={()=>setYearFilter(item.value)}/>)}</View>
        <Text style={[s.filterTitle,{marginTop:17}]}>مرتب‌سازی</Text>
        <View style={s.chipWrap}>{sortOptions.map(item=><Chip key={item.value} label={item.label} active={sortMode===item.value} onPress={()=>setSortMode(item.value)}/>)}</View>
        <Pressable onPress={resetFilters} style={s.resetButton}><Text style={s.resetText}>بازنشانی فیلترها</Text></Pressable>
      </View>}

      {query.trim().length>=2&&<View style={s.remoteBlock}>
        <View style={s.resultsHeader}>
          <View><Text style={s.sectionTitle}>نتایج آنلاین سینمایی</Text><Text style={s.resultCaption}>جستجو در بانک اطلاعاتی TMDB</Text></View>
          {remoteLoading&&<Text style={s.remoteStatus}>در حال جستجو…</Text>}
        </View>
        {!!remoteError&&<Text style={s.remoteError}>{remoteError}  •  سرور و کلید TMDB را بررسی کن.</Text>}
        {!remoteLoading&&!remoteError&&remoteResults.length===0&&<Text style={s.remoteStatus}>نتیجه آنلاین دیگری پیدا نشد.</Text>}
        {remoteResults.map(item=>{
          const remoteMovie=toMovie(item);
          return <Pressable key={item.id} onPress={()=>navigation.navigate('MovieDetails',{movie:remoteMovie})} style={s.remoteItem}>
            <MovieCard movie={remoteMovie} onPress={()=>navigation.navigate('MovieDetails',{movie:remoteMovie})}/>
            <View style={s.remoteInfo}><Text style={s.remoteTitle}>{item.title}</Text><Text style={s.remoteMeta}>{item.year||'سال نامشخص'}  •  امتیاز {item.rating.toFixed(1)}</Text><Text numberOfLines={3} style={s.remoteSynopsis}>{item.synopsis||'خلاصه داستان در دسترس نیست.'}</Text></View>
          </Pressable>;
        })}
      </View>}

      <View style={s.resultsHeader}>
        <View>
          <Text style={s.sectionTitle}>نتایج جستجو</Text>
          <Text style={s.resultCaption}>{results.length} عنوان پیدا شد</Text>
        </View>
        {hasActiveFilters&&<Pressable onPress={resetFilters}><Text style={s.clearHistory}>حذف فیلترها ×</Text></Pressable>}
      </View>

      {results.length>0?
        <View style={s.grid}>{results.map(movie=><MovieCard key={movie.id} movie={movie} onPress={()=>{
          submitSearch();
          navigation.navigate('MovieDetails',{movie});
        }}/>)}</View>
        :
        <View style={s.empty}>
          <Text style={s.emptyIcon}>⌕</Text>
          <Text style={s.emptyTitle}>نتیجه‌ای پیدا نشد</Text>
          <Text style={s.emptyText}>عبارت جستجو یا فیلترها را تغییر بده و دوباره امتحان کن.</Text>
          <Pressable onPress={()=>{setQuery('');resetFilters();}} style={s.resetButton}><Text style={s.resetText}>نمایش همه فیلم‌ها</Text></Pressable>
        </View>
      }
      <View style={{height:30}}/>
    </ScrollView>
  </View>;
}

function Chip({label,active,onPress}:{label:string;active:boolean;onPress:()=>void}) {
  return <Pressable onPress={onPress} style={[s.chip,active&&s.chipActive]}>
    <Text style={[s.chipText,active&&s.chipTextActive]}>{label}</Text>
  </Pressable>;
}

const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.background},
 header:{paddingHorizontal:20,paddingTop:25,paddingBottom:18},
 title:{color:colors.text,fontSize:24,fontWeight:'900'},
 subtitle:{color:colors.muted,fontSize:12,marginTop:6},
 searchBox:{marginHorizontal:20,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:15,minHeight:54,flexDirection:'row',alignItems:'center',paddingHorizontal:14},
 searchIcon:{fontSize:25,color:colors.accent,marginRight:9},
 input:{flex:1,color:colors.text,fontSize:12,paddingVertical:13},
 clear:{color:colors.muted,fontSize:23,paddingHorizontal:4},
 recentBlock:{marginTop:18,paddingHorizontal:20},
 rowBetween:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 smallHeading:{color:colors.text,fontSize:12,fontWeight:'800'},
 clearHistory:{color:colors.accent,fontSize:11,fontWeight:'700'},
 chipWrap:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:10},
 recentChip:{backgroundColor:colors.surface,borderRadius:18,paddingHorizontal:11,paddingVertical:7,borderWidth:1,borderColor:colors.border},
 recentText:{color:colors.muted,fontSize:10},
 sectionHeader:{marginTop:24,paddingHorizontal:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 sectionTitle:{color:colors.text,fontSize:16,fontWeight:'900'},
 filterButton:{borderWidth:1,borderColor:colors.border,borderRadius:9,paddingHorizontal:11,paddingVertical:7},
 filterButtonActive:{borderColor:colors.accent,backgroundColor:colors.accentSoft},
 filterButtonText:{color:colors.muted,fontSize:11,fontWeight:'700'},
 filterButtonTextActive:{color:colors.accent},
 genreList:{paddingHorizontal:20,paddingTop:13,gap:8},
 chip:{borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,borderRadius:20,paddingHorizontal:13,paddingVertical:8},
 chipActive:{backgroundColor:colors.accentSoft,borderColor:colors.accent},
 chipText:{color:colors.muted,fontSize:11,fontWeight:'600'},
 chipTextActive:{color:colors.accent,fontWeight:'800'},
 filterPanel:{marginHorizontal:20,marginTop:15,padding:15,borderRadius:15,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},
 filterTitle:{color:colors.text,fontSize:12,fontWeight:'800'},
 resetButton:{alignSelf:'flex-start',marginTop:16,paddingHorizontal:13,paddingVertical:9,borderRadius:9,backgroundColor:colors.accentSoft},
 resetText:{color:colors.accent,fontSize:11,fontWeight:'800'},
 resultsHeader:{paddingHorizontal:20,marginTop:26,marginBottom:15,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 remoteBlock:{marginTop:18},
 remoteItem:{flexDirection:'row',paddingHorizontal:20,paddingVertical:10,gap:14,alignItems:'center'},
 remoteInfo:{flex:1},
 remoteTitle:{color:colors.text,fontSize:13,fontWeight:'900',textAlign:'right'},
 remoteMeta:{color:colors.accent,fontSize:10,marginTop:6,textAlign:'right'},
 remoteSynopsis:{color:colors.muted,fontSize:10,lineHeight:17,marginTop:7,textAlign:'right'},
 remoteStatus:{color:colors.muted,fontSize:10,paddingHorizontal:20},
 remoteError:{color:'#E69A8F',fontSize:10,lineHeight:18,marginHorizontal:20,padding:12,backgroundColor:'#3A2225',borderRadius:10},
 resultCaption:{color:colors.muted,fontSize:10,marginTop:4},
 grid:{paddingHorizontal:20,flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:22},
 empty:{marginHorizontal:20,marginTop:15,padding:25,borderRadius:16,backgroundColor:colors.surface,alignItems:'center',borderWidth:1,borderColor:colors.border},
 emptyIcon:{color:colors.accent,fontSize:42},
 emptyTitle:{color:colors.text,fontSize:15,fontWeight:'900',marginTop:10},
 emptyText:{color:colors.muted,fontSize:11,textAlign:'center',lineHeight:20,marginTop:7},
});
